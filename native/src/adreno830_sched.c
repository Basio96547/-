#define _GNU_SOURCE
#include "adreno830_driver.h"

#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#if defined(__linux__) || defined(__ANDROID__)
#include <sched.h>
#include <unistd.h>
#endif

static void append_note(af_diag_report_t *report, const char *msg) {
    if (!report || !msg) return;
    size_t cur = strlen(report->summary);
    size_t rem = sizeof(report->summary) - cur - 1;
    if (rem == 0) return;
    if (cur > 0 && rem > 3) {
        strncat(report->summary, " | ", rem);
        cur = strlen(report->summary);
        rem = sizeof(report->summary) - cur - 1;
    }
    strncat(report->summary, msg, rem);
    report->issues_fixed++;
}

static void append_token(char *out, size_t out_len, const char *tok, char sep) {
    size_t cur = strlen(out);
    if (cur >= out_len - 1) return;
    if (cur > 0) {
        out[cur++] = sep;
        out[cur] = '\0';
    }
    strncat(out, tok, out_len - cur - 1);
}

static int read_text_file_line(const char *path, char *out, size_t out_len) {
    if (!path || !out || out_len < 2) return -1;
    FILE *fp = fopen(path, "r");
    if (!fp) return -1;
    if (!fgets(out, (int)out_len, fp)) {
        fclose(fp);
        return -1;
    }
    fclose(fp);
    size_t len = strlen(out);
    while (len > 0 && (out[len - 1] == '\n' || out[len - 1] == '\r' || out[len - 1] == ' ' || out[len - 1] == '\t')) {
        out[--len] = '\0';
    }
    return 0;
}

static int str_contains_ci(const char *haystack, const char *needle) {
    if (!haystack || !needle || !needle[0]) return 0;
    size_t nlen = strlen(needle);
    for (const char *p = haystack; *p; ++p) {
        size_t i = 0;
        while (i < nlen && p[i] && tolower((unsigned char)p[i]) == tolower((unsigned char)needle[i])) {
            i++;
        }
        if (i == nlen) return 1;
    }
    return 0;
}

AF_API const char *af_app_profile_name(af_app_profile_t app) {
    switch (app) {
        case AF_APP_SWITCH_EMU:  return "switch_emulator";
        case AF_APP_WINLATOR_PC: return "winlator_pc";
        case AF_APP_RETRO_GL_VK: return "retro_gl_vk";
        case AF_APP_GENERIC:
        default:                 return "generic";
    }
}

AF_API int af_read_self_cmdline(char *out, size_t out_len) {
    if (!out || out_len < 2) return -1;
    out[0] = '\0';
#if defined(__linux__) || defined(__ANDROID__)
    FILE *fp = fopen("/proc/self/cmdline", "r");
    if (!fp) return -1;
    size_t n = fread(out, 1, out_len - 1, fp);
    fclose(fp);
    if (n == 0) return -1;
    out[n] = '\0';
    /* Replace NUL separators in cmdline with spaces so full argv[0] + pkg match works */
    for (size_t i = 0; i < n; ++i) {
        if (out[i] == '\0') {
            if (i + 1 < n && out[i + 1] != '\0') out[i] = ' ';
            else break;
        }
    }
    return 0;
#else
    return -1;
#endif
}

AF_API af_app_profile_t af_detect_app_profile(const char *proc_name,
                                              char *matched_label,
                                              size_t label_len) {
    if (matched_label && label_len > 0) matched_label[0] = '\0';
    if (!proc_name || !proc_name[0]) {
        if (matched_label && label_len > 0) snprintf(matched_label, label_len, "generic");
        return AF_APP_GENERIC;
    }

    static const char *const k_switch[] = {
        "eden", "yuzu", "sudachi", "citron", "skyline", "strato", "ryujinx", "kenji", "uzuy"
    };
    for (size_t i = 0; i < sizeof(k_switch) / sizeof(k_switch[0]); ++i) {
        if (str_contains_ci(proc_name, k_switch[i])) {
            if (matched_label && label_len > 0) snprintf(matched_label, label_len, "%s", k_switch[i]);
            return AF_APP_SWITCH_EMU;
        }
    }

    static const char *const k_winlator[] = {
        "winlator", "box64", "mobox", "micewine", "gamehub", "horizon", "exagear"
    };
    for (size_t i = 0; i < sizeof(k_winlator) / sizeof(k_winlator[0]); ++i) {
        if (str_contains_ci(proc_name, k_winlator[i])) {
            if (matched_label && label_len > 0) snprintf(matched_label, label_len, "%s", k_winlator[i]);
            return AF_APP_WINLATOR_PC;
        }
    }

    static const char *const k_retro[] = {
        "dolphin", "ppsspp", "nethersx2", "aethersx2", "duckstation", "vita3k", "retroarch", "azahar", "lime3ds"
    };
    for (size_t i = 0; i < sizeof(k_retro) / sizeof(k_retro[0]); ++i) {
        if (str_contains_ci(proc_name, k_retro[i])) {
            if (matched_label && label_len > 0) snprintf(matched_label, label_len, "%s", k_retro[i]);
            return AF_APP_RETRO_GL_VK;
        }
    }

    if (matched_label && label_len > 0) snprintf(matched_label, label_len, "generic");
    return AF_APP_GENERIC;
}

