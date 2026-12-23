#define _GNU_SOURCE
#include "adreno830_driver.h"

#include <dlfcn.h>
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef int     (*pfn_negotiate_t)(uint32_t *pVersion);
typedef void   *(*pfn_get_inst_proc_t)(void *instance, const char *pName);
typedef void   *(*pfn_get_phys_proc_t)(void *instance, const char *pName);
typedef int32_t (*pfn_vk_create_device_t)(void *physicalDevice,
                                          const void *pCreateInfo,
                                          const void *pAllocator,
                                          void **pDevice);
typedef int32_t (*pfn_vk_enum_dev_ext_t)(void *physicalDevice,
                                         const char *pLayerName,
                                         uint32_t *pPropertyCount,
                                         void *pProperties);

static void                   *g_backend_handle    = NULL;
static pfn_negotiate_t         g_real_negotiate    = NULL;
static pfn_get_inst_proc_t     g_real_get_inst     = NULL;
static pfn_get_phys_proc_t     g_real_get_phys     = NULL;
static pfn_vk_create_device_t  g_real_create_dev   = NULL;
static pfn_vk_enum_dev_ext_t   g_real_enum_dev_ext = NULL;

static af_driver_config_t      g_active_cfg;
static af_runtime_stats_t      g_runtime_stats;
static af_icd_counters_t       g_counters;
static int                     g_initialized       = 0;
static pthread_mutex_t         g_init_lock         = PTHREAD_MUTEX_INITIALIZER;

static int af_log_enabled(void) {
    const char *v = getenv("AF_LOG");
    return (v && v[0] == '1');
}

AF_API const char *af_icd_active_backend_so(const af_driver_config_t *cfg) {
    if (!cfg) return "libvulkan_freedreno.so";
    switch (cfg->backend) {
        case AF_BACKEND_QUALCOMM_V800:
            return "vulkan.ad0830.so";
        case AF_BACKEND_HYBRID_ZINK:
            return "libvulkan_zink_ad830.so";
        case AF_BACKEND_TURNIP_A8XX:
        default:
            return "libvulkan_freedreno.so";
    }
}

AF_API void af_icd_get_counters(af_icd_counters_t *out) {
    if (!out) return;
    *out = g_counters;
}

