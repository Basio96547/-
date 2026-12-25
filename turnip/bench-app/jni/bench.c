/* Headless Vulkan micro-benchmarks and correctness checks, run on several drivers. */
#define VK_NO_PROTOTYPES
#define _GNU_SOURCE
#include <dlfcn.h>
#include <fcntl.h>
#include <stdarg.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>
#include <vulkan/vulkan.h>
#ifdef __ANDROID__
#include <sys/ioctl.h>
#include <hardware/hwvulkan.h>
#include "msm_kgsl.h"
#endif

#include "bench.h"
#include "capture.h"
#include "alu.comp.h"
#include "compile.comp.h"
#include "unrolled.comp.h"
#include "body.comp.h"
#include "loop.frag.h"
#include "tex.vert.h"
#include "near.vert.h"
#include "cached.vert.h"
#include "tex.frag.h"
#include "chk_int.comp.h"
#include "chk_diverge.comp.h"
#include "chk_uniform.comp.h"
#include "chk_shared.comp.h"
#include "chk_atomic.comp.h"
#include "chk_subgroup.comp.h"
#include "chk_pattern.frag.h"
#include "chk_add.frag.h"
#include "chk_depth.vert.h"
#include "chk_depth.frag.h"
#include "subgroup.comp.h"
#include "fill.vert.h"
#include "fill.frag.h"
#include "geom.vert.h"
#include "geom.frag.h"

#define INSTANCE_FUNCS(F) F(vkDestroyInstance) F(vkEnumeratePhysicalDevices) \
   F(vkGetPhysicalDeviceProperties) F(vkGetPhysicalDeviceProperties2) \
   F(vkGetPhysicalDeviceMemoryProperties) F(vkGetPhysicalDeviceQueueFamilyProperties) \
   F(vkEnumerateDeviceExtensionProperties) \
   F(vkCreateDevice) F(vkGetDeviceProcAddr)
#define DEVICE_FUNCS(F) F(vkDestroyDevice) F(vkGetDeviceQueue) F(vkCreateBuffer) \
   F(vkGetBufferMemoryRequirements) F(vkAllocateMemory) F(vkBindBufferMemory) F(vkMapMemory) \
   F(vkCreateImage) F(vkGetImageMemoryRequirements) F(vkBindImageMemory) F(vkCreateImageView) \
   F(vkCreateShaderModule) F(vkCreateDescriptorSetLayout) F(vkCreatePipelineLayout) \
   F(vkCreateDescriptorPool) F(vkAllocateDescriptorSets) F(vkUpdateDescriptorSets) \
   F(vkCreateComputePipelines) F(vkCreateGraphicsPipelines) F(vkDestroyPipeline) \
   F(vkCreateRenderPass) F(vkCreateFramebuffer) F(vkCreateCommandPool) F(vkAllocateCommandBuffers) \
   F(vkBeginCommandBuffer) F(vkEndCommandBuffer) F(vkResetCommandBuffer) F(vkCmdBindPipeline) \
   F(vkCmdBindDescriptorSets) F(vkCmdDispatch) F(vkCmdPipelineBarrier) F(vkCmdBeginRenderPass) \
   F(vkCmdEndRenderPass) F(vkCmdDraw) F(vkCmdCopyImageToBuffer) F(vkCreateFence) F(vkResetFences) \
   F(vkWaitForFences) F(vkQueueSubmit) F(vkDeviceWaitIdle) F(vkDestroyBuffer) F(vkFreeMemory) \
   F(vkDestroyImage) F(vkDestroyImageView) F(vkDestroyShaderModule) F(vkDestroyDescriptorSetLayout) \
   F(vkDestroyPipelineLayout) F(vkDestroyDescriptorPool) F(vkDestroyRenderPass) \
   F(vkDestroyFramebuffer) F(vkDestroyCommandPool) F(vkDestroyFence) \
   F(vkCreateSampler) F(vkDestroySampler) F(vkCmdCopyBufferToImage) F(vkCreateQueryPool) \
   F(vkDestroyQueryPool) F(vkCmdResetQueryPool) F(vkCmdBeginQuery) F(vkCmdEndQuery) F(vkGetQueryPoolResults)

#define DECL(n) static PFN_##n n;
INSTANCE_FUNCS(DECL)
DEVICE_FUNCS(DECL)

enum { T_ALU, T_ALU_UNROLLED, T_ALU_BODY, T_FRAG_LOOP, T_TEX, T_FILL, T_GEOM, T_FILL_DRAWS, T_GEOM_DRAWS, T_PASSES, T_POST, T_POST_FLAT, T_POST_NEAR, T_POST_CACHED, T_POST_ALU, T_TINY, T_RECORD, T_COMPILE, T_COUNT };
static const char *const test_name[T_COUNT] = {
   "حساب compute", "حساب بلا حلقة", "حساب بحلقة جسمها كبير", "حلقة في شيدر رسم", "خامات (texture)", "تعبئة وشفافية", "هندسة وعمق",
   "تعبئة (64 أمر رسم)", "هندسة (64 أمر رسم)", "64 render pass", "32 تمرير بعد المعالجة", "32 تمرير بلا خامات", "32 تمرير: خامات مرتبة", "32 تمرير: خامات من المخبأ", "32 تمرير: حساب ثقيل", "64 تمرير صغير", "تجهيز 20000 أمر رسم (معالج مركزي)", "ترجمة 48 pipeline"
};
#define SAMPLES 30
#define WARMUP_MS 300
#define MAX_ROUNDS 5
#define TEX_SIZE 2048
#define FRAMES 4
#define CHECK_WORDS 65536

/* Result of the correctness checks (checks.h). The text is large enough for
 * every check to fail without cutting a UTF-8 character in half. */
typedef struct {
   char text[3000];
   int passed, total;
} checks_report;

typedef struct {
   double median[T_COUNT][MAX_ROUNDS], p95[T_COUNT][MAX_ROUNDS];
   unsigned low_mhz[T_COUNT]; /* lowest GPU clock read after this test; 0 unknown */
   int runs, failed;
   unsigned cached, buffers; /* large GPU buffers while the tests run */
   double query_ms[MAX_ROUNDS], query_cpu[MAX_ROUNDS]; /* wait for a query, and CPU time it used */
   double churn_ms[MAX_ROUNDS]; /* create, record and free command buffers */
   int subgroup;      /* 1 pass, 0 fail, -1 unsupported */
   double compute_diff; /* largest relative difference of compute output; -1 unknown */
   checks_report checks;
   double image_diff; /* % of pixels differing from the first driver; -1 unknown */
} result;

static bench_emit g_emit;
static void *g_user;
static void say(const char *fmt, ...) {
   char line[4096];
   va_list ap;
   va_start(ap, fmt);
   vsnprintf(line, sizeof(line), fmt, ap);
   va_end(ap);
   g_emit(line, g_user);
}

#define CHECK(call)                                                   \
   do {                                                               \
      VkResult r_ = (call);                                           \
      if (r_ != VK_SUCCESS) {                                         \
         say("خطأ Vulkan %d في السطر %d%s", r_, __LINE__,             \
             r_ == VK_ERROR_DEVICE_LOST ? " (device lost)" : "");     \
         return -1;                                                   \
      }                                                               \
   } while (0)

static double now_ms(void) {
   struct timespec t;
   clock_gettime(CLOCK_MONOTONIC, &t);
   return t.tv_sec * 1e3 + t.tv_nsec / 1e6;
}

