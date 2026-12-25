#define _GNU_SOURCE
#include <elf.h>
#include <errno.h>
#include <fcntl.h>
#include <inttypes.h>
#include <link.h>
#include <pthread.h>
#include <stdarg.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/ioctl.h>
#include <sys/mman.h>
#include <unistd.h>

#include <linux/types.h>
#ifndef __user
#define __user /* a kernel annotation; the Android headers already drop it */
#endif
#include "msm_kgsl.h"
#include "capture.h"

/* Section types of the .rd format (freedreno/common/redump.h). */
enum { RD_CMD = 2, RD_GPUADDR = 3, RD_CMDSTREAM_ADDR = 6, RD_BUFFER_CONTENTS = 12, RD_CHIP_ID = 14 };

#define MAX_BUFFER (8u << 20) /* larger objects are images, not commands or shaders */
#define MAX_ID 8192
#define MAX_SUBMITS 4

static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;
static int out = -1;
static FILE *list; /* what was found for each object, next to the capture */
static struct {
   unsigned submits, ibs, buffers, large, unreadable;
   int info_error;
   unsigned long long bytes;
   unsigned seen[256]; /* calls per KGSL ioctl number */
} stats;

/* write() rather than stdio: if a mapping cannot be read the kernel returns
 * EFAULT instead of the process crashing, and the section is taken back. */
static int section(uint32_t type, const void *data, uint32_t size) {
   uint32_t head[2] = { type, size };
   off_t at = lseek(out, 0, SEEK_CUR);
   const char *p = data;
   size_t left = size;
   if (write(out, head, sizeof(head)) != sizeof(head)) left = size + 1;
   while (left && left <= size) {
      ssize_t n = write(out, p, left);
      if (n <= 0) break;
      p += n;
      left -= (size_t)n;
   }
   if (!left) return 0;
   if (at >= 0 && !ftruncate(out, at)) lseek(out, at, SEEK_SET);
   return -1;
}

static void address_section(uint32_t type, uint64_t addr, uint32_t size) {
   uint32_t v[3] = { (uint32_t)addr, size, (uint32_t)(addr >> 32) };
   section(type, v, sizeof(v));
}

/* Whether [addr, addr+size) is readable memory of this process. */
static int is_mapped(uint64_t addr, uint64_t size) {
   FILE *maps = fopen("/proc/self/maps", "r");
   if (!maps) return 0;
   char line[512], perms[8];
   uint64_t start, end, upto = addr;
   while (upto < addr + size && fgets(line, sizeof(line), maps))
      if (sscanf(line, "%" SCNx64 "-%" SCNx64 " %7s", &start, &end, perms) == 3 && perms[0] == 'r' &&
          start <= upto && end > upto)
         upto = end;
   fclose(maps);
   return upto >= addr + size;
}

int capture_count_cached(unsigned *cached, unsigned *total) {
   *cached = *total = 0;
   int fd = open("/dev/kgsl-3d0", O_RDWR | O_CLOEXEC);
   if (fd < 0) return 0;
   for (unsigned id = 1; id < MAX_ID; id++) {
      struct kgsl_gpuobj_info info = { .id = id };
      if (ioctl(fd, IOCTL_KGSL_GPUOBJ_INFO, &info) || info.size < 1 << 20 ||
          (info.flags & KGSL_MEMTYPE_MASK) >> KGSL_MEMTYPE_SHIFT == KGSL_MEMTYPE_SURFACE)
         continue;
      ++*total;
      if (info.flags & KGSL_MEMFLAGS_IOCOHERENT) ++*cached;
   }
   close(fd);
   return 1;
}

/* Writes every buffer object the process owns. /proc/self/maps does not tell
 * which object a mapping is (KGSL clears the offset after mmap), so ask for the
 * objects by id and map each one a second time. SVM objects refuse that, but
 * their CPU address is their GPU address. */
