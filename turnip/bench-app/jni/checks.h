/* Correctness checks with answers computed on the CPU, so that every driver,
 * the phone's own included, is judged against the truth and not against another
 * driver. Included by bench.c, which provides ctx and its helpers. */

static void check_fail(checks_report *r, const char *name, const char *detail) {
   size_t n = strlen(r->text);
   snprintf(r->text + n, sizeof(r->text) - n, "\n    ✗ %s: %s", name, detail);
}

static uint32_t reverse_bits(uint32_t x) {
   uint32_t out = 0;
   for (int i = 0; i < 32; i++) out |= ((x >> i) & 1u) << (31 - i);
   return out;
}

static void expect_int(uint32_t *e) {
   for (uint32_t i = 0; i < CHECK_WORDS; i++) {
      uint32_t a = i * 2654435761u;
      e[i] = (a ^ (a >> 15)) + (uint32_t)__builtin_popcount(a) + (31u - (uint32_t)__builtin_clz(a | 1u)) +
             reverse_bits(i) + a / (i | 1u) + a % (i + 7u);
   }
}

static void expect_diverge(uint32_t *e) {
   for (uint32_t i = 0; i < CHECK_WORDS; i++) {
      uint32_t n = i + 1, steps = 0;
      while (n != 1 && steps < 1000) {
         n = (n & 1) ? 3 * n + 1 : n >> 1;
         steps++;
      }
      e[i] = steps;
   }
}

static void expect_uniform(uint32_t *e) {
   for (uint32_t i = 0; i < CHECK_WORDS; i++) {
      uint32_t acc = i;
      for (uint32_t j = 0; j < 100; j++) {
         if ((j & 3) == 0) acc += i ^ j;
         else if (j > 50) acc ^= j * 2654435761u;
         else acc = acc * 3 + 1;
      }
      e[i] = acc;
   }
}

static void expect_shared(uint32_t *e) {
   for (uint32_t i = 0; i < CHECK_WORDS; i++) {
      uint32_t base = i & ~63u, l = i & 63u;
      uint32_t a = base + ((l + 17) & 63), b = base + (63 - l);
      e[i] = (a * a + 1) + (b * b + 1);
   }
}

static void expect_atomic(uint32_t *e) {
   memset(e, 0, CHECK_WORDS * 4);
   for (uint32_t i = 0; i < CHECK_WORDS; i++) {
      uint32_t k = i & 63, m = i * 2654435761u;
      e[k] += i;
      if (m > e[64 + k]) e[64 + k] = m;
      e[128 + k] ^= i * 7919u;
   }
}

/* Runs one compute shader over a cleared buffer. Returns 0 on success. */
static int check_dispatch(ctx *c, const uint32_t *code, size_t size, uint32_t groups) {
   VkShaderModule m = module(c, code, size);
   VkPipeline p = VK_NULL_HANDLE;
   int err = compute_pipeline(c, m, NULL, &p);
   vkDestroyShaderModule(c->dev, m, NULL);
   if (err) return -1;
   memset(c->ssbo_map, 0, CHECK_WORDS * 4);
   err = begin(c);
   if (!err) {
      record_dispatch(c, p, groups);
      err = submit(c, NULL);
   }
   vkDestroyPipeline(c->dev, p, NULL);
   return err;
}

static void check_compute(ctx *c, checks_report *r, const char *name, const uint32_t *code, size_t size,
                          void (*expect)(uint32_t *), uint32_t *expected) {
   char detail[128];
   r->total++;
   if (check_dispatch(c, code, size, CHECK_WORDS / 64)) {
      check_fail(r, name, "تعذّر تشغيله");
      return;
   }
   expect(expected);
   uint32_t bad = 0, first = 0;
   for (uint32_t i = 0; i < CHECK_WORDS; i++)
      if (c->ssbo_map[i] != expected[i] && !bad++) first = i;
   if (!bad) {
      r->passed++;
      return;
   }
   snprintf(detail, sizeof(detail), "%u خطأ، أولها #%u: المتوقع %u والناتج %u", bad, first, expected[first],
            c->ssbo_map[first]);
   check_fail(r, name, detail);
}