AF_API int af_config_apply_app_profile(af_driver_config_t *cfg,
                                       af_app_profile_t app,
                                       af_diag_report_t *report) {
    if (!cfg) return -1;
    switch (app) {
        case AF_APP_SWITCH_EMU:
            cfg->dxvk_active = 0;
            cfg->tu_flags |= AF_TU_GMEM | AF_TU_NOCONFORM | AF_TU_DYNAMIC | AF_TU_HIPRIO | AF_TU_UNALIGNED_STORE;
            cfg->fd_features |= AF_FD_ASTC_DECODE | AF_FD_LRZ_DIR_TRACK | AF_FD_FS_TEX_PREFETCH;
            cfg->render_width = AF_DISPLAY_GAME_W;
            cfg->render_height = AF_DISPLAY_GAME_H;
            cfg->target_refresh_hz = 60;
            if (cfg->gpu_max_clk_mhz < 980) cfg->gpu_max_clk_mhz = 980;
            append_note(report, "Applied Switch emulator profile (ASTC+unaligned_store+60Hz)");
            return 0;

        case AF_APP_WINLATOR_PC:
            cfg->dxvk_active = 1;
            cfg->tu_flags |= AF_TU_GMEM | AF_TU_NOCONFORM | AF_TU_DYNAMIC | AF_TU_HIPRIO | AF_TU_FORCECBUF;
            cfg->vk_extensions |= AF_EXT_DESCRIPTOR_BUFFER | AF_EXT_GPL | AF_EXT_ROBUSTNESS2;
            cfg->render_width = AF_DISPLAY_GAME_W;
            cfg->render_height = AF_DISPLAY_GAME_H;
            cfg->target_refresh_hz = 60;
            cfg->gpu_max_clk_mhz = (cfg->cooling == AF_COOLING_PASSIVE) ? 980u : 1050u;
            append_note(report, "Applied Winlator/PC DXVK profile (forcecbuf+GPL+robustness2)");
            return 0;

        case AF_APP_RETRO_GL_VK:
            cfg->dxvk_active = 0;
            cfg->tu_flags |= AF_TU_GMEM | AF_TU_DYNAMIC;
            cfg->tu_flags &= ~AF_TU_UNALIGNED_STORE;
            cfg->gpu_max_clk_mhz = 820;
            cfg->tdp_limit_watts = 6.0f;
            cfg->target_refresh_hz = 120;
            append_note(report, "Applied Retro GL/VK eco profile (820MHz+6W+120Hz)");
            return 0;

        case AF_APP_GENERIC:
        default:
            return 0;
    }
}