static void dump_buffers(int fd) {
   long page = sysconf(_SC_PAGESIZE);
   for (unsigned id = 1; id < MAX_ID; id++) {
      struct kgsl_gpuobj_info info = { .id = id };
      if (ioctl(fd, IOCTL_KGSL_GPUOBJ_INFO, &info)) {
         if (errno != EINVAL && errno != ENOENT && !stats.info_error) stats.info_error = errno;
         continue;
      }
      const char *how = "mmap";
      void *map = MAP_FAILED;
      const void *data = NULL;
      int error = 0;
      if (!info.gpuaddr || !info.size || !info.va_len) {
         how = "no-address";
      } else if (info.size > MAX_BUFFER) {
         how = "large";
         stats.large++;
      } else if (info.flags & KGSL_MEMFLAGS_USE_CPU_MAP) {
         how = "svm";
         if (is_mapped(info.gpuaddr, info.size)) data = (const void *)(uintptr_t)info.gpuaddr;
         else stats.unreadable++;
      } else {
         map = mmap(NULL, info.size, PROT_READ, MAP_SHARED, fd, (off_t)id * page);
         if (map == MAP_FAILED) {
            error = errno;
            stats.unreadable++;
         } else {
            data = map;
         }
      }
      if (data) {
         off_t at = lseek(out, 0, SEEK_CUR);
         address_section(RD_GPUADDR, info.gpuaddr, (uint32_t)info.size);
         if (section(RD_BUFFER_CONTENTS, data, (uint32_t)info.size)) {
            error = errno;
            stats.unreadable++;
            if (at >= 0 && !ftruncate(out, at)) lseek(out, at, SEEK_SET);
         } else {
            stats.buffers++;
            stats.bytes += info.size;
         }
      }
      if (map != MAP_FAILED) munmap(map, info.size);
      if (list && stats.submits == 1)
         fprintf(list, "id %u gpu %llx size %llu flags %llx %s error %d\n", id, (unsigned long long)info.gpuaddr,
                 (unsigned long long)info.size, (unsigned long long)info.flags, how, error);
   }
}

static void record(int fd, unsigned long request, void *arg) {
   if (((request >> 8) & 0xff) != KGSL_IOC_TYPE) return;
   stats.seen[request & 0xff]++;
   if (out < 0 || stats.submits >= MAX_SUBMITS) return;
   if ((request & 0xff) == (IOCTL_KGSL_GPU_COMMAND & 0xff)) {
      const struct kgsl_gpu_command *cmd = arg;
      stats.submits++;
      dump_buffers(fd);
      const char *list = (const char *)(uintptr_t)cmd->cmdlist;
      for (unsigned i = 0; i < cmd->numcmds; i++) {
         const struct kgsl_command_object *o = (const void *)(list + (size_t)i * cmd->cmdsize);
         if (!(o->flags & (KGSL_CMDLIST_IB | KGSL_CMDLIST_CTXTSWITCH_PREAMBLE))) continue;
         address_section(RD_CMDSTREAM_ADDR, o->gpuaddr + o->offset, (uint32_t)(o->size / 4));
         stats.ibs++;
      }
   } else if ((request & 0xff) == (IOCTL_KGSL_SUBMIT_COMMANDS & 0xff)) {
      const struct kgsl_submit_commands *cmd = arg;
      stats.submits++;
      dump_buffers(fd);
      for (unsigned i = 0; i < cmd->numcmds; i++) {
         address_section(RD_CMDSTREAM_ADDR, cmd->cmdlist[i].gpuaddr, (uint32_t)cmd->cmdlist[i].sizedwords);
         stats.ibs++;
      }
   }
}

static int hooked_ioctl(int fd, unsigned long request, ...) {
   va_list ap;
   va_start(ap, request);
   void *arg = va_arg(ap, void *);
   va_end(ap);
   /* bionic declares the request as int; keep its 32 bits only */
   request = (uint32_t)request;
   pthread_mutex_lock(&lock);
   int saved = errno;
   record(fd, request, arg);
   errno = saved;
   pthread_mutex_unlock(&lock);
   return ioctl(fd, request, arg);
}

struct hook_report {
   char *text;
   size_t size;
   int slots;
};