static int cmp_double(const void *a, const void *b) {
   double x = *(const double *)a, y = *(const double *)b;
   return (x > y) - (x < y);
}
static double median_of(const double *v, int n) {
   double s[64];
   memcpy(s, v, n * sizeof(*v));
   qsort(s, n, sizeof(*s), cmp_double);
   return n & 1 ? s[n / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}

/* The chip id the kernel reports; Mesa matches Adreno models on it. */
static void report_chip_id(void) {
#ifdef __ANDROID__
   int fd = open("/dev/kgsl-3d0", O_RDWR);
   if (fd < 0) {
      say("chip ID: تعذر فتح /dev/kgsl-3d0");
      return;
   }
   struct kgsl_devinfo info;
   memset(&info, 0, sizeof(info));
   struct kgsl_device_getproperty prop = {
      .type = KGSL_PROP_DEVICE_INFO, .value = &info, .sizebytes = sizeof(info) };
   if (ioctl(fd, IOCTL_KGSL_DEVICE_GETPROPERTY, &prop) == 0)
      say("chip ID: 0x%08x (gmem %zu KB)", info.chip_id, (size_t)info.gmem_sizebytes / 1024);
   else
      say("chip ID: فشل الاستعلام من KGSL");
   close(fd);
#endif
}

/* GPU clock as the kernel reports it, or 0 when apps may not read it. */
static unsigned gpu_mhz(void) {
   static const char *const path[] = { "/sys/class/kgsl/kgsl-3d0/gpuclk",
                                       "/sys/class/kgsl/kgsl-3d0/devfreq/cur_freq" };
   for (int i = 0; i < 2; i++) {
      FILE *f = fopen(path[i], "r");
      if (!f) continue;
      unsigned long long hz = 0;
      int got = fscanf(f, "%llu", &hz);
      fclose(f);
      if (got == 1 && hz) return (unsigned)(hz / 1000000);
   }
   return 0;
}

static PFN_vkGetInstanceProcAddr load_driver(const bench_driver *d) {
   if (!d->path) {
      void *so = dlopen("libvulkan.so", RTLD_NOW | RTLD_LOCAL);
      if (!so) so = dlopen("libvulkan.so.1", RTLD_NOW | RTLD_LOCAL);
      if (!so) { say("تعذر تحميل libvulkan: %s", dlerror()); return NULL; }
      return (PFN_vkGetInstanceProcAddr)dlsym(so, "vkGetInstanceProcAddr");
   }
#ifdef __ANDROID__
   void *so = dlopen(d->path, RTLD_NOW | RTLD_LOCAL);
   if (!so) { say("تعذر تحميل الدرايفر: %s", dlerror()); return NULL; }
   struct hw_module_t *mod = (struct hw_module_t *)dlsym(so, "HMI");
   struct hw_device_t *dev = NULL;
   if (!mod || mod->methods->open(mod, HWVULKAN_DEVICE_0, &dev) != 0) {
      say("المكتبة لا تقدّم درايفر Vulkan (HMI)");
      return NULL;
   }
   return ((hwvulkan_device_t *)dev)->GetInstanceProcAddr;
#else
   say("تحميل مكتبة HMI متاح على Android فقط");
   return NULL;
#endif
}

typedef struct {
   VkInstance instance;
   VkPhysicalDevice phys;
   VkDevice dev;
   VkQueue queue;
   uint32_t family;
   VkCommandBuffer cmd;
   VkFence fence;
   VkCommandPool pool;
   uint32_t width, height, groups, tris, pipelines;
   VkBuffer ssbo, readback;
   VkDeviceMemory ssbo_mem, readback_mem, color_mem, depth_mem;
   uint32_t *ssbo_map, *readback_map;
   VkImage color, depth;
   VkImageView color_view, depth_view;
   VkDescriptorSetLayout set_layout;
   VkDescriptorPool desc_pool;
   VkDescriptorSet set;
   VkPipelineLayout layout;
   VkRenderPass clear_pass, load_pass;
   VkFramebuffer fb;
   /* The same 32 passes with one thing removed, to see what they cost. */
   VkPipeline flat, near_pipe, cached_pipe;
   VkPipeline alu, unrolled, body, loop, tex_pipe, subgroup, fill, geom;
   VkBuffer staging;
   VkDeviceMemory staging_mem, tex_mem;
   uint32_t *staging_map;
   VkImage tex;
   VkImageView tex_view;
   VkSampler sampler;
   int has_subgroup, has_exec;
   VkExtensionProperties *ext;
   uint32_t ext_count;
} ctx;

/* Set only while inspecting; timed runs compile without capture flags. */
static int g_inspect;
static VkPipelineCreateFlags g_pipe_flags;

static int has_ext(const VkExtensionProperties *ext, uint32_t n, const char *name) {
   for (uint32_t i = 0; i < n; i++)
      if (!strcmp(ext[i].extensionName, name)) return 1;
   return 0;
}

static uint32_t memory_type(ctx *c, uint32_t bits, VkMemoryPropertyFlags want) {
   VkPhysicalDeviceMemoryProperties mp;
   vkGetPhysicalDeviceMemoryProperties(c->phys, &mp);
   for (uint32_t i = 0; i < mp.memoryTypeCount; i++)
      if ((bits >> i & 1) && (mp.memoryTypes[i].propertyFlags & want) == want) return i;
   return 0;
}

static int make_buffer(ctx *c, VkDeviceSize size, VkBufferUsageFlags usage, VkBuffer *buf,
                       VkDeviceMemory *mem, uint32_t **map) {
   VkBufferCreateInfo bi = { .sType = VK_STRUCTURE_TYPE_BUFFER_CREATE_INFO, .size = size, .usage = usage };
   CHECK(vkCreateBuffer(c->dev, &bi, NULL, buf));
   VkMemoryRequirements req;
   vkGetBufferMemoryRequirements(c->dev, *buf, &req);
   VkMemoryAllocateInfo ai = { .sType = VK_STRUCTURE_TYPE_MEMORY_ALLOCATE_INFO, .allocationSize = req.size,
      .memoryTypeIndex = memory_type(c, req.memoryTypeBits,
         VK_MEMORY_PROPERTY_HOST_VISIBLE_BIT | VK_MEMORY_PROPERTY_HOST_COHERENT_BIT) };
   CHECK(vkAllocateMemory(c->dev, &ai, NULL, mem));
   CHECK(vkBindBufferMemory(c->dev, *buf, *mem, 0));
   CHECK(vkMapMemory(c->dev, *mem, 0, VK_WHOLE_SIZE, 0, (void **)map));
   return 0;
}

static int make_image(ctx *c, uint32_t width, uint32_t height, VkFormat format, VkImageUsageFlags usage, VkImageAspectFlags aspect,
                      VkImage *img, VkDeviceMemory *mem, VkImageView *view) {
   VkImageCreateInfo ii = { .sType = VK_STRUCTURE_TYPE_IMAGE_CREATE_INFO, .imageType = VK_IMAGE_TYPE_2D,
      .format = format, .extent = { width, height, 1 }, .mipLevels = 1, .arrayLayers = 1,
      .samples = VK_SAMPLE_COUNT_1_BIT, .tiling = VK_IMAGE_TILING_OPTIMAL, .usage = usage };
   CHECK(vkCreateImage(c->dev, &ii, NULL, img));
   VkMemoryRequirements req;
   vkGetImageMemoryRequirements(c->dev, *img, &req);
   VkMemoryAllocateInfo ai = { .sType = VK_STRUCTURE_TYPE_MEMORY_ALLOCATE_INFO, .allocationSize = req.size,
      .memoryTypeIndex = memory_type(c, req.memoryTypeBits, VK_MEMORY_PROPERTY_DEVICE_LOCAL_BIT) };
   CHECK(vkAllocateMemory(c->dev, &ai, NULL, mem));
   CHECK(vkBindImageMemory(c->dev, *img, *mem, 0));
   VkImageViewCreateInfo vi = { .sType = VK_STRUCTURE_TYPE_IMAGE_VIEW_CREATE_INFO, .image = *img,
      .viewType = VK_IMAGE_VIEW_TYPE_2D, .format = format, .subresourceRange = { aspect, 0, 1, 0, 1 } };
   CHECK(vkCreateImageView(c->dev, &vi, NULL, view));
   return 0;
}

static VkShaderModule module(ctx *c, const uint32_t *code, size_t size) {
   VkShaderModuleCreateInfo mi = { .sType = VK_STRUCTURE_TYPE_SHADER_MODULE_CREATE_INFO,
      .codeSize = size, .pCode = code };
   VkShaderModule m = VK_NULL_HANDLE;
   vkCreateShaderModule(c->dev, &mi, NULL, &m);
   return m;
}

static int compute_pipeline(ctx *c, VkShaderModule m, const uint32_t *seed, VkPipeline *out) {
   VkSpecializationMapEntry entry = { 0, 0, 4 };
   VkSpecializationInfo spec = { 1, &entry, 4, seed };
   VkComputePipelineCreateInfo pi = { .sType = VK_STRUCTURE_TYPE_COMPUTE_PIPELINE_CREATE_INFO,
      .flags = g_pipe_flags,
      .stage = { .sType = VK_STRUCTURE_TYPE_PIPELINE_SHADER_STAGE_CREATE_INFO,
         .stage = VK_SHADER_STAGE_COMPUTE_BIT, .module = m, .pName = "main",
         .pSpecializationInfo = seed ? &spec : NULL },
      .layout = c->layout };
   CHECK(vkCreateComputePipelines(c->dev, VK_NULL_HANDLE, 1, &pi, NULL, out));
   return 0;
}

static int graphics_pipeline(ctx *c, VkShaderModule vs, VkShaderModule fs, int blend, int depth,
                             VkPipeline *out) {
   VkPipelineShaderStageCreateInfo st[2] = {
      { .sType = VK_STRUCTURE_TYPE_PIPELINE_SHADER_STAGE_CREATE_INFO, .stage = VK_SHADER_STAGE_VERTEX_BIT, .module = vs, .pName = "main" },
      { .sType = VK_STRUCTURE_TYPE_PIPELINE_SHADER_STAGE_CREATE_INFO, .stage = VK_SHADER_STAGE_FRAGMENT_BIT, .module = fs, .pName = "main" } };
   VkPipelineVertexInputStateCreateInfo vin = { .sType = VK_STRUCTURE_TYPE_PIPELINE_VERTEX_INPUT_STATE_CREATE_INFO };
   VkPipelineInputAssemblyStateCreateInfo ia = { .sType = VK_STRUCTURE_TYPE_PIPELINE_INPUT_ASSEMBLY_STATE_CREATE_INFO,
      .topology = VK_PRIMITIVE_TOPOLOGY_TRIANGLE_LIST };
   VkViewport vp = { 0, 0, (float)c->width, (float)c->height, 0, 1 };
   VkRect2D sc = { { 0, 0 }, { c->width, c->height } };
   VkPipelineViewportStateCreateInfo vps = { .sType = VK_STRUCTURE_TYPE_PIPELINE_VIEWPORT_STATE_CREATE_INFO,
      .viewportCount = 1, .pViewports = &vp, .scissorCount = 1, .pScissors = &sc };
   VkPipelineRasterizationStateCreateInfo rs = { .sType = VK_STRUCTURE_TYPE_PIPELINE_RASTERIZATION_STATE_CREATE_INFO,
      .polygonMode = VK_POLYGON_MODE_FILL, .cullMode = VK_CULL_MODE_NONE, .lineWidth = 1 };
   VkPipelineMultisampleStateCreateInfo ms = { .sType = VK_STRUCTURE_TYPE_PIPELINE_MULTISAMPLE_STATE_CREATE_INFO,
      .rasterizationSamples = VK_SAMPLE_COUNT_1_BIT };
   VkPipelineDepthStencilStateCreateInfo ds = { .sType = VK_STRUCTURE_TYPE_PIPELINE_DEPTH_STENCIL_STATE_CREATE_INFO,
      .depthTestEnable = depth, .depthWriteEnable = depth, .depthCompareOp = VK_COMPARE_OP_LESS };
   VkPipelineColorBlendAttachmentState att = { .blendEnable = blend != 0,
      .srcColorBlendFactor = VK_BLEND_FACTOR_SRC_ALPHA, .dstColorBlendFactor = VK_BLEND_FACTOR_ONE_MINUS_SRC_ALPHA,
      .srcAlphaBlendFactor = VK_BLEND_FACTOR_ONE, .dstAlphaBlendFactor = VK_BLEND_FACTOR_ZERO, .colorWriteMask = 0xf };
   if (blend == 2) { /* plain addition, for the correctness checks */
      att.srcColorBlendFactor = att.dstColorBlendFactor = VK_BLEND_FACTOR_ONE;
      att.dstAlphaBlendFactor = VK_BLEND_FACTOR_ONE;
   }
   VkPipelineColorBlendStateCreateInfo cb = { .sType = VK_STRUCTURE_TYPE_PIPELINE_COLOR_BLEND_STATE_CREATE_INFO,
      .attachmentCount = 1, .pAttachments = &att };
   VkGraphicsPipelineCreateInfo gi = { .sType = VK_STRUCTURE_TYPE_GRAPHICS_PIPELINE_CREATE_INFO,
      .flags = g_pipe_flags, .stageCount = 2,
      .pStages = st, .pVertexInputState = &vin, .pInputAssemblyState = &ia, .pViewportState = &vps,
      .pRasterizationState = &rs, .pMultisampleState = &ms, .pDepthStencilState = &ds,
      .pColorBlendState = &cb, .layout = c->layout,
      .renderPass = c->clear_pass };
   CHECK(vkCreateGraphicsPipelines(c->dev, VK_NULL_HANDLE, 1, &gi, NULL, out));
   return 0;
}

static int render_pass(ctx *c, int load, VkRenderPass *out) {
   VkAttachmentDescription at[2] = {
      { .format = VK_FORMAT_R8G8B8A8_UNORM, .samples = VK_SAMPLE_COUNT_1_BIT,
        .loadOp = load ? VK_ATTACHMENT_LOAD_OP_LOAD : VK_ATTACHMENT_LOAD_OP_CLEAR, .storeOp = VK_ATTACHMENT_STORE_OP_STORE,
        .initialLayout = load ? VK_IMAGE_LAYOUT_COLOR_ATTACHMENT_OPTIMAL : VK_IMAGE_LAYOUT_UNDEFINED,
        .finalLayout = VK_IMAGE_LAYOUT_COLOR_ATTACHMENT_OPTIMAL },
      { .format = VK_FORMAT_D32_SFLOAT, .samples = VK_SAMPLE_COUNT_1_BIT,
        .loadOp = load ? VK_ATTACHMENT_LOAD_OP_LOAD : VK_ATTACHMENT_LOAD_OP_CLEAR, .storeOp = VK_ATTACHMENT_STORE_OP_STORE,
        .initialLayout = load ? VK_IMAGE_LAYOUT_DEPTH_STENCIL_ATTACHMENT_OPTIMAL : VK_IMAGE_LAYOUT_UNDEFINED,
        .finalLayout = VK_IMAGE_LAYOUT_DEPTH_STENCIL_ATTACHMENT_OPTIMAL } };
   VkAttachmentReference cref = { 0, VK_IMAGE_LAYOUT_COLOR_ATTACHMENT_OPTIMAL };
   VkAttachmentReference dref = { 1, VK_IMAGE_LAYOUT_DEPTH_STENCIL_ATTACHMENT_OPTIMAL };
   VkSubpassDescription sub = { .pipelineBindPoint = VK_PIPELINE_BIND_POINT_GRAPHICS,
      .colorAttachmentCount = 1, .pColorAttachments = &cref, .pDepthStencilAttachment = &dref };
   VkPipelineStageFlags stages = VK_PIPELINE_STAGE_COLOR_ATTACHMENT_OUTPUT_BIT |
      VK_PIPELINE_STAGE_EARLY_FRAGMENT_TESTS_BIT | VK_PIPELINE_STAGE_LATE_FRAGMENT_TESTS_BIT;
   VkSubpassDependency dep = { VK_SUBPASS_EXTERNAL, 0, stages, stages,
      VK_ACCESS_COLOR_ATTACHMENT_WRITE_BIT | VK_ACCESS_DEPTH_STENCIL_ATTACHMENT_WRITE_BIT,
      VK_ACCESS_COLOR_ATTACHMENT_READ_BIT | VK_ACCESS_COLOR_ATTACHMENT_WRITE_BIT |
      VK_ACCESS_DEPTH_STENCIL_ATTACHMENT_READ_BIT | VK_ACCESS_DEPTH_STENCIL_ATTACHMENT_WRITE_BIT, 0 };
   VkRenderPassCreateInfo ri = { .sType = VK_STRUCTURE_TYPE_RENDER_PASS_CREATE_INFO, .attachmentCount = 2,
      .pAttachments = at, .subpassCount = 1, .pSubpasses = &sub, .dependencyCount = 1, .pDependencies = &dep };
   CHECK(vkCreateRenderPass(c->dev, &ri, NULL, out));
   return 0;
}

static int begin(ctx *c);
static int submit(ctx *c, double *ms);

/* Copies the noise into the texture and leaves it ready for sampling. */
static int upload_texture(ctx *c) {
   if (begin(c)) return -1;
   VkImageMemoryBarrier b = { .sType = VK_STRUCTURE_TYPE_IMAGE_MEMORY_BARRIER,
      .dstAccessMask = VK_ACCESS_TRANSFER_WRITE_BIT, .oldLayout = VK_IMAGE_LAYOUT_UNDEFINED,
      .newLayout = VK_IMAGE_LAYOUT_TRANSFER_DST_OPTIMAL, .srcQueueFamilyIndex = VK_QUEUE_FAMILY_IGNORED,
      .dstQueueFamilyIndex = VK_QUEUE_FAMILY_IGNORED, .image = c->tex,
      .subresourceRange = { VK_IMAGE_ASPECT_COLOR_BIT, 0, 1, 0, 1 } };
   vkCmdPipelineBarrier(c->cmd, VK_PIPELINE_STAGE_TOP_OF_PIPE_BIT, VK_PIPELINE_STAGE_TRANSFER_BIT,
                        0, 0, NULL, 0, NULL, 1, &b);
   VkBufferImageCopy copy = { .imageSubresource = { VK_IMAGE_ASPECT_COLOR_BIT, 0, 0, 1 },
      .imageExtent = { TEX_SIZE, TEX_SIZE, 1 } };
   vkCmdCopyBufferToImage(c->cmd, c->staging, c->tex, VK_IMAGE_LAYOUT_TRANSFER_DST_OPTIMAL, 1, &copy);
   b.srcAccessMask = VK_ACCESS_TRANSFER_WRITE_BIT;
   b.dstAccessMask = VK_ACCESS_SHADER_READ_BIT;
   b.oldLayout = VK_IMAGE_LAYOUT_TRANSFER_DST_OPTIMAL;
   b.newLayout = VK_IMAGE_LAYOUT_SHADER_READ_ONLY_OPTIMAL;
   vkCmdPipelineBarrier(c->cmd, VK_PIPELINE_STAGE_TRANSFER_BIT, VK_PIPELINE_STAGE_FRAGMENT_SHADER_BIT,
                        0, 0, NULL, 0, NULL, 1, &b);
   return submit(c, NULL);
}

static int setup(ctx *c, PFN_vkGetInstanceProcAddr gipa, float scale) {
   PFN_vkCreateInstance create = (PFN_vkCreateInstance)gipa(NULL, "vkCreateInstance");
   if (!create) return -1;
   VkApplicationInfo app = { .sType = VK_STRUCTURE_TYPE_APPLICATION_INFO, .apiVersion = VK_API_VERSION_1_1 };
   VkInstanceCreateInfo ic = { .sType = VK_STRUCTURE_TYPE_INSTANCE_CREATE_INFO, .pApplicationInfo = &app };
   CHECK(create(&ic, NULL, &c->instance));
#define LOAD_I(n) n = (PFN_##n)gipa(c->instance, #n);
   INSTANCE_FUNCS(LOAD_I)
   uint32_t n = 1;
   VkResult found = vkEnumeratePhysicalDevices(c->instance, &n, &c->phys);
   if (found < 0 || n == 0 || !c->phys) { say("الدرايفر لا يتعرف على كرت الشاشة"); return -1; }

   VkPhysicalDeviceSubgroupProperties sg = { .sType = VK_STRUCTURE_TYPE_PHYSICAL_DEVICE_SUBGROUP_PROPERTIES };
   VkPhysicalDeviceDriverProperties drv = { .sType = VK_STRUCTURE_TYPE_PHYSICAL_DEVICE_DRIVER_PROPERTIES, .pNext = &sg };
   VkPhysicalDeviceProperties2 p2 = { .sType = VK_STRUCTURE_TYPE_PHYSICAL_DEVICE_PROPERTIES_2, .pNext = &drv };
   vkGetPhysicalDeviceProperties2(c->phys, &p2);
   VkPhysicalDeviceProperties *p = &p2.properties;
   say("%s | %s %s | Vulkan %u.%u.%u | device 0x%08x | subgroup %u", p->deviceName, drv.driverName,
       drv.driverInfo, VK_VERSION_MAJOR(p->apiVersion), VK_VERSION_MINOR(p->apiVersion),
       VK_VERSION_PATCH(p->apiVersion), p->deviceID, sg.subgroupSize);
   c->has_subgroup = (sg.supportedOperations & VK_SUBGROUP_FEATURE_ARITHMETIC_BIT) &&
                     (sg.supportedStages & VK_SHADER_STAGE_COMPUTE_BIT) &&
                     p->limits.maxComputeWorkGroupInvocations >= 128;

   uint32_t qn = 8, family = 0;
   VkQueueFamilyProperties q[8];
   vkGetPhysicalDeviceQueueFamilyProperties(c->phys, &qn, q);
   while (family < qn && !(q[family].queueFlags & VK_QUEUE_GRAPHICS_BIT)) family++;
   float prio = 1;
   VkDeviceQueueCreateInfo qi = { .sType = VK_STRUCTURE_TYPE_DEVICE_QUEUE_CREATE_INFO,
      .queueFamilyIndex = family, .queueCount = 1, .pQueuePriorities = &prio };
   VkDeviceCreateInfo di = { .sType = VK_STRUCTURE_TYPE_DEVICE_CREATE_INFO, .queueCreateInfoCount = 1,
      .pQueueCreateInfos = &qi };
   CHECK(vkEnumerateDeviceExtensionProperties(c->phys, NULL, &c->ext_count, NULL));
   c->ext = calloc(c->ext_count, sizeof(*c->ext));
   if (!c->ext) return -1;
   CHECK(vkEnumerateDeviceExtensionProperties(c->phys, NULL, &c->ext_count, c->ext));
   const char *exec_name = VK_KHR_PIPELINE_EXECUTABLE_PROPERTIES_EXTENSION_NAME;
   VkPhysicalDevicePipelineExecutablePropertiesFeaturesKHR exec = {
      .sType = VK_STRUCTURE_TYPE_PHYSICAL_DEVICE_PIPELINE_EXECUTABLE_PROPERTIES_FEATURES_KHR,
      .pipelineExecutableInfo = VK_TRUE };
   c->has_exec = g_inspect && has_ext(c->ext, c->ext_count, exec_name);
   if (c->has_exec) {
      di.pNext = &exec;
      di.enabledExtensionCount = 1;
      di.ppEnabledExtensionNames = &exec_name;
   }
   g_pipe_flags = c->has_exec ? VK_PIPELINE_CREATE_CAPTURE_STATISTICS_BIT_KHR |
                                VK_PIPELINE_CREATE_CAPTURE_INTERNAL_REPRESENTATIONS_BIT_KHR : 0;
   CHECK(vkCreateDevice(c->phys, &di, NULL, &c->dev));
#define LOAD_D(n) n = (PFN_##n)vkGetDeviceProcAddr(c->dev, #n);
   DEVICE_FUNCS(LOAD_D)
   vkGetDeviceQueue(c->dev, family, 0, &c->queue);
   c->family = family;

   /* S25 Ultra native resolution; shrunk for host testing. */
   c->width = (uint32_t)(1440 * scale);
   c->height = (uint32_t)(3120 * scale);
   c->groups = (uint32_t)(65535 * scale * scale);
   c->tris = (uint32_t)(200000 * scale);
   c->pipelines = 48;

   VkCommandPoolCreateInfo pi = { .sType = VK_STRUCTURE_TYPE_COMMAND_POOL_CREATE_INFO,
      .flags = VK_COMMAND_POOL_CREATE_RESET_COMMAND_BUFFER_BIT, .queueFamilyIndex = family };
   CHECK(vkCreateCommandPool(c->dev, &pi, NULL, &c->pool));
   VkCommandBufferAllocateInfo ca = { .sType = VK_STRUCTURE_TYPE_COMMAND_BUFFER_ALLOCATE_INFO,
      .commandPool = c->pool, .level = VK_COMMAND_BUFFER_LEVEL_PRIMARY, .commandBufferCount = 1 };
   CHECK(vkAllocateCommandBuffers(c->dev, &ca, &c->cmd));
   VkFenceCreateInfo fi = { .sType = VK_STRUCTURE_TYPE_FENCE_CREATE_INFO };
   CHECK(vkCreateFence(c->dev, &fi, NULL, &c->fence));

   if (make_buffer(c, 65536 * 4, VK_BUFFER_USAGE_STORAGE_BUFFER_BIT, &c->ssbo, &c->ssbo_mem, &c->ssbo_map) ||
       make_buffer(c, (VkDeviceSize)c->width * c->height * 4, VK_BUFFER_USAGE_TRANSFER_DST_BIT,
                   &c->readback, &c->readback_mem, &c->readback_map) ||
       make_image(c, c->width, c->height, VK_FORMAT_R8G8B8A8_UNORM, VK_IMAGE_USAGE_COLOR_ATTACHMENT_BIT | VK_IMAGE_USAGE_TRANSFER_SRC_BIT,
                  VK_IMAGE_ASPECT_COLOR_BIT, &c->color, &c->color_mem, &c->color_view) ||
       make_image(c, c->width, c->height, VK_FORMAT_D32_SFLOAT, VK_IMAGE_USAGE_DEPTH_STENCIL_ATTACHMENT_BIT,
                  VK_IMAGE_ASPECT_DEPTH_BIT, &c->depth, &c->depth_mem, &c->depth_view))
      return -1;

   /* A noisy texture, so the GPU cannot compress it away. */
   if (make_buffer(c, TEX_SIZE * TEX_SIZE * 4, VK_BUFFER_USAGE_TRANSFER_SRC_BIT, &c->staging, &c->staging_mem,
                   &c->staging_map) ||
       make_image(c, TEX_SIZE, TEX_SIZE, VK_FORMAT_R8G8B8A8_UNORM,
                  VK_IMAGE_USAGE_TRANSFER_DST_BIT | VK_IMAGE_USAGE_SAMPLED_BIT, VK_IMAGE_ASPECT_COLOR_BIT,
                  &c->tex, &c->tex_mem, &c->tex_view))
      return -1;
   for (uint32_t i = 0, x = 1; i < TEX_SIZE * TEX_SIZE; i++) {
      x ^= x << 13; x ^= x >> 17; x ^= x << 5;
      c->staging_map[i] = x;
   }
   VkSamplerCreateInfo si = { .sType = VK_STRUCTURE_TYPE_SAMPLER_CREATE_INFO, .magFilter = VK_FILTER_LINEAR,
      .minFilter = VK_FILTER_LINEAR, .addressModeU = VK_SAMPLER_ADDRESS_MODE_REPEAT,
      .addressModeV = VK_SAMPLER_ADDRESS_MODE_REPEAT, .addressModeW = VK_SAMPLER_ADDRESS_MODE_REPEAT };
   CHECK(vkCreateSampler(c->dev, &si, NULL, &c->sampler));

   VkDescriptorSetLayoutBinding bind[2] = {
      { 0, VK_DESCRIPTOR_TYPE_STORAGE_BUFFER, 1, VK_SHADER_STAGE_COMPUTE_BIT, NULL },
      { 1, VK_DESCRIPTOR_TYPE_COMBINED_IMAGE_SAMPLER, 1, VK_SHADER_STAGE_FRAGMENT_BIT, NULL },
   };
   VkDescriptorSetLayoutCreateInfo sl = { .sType = VK_STRUCTURE_TYPE_DESCRIPTOR_SET_LAYOUT_CREATE_INFO,
      .bindingCount = 2, .pBindings = bind };
   CHECK(vkCreateDescriptorSetLayout(c->dev, &sl, NULL, &c->set_layout));
   VkPipelineLayoutCreateInfo pl = { .sType = VK_STRUCTURE_TYPE_PIPELINE_LAYOUT_CREATE_INFO,
      .setLayoutCount = 1, .pSetLayouts = &c->set_layout };
   CHECK(vkCreatePipelineLayout(c->dev, &pl, NULL, &c->layout));
   VkDescriptorPoolSize ps[2] = { { VK_DESCRIPTOR_TYPE_STORAGE_BUFFER, 1 },
                                  { VK_DESCRIPTOR_TYPE_COMBINED_IMAGE_SAMPLER, 1 } };
   VkDescriptorPoolCreateInfo dp = { .sType = VK_STRUCTURE_TYPE_DESCRIPTOR_POOL_CREATE_INFO,
      .maxSets = 1, .poolSizeCount = 2, .pPoolSizes = ps };
   CHECK(vkCreateDescriptorPool(c->dev, &dp, NULL, &c->desc_pool));
   VkDescriptorSetAllocateInfo da = { .sType = VK_STRUCTURE_TYPE_DESCRIPTOR_SET_ALLOCATE_INFO,
      .descriptorPool = c->desc_pool, .descriptorSetCount = 1, .pSetLayouts = &c->set_layout };
   CHECK(vkAllocateDescriptorSets(c->dev, &da, &c->set));
   VkDescriptorBufferInfo bi = { c->ssbo, 0, VK_WHOLE_SIZE };
   VkWriteDescriptorSet w = { .sType = VK_STRUCTURE_TYPE_WRITE_DESCRIPTOR_SET, .dstSet = c->set,
      .descriptorCount = 1, .descriptorType = VK_DESCRIPTOR_TYPE_STORAGE_BUFFER, .pBufferInfo = &bi };
   vkUpdateDescriptorSets(c->dev, 1, &w, 0, NULL);
   VkDescriptorImageInfo ti = { c->sampler, c->tex_view, VK_IMAGE_LAYOUT_SHADER_READ_ONLY_OPTIMAL };
   VkWriteDescriptorSet tw = { .sType = VK_STRUCTURE_TYPE_WRITE_DESCRIPTOR_SET, .dstSet = c->set, .dstBinding = 1,
      .descriptorCount = 1, .descriptorType = VK_DESCRIPTOR_TYPE_COMBINED_IMAGE_SAMPLER, .pImageInfo = &ti };
   vkUpdateDescriptorSets(c->dev, 1, &tw, 0, NULL);

   if (render_pass(c, 0, &c->clear_pass) || render_pass(c, 1, &c->load_pass)) return -1;
   VkImageView views[2] = { c->color_view, c->depth_view };
   VkFramebufferCreateInfo fb = { .sType = VK_STRUCTURE_TYPE_FRAMEBUFFER_CREATE_INFO, .renderPass = c->clear_pass,
      .attachmentCount = 2, .pAttachments = views, .width = c->width, .height = c->height, .layers = 1 };
   CHECK(vkCreateFramebuffer(c->dev, &fb, NULL, &c->fb));

   VkShaderModule alu = module(c, spv_alu_comp, sizeof(spv_alu_comp));
   VkShaderModule fv = module(c, spv_fill_vert, sizeof(spv_fill_vert)), ff = module(c, spv_fill_frag, sizeof(spv_fill_frag));
   VkShaderModule gv = module(c, spv_geom_vert, sizeof(spv_geom_vert)), gf = module(c, spv_geom_frag, sizeof(spv_geom_frag));
   int err = compute_pipeline(c, alu, NULL, &c->alu) || graphics_pipeline(c, fv, ff, 1, 0, &c->fill) ||
             graphics_pipeline(c, gv, gf, 0, 1, &c->geom);
   if (!err) {
      VkShaderModule um = module(c, spv_unrolled_comp, sizeof(spv_unrolled_comp));
      err = compute_pipeline(c, um, NULL, &c->unrolled);
      vkDestroyShaderModule(c->dev, um, NULL);
   }
   if (!err) {
      VkShaderModule bm = module(c, spv_body_comp, sizeof(spv_body_comp));
      VkShaderModule lm = module(c, spv_loop_frag, sizeof(spv_loop_frag));
      VkShaderModule vm = module(c, spv_fill_vert, sizeof(spv_fill_vert));
      err = compute_pipeline(c, bm, NULL, &c->body) || graphics_pipeline(c, vm, lm, 0, 0, &c->loop);
      vkDestroyShaderModule(c->dev, bm, NULL);
      vkDestroyShaderModule(c->dev, lm, NULL);
      vkDestroyShaderModule(c->dev, vm, NULL);
   }
   if (!err) {
      VkShaderModule vm = module(c, spv_tex_vert, sizeof(spv_tex_vert));
      VkShaderModule fm = module(c, spv_tex_frag, sizeof(spv_tex_frag));
      err = graphics_pipeline(c, vm, fm, 0, 0, &c->tex_pipe);
      /* Same fragment shader, friendlier coordinates. */
      VkShaderModule nm = module(c, spv_near_vert, sizeof(spv_near_vert));
      VkShaderModule cm = module(c, spv_cached_vert, sizeof(spv_cached_vert));
      if (!err) err = graphics_pipeline(c, nm, fm, 0, 0, &c->near_pipe) ||
                      graphics_pipeline(c, cm, fm, 0, 0, &c->cached_pipe);
      vkDestroyShaderModule(c->dev, nm, NULL);
      vkDestroyShaderModule(c->dev, cm, NULL);
      vkDestroyShaderModule(c->dev, vm, NULL);
      vkDestroyShaderModule(c->dev, fm, NULL);
   }
   if (!err && c->has_subgroup) {
      VkShaderModule sm = module(c, spv_subgroup_comp, sizeof(spv_subgroup_comp));
      err = compute_pipeline(c, sm, NULL, &c->subgroup);
      vkDestroyShaderModule(c->dev, sm, NULL);
   }
   if (!err) err = graphics_pipeline(c, fv, ff, 0, 0, &c->flat);
   VkShaderModule used[] = { alu, fv, ff, gv, gf };
   for (int i = 0; i < 5; i++) vkDestroyShaderModule(c->dev, used[i], NULL);
   return err || upload_texture(c) ? -1 : 0;
}

static int begin(ctx *c) {
   VkCommandBufferBeginInfo bi = { .sType = VK_STRUCTURE_TYPE_COMMAND_BUFFER_BEGIN_INFO };
   CHECK(vkResetCommandBuffer(c->cmd, 0));
   CHECK(vkBeginCommandBuffer(c->cmd, &bi));
   return 0;
}
static int submit(ctx *c, double *ms) {
   CHECK(vkEndCommandBuffer(c->cmd));
   VkSubmitInfo si = { .sType = VK_STRUCTURE_TYPE_SUBMIT_INFO, .commandBufferCount = 1, .pCommandBuffers = &c->cmd };
   CHECK(vkResetFences(c->dev, 1, &c->fence));
   double t = now_ms();
   CHECK(vkQueueSubmit(c->queue, 1, &si, c->fence));
   CHECK(vkWaitForFences(c->dev, 1, &c->fence, VK_TRUE, 20000000000ull));
   if (ms) *ms = now_ms() - t;
   return 0;
}

static void start_pass(ctx *c, VkRenderPass rp) {
   VkClearValue clear[2] = { { .color = { { 0, 0, 0, 1 } } }, { .depthStencil = { 1, 0 } } };
   VkRenderPassBeginInfo bi = { .sType = VK_STRUCTURE_TYPE_RENDER_PASS_BEGIN_INFO, .renderPass = rp,
      .framebuffer = c->fb, .renderArea = { { 0, 0 }, { c->width, c->height } },
      .clearValueCount = 2, .pClearValues = clear };
   vkCmdBeginRenderPass(c->cmd, &bi, VK_SUBPASS_CONTENTS_INLINE);
}

static void record_dispatch(ctx *c, VkPipeline p, uint32_t groups) {
   vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_COMPUTE, p);
   vkCmdBindDescriptorSets(c->cmd, VK_PIPELINE_BIND_POINT_COMPUTE, c->layout, 0, 1, &c->set, 0, NULL);
   vkCmdDispatch(c->cmd, groups, 1, 1);
   VkMemoryBarrier mb = { .sType = VK_STRUCTURE_TYPE_MEMORY_BARRIER,
      .srcAccessMask = VK_ACCESS_SHADER_WRITE_BIT, .dstAccessMask = VK_ACCESS_HOST_READ_BIT };
   vkCmdPipelineBarrier(c->cmd, VK_PIPELINE_STAGE_COMPUTE_SHADER_BIT, VK_PIPELINE_STAGE_HOST_BIT,
                        0, 1, &mb, 0, NULL, 0, NULL);
}

