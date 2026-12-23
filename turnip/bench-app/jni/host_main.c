/* Runs the benchmark against the host Vulkan driver (lavapipe) to check the test code. */
#include <stdio.h>
#include "bench.h"
static void emit(const char *line, void *u) { (void)u; puts(line); fflush(stdout); }
int main(void) {
   bench_driver d[2] = { { "host A", NULL, NULL }, { "host B", NULL, NULL } };
   bench_run(d, 2, 2, 0, 0.125f, emit, NULL);
   return 0;
}