AF_API int af_icd_apply_profile_env(const af_driver_config_t *cfg, af_diag_report_t *report) {
    if (!cfg) return -1;

    af_driver_config_t clean = *cfg;
    af_config_resolve_issues(&clean, report);
    g_active_cfg = clean;

    char tu_buf[256];
    char fd_buf[512];
    char ir3_buf[128];
    char num_buf[32];

    af_format_tu_debug(&clean, tu_buf, sizeof(tu_buf));
    af_format_fd_features(&clean, fd_buf, sizeof(fd_buf));
    af_format_ir3_debug(&clean, ir3_buf, sizeof(ir3_buf));

    setenv("ADRENO_FORGE_ACTIVE", "1", 1);
    setenv("AF_EXEC_MODE", "on_demand", 1);
    setenv("TU_DEBUG", tu_buf, 1);
    setenv("FD_DEV_FEATURES", fd_buf, 1);
    setenv("IR3_SHADER_DEBUG", ir3_buf, 1);
    setenv("TU_BREADCRUMBS", "0", 1);
    setenv("TU_CONCURRENT_BINNING", clean.concurrent_binning ? "1" : "0", 1);
    setenv("TU_LRZ_MODE", clean.lrz_enabled ? "full_fast_clear" : "disabled", 1);
    setenv("TU_UBWC_PROFILE", clean.ubwc_enabled ? "ubwc_v5" : "disabled", 1);
    snprintf(num_buf, sizeof(num_buf), "%uG", (unsigned)(clean.shader_cache_max_gb ? clean.shader_cache_max_gb : 4u));
    setenv("MESA_SHADER_CACHE_MAX_SIZE", num_buf, 1);
    setenv("MESA_GLTHREAD", "true", 1);

    /* Verified SM8750 CPU ISA (NO SVE!), walt governor & Oryon Phoenix L/M bounds */
    setenv("AF_CPU_ISA", AF_CPU_ISA_SAFE, 1);
    setenv("AF_CPU_HAS_SVE", "0", 1);
    setenv("AF_CPU_GOVERNOR", g_runtime_stats.probed_ok && g_runtime_stats.governor_live[0] != '\0' &&
           strcmp(g_runtime_stats.governor_live, "unknown") != 0
           ? g_runtime_stats.governor_live : AF_CPU_GOVERNOR, 1);
    snprintf(num_buf, sizeof(num_buf), "%u", (unsigned)AF_CPU_PRIME_MAX_MHZ);
    setenv("AF_PRIME_MAX_MHZ", num_buf, 1);
    snprintf(num_buf, sizeof(num_buf), "%u", (unsigned)AF_CPU_PERF_MAX_MHZ);
    setenv("AF_PERF_MAX_MHZ", num_buf, 1);

    /* Live runtime telemetry hints (when probed successfully) */
    if (g_runtime_stats.probed_ok) {
        snprintf(num_buf, sizeof(num_buf), "%u", (unsigned)g_runtime_stats.mem_available_mb);
        setenv("AF_LIVE_MEM_AVAIL_MB", num_buf, 1);
        snprintf(num_buf, sizeof(num_buf), "%.1f", (double)g_runtime_stats.thermal_c_live);
        setenv("AF_LIVE_THERMAL_C", num_buf, 1);
    }
    if (g_counters.detected_app[0] != '\0') {
        setenv("AF_DETECTED_APP", g_counters.detected_app, 1);
    }

    /* GPU GLES 3.2 reference, Memory/ZRAM & Storage hints */
    setenv("AF_GL_REF", "V@0800.64.8", 1);
    snprintf(num_buf, sizeof(num_buf), "%u", (unsigned)AF_RAM_TOTAL_GB);
    setenv("AF_MEM_TOTAL_GB", num_buf, 1);
    setenv("AF_ZRAM_ALGO", AF_ZRAM_ALGO, 1);
    setenv("AF_ZRAM_SAFE", clean.zram_safe_mode ? "1" : "0", 1);
    setenv("AF_STORAGE_FS", AF_STORAGE_FS, 1);

    /* Display (1440x3120 LTPO 10-120 Hz, HDR10/HLG/HDR10+) hints */
    char mode_buf[64];
    snprintf(mode_buf, sizeof(mode_buf), "%ux%u@%u",
             (unsigned)clean.render_width,
             (unsigned)clean.render_height,
             (unsigned)clean.target_refresh_hz);
    setenv("AF_DISPLAY_MODE", mode_buf, 1);
    setenv("AF_DISPLAY_FALLBACK_MODES", "1080x2340,720x1560", 1);
    setenv("AF_LTPO_RATES", AF_DISPLAY_LTPO_RATES, 1);
    setenv("AF_HDR_MODES", clean.hdr_enabled ? AF_DISPLAY_HDR_MODES : "SDR", 1);

    /* Audio (48 kHz / 144 frames / low-latency, no unprocessed source) hints */
    if (clean.audio_low_latency) {
        setenv("AAUDIO_SAMPLE_RATE", "48000", 1);
        setenv("AAUDIO_BUFFER_FRAMES", "144", 1);
        setenv("AF_AUDIO_LOW_LATENCY", "1", 1);
    } else {
        unsetenv("AAUDIO_SAMPLE_RATE");
        unsetenv("AAUDIO_BUFFER_FRAMES");
        setenv("AF_AUDIO_LOW_LATENCY", "0", 1);
    }
    setenv("AF_AUDIO_UNPROCESSED", "0", 1);

    /* Hardware video codec capability hints (emulator / wrapper integration) */
    setenv("AF_VIDEO_HW_DECODE", clean.hw_video_decode ? AF_VIDEO_HW_DECODE : "SW", 1);
    setenv("AF_VIDEO_HW_ENCODE", clean.hw_video_decode ? AF_VIDEO_HW_ENCODE : "SW", 1);

    /* Full 8-core Oryon Phoenix L+M CPU distribution + GPU render isolation */
    snprintf(num_buf, sizeof(num_buf), "%u", (unsigned)clean.physics_threads);
    setenv("CPU_PHYSICS_THREADS", num_buf, 1);
    setenv("OMP_NUM_THREADS", num_buf, 1);

    snprintf(num_buf, sizeof(num_buf), "0x%X", (unsigned)clean.physics_cpu_mask);
    setenv("CPU_PHYSICS_AFFINITY", num_buf, 1);
    setenv("CPU_ALL_CORES_BALANCE",
           (clean.physics_cpu_mask == AF_CPU_MASK_ALL && clean.physics_threads == AF_CPU_CORE_COUNT)
           ? "1" : "0", 1);
    setenv("GPU_RENDER_ISOLATION", clean.gpu_render_isolation ? "1" : "0", 1);

    /* Hexagon HTP NPU offload flags (QNN) */
    int npu_on = clean.npu_upscaling || clean.npu_frame_assist ||
                 clean.npu_shader_prefetch || clean.npu_audio_dsp || clean.npu_thermal_ai;
    setenv("QNN_HTP_ENABLE", npu_on ? "1" : "0", 1);
    setenv("QNN_UPSCALING", clean.npu_upscaling ? "1" : "0", 1);
    setenv("QNN_FRAME_ASSIST", clean.npu_frame_assist ? "1" : "0", 1);
    setenv("QNN_SHADER_PREFETCH", clean.npu_shader_prefetch ? "1" : "0", 1);
    setenv("QNN_AUDIO_DSP", clean.npu_audio_dsp ? "1" : "0", 1);
    setenv("QNN_THERMAL_AI", clean.npu_thermal_ai ? "1" : "0", 1);

    if (clean.dxvk_active) {
        setenv("DXVK_ASYNC", "1", 1);
        setenv("DXVK_STATE_CACHE", "1", 1);
        setenv("DXVK_CONFIG", "dxvk.numCompilerThreads=8;d3d11.invariantPosition=True", 1);
    } else {
        unsetenv("DXVK_ASYNC");
        unsetenv("DXVK_STATE_CACHE");
        unsetenv("DXVK_CONFIG");
    }

    return 0;
}