static void record_test(ctx *c, int test) {
   if (test == T_ALU || test == T_ALU_UNROLLED || test == T_ALU_BODY) {
      VkPipeline pipe = test == T_ALU ? c->alu : test == T_ALU_UNROLLED ? c->unrolled : c->body;
      record_dispatch(c, pipe, c->groups ? c->groups : 1);
   } else if (test == T_FRAG_LOOP) {
      start_pass(c, c->clear_pass);
      vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, c->loop);
      vkCmdDraw(c->cmd, 3, 1, 0, 0);
      vkCmdEndRenderPass(c->cmd);
   } else if (test == T_TEX) {
      start_pass(c, c->clear_pass);
      vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, c->tex_pipe);
      vkCmdBindDescriptorSets(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, c->layout, 0, 1, &c->set, 0, NULL);
      vkCmdDraw(c->cmd, 3, 4, 0, 0);
      vkCmdEndRenderPass(c->cmd);
   } else if (test == T_FILL) {
      start_pass(c, c->clear_pass);
      vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, c->fill);
      vkCmdDraw(c->cmd, 3, 64, 0, 0);
      vkCmdEndRenderPass(c->cmd);
   } else if (test == T_GEOM) {
      start_pass(c, c->clear_pass);
      vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, c->geom);
      vkCmdDraw(c->cmd, c->tris * 3, 1, 0, 0);
      vkCmdEndRenderPass(c->cmd);
   } else if (test == T_FILL_DRAWS || test == T_GEOM_DRAWS) {
      /* Same work as the one-draw tests. Turnip's autotuner only looks at passes
       * with 5 or more draws; below that it always renders in sysmem. */
      uint32_t verts = test == T_FILL_DRAWS ? 3 : c->tris / 64 * 3;
      start_pass(c, c->clear_pass);
      vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, test == T_FILL_DRAWS ? c->fill : c->geom);
      for (int i = 0; i < 64; i++)
         vkCmdDraw(c->cmd, verts, 1, test == T_FILL_DRAWS ? 0 : i * verts, 0);
      vkCmdEndRenderPass(c->cmd);
   } else if (test == T_POST) {
      /* Light one-draw passes over the whole frame, as in post-processing. */
      for (int i = 0; i < 32; i++) {
         start_pass(c, i ? c->load_pass : c->clear_pass);
         vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, c->tex_pipe);
         vkCmdBindDescriptorSets(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, c->layout, 0, 1, &c->set, 0, NULL);
         vkCmdDraw(c->cmd, 3, 1, 0, 0);
         vkCmdEndRenderPass(c->cmd);
      }
   } else if (test == T_POST_FLAT) {
      for (int i = 0; i < 32; i++) {
         start_pass(c, i ? c->load_pass : c->clear_pass);
         vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, c->flat);
         vkCmdDraw(c->cmd, 3, 1, 0, 0);
         vkCmdEndRenderPass(c->cmd);
      }
   } else if (test == T_POST_NEAR || test == T_POST_CACHED || test == T_POST_ALU) {
      for (int i = 0; i < 32; i++) {
         start_pass(c, i ? c->load_pass : c->clear_pass);
         vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS,
            test == T_POST_NEAR ? c->near_pipe : test == T_POST_CACHED ? c->cached_pipe : c->loop);
         if (test != T_POST_ALU)
            vkCmdBindDescriptorSets(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, c->layout, 0, 1, &c->set, 0, NULL);
         vkCmdDraw(c->cmd, 3, 1, 0, 0);
         vkCmdEndRenderPass(c->cmd);
      }
   } else if (test == T_TINY) {
      for (int i = 0; i < 64; i++) {
         start_pass(c, i ? c->load_pass : c->clear_pass);
         vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, c->geom);
         vkCmdDraw(c->cmd, 30, 1, i * 30, 0);
         vkCmdEndRenderPass(c->cmd);
      }
   } else {
      for (int i = 0; i < 64; i++) {
         start_pass(c, i ? c->load_pass : c->clear_pass);
         vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, c->geom);
         vkCmdDraw(c->cmd, 3000, 1, i * 3000, 0);
         vkCmdEndRenderPass(c->cmd);
      }
   }
}