static void check_subgroups(ctx *c, checks_report *r) {
   enum { COUNT = CHECK_WORDS / 8 };
   char detail[128];
   r->total++;
   if (check_dispatch(c, spv_chk_subgroup_comp, sizeof(spv_chk_subgroup_comp), COUNT / 64)) {
      check_fail(r, "عمليات subgroup", "تعذّر تشغيله");
      return;
   }
   const uint32_t *v = c->ssbo_map;
   uint32_t bad = 0, first = 0, field = 0, want = 0, got = 0;
   for (uint32_t base = 0; base < COUNT; base += 64) {
      /* Group the workgroup's invocations the way the driver split them. */
      for (uint32_t sg = 0; sg < 64; sg++) {
         int lane[128];
         memset(lane, -1, sizeof(lane));
         uint32_t members = 0;
         for (uint32_t i = base; i < base + 64; i++)
            if (v[i * 8] == sg && v[i * 8 + 1] < 128) {
               lane[v[i * 8 + 1]] = (int)i;
               members++;
            }
         if (!members) continue;
         uint32_t sum = 0, max = 0, min = ~0u, bits = 0, odd = 0;
         for (int l = 0; l < 128; l++) {
            if (lane[l] < 0) continue;
            uint32_t x = ((uint32_t)lane[l] * 2654435761u) >> 16;
            sum += x;
            if (x > max) max = x;
            if (x < min) min = x;
            bits |= 1u << (x & 31);
            if (x & 1) odd += x;
         }
         uint32_t before = 0;
         for (int l = 0; l < 128; l++) {
            if (lane[l] < 0) continue;
            uint32_t i = (uint32_t)lane[l], x = (i * 2654435761u) >> 16;
            uint32_t e[6] = { sum, before, max, min, bits, (x & 1) ? odd : 0 };
            before += x;
            for (int f = 0; f < 6; f++)
               if (v[i * 8 + 2 + f] != e[f] && !bad++) {
                  first = i;
                  field = (uint32_t)f;
                  want = e[f];
                  got = v[i * 8 + 2 + f];
               }
         }
      }
   }
   if (!bad) {
      r->passed++;
      return;
   }
   static const char *const what[6] = { "Add", "ExclusiveAdd", "Max", "Min", "Or", "Add داخل شرط" };
   snprintf(detail, sizeof(detail), "%u خطأ، أولها %s عند #%u: المتوقع %u والناتج %u", bad, what[field], first, want, got);
   check_fail(r, "عمليات subgroup", detail);
}

/* Records a copy of the colour image into the readback buffer and submits. */
static int finish_frame(ctx *c) {
   VkImageMemoryBarrier b = { .sType = VK_STRUCTURE_TYPE_IMAGE_MEMORY_BARRIER,
      .srcAccessMask = VK_ACCESS_COLOR_ATTACHMENT_WRITE_BIT, .dstAccessMask = VK_ACCESS_TRANSFER_READ_BIT,
      .oldLayout = VK_IMAGE_LAYOUT_COLOR_ATTACHMENT_OPTIMAL, .newLayout = VK_IMAGE_LAYOUT_TRANSFER_SRC_OPTIMAL,
      .srcQueueFamilyIndex = VK_QUEUE_FAMILY_IGNORED, .dstQueueFamilyIndex = VK_QUEUE_FAMILY_IGNORED,
      .image = c->color, .subresourceRange = { VK_IMAGE_ASPECT_COLOR_BIT, 0, 1, 0, 1 } };
   vkCmdPipelineBarrier(c->cmd, VK_PIPELINE_STAGE_COLOR_ATTACHMENT_OUTPUT_BIT, VK_PIPELINE_STAGE_TRANSFER_BIT,
                        0, 0, NULL, 0, NULL, 1, &b);
   VkBufferImageCopy copy = { .imageSubresource = { VK_IMAGE_ASPECT_COLOR_BIT, 0, 0, 1 },
      .imageExtent = { c->width, c->height, 1 } };
   vkCmdCopyImageToBuffer(c->cmd, c->color, VK_IMAGE_LAYOUT_TRANSFER_SRC_OPTIMAL, c->readback, 1, &copy);
   VkMemoryBarrier mb = { .sType = VK_STRUCTURE_TYPE_MEMORY_BARRIER,
      .srcAccessMask = VK_ACCESS_TRANSFER_WRITE_BIT, .dstAccessMask = VK_ACCESS_HOST_READ_BIT };
   vkCmdPipelineBarrier(c->cmd, VK_PIPELINE_STAGE_TRANSFER_BIT, VK_PIPELINE_STAGE_HOST_BIT,
                        0, 1, &mb, 0, NULL, 0, NULL);
   return submit(c, NULL);
}

enum { G_PATTERN, G_BLEND, G_PASSES, G_DEPTH, G_COUNT };