AF_API int af_device_probe_runtime(af_runtime_stats_t *out) {
    if (!out) return -1;
    memset(out, 0, sizeof(*out));
    snprintf(out->governor_live, sizeof(out->governor_live), "unknown");

#if defined(__linux__) || defined(__ANDROID__)
    long nprocs = sysconf(_SC_NPROCESSORS_ONLN);
    out->cpu_online_count = (nprocs > 0) ? (uint32_t)nprocs : AF_CPU_CORE_COUNT;

    /* 1. Memory & Swap (/proc/meminfo) */
    FILE *mf = fopen("/proc/meminfo", "r");
    if (mf) {
        char line[160];
        while (fgets(line, sizeof(line), mf)) {
            unsigned long kb = 0;
            if (sscanf(line, "MemTotal: %lu kB", &kb) == 1) out->mem_total_mb = (uint32_t)(kb / 1024ul);
            else if (sscanf(line, "MemAvailable: %lu kB", &kb) == 1) out->mem_available_mb = (uint32_t)(kb / 1024ul);
            else if (sscanf(line, "SwapTotal: %lu kB", &kb) == 1) out->swap_total_mb = (uint32_t)(kb / 1024ul);
            else if (sscanf(line, "SwapFree: %lu kB", &kb) == 1) out->swap_free_mb = (uint32_t)(kb / 1024ul);
        }
        fclose(mf);
        out->probed_ok = 1;
    }

    /* 2. Check live CPU features for SVE (/proc/cpuinfo) */
    FILE *cf = fopen("/proc/cpuinfo", "r");
    if (cf) {
        char line[512];
        while (fgets(line, sizeof(line), cf)) {
            if (strncmp(line, "Features", 8) == 0 || strncmp(line, "flags", 5) == 0) {
                /* Token-exact match for "sve" or "sve2" */
                char *tok = strtok(line, " \t\r\n:");
                while (tok) {
                    if (strcmp(tok, "sve") == 0 || strcmp(tok, "sve2") == 0) {
                        out->has_sve_live = 1;
                    }
                    tok = strtok(NULL, " \t\r\n:");
                }
                break;
            }
        }
        fclose(cf);
    }

    /* 3. cpufreq governor & max frequencies */
    char buf[64];
    if (read_text_file_line("/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor", buf, sizeof(buf)) == 0) {
        size_t glen = sizeof(out->governor_live) - 1;
        strncpy(out->governor_live, buf, glen);
        out->governor_live[glen] = '\0';
    }
    if (read_text_file_line("/sys/devices/system/cpu/cpu0/cpufreq/cpuinfo_max_freq", buf, sizeof(buf)) == 0) {
        out->perf_max_mhz_live = (uint32_t)(strtoul(buf, NULL, 10) / 1000ul);
    }
    if (read_text_file_line("/sys/devices/system/cpu/cpu6/cpufreq/cpuinfo_max_freq", buf, sizeof(buf)) == 0) {
        out->prime_max_mhz_live = (uint32_t)(strtoul(buf, NULL, 10) / 1000ul);
    }

    /* 4. Best-effort max thermal reading (millidegrees C -> C) */
    float max_c = 0.0f;
    for (int z = 0; z < 16; ++z) {
        char zpath[96];
        snprintf(zpath, sizeof(zpath), "/sys/class/thermal/thermal_zone%d/temp", z);
        if (read_text_file_line(zpath, buf, sizeof(buf)) == 0) {
            long milli = strtol(buf, NULL, 10);
            if (milli > 15000 && milli < 120000) {
                float c = (float)milli / 1000.0f;
                if (c > max_c) max_c = c;
            }
        }
    }
    out->thermal_c_live = max_c;
#endif
    return out->probed_ok ? 0 : -1;
}

AF_API int af_config_adapt_runtime(af_driver_config_t *cfg,
                                   const af_runtime_stats_t *rt,
                                   af_diag_report_t *report) {
    if (!cfg || !rt || !rt->probed_ok) return -1;

    /* Adapt shader cache cap dynamically based on real live MemAvailable */
    if (rt->mem_available_mb > 0) {
        uint32_t target_gb = 4u;
        if (rt->mem_available_mb < 2048u) {
            target_gb = 2u;
        } else if (rt->mem_available_mb > 4096u && !cfg->zram_safe_mode) {
            target_gb = 6u;
        }
        if (cfg->shader_cache_max_gb > target_gb) {
            cfg->shader_cache_max_gb = target_gb;
            append_note(report, target_gb == 2u
                        ? "Live RAM low (<2GB) -> capped shader cache to 2GB"
                        : "Adapted shader cache cap to live RAM");
        }
    }

    /* Thermal protection if live skin/SoC temperature is already hot */
    if (cfg->cooling == AF_COOLING_PASSIVE && rt->thermal_c_live >= 46.0f && rt->thermal_c_live < 75.0f) {
        if (cfg->gpu_max_clk_mhz > 820u) {
            cfg->gpu_max_clk_mhz = 820u;
            cfg->tdp_limit_watts = 7.5f;
            append_note(report, "Live thermal >=46C -> throttled GPU cap to 820MHz/7.5W");
        }
    }

    return 0;
}

static uint32_t snap_ltpo_refresh_hz(uint32_t hz) {
    static const uint32_t rates[] = { 10u, 24u, 30u, 48u, 60u, 80u, 120u };
    uint32_t best = 120u;
    uint32_t best_diff = 0xFFFFFFFFu;
    for (size_t i = 0; i < sizeof(rates) / sizeof(rates[0]); ++i) {
        uint32_t diff = (hz > rates[i]) ? (hz - rates[i]) : (rates[i] - hz);
        if (diff < best_diff) {
            best_diff = diff;
            best = rates[i];
        }
    }
    return best;
}