/* CPU time the driver needs to record draws with the state changes of a game.
 * Nothing is submitted: the GPU takes no part. */
static int record_draws(ctx *c, double *ms) {
   double start = now_ms();
   if (begin(c)) return -1;
   start_pass(c, c->clear_pass);
   for (int i = 0; i < 20000; i++) {
      if (!(i % 4)) {
         VkPipeline pipe = i % 16 == 8 ? c->tex_pipe : i % 8 ? c->geom : c->fill;
         vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, pipe);
         if (pipe == c->tex_pipe)
            vkCmdBindDescriptorSets(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, c->layout, 0, 1, &c->set, 0, NULL);
      }
      vkCmdDraw(c->cmd, 3, 1, 0, 0);
   }
   vkCmdEndRenderPass(c->cmd);
   if (vkEndCommandBuffer(c->cmd)) return -1;
   *ms = now_ms() - start;
   return 0;
}

static int compile_test(ctx *c, double *ms, double *p95) {
   VkShaderModule m = module(c, spv_compile_comp, sizeof(spv_compile_comp));
   VkPipeline pipes[64];
   double each[64], total = 0;
   uint32_t seed = (uint32_t)(now_ms() * 1000.0);
   for (uint32_t i = 0; i < c->pipelines; i++) {
      uint32_t s = seed + i * 7919u;
      double t = now_ms();
      if (compute_pipeline(c, m, &s, &pipes[i])) return -1;
      each[i] = now_ms() - t;
      total += each[i];
   }
   for (uint32_t i = 0; i < c->pipelines; i++) vkDestroyPipeline(c->dev, pipes[i], NULL);
   vkDestroyShaderModule(c->dev, m, NULL);
   qsort(each, c->pipelines, sizeof(double), cmp_double);
   *ms = total;
   *p95 = each[c->pipelines * 95 / 100];
   return 0;
}

