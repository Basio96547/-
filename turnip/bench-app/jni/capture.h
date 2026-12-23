/* Records what a Vulkan driver in this process sends to KGSL, in the .rd format
 * that Mesa's cffdump reads. No root: it only redirects the driver's own calls. */
#ifndef CAPTURE_H
#define CAPTURE_H
#include <stddef.h>

/* Redirects ioctl() in every loaded driver library. Returns the slots patched
 * and describes them in report. Safe to call again after loading a library. */
int capture_hook(char *report, size_t size);
/* Records the submissions made between these two calls into path. */
int capture_start(const char *path, unsigned long long chip_id);
void capture_stop(char *report, size_t size);
/* Counts this process's GPU buffers of 1 MB or more, window surfaces aside, and
 * how many of them are mapped cached and IO-coherent. 0 if KGSL is missing. */
int capture_count_cached(unsigned *cached, unsigned *total);
#endif