AF_API void af_device_get_caps(af_device_caps_t *caps) {
    if (!caps) return;
    memset(caps, 0, sizeof(*caps));

    snprintf(caps->soc_name, sizeof(caps->soc_name), "%s", AF_SOC_NAME);
    snprintf(caps->abi, sizeof(caps->abi), "%s", AF_SOC_ABI);
    snprintf(caps->safe_isa, sizeof(caps->safe_isa), "%s", AF_CPU_ISA_SAFE);
    caps->has_sve = AF_CPU_HAS_SVE;
    snprintf(caps->governor, sizeof(caps->governor), "%s", AF_CPU_GOVERNOR);
    caps->prime_min_mhz = AF_CPU_PRIME_MIN_MHZ;
    caps->prime_max_mhz = AF_CPU_PRIME_MAX_MHZ;
    caps->perf_min_mhz  = AF_CPU_PERF_MIN_MHZ;
    caps->perf_max_mhz  = AF_CPU_PERF_MAX_MHZ;

    snprintf(caps->gpu_name, sizeof(caps->gpu_name), "%s", AF_GPU_NAME);
    snprintf(caps->gl_version_ref, sizeof(caps->gl_version_ref), "%s", AF_GL_VERSION_REF);
    caps->gl_max_texture_size      = AF_GL_MAX_TEXTURE_SIZE;
    caps->gl_max_msaa              = AF_GL_MAX_MSAA;
    caps->gl_compressed_fmts       = AF_GL_COMPRESSED_FMTS;
    caps->gl_extension_count       = AF_GL_EXTENSION_COUNT;
    caps->supports_astc            = 1;
    caps->supports_compute_shaders = 1;
    caps->supports_tessellation    = 1;

    caps->ram_total_gb  = AF_RAM_TOTAL_GB;
    caps->zram_total_mb = AF_ZRAM_TOTAL_MB;
    snprintf(caps->zram_algo, sizeof(caps->zram_algo), "%s", AF_ZRAM_ALGO);
    snprintf(caps->storage_fs, sizeof(caps->storage_fs), "%s", AF_STORAGE_FS);
    caps->storage_block_kb = AF_STORAGE_BLOCK_KB;

    caps->display_w      = AF_DISPLAY_NATIVE_W;
    caps->display_h      = AF_DISPLAY_NATIVE_H;
    caps->display_max_hz = AF_DISPLAY_MAX_HZ;
    snprintf(caps->ltpo_rates, sizeof(caps->ltpo_rates), "%s", AF_DISPLAY_LTPO_RATES);
    snprintf(caps->hdr_modes, sizeof(caps->hdr_modes), "%s", AF_DISPLAY_HDR_MODES);

    caps->audio_rate_hz       = AF_AUDIO_RATE_HZ;
    caps->audio_buffer_frames = AF_AUDIO_BUFFER_FRAMES;
    caps->audio_low_latency   = AF_AUDIO_LOW_LATENCY;
    caps->audio_unprocessed   = AF_AUDIO_UNPROCESSED;

    snprintf(caps->video_hw_decode, sizeof(caps->video_hw_decode), "%s", AF_VIDEO_HW_DECODE);
    snprintf(caps->video_hw_encode, sizeof(caps->video_hw_encode), "%s", AF_VIDEO_HW_ENCODE);
}