static double cpu_ms(void) {
   struct timespec t;
   clock_gettime(CLOCK_THREAD_CPUTIME_ID, &t);
   return t.tv_sec * 1000.0 + t.tv_nsec / 1e6;
}

/* Waits for an occlusion result right after submitting, as Eden does every
 * frame: how long it takes, and how much CPU time the waiting itself burns. */
static int query_wait(ctx *c, double *wall, double *cpu) {
   VkQueryPoolCreateInfo qi = { .sType = VK_STRUCTURE_TYPE_QUERY_POOL_CREATE_INFO,
      .queryType = VK_QUERY_TYPE_OCCLUSION, .queryCount = 1 };
   VkQueryPool pool;
   CHECK(vkCreateQueryPool(c->dev, &qi, NULL, &pool));
   double w[SAMPLES], u[SAMPLES];
   for (int i = 0; i < SAMPLES + 10; i++) {
      if (begin(c)) return -1;
      vkCmdResetQueryPool(c->cmd, pool, 0, 1);
      start_pass(c, c->clear_pass);
      vkCmdBindPipeline(c->cmd, VK_PIPELINE_BIND_POINT_GRAPHICS, c->fill);
      vkCmdBeginQuery(c->cmd, pool, 0, 0);
      vkCmdDraw(c->cmd, 3, 64, 0, 0);
      vkCmdEndQuery(c->cmd, pool, 0);
      vkCmdEndRenderPass(c->cmd);
      CHECK(vkEndCommandBuffer(c->cmd));
      VkSubmitInfo si = { .sType = VK_STRUCTURE_TYPE_SUBMIT_INFO, .commandBufferCount = 1, .pCommandBuffers = &c->cmd };
      CHECK(vkResetFences(c->dev, 1, &c->fence));
      CHECK(vkQueueSubmit(c->queue, 1, &si, c->fence));
      uint64_t samples = 0;
      if (!i) { /* pgo.sh trains on a GPU that executes nothing: skip instead of waiting */
         CHECK(vkWaitForFences(c->dev, 1, &c->fence, VK_TRUE, 20000000000ull));
         if (vkGetQueryPoolResults(c->dev, pool, 0, 1, sizeof(samples), &samples, sizeof(samples),
                                   VK_QUERY_RESULT_64_BIT) == VK_NOT_READY) {
            say("  انتظار query: لم يُقس، النتيجة لم تصل بعد انتهاء الأوامر");
            vkDestroyQueryPool(c->dev, pool, NULL);
            *wall = *cpu = 0;
            return 0;
         }
      }
      double t = now_ms(), k = cpu_ms();
      CHECK(vkGetQueryPoolResults(c->dev, pool, 0, 1, sizeof(samples), &samples, sizeof(samples),
                                  VK_QUERY_RESULT_64_BIT | VK_QUERY_RESULT_WAIT_BIT));
      if (i >= 10) { w[i - 10] = now_ms() - t; u[i - 10] = cpu_ms() - k; }
      CHECK(vkWaitForFences(c->dev, 1, &c->fence, VK_TRUE, 20000000000ull));
      if (!samples) { say("  نتيجة query فارغة"); return -1; }
   }
   vkDestroyQueryPool(c->dev, pool, NULL);
   qsort(w, SAMPLES, sizeof(double), cmp_double);
   qsort(u, SAMPLES, sizeof(double), cmp_double);
   *wall = median_of(w, SAMPLES);
   *cpu = median_of(u, SAMPLES);
   return 0;
}

