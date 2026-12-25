#ifndef BENCH_H
#define BENCH_H
#define BENCH_MAX_DRIVERS 16
typedef struct {
   const char *name;
   const char *path; /* NULL = the phone's own Vulkan driver */
   const char *env;  /* "NAME=value" set while this driver runs, or NULL */
} bench_driver;
typedef void (*bench_emit)(const char *line, void *user);
/* scale: 1.0 on the phone; smaller values shrink the workload for host testing. */
void bench_run(const bench_driver *drivers, int count, int rounds, int pause_s,
               float scale, bench_emit emit, void *user);
/* Prints what each driver reports about itself: compiled shader statistics, the
 * compute shader's code when offered, and extensions compared with the first. */
void bench_inspect(const bench_driver *drivers, int count, float scale, bench_emit emit, void *user);
/* Records one submission of a few tests for the first two drivers into
 * dir/<driver>-<test>.rd, to be decoded with cffdump. */
void bench_capture(const bench_driver *drivers, int count, const char *dir, float scale, bench_emit emit,
                   void *user);
/* Runs mixed work on one driver for a while and reports errors, changed output,
 * slowdown and memory growth. */
void bench_soak(const bench_driver *driver, int seconds, float scale, bench_emit emit, void *user);
#endif
