/* Runs the benchmark against the host Vulkan driver (lavapipe) to check the test code. */
#include <stdio.h>
#include "bench.h"
static void emit(const char *line, void *u) { (void)u; puts(line); fflush(stdout); }
int main(int argc, char **argv) {
   (void)argv;
   bench_driver d[2] = { { "host A", NULL, NULL }, { "host B", NULL, NULL } };
   if (argc > 2) bench_soak(d, 65, 0.125f, emit, NULL);
   else if (argc > 1) bench_inspect(d, 2, 0.125f, emit, NULL);
   else bench_run(d, 2, 2, 0, 0.125f, emit, NULL);
   return 0;
}