AF_API void af_config_init_default(af_driver_config_t *cfg) {
    if (!cfg) return;
    memset(cfg, 0, sizeof(*cfg));

    cfg->backend             = AF_BACKEND_TURNIP_A8XX;
    cfg->render_path         = AF_RENDER_GMEM_FORCED;
    cfg->cooling             = AF_COOLING_PASSIVE;
    cfg->dxvk_active         = 1;
    cfg->ubwc_enabled        = 1;
    cfg->lrz_enabled         = 1;
    cfg->concurrent_binning  = 1;
    cfg->compiler_threads    = AF_CPU_CORE_COUNT; /* All 8 Oryon cores */
    cfg->gpu_min_clk_mhz     = 320;
    cfg->gpu_max_clk_mhz     = 960;
    cfg->tdp_limit_watts     = 8.5f;
    cfg->thermal_ceiling_c   = 45.0f;

    cfg->tu_flags = AF_TU_GMEM | AF_TU_NOCONFORM | AF_TU_DYNAMIC | AF_TU_HIPRIO;
    cfg->ir3_debug = 0;
    cfg->vk_extensions = AF_EXT_DESCRIPTOR_BUFFER | AF_EXT_GPL | AF_EXT_ROBUSTNESS2 |
                         AF_EXT_FLOAT16_INT8 | AF_EXT_FSR | AF_EXT_DYNAMIC_RENDERING;
    cfg->fd_features = AF_FD_UBWC_FLAG_HINT | AF_FD_HW_MULTIVIEW | AF_FD_FS_TEX_PREFETCH |
                       AF_FD_ASTC_DECODE | AF_FD_LRZ_DIR_TRACK | AF_FD_Z24UINT_S8UINT |
                       AF_FD_8BIT_UBO;

    /* Full 8-core Oryon Phoenix L+M distribution + GPU render isolation + Hexagon NPU offload */
    cfg->physics_target       = AF_PHYSICS_CPU_ALL_CORES;
    cfg->physics_threads      = AF_CPU_CORE_COUNT;
    cfg->physics_cpu_mask     = AF_CPU_MASK_ALL;
    cfg->gpu_render_isolation = 1;
    cfg->npu_upscaling        = 1;
    cfg->npu_frame_assist     = 1;
    cfg->npu_shader_prefetch  = 1;
    cfg->npu_audio_dsp        = 1;
    cfg->npu_thermal_ai       = 1;
    cfg->npu_precision        = AF_NPU_MIXED;

    /* SM8750 DevCheck Pro verified subsystem defaults */
    cfg->shader_cache_max_gb  = 4;                  /* Safe for 2.38 GB free RAM + f2fs 46 GB free */
    cfg->zram_safe_mode       = 1;                  /* Avoid thrashing lzo-rle ZRAM */
    cfg->render_width         = AF_DISPLAY_GAME_W;  /* 1080x2340 keeps exact 19.5:9 ratio */
    cfg->render_height        = AF_DISPLAY_GAME_H;
    cfg->target_refresh_hz    = AF_DISPLAY_MAX_HZ;  /* 120 Hz LTPO peak */
    cfg->hdr_enabled          = 1;                  /* HDR10 / HLG / HDR10+ */
    cfg->audio_low_latency    = 1;                  /* 48 kHz / 144 frames / no unprocessed */
    cfg->hw_video_decode      = 1;                  /* AV1 / VP9 / HEVC / AVC HW decode */
}

AF_API int af_config_apply_device_tuning(af_driver_config_t *cfg, af_diag_report_t *report) {
    if (!cfg) return -1;

    /* Enforce ASTC decode & texture prefetch matching Adreno 830 GLES 3.2 V@0800.64.8 */
    if (!(cfg->fd_features & AF_FD_ASTC_DECODE)) {
        cfg->fd_features |= AF_FD_ASTC_DECODE;
        append_note(report, "Enabled HW ASTC decode for Adreno 830");
    }

    /* ZRAM-safe shader cache cap (12 GB RAM / 8.59 GB lzo-rle ZRAM / f2fs) */
    if (cfg->shader_cache_max_gb == 0) {
        cfg->shader_cache_max_gb = 4;
        append_note(report, "Initialized shader cache cap to 4 GB (f2fs/ZRAM safe)");
    } else if (cfg->zram_safe_mode && cfg->shader_cache_max_gb > 6) {
        cfg->shader_cache_max_gb = 4;
        append_note(report, "Capped shader cache to 4 GB to avoid lzo-rle ZRAM churn");
    } else if (cfg->shader_cache_max_gb > 12) {
        cfg->shader_cache_max_gb = 12;
        append_note(report, "Clamped shader cache to 12 GB (46 GB free f2fs)");
    }

    /* Render resolution sanity (19.5:9 family: 720x1560, 1080x2340, 1440x3120) */
    if (cfg->render_width == 0 || cfg->render_height == 0 ||
        cfg->render_width > AF_DISPLAY_NATIVE_W || cfg->render_height > AF_DISPLAY_NATIVE_H) {
        cfg->render_width  = AF_DISPLAY_GAME_W;
        cfg->render_height = AF_DISPLAY_GAME_H;
        append_note(report, "Set game render target to 1080x2340 (19.5:9 native ratio)");
    }

    /* Snap target refresh rate to hardware LTPO step */
    if (cfg->target_refresh_hz == 0) {
        cfg->target_refresh_hz = AF_DISPLAY_MAX_HZ;
    } else {
        uint32_t snapped = snap_ltpo_refresh_hz(cfg->target_refresh_hz);
        if (snapped != cfg->target_refresh_hz) {
            cfg->target_refresh_hz = snapped;
            append_note(report, "Snapped refresh rate to nearest LTPO step");
        }
    }

    return 0;
}