AF_API int af_icd_load_config_file(const char *path, af_driver_config_t *cfg) {
    if (!path || !cfg) return -1;
    FILE *fp = fopen(path, "r");
    if (!fp) return -2;

    char line[256];
    int applied = 0;
    while (fgets(line, sizeof(line), fp)) {
        char *p = line;
        while (*p == ' ' || *p == '\t') p++;
        if (*p == '\0' || *p == '\n' || *p == '#') continue;

        char *eq = strchr(p, '=');
        if (!eq) continue;
        *eq = '\0';
        char *val = eq + 1;
        size_t vl = strlen(val);
        while (vl > 0 && (val[vl - 1] == '\n' || val[vl - 1] == '\r' || val[vl - 1] == ' ' || val[vl - 1] == '\t')) {
            val[--vl] = '\0';
        }

        if (strcmp(p, "backend") == 0) {
            if (strcmp(val, "qualcomm") == 0) cfg->backend = AF_BACKEND_QUALCOMM_V800;
            else if (strcmp(val, "zink") == 0) cfg->backend = AF_BACKEND_HYBRID_ZINK;
            else cfg->backend = AF_BACKEND_TURNIP_A8XX;
            applied++;
        } else if (strcmp(p, "cooling") == 0) {
            if (strcmp(val, "tec") == 0) cfg->cooling = AF_COOLING_TEC;
            else if (strcmp(val, "fan") == 0 || strcmp(val, "air_fan") == 0) cfg->cooling = AF_COOLING_AIR_FAN;
            else cfg->cooling = AF_COOLING_PASSIVE;
            applied++;
        } else if (strcmp(p, "max_clk") == 0) {
            cfg->gpu_max_clk_mhz = (uint32_t)strtoul(val, NULL, 10);
            applied++;
        } else if (strcmp(p, "min_clk") == 0) {
            cfg->gpu_min_clk_mhz = (uint32_t)strtoul(val, NULL, 10);
            applied++;
        } else if (strcmp(p, "tdp") == 0) {
            cfg->tdp_limit_watts = strtof(val, NULL);
            applied++;
        } else if (strcmp(p, "physics_mask") == 0) {
            cfg->physics_cpu_mask = (uint32_t)strtoul(val, NULL, 0);
            applied++;
        } else if (strcmp(p, "physics_threads") == 0) {
            cfg->physics_threads = (uint8_t)strtoul(val, NULL, 10);
            applied++;
        } else if (strcmp(p, "npu") == 0) {
            uint8_t en = (uint8_t)(strcmp(val, "0") != 0);
            cfg->npu_upscaling = en;
            cfg->npu_frame_assist = en;
            cfg->npu_shader_prefetch = en;
            cfg->npu_audio_dsp = en;
            cfg->npu_thermal_ai = en;
            applied++;
        } else if (strcmp(p, "dxvk") == 0) {
            cfg->dxvk_active = (uint8_t)(strcmp(val, "0") != 0);
            applied++;
        } else if (strcmp(p, "cache_gb") == 0) {
            cfg->shader_cache_max_gb = (uint32_t)strtoul(val, NULL, 10);
            applied++;
        } else if (strcmp(p, "zram_safe") == 0) {
            cfg->zram_safe_mode = (uint8_t)(strcmp(val, "0") != 0);
            applied++;
        } else if (strcmp(p, "render_res") == 0) {
            unsigned rw = 0, rh = 0;
            if (sscanf(val, "%ux%u", &rw, &rh) == 2) {
                cfg->render_width = rw;
                cfg->render_height = rh;
                applied++;
            }
        } else if (strcmp(p, "refresh_hz") == 0) {
            cfg->target_refresh_hz = (uint32_t)strtoul(val, NULL, 10);
            applied++;
        } else if (strcmp(p, "hdr") == 0) {
            cfg->hdr_enabled = (uint8_t)(strcmp(val, "0") != 0);
            applied++;
        } else if (strcmp(p, "audio_ll") == 0) {
            cfg->audio_low_latency = (uint8_t)(strcmp(val, "0") != 0);
            applied++;
        } else if (strcmp(p, "hw_video") == 0) {
            cfg->hw_video_decode = (uint8_t)(strcmp(val, "0") != 0);
            applied++;
        }
    }

    fclose(fp);
    return applied;
}

