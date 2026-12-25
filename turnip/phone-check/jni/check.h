#ifndef CHECK_H
#define CHECK_H
#include "bench.h"
/* base is the screen width / 1440. The last line is "SCALE <75%> <50%>": time relative to 100%. */
void check_scale(float base, bench_emit emit, void *user);
#endif