AF_API int af_config_resolve_issues(af_driver_config_t *cfg, af_diag_report_t *report) {
    if (!cfg) return -1;
    if (report) memset(report, 0, sizeof(*report));

    /* 1. Direct GMEM + SYSMEM conflict */
    if ((cfg->tu_flags & AF_TU_GMEM) && (cfg->tu_flags & AF_TU_SYSMEM)) {
        cfg->tu_flags &= ~AF_TU_SYSMEM;
        cfg->render_path = AF_RENDER_GMEM_FORCED;
        append_note(report, "Resolved gmem+sysmem conflict");
    } else if ((cfg->tu_flags & AF_TU_SYSMEM) || cfg->render_path == AF_RENDER_SYSMEM) {
        cfg->tu_flags &= ~AF_TU_SYSMEM;
        cfg->tu_flags |= AF_TU_GMEM;
        cfg->render_path = AF_RENDER_GMEM_FORCED;
        append_note(report, "Switched sysmem -> GMEM");
    }

    /* 2. Heavy debug flags that tank frame rate */
    if (cfg->tu_flags & (AF_TU_NOBIN | AF_TU_FLUSHALL)) {
        cfg->tu_flags &= ~(AF_TU_NOBIN | AF_TU_FLUSHALL);
        append_note(report, "Stripped nobin/flushall debug flags");
    }

    /* 3. UBWC v5 bandwidth compression */
    if (!cfg->ubwc_enabled || (cfg->tu_flags & AF_TU_NOUBWC)) {
        cfg->ubwc_enabled = 1;
        cfg->tu_flags &= ~AF_TU_NOUBWC;
        cfg->fd_features |= AF_FD_UBWC_FLAG_HINT;
        append_note(report, "Re-enabled UBWC v5");
    }

    /* 4. LRZ early depth rejection */
    if (!cfg->lrz_enabled || (cfg->tu_flags & AF_TU_NOLRZ)) {
        cfg->lrz_enabled = 1;
        cfg->tu_flags &= ~AF_TU_NOLRZ;
        cfg->fd_features |= AF_FD_LRZ_DIR_TRACK;
        append_note(report, "Re-enabled LRZ early depth");
    }

    /* 5. IR3 shader compiler bottlenecks */
    if (cfg->ir3_debug & (AF_IR3_SPILLALL | AF_IR3_NOPREAMBLE | AF_IR3_NOUBOOPT)) {
        cfg->ir3_debug &= ~(AF_IR3_SPILLALL | AF_IR3_NOPREAMBLE | AF_IR3_NOUBOOPT);
        append_note(report, "Cleared IR3 perf-penalty flags");
    }

    /* 6. DXVK/VKD3D required Vulkan extensions */
    if (cfg->dxvk_active) {
        uint32_t req = AF_EXT_DESCRIPTOR_BUFFER | AF_EXT_GPL | AF_EXT_ROBUSTNESS2;
        if ((cfg->vk_extensions & req) != req) {
            cfg->vk_extensions |= req;
            append_note(report, "Added required DXVK/VKD3D extensions");
        }
    }

    /* 7. Ray Query hardware feature match */
    if ((cfg->vk_extensions & AF_EXT_RAY_QUERY) && !(cfg->fd_features & AF_FD_RAY_TRACING)) {
        cfg->fd_features |= AF_FD_RAY_TRACING;
        append_note(report, "Enabled has_ray_tracing for VK_KHR_ray_query");
    }

    /* 8. Clamp GPU clock window & prevent narrow voltage lock */
    if (cfg->gpu_max_clk_mhz > AF_GPU_MAX_CLK_MHZ) {
        cfg->gpu_max_clk_mhz = AF_GPU_MAX_CLK_MHZ;
        append_note(report, "Clamped max clock to 1100 MHz");
    }
    if (cfg->gpu_min_clk_mhz < AF_GPU_MIN_CLK_MHZ) {
        cfg->gpu_min_clk_mhz = AF_GPU_MIN_CLK_MHZ;
        append_note(report, "Clamped min clock to 220 MHz");
    }
    if (cfg->gpu_min_clk_mhz + 80 > cfg->gpu_max_clk_mhz) {
        cfg->gpu_min_clk_mhz = (cfg->gpu_max_clk_mhz > 520) ? (cfg->gpu_max_clk_mhz - 300) : AF_GPU_MIN_CLK_MHZ;
        append_note(report, "Widened GPU clock window");
    }

    /* 9. Thermal safety under passive cooling */
    if (cfg->cooling == AF_COOLING_PASSIVE && cfg->tdp_limit_watts > 9.5f) {
        cfg->tdp_limit_watts = 8.5f;
        cfg->thermal_ceiling_c = 45.0f;
        append_note(report, "Lowered passive TDP cap to 8.5W");
    }

    /* 10. Force full 8-core Oryon Phoenix L+M distribution & GPU isolation */
    if (cfg->physics_target == AF_PHYSICS_GPU_LEGACY ||
        cfg->physics_cpu_mask != AF_CPU_MASK_ALL ||
        cfg->physics_threads != AF_CPU_CORE_COUNT) {
        cfg->physics_target = AF_PHYSICS_CPU_ALL_CORES;
        cfg->physics_cpu_mask = AF_CPU_MASK_ALL;
        cfg->physics_threads = AF_CPU_CORE_COUNT;
        cfg->gpu_render_isolation = 1;
        append_note(report, "Enabled all 8 CPU cores (0xFF) + GPU isolation");
    }

    if (cfg->compiler_threads != AF_CPU_CORE_COUNT) {
        cfg->compiler_threads = AF_CPU_CORE_COUNT;
        append_note(report, "Set IR3 compiler threads to 8");
    }

    /* 11. Apply verified SM8750 subsystem tuning (ZRAM/f2fs/LTPO/ASTC) */
    af_config_apply_device_tuning(cfg, report);

    return report ? report->issues_fixed : 0;
}