/* ---- Active Vulkan Call Interception Wrappers ---- */
static int32_t af_wrapped_vkCreateDevice(void *physicalDevice,
                                         const void *pCreateInfo,
                                         const void *pAllocator,
                                         void **pDevice) {
    g_counters.create_device_calls++;

    /* Opt-in full 8-core Oryon affinity binding when device initializes */
    const char *auto_aff = getenv("AF_AUTO_AFFINITY");
    if (auto_aff && auto_aff[0] == '1') {
        af_sched_apply_affinity_mask(g_active_cfg.physics_cpu_mask);
    }

    if (af_log_enabled()) {
        fprintf(stderr,
                "[AdrenoForge] vkCreateDevice #%u app=%s backend=%s mask=0x%X cache=%uG\n",
                (unsigned)g_counters.create_device_calls,
                g_counters.detected_app,
                g_counters.loaded_backend_so[0] ? g_counters.loaded_backend_so : "none",
                (unsigned)g_active_cfg.physics_cpu_mask,
                (unsigned)g_active_cfg.shader_cache_max_gb);
    }

    if (g_real_create_dev) {
        return g_real_create_dev(physicalDevice, pCreateInfo, pAllocator, pDevice);
    }
    return -3; /* VK_ERROR_INITIALIZATION_FAILED */
}

static int32_t af_wrapped_vkEnumerateDeviceExtensionProperties(void *physicalDevice,
                                                               const char *pLayerName,
                                                               uint32_t *pPropertyCount,
                                                               void *pProperties) {
    g_counters.enum_dev_ext_calls++;
    if (!g_real_enum_dev_ext) {
        return -3; /* VK_ERROR_INITIALIZATION_FAILED */
    }
    int32_t rc = g_real_enum_dev_ext(physicalDevice, pLayerName, pPropertyCount, pProperties);
    if (rc == 0 && pPropertyCount) {
        g_counters.last_dev_ext_count = *pPropertyCount;
    }
    return rc;
}

