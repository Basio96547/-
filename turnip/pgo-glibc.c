/* The NDK only ships Android builds of the clang profile runtime. These are the
 * two bionic symbols it needs to link into a desktop program. __sF backs
 * bionic's stderr and is only touched if the runtime reports an error. */
#include <errno.h>
int *__errno(void) { return &errno; }
char __sF[3][512];