AF_API void af_sched_build_plan(const af_driver_config_t *cfg, af_sched_plan_t *plan) {
    if (!cfg || !plan) return;
    memset(plan, 0, sizeof(*plan));

    int active = 0;
    for (int i = 0; i < AF_CPU_CORE_COUNT; ++i) {
        int is_prime = (i >= 6);
        int in_mask = (cfg->physics_target != AF_PHYSICS_GPU_LEGACY) &&
                      ((cfg->physics_cpu_mask & (1u << i)) != 0);

        plan->cores[i].cpu_id = i;
        plan->cores[i].is_prime = (uint8_t)is_prime;
        plan->cores[i].min_mhz = is_prime ? AF_CPU_PRIME_MIN_MHZ : AF_CPU_PERF_MIN_MHZ;
        plan->cores[i].max_ghz_mhz = is_prime ? AF_CPU_PRIME_MAX_MHZ : AF_CPU_PERF_MAX_MHZ;
        plan->cores[i].active = (uint8_t)in_mask;

        if (in_mask) {
            active++;
            int base = (cfg->physics_cpu_mask == AF_CPU_MASK_ALL)
                       ? (is_prime ? 74 : 66)
                       : (is_prime ? 88 : 78);
            float scale = 0.72f + (float)cfg->physics_threads * 0.045f;
            if (scale > 1.08f) scale = 1.08f;
            int pct = (int)(base * scale + 0.5f);
            if (pct > 96) pct = 96;
            plan->cores[i].load_pct = (uint8_t)pct;
            snprintf(plan->cores[i].role, sizeof(plan->cores[i].role),
                     is_prime ? "Physics+Main (Phoenix L)" : "Physics+IR3 (Phoenix M)");
        } else {
            plan->cores[i].load_pct = (uint8_t)(is_prime ? 16 : 10);
            snprintf(plan->cores[i].role, sizeof(plan->cores[i].role), "Idle / OS");
        }
    }

    plan->active_cpu_cores = active;

    int npu_tasks = 0;
    if (cfg->npu_upscaling)       npu_tasks += 5;
    if (cfg->npu_frame_assist)    npu_tasks += 4;
    if (cfg->npu_shader_prefetch) npu_tasks += 3;
    if (cfg->npu_audio_dsp)       npu_tasks += 3;
    if (cfg->npu_thermal_ai)      npu_tasks += 2;
    if (npu_tasks > 22) npu_tasks = 22;

    plan->npu_share_pct = npu_tasks;
    plan->cpu_share_pct = (cfg->physics_target == AF_PHYSICS_GPU_LEGACY) ? 14 :
                          (cfg->physics_target == AF_PHYSICS_CPU_PERF_ONLY) ? 28 : 34;
    if (cfg->gpu_render_isolation && cfg->physics_target != AF_PHYSICS_GPU_LEGACY) {
        plan->cpu_share_pct += 2;
    }
    plan->gpu_share_pct = 100 - plan->cpu_share_pct - plan->npu_share_pct;
    if (plan->gpu_share_pct < 40) plan->gpu_share_pct = 40;

    int base_gpu = (cfg->physics_target == AF_PHYSICS_GPU_LEGACY) ? 92 : 75;
    for (int s = 0; s < AF_GPU_SLICE_COUNT; ++s) {
        plan->slices[s].slice_id = s;
        plan->slices[s].gmem_mb = AF_GPU_GMEM_TOTAL_MB / AF_GPU_SLICE_COUNT;
        plan->slices[s].load_pct = (uint8_t)(base_gpu - (s == 1 ? 2 : s == 2 ? 1 : 0));
    }
}