static void af_icd_ensure_init(void) {
    pthread_mutex_lock(&g_init_lock);
    if (g_initialized) {
        pthread_mutex_unlock(&g_init_lock);
        return;
    }
    g_initialized = 1;
    memset(&g_counters, 0, sizeof(g_counters));

    af_config_init_default(&g_active_cfg);

    /* 1. Live runtime hardware probe only when enabled (on-demand) */
    af_diag_report_t report;
    memset(&report, 0, sizeof(report));
    const char *dyn_probe = getenv("AF_DYNAMIC_PROBE");
    if (!dyn_probe || dyn_probe[0] != '0') {
        if (af_device_probe_runtime(&g_runtime_stats) == 0) {
            af_config_adapt_runtime(&g_active_cfg, &g_runtime_stats, &report);
        }
    }

    /* 2. Automatic emulator / process detection */
    char cmdline[256];
    const char *app_override = getenv("AF_FORCE_APP");
    const char *probe_name = NULL;
    if (app_override && app_override[0] != '\0') {
        probe_name = app_override;
    } else if (af_read_self_cmdline(cmdline, sizeof(cmdline)) == 0) {
        probe_name = cmdline;
    }
    char matched_label[48];
    af_app_profile_t app = af_detect_app_profile(probe_name, matched_label, sizeof(matched_label));
    snprintf(g_counters.detected_app, sizeof(g_counters.detected_app), "%s", matched_label);
    af_config_apply_app_profile(&g_active_cfg, app, &report);

    /* 3. Load optional user config overrides (user settings always win) */
    const char *cfg_path = getenv("AF_CONFIG_PATH");
    if (cfg_path && cfg_path[0] != '\0') {
        af_icd_load_config_file(cfg_path, &g_active_cfg);
    } else {
        af_icd_load_config_file("/data/local/tmp/adrenoforge.conf", &g_active_cfg);
    }

    /* 4. Optional real-time NSP folder scan to merge all game flags */
    const char *nsp_dir = getenv("AF_NSP_DIR");
    if (nsp_dir && nsp_dir[0] != '\0') {
        af_nsp_info_t scanned[32];
        int count = af_nsp_scan_directory(nsp_dir, &g_active_cfg, scanned, 32);
        (void)count;
    }

    /* 5. Sanitize conflicts & export environment variables */
    af_icd_apply_profile_env(&g_active_cfg, &report);

    /* 6. Resolve directory containing this .so so AdrenoTools sideloaded Turnip is found */
    char self_dir[512];
    self_dir[0] = '\0';
    Dl_info info;
    if (dladdr((void *)af_icd_ensure_init, &info) && info.dli_fname) {
        strncpy(self_dir, info.dli_fname, sizeof(self_dir) - 1);
        self_dir[sizeof(self_dir) - 1] = '\0';
        char *slash = strrchr(self_dir, '/');
        if (slash) *slash = '\0';
        else self_dir[0] = '\0';
    }

    /* 7. Chain to the underlying real Vulkan ICD on Android if available */
    const char *override_so = getenv("AF_CHAIN_ICD_SO");
    const char *names[4];
    int n = 0;
    if (override_so && override_so[0] != '\0') names[n++] = override_so;
    names[n++] = af_icd_active_backend_so(&g_active_cfg);
    names[n++] = "libvulkan_freedreno.so";
    names[n++] = "vulkan.ad0830.so";

    char full_path[640];
    for (int i = 0; i < n && !g_backend_handle; ++i) {
        if (self_dir[0] != '\0' && names[i][0] != '/') {
            snprintf(full_path, sizeof(full_path), "%s/%s", self_dir, names[i]);
            g_backend_handle = dlopen(full_path, RTLD_NOW | RTLD_LOCAL);
            if (g_backend_handle) {
                snprintf(g_counters.loaded_backend_so, sizeof(g_counters.loaded_backend_so), "%s", names[i]);
            }
        }
        if (!g_backend_handle) {
            g_backend_handle = dlopen(names[i], RTLD_NOW | RTLD_LOCAL);
            if (g_backend_handle) {
                snprintf(g_counters.loaded_backend_so, sizeof(g_counters.loaded_backend_so), "%s", names[i]);
            }
        }
    }

    if (g_backend_handle) {
        g_counters.backend_loaded = 1;
        g_real_negotiate = (pfn_negotiate_t)dlsym(g_backend_handle, "vk_icdNegotiateLoaderICDInterfaceVersion");
        g_real_get_inst  = (pfn_get_inst_proc_t)dlsym(g_backend_handle, "vk_icdGetInstanceProcAddr");
        g_real_get_phys  = (pfn_get_phys_proc_t)dlsym(g_backend_handle, "vk_icdGetPhysicalDeviceProcAddr");
    }

    if (af_log_enabled()) {
        fprintf(stderr,
                "[AdrenoForge] lazy-init app=%s (%s) liveMem=%uMB temp=%.1fC backend=%s\n",
                g_counters.detected_app,
                af_app_profile_name(app),
                (unsigned)g_runtime_stats.mem_available_mb,
                (double)g_runtime_stats.thermal_c_live,
                g_counters.backend_loaded ? g_counters.loaded_backend_so : "none");
    }
    pthread_mutex_unlock(&g_init_lock);
}