/* Command buffers that are created, submitted once and freed. */
#define CHURN_BUFFERS 16
#define CHURN_SAMPLES 10
static int churn(ctx *c, double *ms) {
   double v[CHURN_SAMPLES];
   VkCommandBuffer keep = c->cmd;
   for (int i = 0; i < CHURN_SAMPLES; i++) {
      double t = now_ms();
      VkCommandPoolCreateInfo pi = { .sType = VK_STRUCTURE_TYPE_COMMAND_POOL_CREATE_INFO,
         .flags = VK_COMMAND_POOL_CREATE_RESET_COMMAND_BUFFER_BIT, .queueFamilyIndex = c->family };
      VkCommandPool pool;
      VkCommandBuffer cmd[CHURN_BUFFERS];
      CHECK(vkCreateCommandPool(c->dev, &pi, NULL, &pool));
      VkCommandBufferAllocateInfo ai = { .sType = VK_STRUCTURE_TYPE_COMMAND_BUFFER_ALLOCATE_INFO,
         .commandPool = pool, .level = VK_COMMAND_BUFFER_LEVEL_PRIMARY, .commandBufferCount = CHURN_BUFFERS };
      CHECK(vkAllocateCommandBuffers(c->dev, &ai, cmd));
      for (int n = 0; n < CHURN_BUFFERS; n++) {
         c->cmd = cmd[n];
         int err = begin(c);
         if (!err) {
            record_test(c, T_TINY);
            err = vkEndCommandBuffer(c->cmd) != VK_SUCCESS;
         }
         c->cmd = keep;
         if (err) return -1;
      }
      VkSubmitInfo si = { .sType = VK_STRUCTURE_TYPE_SUBMIT_INFO, .commandBufferCount = CHURN_BUFFERS, .pCommandBuffers = cmd };
      CHECK(vkResetFences(c->dev, 1, &c->fence));
      double s = now_ms();
      CHECK(vkQueueSubmit(c->queue, 1, &si, c->fence));
      CHECK(vkWaitForFences(c->dev, 1, &c->fence, VK_TRUE, 20000000000ull));
      double gpu = now_ms() - s;
      vkDestroyCommandPool(c->dev, pool, NULL);
      v[i] = now_ms() - t - gpu;
   }
   qsort(v, CHURN_SAMPLES, sizeof(double), cmp_double);
   *ms = median_of(v, CHURN_SAMPLES);
   return 0;
}

static float *compute_reference;

static const char *p95_label(int t) { return t == T_COMPILE ? "p95 للواحد" : "p95"; }

static int subgroup_check(ctx *c) {
   memset(c->ssbo_map, 0, 128 * 4);
   if (begin(c)) return 0;
   record_dispatch(c, c->subgroup, 1);
   if (submit(c, NULL)) return 0;
   uint32_t sum = 0;
   for (int i = 0; i < 128; i++) sum += c->ssbo_map[i];
   return sum == 128 * 129 / 2;
}

/* Both compute shaders must produce what the first driver produced. Keeps the
 * first driver's values, returns the largest relative difference for others. */
static double compute_check(ctx *c, float **reference, int is_reference) {
   enum { N = 65536 };
   double worst = 0;
   if (is_reference) {
      free(*reference);
      *reference = malloc(3 * N * sizeof(float));
   }
   if (!*reference) return -1;
   static const int test[3] = { T_ALU, T_ALU_UNROLLED, T_ALU_BODY };
   for (int s = 0; s < 3; s++) {
      memset(c->ssbo_map, 0, N * sizeof(float));
      if (begin(c)) return -1;
      record_test(c, test[s]);
      if (submit(c, NULL)) return -1;
      const float *v = (const float *)c->ssbo_map;
      float *ref = *reference + s * N;
      if (is_reference) {
         memcpy(ref, v, N * sizeof(float));
         continue;
      }
      for (int i = 0; i < N; i++) {
         double base = ref[i] < 0 ? -ref[i] : ref[i];
         double d = (double)v[i] - ref[i];
         if (d < 0) d = -d;
         d /= base > 1e-6 ? base : 1e-6;
         if (d != d) d = 1e9; /* NaN */
         if (d > worst) worst = d;
      }
   }
   return worst;
}

#include "checks.h"

/* Renders one deterministic frame and copies it into *out (malloc'ed). */
static int capture(ctx *c, int test, uint8_t **out) {
   if (begin(c)) return -1;
   record_test(c, test);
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
   if (submit(c, NULL)) return -1;
   size_t size = (size_t)c->width * c->height * 4;
   *out = malloc(size);
   if (!*out) return -1;
   memcpy(*out, c->readback_map, size);
   return 0;
}

static void teardown(ctx *c) {
   if (c->dev && vkDestroyDevice) {
      vkDeviceWaitIdle(c->dev);
      VkPipeline pipes[] = { c->alu, c->unrolled, c->body, c->loop, c->tex_pipe, c->subgroup, c->fill, c->geom,
         c->flat, c->near_pipe, c->cached_pipe };
      for (int i = 0; i < 11; i++) vkDestroyPipeline(c->dev, pipes[i], NULL);
      vkDestroyFramebuffer(c->dev, c->fb, NULL);

      vkDestroySampler(c->dev, c->sampler, NULL);
      vkDestroyImageView(c->dev, c->tex_view, NULL);
      vkDestroyImage(c->dev, c->tex, NULL);
      vkFreeMemory(c->dev, c->tex_mem, NULL);
      vkDestroyBuffer(c->dev, c->staging, NULL);
      vkFreeMemory(c->dev, c->staging_mem, NULL);
      vkDestroyRenderPass(c->dev, c->clear_pass, NULL);
      vkDestroyRenderPass(c->dev, c->load_pass, NULL);
      vkDestroyDescriptorPool(c->dev, c->desc_pool, NULL);
      vkDestroyPipelineLayout(c->dev, c->layout, NULL);
      vkDestroyDescriptorSetLayout(c->dev, c->set_layout, NULL);
      vkDestroyImageView(c->dev, c->color_view, NULL);
      vkDestroyImageView(c->dev, c->depth_view, NULL);
      vkDestroyImage(c->dev, c->color, NULL);
      vkDestroyImage(c->dev, c->depth, NULL);
      vkDestroyBuffer(c->dev, c->ssbo, NULL);
      vkDestroyBuffer(c->dev, c->readback, NULL);
      VkDeviceMemory mem[] = { c->ssbo_mem, c->readback_mem, c->color_mem, c->depth_mem };
      for (int i = 0; i < 4; i++) vkFreeMemory(c->dev, mem[i], NULL);
      vkDestroyFence(c->dev, c->fence, NULL);
      vkDestroyCommandPool(c->dev, c->pool, NULL);
      vkDestroyDevice(c->dev, NULL);
   }
   if (c->instance && vkDestroyInstance) vkDestroyInstance(c->instance, NULL);
   free(c->ext);
}