static void check_graphics(ctx *c, checks_report *r, int which) {
   static const char *const name[G_COUNT] = { "نمط البكسلات", "دمج 200 أمر رسم", "64 render pass متتالية",
                                              "اختبار العمق" };
   char detail[160];
   r->total++;
   const uint32_t *vs = spv_fill_vert, *fs = spv_chk_pattern_frag;
   size_t vs_size = sizeof(spv_fill_vert), fs_size = sizeof(spv_chk_pattern_frag);
   if (which == G_BLEND || which == G_PASSES) fs = spv_chk_add_frag, fs_size = sizeof(spv_chk_add_frag);
   if (which == G_DEPTH) {
      vs = spv_chk_depth_vert, vs_size = sizeof(spv_chk_depth_vert);
      fs = spv_chk_depth_frag, fs_size = sizeof(spv_chk_depth_frag);
   }
   VkShaderModule vm = module(c, vs, vs_size), fm = module(c, fs, fs_size);
   VkPipeline p = VK_NULL_HANDLE;
   int blend = which == G_BLEND || which == G_PASSES ? 2 : 0;
   int err = graphics_pipeline(c, vm, fm, blend, which == G_DEPTH, &p);
   vkDestroyShaderModule(c->dev, vm, NULL);
   vkDestroyShaderModule(c->dev, fm, NULL);
   if (!err) err = begin(c);
   if (!err) {
      int passes = which == G_PASSES ? 64 : 1;
      uint32_t draws = which == G_BLEND ? 200 : which == G_DEPTH ? 64 : 1;
      for (int i = 0; i < passes; i++) {
         start_pass(c, i ? c->load_pass : c->clear_pass);
         vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, p);
         for (uint32_t d = 0; d < draws; d++)
            vkCmdDraw(c->cmd, 3, 1, 0, which == G_DEPTH ? d : 0);
         vkCmdEndRenderPass(c->cmd);
      }
      err = finish_frame(c);
   }
   if (p) vkDestroyPipeline(c->dev, p, NULL);
   if (err) {
      check_fail(r, name[which], "تعذّر تشغيله");
      return;
   }
   /* The draw that must win the depth test: the one with the smallest depth. */
   uint32_t winner = 0;
   for (uint32_t id = 0; id < 64; id++)
      if (((id * 37 + 11) & 63) == 0) winner = id;
   const uint8_t *px = (const uint8_t *)c->readback_map;
   size_t bad = 0;
   uint32_t fx = 0, fy = 0;
   int want = 0, got = 0;
   for (uint32_t y = 0; y < c->height; y++)
      for (uint32_t x = 0; x < c->width; x++) {
         const uint8_t *q = px + ((size_t)y * c->width + x) * 4;
         int e[4] = { 0, 0, 0, 255 };
         if (which == G_PATTERN) e[0] = (x ^ y) & 255, e[1] = x & 255, e[2] = y & 255;
         if (which == G_BLEND) e[0] = 200;
         if (which == G_PASSES) e[0] = 64;
         if (which == G_DEPTH) e[0] = (int)winner, e[1] = 7;
         for (int k = 0; k < 4; k++)
            if (abs((int)q[k] - e[k]) > 1) {
               if (!bad++) fx = x, fy = y, want = e[k], got = q[k];
               break;
            }
      }
   if (!bad) {
      r->passed++;
      return;
   }
   snprintf(detail, sizeof(detail), "%zu بكسل خطأ، أولها (%u,%u): المتوقع %d والناتج %d", bad, fx, fy, want, got);
   check_fail(r, name[which], detail);
}

static void run_checks(ctx *c, checks_report *r) {
   static uint32_t expected[CHECK_WORDS];
   memset(r, 0, sizeof(*r));
#define COMPUTE(label, shader, fn) \
   check_compute(c, r, label, spv_##shader, sizeof(spv_##shader), fn, expected)
   COMPUTE("حساب صحيح وبتّات", chk_int_comp, expect_int);
   COMPUTE("حلقة متباينة بين الخيوط", chk_diverge_comp, expect_diverge);
   COMPUTE("حلقة وشروط موحّدة", chk_uniform_comp, expect_uniform);
   COMPUTE("ذاكرة مشتركة وbarrier", chk_shared_comp, expect_shared);
   COMPUTE("عمليات ذرّية", chk_atomic_comp, expect_atomic);
#undef COMPUTE
   if (c->has_subgroup) check_subgroups(c, r);
   for (int g = 0; g < G_COUNT; g++) check_graphics(c, r, g);
}
