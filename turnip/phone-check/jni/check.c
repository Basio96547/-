/* Native half of the phone check. It includes the test app's benchmark as
 * source, so both apps measure with the same code. */
#include "../../bench-app/jni/bench.c"
#include "check.h"

/* Frame time at three resolutions with the same geometry, on the phone's driver. */
void check_scale(float base, bench_emit emit, void *user) {
   static const float scales[] = { 1.0f, 0.75f, 0.5f };
   static const int tests[] = { T_TEX, T_FILL, T_POST, T_GEOM_DRAWS };
   enum { N = sizeof(tests) / sizeof(tests[0]) };
   double ms[3][N] = { { 0 } }, sum[3] = { 0 };
   g_emit = emit;
   g_user = user;
   bench_driver d = { "phone", NULL, NULL };
   PFN_vkGetInstanceProcAddr gipa = load_driver(&d);
   if (!gipa) return;
   for (int s = 0; s < 3; s++) {
      ctx c;
      memset(&c, 0, sizeof(c));
      int err = setup(&c, gipa, base * scales[s]);
      c.tris = (uint32_t)(200000 * base);
      if (!err) say("  … %ux%u", c.width, c.height);
      for (int t = 0; !err && t < N; t++) {
         double v[SAMPLES], start = now_ms();
         for (int i = 0, n = 0; !err && n < SAMPLES; i++) {
            double one = 0;
            err = begin(&c);
            if (!err) {
               record_test(&c, tests[t]);
               err = submit(&c, &one);
            }
            if (i >= 10 && now_ms() - start >= WARMUP_MS) v[n++] = one;
         }
         if (!err) ms[s][t] = median_of(v, SAMPLES);
      }
      teardown(&c);
      if (err) { say("  فشل القياس عند %.0f%%", scales[s] * 100); return; }
   }
   for (int t = 0; t < N; t++) {
      say("  %s: 100%% = %.2f، 75%% = %.2f، 50%% = %.2f ms", test_name[tests[t]], ms[0][t], ms[1][t], ms[2][t]);
      for (int s = 0; s < 3; s++) sum[s] += ms[s][t];
   }
   say("SCALE %.3f %.3f", sum[1] / sum[0], sum[2] / sum[0]);
}