static int run_once(ctx *c, result *res, int round, uint8_t **reference, int is_reference) {
   for (int t = 0; t < T_COUNT; t++) {
      say("  … %s", test_name[t]); /* kept in the saved log if the driver crashes here */
      if (t == T_COMPILE) {
         if (compile_test(c, &res->median[t][round], &res->p95[t][round])) return -1;
      } else {
         double ms[SAMPLES];
         /* The autotuner learns from earlier submissions, and the GPU clock only
          * rises under load, hence at least 10 runs and 300 ms of warm-up. */
         double start = now_ms();
         for (int i = 0, n = 0; n < SAMPLES; i++) {
            double v;
            if (t == T_RECORD) {
               if (record_draws(c, &v)) return -1;
            } else {
               if (begin(c)) return -1;
               record_test(c, t);
               if (submit(c, &v)) return -1;
            }
            if (i >= 10 && now_ms() - start >= WARMUP_MS) ms[n++] = v;
         }
         qsort(ms, SAMPLES, sizeof(double), cmp_double);
         res->median[t][round] = median_of(ms, SAMPLES);
         res->p95[t][round] = ms[SAMPLES * 95 / 100];
      }
      char clock[48] = "";
      unsigned mhz = gpu_mhz(); /* read right after the last submission */
      if (mhz && (!res->low_mhz[t] || mhz < res->low_mhz[t])) res->low_mhz[t] = mhz;
      if (mhz) snprintf(clock, sizeof(clock), "  [GPU %u MHz]", mhz);
      say("  %s: %.2f ms (%s %.2f)%s", test_name[t], res->median[t][round], p95_label(t), res->p95[t][round], clock);
   }
   if (query_wait(c, &res->query_ms[round], &res->query_cpu[round])) return -1;
   if (churn(c, &res->churn_ms[round])) return -1;
   say("  انتظار query: %.2f ms، منها %.2f ms شغل معالج — أوامر تُنشأ وتُحذف: %.2f ms",
       res->query_ms[round], res->query_cpu[round], res->churn_ms[round]);
   if (round == 0) {
      res->subgroup = c->has_subgroup ? subgroup_check(c) : -1;
      run_checks(c, &res->checks);
      say("  فحص الصحة: %d/%d%s", res->checks.passed, res->checks.total, res->checks.text);
      res->compute_diff = compute_check(c, &compute_reference, is_reference);
      static const int frame[FRAMES] = { T_GEOM, T_FRAG_LOOP, T_TEX, T_POST };
      for (int f = 0; f < FRAMES; f++) {
         uint8_t *img = NULL;
         if (capture(c, frame[f], &img)) return -1;
         if (is_reference) {
            free(reference[f]);
            reference[f] = img;
            res->image_diff = 0;
            continue;
         }
         if (reference[f]) {
            size_t pixels = (size_t)c->width * c->height, differ = 0;
            for (size_t i = 0; i < pixels; i++)
               for (int k = 0; k < 4; k++)
                  if (abs((int)img[i * 4 + k] - (int)reference[f][i * 4 + k]) > 8) { differ++; break; }
            double percent = 100.0 * differ / pixels;
            if (percent > res->image_diff) res->image_diff = percent;
         }
         free(img);
      }
   }
   return 0;
}

static void set_driver_env(const char *env, int on) {
   while (env && *env) {
      const char *end = strchr(env, ';');
      size_t len = end ? (size_t)(end - env) : strlen(env);
      char pair[256];
      if (len < sizeof(pair)) {
         memcpy(pair, env, len);
         pair[len] = 0;
         char *eq = strchr(pair, '=');
         if (eq) {
            *eq = 0;
            if (on) setenv(pair, eq + 1, 1);
            else unsetenv(pair);
         }
      }
      env = end ? end + 1 : NULL;
   }
}

void bench_run(const bench_driver *drivers, int count, int rounds, int pause_s, float scale,
               bench_emit emit, void *user) {
   g_emit = emit;
   g_user = user;
   if (count > BENCH_MAX_DRIVERS) count = BENCH_MAX_DRIVERS;
   if (rounds > MAX_ROUNDS) rounds = MAX_ROUNDS;
   static result res[BENCH_MAX_DRIVERS];
   PFN_vkGetInstanceProcAddr gipa[BENCH_MAX_DRIVERS] = { 0 };
   uint8_t *reference[FRAMES] = { NULL };
   memset(res, 0, sizeof(res));
   for (int i = 0; i < count; i++) res[i].image_diff = res[i].compute_diff = res[i].subgroup = -1;
   free(compute_reference);
   compute_reference = NULL;
   report_chip_id();

   for (int r = 0; r < rounds; r++) {
      for (int k = 0; k < count; k++) {
         /* Alternate the order each round so heat does not favour one driver.
          * Round 1 keeps the phone's driver first: it is the image reference. */
         int i = r & 1 ? count - 1 - k : k;
         if ((r || k) && pause_s) {
            say("  استراحة %d ثانية", pause_s);
            sleep(pause_s);
         }
         say("== جولة %d/%d: %s", r + 1, rounds, drivers[i].name);
         if (!gipa[i]) {
            gipa[i] = load_driver(&drivers[i]);
            /* A variant is only independent if the linker really loaded a second copy. */
            for (int j = 0; gipa[i] && drivers[i].path && j < count; j++)
               if (j != i && drivers[j].path && gipa[j] == gipa[i])
                  say("⚠ %s لم يُحمَّل كنسخة منفصلة؛ نتيجته لا تعبّر عن إعداده", drivers[i].name);
         }
         if (!gipa[i]) { res[i].failed = 1; continue; }
         set_driver_env(drivers[i].env, 1);
         ctx c;
         memset(&c, 0, sizeof(c));
         int err = setup(&c, gipa[i], scale);
         capture_count_cached(&res[i].cached, &res[i].buffers);
         if (!err) err = run_once(&c, &res[i], r, reference, i == 0);
         if (err) res[i].failed = 1;
         else res[i].runs |= 1 << r;
         teardown(&c);
         set_driver_env(drivers[i].env, 0);
      }
   }
   for (int f = 0; f < FRAMES; f++) free(reference[f]);

   say("");
   say("===== النتائج (الوسيط بالملّي ثانية، الأقل أسرع) =====");
   for (int i = 0; i < count; i++) {
      say("%s%s", drivers[i].name, res[i].failed ? "  — فشل في جولة أو أكثر" : "");
      for (int t = 0; t < T_COUNT; t++) {
         double m[MAX_ROUNDS], p[MAX_ROUNDS], b[MAX_ROUNDS];
         int n = 0, bn = 0;
         for (int r = 0; r < rounds; r++) {
            if (res[i].runs >> r & 1) { m[n] = res[i].median[t][r]; p[n++] = res[i].p95[t][r]; }
            if (res[0].runs >> r & 1) b[bn++] = res[0].median[t][r];
         }
         if (!n) continue;
         char vs[64] = "";
         if (i && bn) {
            double d = (median_of(b, bn) / median_of(m, n) - 1) * 100;
            if (d > -3 && d < 3) snprintf(vs, sizeof(vs), "  ≈ نفس الأول");
            else snprintf(vs, sizeof(vs), "  %s %.0f%%", d > 0 ? "أسرع" : "أبطأ", d > 0 ? d : -d);
         }
         unsigned top = 0;
         for (int j = 0; j < count; j++)
            if (res[j].low_mhz[t] > top) top = res[j].low_mhz[t];
         char clock[48] = "";
         if (res[i].low_mhz[t] && res[i].low_mhz[t] < top)
            snprintf(clock, sizeof(clock), "  [تردد %u]", res[i].low_mhz[t]);
         say("  %s: %.2f (%s %.2f)%s%s", test_name[t], median_of(m, n), p95_label(t), median_of(p, n), vs, clock);
      }
      double q[MAX_ROUNDS], u[MAX_ROUNDS], k[MAX_ROUNDS];
      int qn = 0;
      for (int r = 0; r < rounds; r++)
         if (res[i].runs >> r & 1) {
            q[qn] = res[i].query_ms[r];
            u[qn] = res[i].query_cpu[r];
            k[qn++] = res[i].churn_ms[r];
         }
      if (qn) say("  انتظار query: %.2f ms، منها %.2f ms شغل معالج — أوامر تُنشأ وتُحذف: %.2f ms",
                  median_of(q, qn), median_of(u, qn), median_of(k, qn));
      if (res[i].checks.total)
         say("  فحص الصحة: %d/%d%s", res[i].checks.passed, res[i].checks.total, res[i].checks.text);
      say("  فحص subgroup: %s", res[i].subgroup == 1 ? "ناجح" : res[i].subgroup == 0 ? "فاشل" : "لم يُجرَ");
      if (res[i].buffers) say("  مخازن كبيرة مخبأة: %u من %u", res[i].cached, res[i].buffers);
      if (i && res[i].compute_diff >= 0)
         say("  أكبر فرق في ناتج compute عن الأول: %.6f%%", res[i].compute_diff * 100);
      if (i && res[i].image_diff >= 0) say("  اختلاف الصورة عن الأول: %.3f%% من البكسلات", res[i].image_diff);
   }
}

static long resident_kb(void) {
   long pages = 0, rss = 0;
   FILE *f = fopen("/proc/self/statm", "r");
   if (f) {
      if (fscanf(f, "%ld %ld", &pages, &rss) != 2) rss = 0;
      fclose(f);
   }
   return rss * (sysconf(_SC_PAGESIZE) / 1024);
}

/* Repeats mixed work and compares every picture and compute result with the
 * first ones. Everything is created again each minute, which shows leaks. */
void bench_soak(const bench_driver *d, int seconds, float scale, bench_emit emit, void *user) {
   static const int work[] = { T_GEOM, T_TEX, T_POST, T_FRAG_LOOP, T_PASSES, T_ALU_BODY, T_FILL_DRAWS, T_TINY };
   static const int frame[FRAMES] = { T_GEOM, T_FRAG_LOOP, T_TEX, T_POST };
   enum { WORK = sizeof(work) / sizeof(work[0]) };
   uint8_t *first[FRAMES] = { NULL };
   float *numbers = NULL;
   long submits = 0, pictures = 0, bad_pictures = 0, first_kb = 0, kb = 0;
   double worst_number = 0, first_ms = 0, last_ms = 0, slowest = 0;
   int failed = 0, minutes = 0;
   g_emit = emit;
   g_user = user;
   PFN_vkGetInstanceProcAddr gipa = load_driver(d);
   if (!gipa) return;
   set_driver_env(d->env, 1);
   double start = now_ms(), end = start + seconds * 1e3;
   while (!failed && now_ms() < end) {
      ctx c;
      memset(&c, 0, sizeof(c));
      failed = setup(&c, gipa, scale);
      double minute_end = now_ms() + 60e3, spent = 0;
      if (minute_end > end) minute_end = end;
      long loops = 0;
      while (!failed && now_ms() < minute_end) {
         for (int k = 0; !failed && k < 20 * WORK; k++) {
            double ms;
            failed = begin(&c);
            if (failed) break;
            record_test(&c, work[k % WORK]);
            failed = submit(&c, &ms);
            if (failed) break;
            submits++;
            spent += ms;
            if (ms > slowest) slowest = ms;
         }
         loops += 20;
         for (int f = 0; !failed && f < FRAMES; f++) {
            uint8_t *img = NULL;
            failed = capture(&c, frame[f], &img);
            if (failed) break;
            pictures++;
            if (!first[f]) { first[f] = img; continue; }
            if (memcmp(img, first[f], (size_t)c.width * c.height * 4)) bad_pictures++;
            free(img);
         }
         if (!failed) {
            double diff = compute_check(&c, &numbers, !numbers);
            if (diff < 0) failed = 1;
            else if (diff > worst_number) worst_number = diff;
         }
      }
      teardown(&c);
      kb = resident_kb();
      if (loops) last_ms = spent / loops;
      if (!minutes++) { first_ms = last_ms; first_kb = kb; }
      say("== ثبات: الدقيقة %d، متوسط الدورة %.1f ms، GPU %u MHz", minutes, last_ms, gpu_mhz());
   }
   set_driver_env(d->env, 0);
   for (int f = 0; f < FRAMES; f++) free(first[f]);
   free(numbers);
   say("===== اختبار الثبات: %s =====", d->name);
   say("  المدة: %.1f دقيقة، %ld إرسال للمعالج الرسومي%s", (now_ms() - start) / 60e3, submits,
       failed ? "، ⚠ توقف بخطأ" : "، بلا خطأ");
   say("  صور مختلفة عن الأولى: %ld من %ld، أكبر فرق في الحساب: %.6f%%", bad_pictures, pictures, worst_number * 100);
   say("  متوسط الدورة: أول دقيقة %.1f ms، آخر دقيقة %.1f ms، أبطأ إرسال %.1f ms", first_ms, last_ms, slowest);
   say("  الذاكرة بعد أول دقيقة %ld MB، وفي النهاية %ld MB", first_kb / 1024, kb / 1024);
}