AF_API void af_icd_reinit(void) {
    pthread_mutex_lock(&g_init_lock);
    if (g_backend_handle) {
        dlclose(g_backend_handle);
        g_backend_handle = NULL;
    }
    g_real_negotiate = NULL;
    g_real_get_inst = NULL;
    g_real_get_phys = NULL;
    g_real_create_dev = NULL;
    g_real_enum_dev_ext = NULL;
    g_initialized = 0;
    pthread_mutex_unlock(&g_init_lock);
    af_icd_ensure_init();
}

/* Strictly lazy on-demand: do zero I/O or dlopen at library load time. */
__attribute__((destructor))
static void af_icd_on_unload(void) {
    pthread_mutex_lock(&g_init_lock);
    if (g_backend_handle) {
        dlclose(g_backend_handle);
        g_backend_handle = NULL;
    }
    g_initialized = 0;
    pthread_mutex_unlock(&g_init_lock);
}

AF_API int vk_icdNegotiateLoaderICDInterfaceVersion(uint32_t *pVersion) {
    af_icd_ensure_init();
    g_counters.negotiate_calls++;
    if (!pVersion) return -3; /* VK_ERROR_INITIALIZATION_FAILED */
    if (g_real_negotiate) {
        return g_real_negotiate(pVersion);
    }
    if (*pVersion > 5u) *pVersion = 5u;
    return 0; /* VK_SUCCESS */
}

AF_API void *vk_icdGetInstanceProcAddr(void *instance, const char *pName) {
    af_icd_ensure_init();
    g_counters.get_inst_proc_calls++;
    if (!pName) return NULL;

    /* Ensure recursive vkGetInstanceProcAddr calls stay routed through this wrapper */
    if (strcmp(pName, "vkGetInstanceProcAddr") == 0) {
        return (void *)vk_icdGetInstanceProcAddr;
    }
    if (!g_real_get_inst) return NULL;

    void *real_fn = g_real_get_inst(instance, pName);
    if (!real_fn) return NULL;

    if (strcmp(pName, "vkCreateDevice") == 0) {
        g_real_create_dev = (pfn_vk_create_device_t)real_fn;
        return (void *)af_wrapped_vkCreateDevice;
    }
    if (strcmp(pName, "vkEnumerateDeviceExtensionProperties") == 0) {
        g_real_enum_dev_ext = (pfn_vk_enum_dev_ext_t)real_fn;
        return (void *)af_wrapped_vkEnumerateDeviceExtensionProperties;
    }
    return real_fn;
}

AF_API void *vk_icdGetPhysicalDeviceProcAddr(void *instance, const char *pName) {
    af_icd_ensure_init();
    g_counters.get_phys_proc_calls++;
    if (g_real_get_phys) {
        return g_real_get_phys(instance, pName);
    }
    return NULL;
}