static int hook_library(struct dl_phdr_info *lib, size_t unused, void *user) {
   (void)unused;
   struct hook_report *r = user;
   const char *name = lib->dlpi_name ? lib->dlpi_name : "";
   const char *base = strrchr(name, '/');
   base = base ? base + 1 : name;
   if (!strstr(base, "gsl") && !strstr(base, "adreno") && !strstr(base, "freedreno")) return 0;

   const ElfW(Dyn) *dyn = NULL;
   for (int i = 0; i < lib->dlpi_phnum; i++)
      if (lib->dlpi_phdr[i].p_type == PT_DYNAMIC)
         dyn = (const void *)(lib->dlpi_addr + lib->dlpi_phdr[i].p_vaddr);
   if (!dyn) return 0;

   uintptr_t symtab = 0, strtab = 0, rel[2] = { 0, 0 };
   size_t rel_size[2] = { 0, 0 };
   for (; dyn->d_tag != DT_NULL; dyn++) {
      /* some loaders relocate these pointers in place, bionic does not */
      uintptr_t p = dyn->d_un.d_ptr < lib->dlpi_addr ? lib->dlpi_addr + dyn->d_un.d_ptr : dyn->d_un.d_ptr;
      if (dyn->d_tag == DT_SYMTAB) symtab = p;
      else if (dyn->d_tag == DT_STRTAB) strtab = p;
      else if (dyn->d_tag == DT_JMPREL) rel[0] = p;
      else if (dyn->d_tag == DT_PLTRELSZ) rel_size[0] = dyn->d_un.d_val;
      else if (dyn->d_tag == DT_RELA) rel[1] = p;
      else if (dyn->d_tag == DT_RELASZ) rel_size[1] = dyn->d_un.d_val;
   }
   if (!symtab || !strtab) return 0;

   int found = 0;
   uintptr_t page = (uintptr_t)sysconf(_SC_PAGESIZE);
   for (int t = 0; t < 2; t++) {
      const ElfW(Rela) *rela = (const void *)rel[t];
      for (size_t i = 0; rela && i < rel_size[t] / sizeof(*rela); i++) {
         size_t sym = ELF64_R_SYM(rela[i].r_info);
         if (!sym) continue;
         const ElfW(Sym) *s = (const ElfW(Sym) *)symtab + sym;
         if (strcmp((const char *)strtab + s->st_name, "ioctl")) continue;
         uintptr_t slot = lib->dlpi_addr + rela[i].r_offset;
         /* left writable: the page may also hold data the library writes */
         if (mprotect((void *)(slot & ~(page - 1)), page, PROT_READ | PROT_WRITE)) continue;
         *(void **)slot = (void *)hooked_ioctl;
         found++;
      }
   }
   size_t n = strlen(r->text);
   snprintf(r->text + n, r->size - n, " %s:%d", base, found);
   r->slots += found;
   return 0;
}

int capture_hook(char *report, size_t size) {
   struct hook_report r = { report, size, 0 };
   report[0] = 0;
   dl_iterate_phdr(hook_library, &r);
   return r.slots;
}

int capture_start(const char *path, unsigned long long chip_id) {
   pthread_mutex_lock(&lock);
   memset(&stats, 0, sizeof(stats));
   out = open(path, O_WRONLY | O_CREAT | O_TRUNC, 0600);
   if (out >= 0) {
      char name[600];
      snprintf(name, sizeof(name), "%s.txt", path);
      list = fopen(name, "w");
      uint64_t id = chip_id;
      section(RD_CHIP_ID, &id, sizeof(id));
      section(RD_CMD, "bench", 6);
   }
   pthread_mutex_unlock(&lock);
   return out >= 0 ? 0 : -1;
}

void capture_stop(char *report, size_t size) {
   pthread_mutex_lock(&lock);
   if (out >= 0) close(out);
   out = -1;
   if (list) fclose(list);
   list = NULL;
   int n = snprintf(report, size, "إرسالات %u، قوائم أوامر %u، مخازن %u (%llu KB)، كبيرة %u، غير مقروءة %u، خطأ %d | ioctl:",
                    stats.submits, stats.ibs, stats.buffers, stats.bytes >> 10, stats.large, stats.unreadable,
                    stats.info_error);
   for (int i = 0; i < 256 && n > 0 && (size_t)n < size; i++)
      if (stats.seen[i]) n += snprintf(report + n, size - n, " %02x×%u", i, stats.seen[i]);
   pthread_mutex_unlock(&lock);
}