static void dump_code(const char *text) {
   char line[256];
   size_t printed = 0;
   while (*text && printed < 8000) {
      size_t n = strcspn(text, "\n"), take = n < sizeof(line) - 1 ? n : sizeof(line) - 1;
      for (size_t i = 0; i < take; i++) line[i] = (unsigned char)text[i] < 128 ? text[i] : '?';
      line[take] = 0;
      g_emit(line, g_user);
      printed += take + 1;
      text += n + (text[n] == '\n');
   }
   if (*text) say("  (اقتُطع الباقي)");
}

static void dump_pipeline(ctx *c, VkPipeline pipeline, const char *label, int with_code) {
#define DEV_PROC(n) PFN_##n n = (PFN_##n)vkGetDeviceProcAddr(c->dev, #n)
   DEV_PROC(vkGetPipelineExecutablePropertiesKHR);
   DEV_PROC(vkGetPipelineExecutableStatisticsKHR);
   DEV_PROC(vkGetPipelineExecutableInternalRepresentationsKHR);
   VkPipelineInfoKHR info = { .sType = VK_STRUCTURE_TYPE_PIPELINE_INFO_KHR, .pipeline = pipeline };
   VkPipelineExecutablePropertiesKHR exe[8];
   /* Ask for the count first. Qualcomm's driver leaves a capacity of 8 unchanged
    * while filling fewer entries, and querying an empty one crashes it. */
   uint32_t count = 0;
   for (int i = 0; i < 8; i++)
      exe[i] = (VkPipelineExecutablePropertiesKHR){ .sType = VK_STRUCTURE_TYPE_PIPELINE_EXECUTABLE_PROPERTIES_KHR };
   if (vkGetPipelineExecutablePropertiesKHR(c->dev, &info, &count, NULL) < 0) return;
   if (count > 8) count = 8;
   if (count && vkGetPipelineExecutablePropertiesKHR(c->dev, &info, &count, exe) < 0) return;
   if (!count) say("  [%s] الدرايفر لا يعرض تفاصيل", label);
   for (uint32_t i = 0; i < count; i++) {
      if (!exe[i].name[0]) continue; /* never filled in by the driver */
      VkPipelineExecutableInfoKHR ei = { .sType = VK_STRUCTURE_TYPE_PIPELINE_EXECUTABLE_INFO_KHR,
         .pipeline = pipeline, .executableIndex = i };
      say("  [%s] %s | subgroup %u", label, exe[i].name, exe[i].subgroupSize);
      static VkPipelineExecutableStatisticKHR st[96];
      uint32_t ns = 0;
      for (int k = 0; k < 96; k++)
         st[k] = (VkPipelineExecutableStatisticKHR){ .sType = VK_STRUCTURE_TYPE_PIPELINE_EXECUTABLE_STATISTIC_KHR };
      if (vkGetPipelineExecutableStatisticsKHR(c->dev, &ei, &ns, NULL) < 0) ns = 0;
      if (ns > 96) ns = 96;
      if (ns && vkGetPipelineExecutableStatisticsKHR(c->dev, &ei, &ns, st) < 0) ns = 0;
      char row[400] = "";
      for (uint32_t k = 0; k < ns; k++) {
         char item[360];
         if (!st[k].name[0]) continue;
         double f = st[k].value.f64;
         unsigned long long u = st[k].format == VK_PIPELINE_EXECUTABLE_STATISTIC_FORMAT_BOOL32_KHR
                                   ? st[k].value.b32 : st[k].value.u64;
         if (st[k].format == VK_PIPELINE_EXECUTABLE_STATISTIC_FORMAT_FLOAT64_KHR)
            snprintf(item, sizeof(item), "%s=%.2f", st[k].name, f);
         else
            snprintf(item, sizeof(item), "%s=%llu", st[k].name, u);
         if (row[0] && strlen(row) + strlen(item) > 180) { say("    %s", row); row[0] = 0; }
         snprintf(row + strlen(row), sizeof(row) - strlen(row), "%s%s", row[0] ? " ; " : "", item);
      }
      if (row[0]) say("    %s", row);
      if (!with_code) continue;

      VkPipelineExecutableInternalRepresentationKHR rep[8];
      uint32_t nr = 0;
      for (int k = 0; k < 8; k++)
         rep[k] = (VkPipelineExecutableInternalRepresentationKHR){
            .sType = VK_STRUCTURE_TYPE_PIPELINE_EXECUTABLE_INTERNAL_REPRESENTATION_KHR };
      if (vkGetPipelineExecutableInternalRepresentationsKHR(c->dev, &ei, &nr, NULL) < 0) continue;
      if (nr > 8) nr = 8;
      if (!nr || vkGetPipelineExecutableInternalRepresentationsKHR(c->dev, &ei, &nr, rep) < 0) continue;
      for (uint32_t k = 0; k < nr; k++) rep[k].pData = calloc(1, rep[k].dataSize + 1);
      if (vkGetPipelineExecutableInternalRepresentationsKHR(c->dev, &ei, &nr, rep) >= 0)
         for (uint32_t k = 0; k < nr; k++)
            if (rep[k].isText && rep[k].pData && !strstr(rep[k].name, "NIR")) {
               say("  --- %s", rep[k].name);
               dump_code(rep[k].pData);
            }
      for (uint32_t k = 0; k < nr; k++) free(rep[k].pData);
   }
}

static void list_missing(const char *title, const VkExtensionProperties *a, uint32_t na,
                         const VkExtensionProperties *b, uint32_t nb) {
   uint32_t n = 0;
   for (uint32_t i = 0; i < na; i++) n += !has_ext(b, nb, a[i].extensionName);
   say("%s (%u):", title, n);
   for (uint32_t i = 0; i < na; i++)
      if (!has_ext(b, nb, a[i].extensionName)) say("  %s", a[i].extensionName);
}

void bench_capture(const bench_driver *drivers, int count, const char *dir, float scale, bench_emit emit,
                   void *user) {
   g_emit = emit;
   g_user = user;
   static const struct { int test; const char *name; } tests[] = {
      { T_FRAG_LOOP, "loop" }, { T_PASSES, "passes" }, { T_POST, "post" }, { T_GEOM_DRAWS, "geometry64" } };
   unsigned long long chip = 0x44050001; /* report_chip_id() shows the real one */
   report_chip_id();
   for (int i = 0; i < count && i < 2; i++) {
      say("== التقاط: %s", drivers[i].name);
      PFN_vkGetInstanceProcAddr gipa = load_driver(&drivers[i]);
      if (!gipa) continue;
      set_driver_env(drivers[i].env, 1);
      ctx c;
      memset(&c, 0, sizeof(c));
      if (!setup(&c, gipa, scale)) {
         char report[1024];
         int slots = capture_hook(report, sizeof(report));
         say("  اعتراض ioctl: %d (%s )", slots, report);
         for (int t = 0; t < (int)(sizeof(tests) / sizeof(tests[0])); t++) {
            char path[512];
            snprintf(path, sizeof(path), "%s/%s-%s.rd", dir, i ? "turnip" : "qcom", tests[t].name);
            int err = 0;
            say("  … %s", tests[t].name); /* stays in the log if it crashes here */
            for (int w = 0; !err && w < 6; w++) { /* let the driver settle on its render mode */
               err = begin(&c);
               if (!err) {
                  record_test(&c, tests[t].test);
                  err = submit(&c, NULL);
               }
            }
            if (err || capture_start(path, chip)) {
               say("  %s: تعذّر", tests[t].name);
               continue;
            }
            if (!begin(&c)) {
               record_test(&c, tests[t].test);
               submit(&c, NULL);
            }
            capture_stop(report, sizeof(report));
            say("  %s: %s", tests[t].name, report);
         }
      }
      teardown(&c);
      set_driver_env(drivers[i].env, 0);
   }
}

void bench_inspect(const bench_driver *drivers, int count, float scale, bench_emit emit, void *user) {
   g_emit = emit;
   g_user = user;
   g_inspect = 1;
   VkExtensionProperties *first = NULL;
   uint32_t first_count = 0;
   for (int i = 0; i < count; i++) {
      say("== %s", drivers[i].name);
      PFN_vkGetInstanceProcAddr gipa = load_driver(&drivers[i]);
      if (!gipa) continue;
      ctx c;
      memset(&c, 0, sizeof(c));
      if (!setup(&c, gipa, scale)) {
         say("  عدد الإضافات: %u", c.ext_count);
         if (c.has_exec) {
            dump_pipeline(&c, c.alu, "compute", 1);
            dump_pipeline(&c, c.unrolled, "بلا حلقة", 1);
            dump_pipeline(&c, c.fill, "تعبئة", 0);
            dump_pipeline(&c, c.geom, "هندسة", 0);
         } else {
            say("  لا يدعم VK_KHR_pipeline_executable_properties");
         }
         if (i == 0) {
            first = c.ext;
            first_count = c.ext_count;
            c.ext = NULL;
         } else if (first) {
            list_missing("إضافات عنده وليست في الأول", c.ext, c.ext_count, first, first_count);
            list_missing("إضافات في الأول وليست عنده", first, first_count, c.ext, c.ext_count);
         }
      }
      teardown(&c);
   }
   free(first);
   g_inspect = 0;
   g_pipe_flags = 0;
}