AF_API int af_sched_apply_affinity_mask(uint32_t mask) {
#if defined(__linux__) || defined(__ANDROID__)
    cpu_set_t set;
    CPU_ZERO(&set);
    long nprocs = sysconf(_SC_NPROCESSORS_ONLN);
    if (nprocs <= 0) nprocs = AF_CPU_CORE_COUNT;
    int applied = 0;
    for (int i = 0; i < nprocs && i < 32; ++i) {
        if (mask & (1u << i)) {
            CPU_SET(i, &set);
            applied++;
        }
    }
    if (applied == 0) return -1;
    return sched_setaffinity(0, sizeof(set), &set);
#else
    (void)mask;
    return -1;
#endif
}

AF_API int af_format_tu_debug(const af_driver_config_t *cfg, char *out, size_t out_len) {
    if (!cfg || !out || out_len < 2) return -1;
    out[0] = '\0';
    if (cfg->tu_flags & AF_TU_NOCONFORM)       append_token(out, out_len, "noconform", ',');
    if (cfg->tu_flags & AF_TU_GMEM)            append_token(out, out_len, "gmem", ',');
    if (cfg->tu_flags & AF_TU_SYSMEM)          append_token(out, out_len, "sysmem", ',');
    if (cfg->tu_flags & AF_TU_NOBIN)           append_token(out, out_len, "nobin", ',');
    if (cfg->tu_flags & AF_TU_FLUSHALL)        append_token(out, out_len, "flushall", ',');
    if (cfg->tu_flags & AF_TU_NOUBWC)          append_token(out, out_len, "noubwc", ',');
    if (cfg->tu_flags & AF_TU_NOLRZ)           append_token(out, out_len, "nolrz", ',');
    if (cfg->tu_flags & AF_TU_NOLRZFC)         append_token(out, out_len, "nolrzfc", ',');
    if (cfg->tu_flags & AF_TU_FORCECBUF)       append_token(out, out_len, "forcecbuf", ',');
    if (cfg->tu_flags & AF_TU_UNALIGNED_STORE) append_token(out, out_len, "unaligned_store", ',');
    if (cfg->tu_flags & AF_TU_DYNAMIC)         append_token(out, out_len, "dynamic", ',');
    if (cfg->tu_flags & AF_TU_HIPRIO)          append_token(out, out_len, "hiprio", ',');
    if (out[0] == '\0') append_token(out, out_len, "gmem", ',');
    return 0;
}

AF_API int af_format_fd_features(const af_driver_config_t *cfg, char *out, size_t out_len) {
    if (!cfg || !out || out_len < 2) return -1;
    out[0] = '\0';
    if (cfg->fd_features & AF_FD_UBWC_FLAG_HINT)  append_token(out, out_len, "enable_tp_ubwc_flag_hint=1", ':');
    if (cfg->fd_features & AF_FD_HW_MULTIVIEW)    append_token(out, out_len, "has_hw_multiview=1", ':');
    if (cfg->fd_features & AF_FD_FS_TEX_PREFETCH) append_token(out, out_len, "has_fs_tex_prefetch=1", ':');
    if (cfg->fd_features & AF_FD_ASTC_DECODE)     append_token(out, out_len, "has_sampler_astc_decode_mode=1", ':');
    if (cfg->fd_features & AF_FD_LRZ_DIR_TRACK)   append_token(out, out_len, "has_lrz_dir_tracking=1", ':');
    if (cfg->fd_features & AF_FD_Z24UINT_S8UINT)  append_token(out, out_len, "has_z24uint_s8uint=1", ':');
    if (cfg->fd_features & AF_FD_8BIT_UBO)        append_token(out, out_len, "has_8bit_ubo=1", ':');
    if (cfg->fd_features & AF_FD_RAY_TRACING)     append_token(out, out_len, "has_ray_tracing=1", ':');
    return 0;
}

AF_API int af_format_ir3_debug(const af_driver_config_t *cfg, char *out, size_t out_len) {
    if (!cfg || !out || out_len < 2) return -1;
    out[0] = '\0';
    if (cfg->ir3_debug & AF_IR3_SPILLALL)   append_token(out, out_len, "spillall", ',');
    if (cfg->ir3_debug & AF_IR3_NOPREAMBLE) append_token(out, out_len, "nopreamble", ',');
    if (cfg->ir3_debug & AF_IR3_NOUBOOPT)   append_token(out, out_len, "nouboopt", ',');
    if (cfg->ir3_debug & AF_IR3_NOFP16)     append_token(out, out_len, "nofp16", ',');
    return 0;
}
