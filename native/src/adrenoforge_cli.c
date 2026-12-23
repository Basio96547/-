#define _POSIX_C_SOURCE 200809L
#include "adreno830_driver.h"

#include <dirent.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <unistd.h>

static void print_usage(const char *prog) {
    printf("AdrenoForge 8E Native CLI (Snapdragon 8 Elite / SM8750 / Adreno 830)\n");
    printf("Usage:\n");
    printf("  %s --device               Show verified SM8750 hardware compatibility profile\n", prog);
    printf("  %s --probe                Probe live RAM/ZRAM/CPU/governor/thermal & SVE state\n", prog);
    printf("  %s --app <name>           Preview auto-detected emulator/game profile\n", prog);
    printf("  %s --plan                 Show full 8-core Oryon Phoenix L+M + 3-slice GPU + NPU plan\n", prog);
    printf("  %s --env                  Print sanitized Turnip / IR3 / Subsystem / All-Core env vars\n", prog);
    printf("  %s --tune-script          Emit safe root/ADB tuning script (walt, f2fs, 1080x2340)\n", prog);
    printf("  %s --clean-cache <dir>    Safely clear stale Mesa/DXVK shader cache files in <dir>\n", prog);
    printf("  %s --scan <nsp_dir>       Scan .nsp PFS0 headers and print unified Turnip config\n", prog);
    printf("  %s --config <file.conf>   Load runtime overrides before resolving & printing\n", prog);
}

static int ends_with(const char *s, const char *suffix) {
    size_t sl = strlen(s), xl = strlen(suffix);
    return (sl >= xl) && (strcmp(s + sl - xl, suffix) == 0);
}

static int clean_shader_cache_dir(const char *dir_path) {
    if (!dir_path || dir_path[0] != '/' || strcmp(dir_path, "/") == 0 || strstr(dir_path, "..") != NULL) {
        fprintf(stderr, "ERROR: Refusing unsafe cache directory path: %s\n", dir_path ? dir_path : "(null)");
        return -1;
    }
    DIR *dp = opendir(dir_path);
    if (!dp) {
        fprintf(stderr, "ERROR: Unable to open cache directory: %s\n", dir_path);
        return -1;
    }

    int removed = 0;
    struct dirent *ent;
    char full[512];
    while ((ent = readdir(dp)) != NULL) {
        if (strcmp(ent->d_name, ".") == 0 || strcmp(ent->d_name, "..") == 0) continue;
        int match = ends_with(ent->d_name, ".dxvk-cache") ||
                    ends_with(ent->d_name, ".toc") ||
                    ends_with(ent->d_name, ".vkcache") ||
                    ends_with(ent->d_name, ".foz") ||
                    strstr(ent->d_name, "mesa_shader_cache") != NULL;
        if (!match) continue;
        snprintf(full, sizeof(full), "%s/%s", dir_path, ent->d_name);
        struct stat st;
        if (lstat(full, &st) == 0 && S_ISREG(st.st_mode)) {
            if (unlink(full) == 0) {
                removed++;
            }
        }
    }
    closedir(dp);
    printf("[cache] Removed %d stale shader cache files from %s\n", removed, dir_path);
    return removed;
}

static void print_probe_report(const af_runtime_stats_t *rt, const af_driver_config_t *cfg) {
    printf("\n[probe] Live Runtime Hardware Telemetry\n");
    if (!rt->probed_ok) {
        printf("  Status         : Unavailable on this platform\n");
        return;
    }
    printf("  Online CPUs    : %u\n", (unsigned)rt->cpu_online_count);
    printf("  Live SVE Flag  : %s\n", rt->has_sve_live ? "detected" : "absent (ARMv8.7-A safe mode enforced)");
    printf("  Governor       : %s\n", rt->governor_live);
    if (rt->perf_max_mhz_live || rt->prime_max_mhz_live) {
        printf("  Max Clocks     : cpu0=%u MHz | cpu6=%u MHz\n",
               (unsigned)rt->perf_max_mhz_live, (unsigned)rt->prime_max_mhz_live);
    }
    printf("  Live RAM       : %u MB available / %u MB total\n",
           (unsigned)rt->mem_available_mb, (unsigned)rt->mem_total_mb);
    printf("  Live Swap/ZRAM : %u MB free / %u MB total\n",
           (unsigned)rt->swap_free_mb, (unsigned)rt->swap_total_mb);
    printf("  Max Thermal    : %.1f C\n", (double)rt->thermal_c_live);
    printf("  Adapted Config : shaderCacheCap=%u GB | gpuMaxClk=%u MHz | tdp=%.1f W\n",
           (unsigned)cfg->shader_cache_max_gb,
           (unsigned)cfg->gpu_max_clk_mhz,
           (double)cfg->tdp_limit_watts);
}

static void print_device_report(const af_driver_config_t *cfg) {
    af_device_caps_t c;
    af_device_get_caps(&c);
    printf("\n[device] Verified Hardware Compatibility Profile (%s)\n", c.soc_name);
    printf("  ABI / Safe ISA : %s | -march=%s (SVE=%s)\n",
           c.abi, c.safe_isa, c.has_sve ? "yes" : "NO — SVE disabled to prevent SIGILL");
    printf("  CPU Clusters   : 6x Oryon Phoenix M (%u-%u MHz) + 2x Oryon Phoenix L (%u-%u MHz) | gov=%s\n",
           c.perf_min_mhz, c.perf_max_mhz, c.prime_min_mhz, c.prime_max_mhz, c.governor);
    printf("  GPU / GL Ref   : %s | %s | EGL %s\n",
           c.gpu_name, c.gl_version_ref, AF_EGL_VERSION_REF);
    printf("  GLES Limits    : maxTex=%u | maxMSAA=%u | compressedFmts=%u | extensions=%u | ASTC/Compute/Tess=yes\n",
           c.gl_max_texture_size, c.gl_max_msaa, c.gl_compressed_fmts, c.gl_extension_count);
    printf("  Memory / ZRAM  : %u GB RAM + %u MB ZRAM (%s) | zram_safe=%u | shaderCacheCap=%u GB\n",
           c.ram_total_gb, c.zram_total_mb, c.zram_algo,
           (unsigned)cfg->zram_safe_mode, (unsigned)cfg->shader_cache_max_gb);
    printf("  Storage        : %s (%u kB block) | /data free ~%u GB\n",
           c.storage_fs, c.storage_block_kb, (unsigned)AF_STORAGE_DATA_FREE_GB);
    printf("  Display / LTPO : native %ux%u | game %ux%u @ %u Hz | LTPO=[%s] | HDR=[%s]\n",
           c.display_w, c.display_h, (unsigned)cfg->render_width, (unsigned)cfg->render_height,
           (unsigned)cfg->target_refresh_hz, c.ltpo_rates, c.hdr_modes);
    printf("  Audio          : %u Hz | %u frames | lowLatency=%s | unprocessed=%s\n",
           c.audio_rate_hz, c.audio_buffer_frames,
           c.audio_low_latency ? "yes" : "no",
           c.audio_unprocessed ? "yes" : "no");
    printf("  Video Codecs   : HW decode=[%s] | HW encode=[%s]\n",
           c.video_hw_decode, c.video_hw_encode);
}

static void print_tune_script(const af_driver_config_t *cfg) {
    printf("\n#!/system/bin/sh\n");
    printf("# AdrenoForge 8E Safe Tuning Helper — SM8750 (Verified DevCheck Pro)\n");
    printf("# Run via ADB shell (wm/settings work without root; cpufreq/kgsl require root).\n");
    printf("echo '[1/4] CPU governor check (walt) — Oryon Phoenix M [0..5] & L [6..7]'\n");
    printf("for c in 0 1 2 3 4 5; do\n");
    printf("  [ -w /sys/devices/system/cpu/cpu$c/cpufreq/scaling_governor ] && echo walt > /sys/devices/system/cpu/cpu$c/cpufreq/scaling_governor\n");
    printf("  [ -w /sys/devices/system/cpu/cpu$c/cpufreq/scaling_min_freq ] && echo %u000 > /sys/devices/system/cpu/cpu$c/cpufreq/scaling_min_freq\n", (unsigned)AF_CPU_PERF_MIN_MHZ);
    printf("  [ -w /sys/devices/system/cpu/cpu$c/cpufreq/scaling_max_freq ] && echo %u000 > /sys/devices/system/cpu/cpu$c/cpufreq/scaling_max_freq\n", (unsigned)AF_CPU_PERF_MAX_MHZ);
    printf("done\n");
    printf("for c in 6 7; do\n");
    printf("  [ -w /sys/devices/system/cpu/cpu$c/cpufreq/scaling_governor ] && echo walt > /sys/devices/system/cpu/cpu$c/cpufreq/scaling_governor\n");
    printf("  [ -w /sys/devices/system/cpu/cpu$c/cpufreq/scaling_min_freq ] && echo %u000 > /sys/devices/system/cpu/cpu$c/cpufreq/scaling_min_freq\n", (unsigned)AF_CPU_PRIME_MIN_MHZ);
    printf("  [ -w /sys/devices/system/cpu/cpu$c/cpufreq/scaling_max_freq ] && echo %u000 > /sys/devices/system/cpu/cpu$c/cpufreq/scaling_max_freq\n", (unsigned)AF_CPU_PRIME_MAX_MHZ);
    printf("done\n");
    printf("echo '[2/4] Adreno 830 KGSL clock bounds (%u-%u MHz)'\n",
           (unsigned)cfg->gpu_min_clk_mhz, (unsigned)cfg->gpu_max_clk_mhz);
    printf("KGSL=/sys/class/kgsl/kgsl-3d0/devfreq\n");
    printf("[ -w \"$KGSL/min_freq\" ] && echo %u000000 > \"$KGSL/min_freq\"\n", (unsigned)cfg->gpu_min_clk_mhz);
    printf("[ -w \"$KGSL/max_freq\" ] && echo %u000000 > \"$KGSL/max_freq\"\n", (unsigned)cfg->gpu_max_clk_mhz);
    printf("echo '[3/4] Optional game render scale (keeps 19.5:9 ratio; revert: wm size reset)'\n");
    printf("# wm size %ux%u\n", (unsigned)cfg->render_width, (unsigned)cfg->render_height);
    printf("echo '[4/4] Done (MESA_SHADER_CACHE_MAX_SIZE=%uG, f2fs/ZRAM safe).'\n",
           (unsigned)cfg->shader_cache_max_gb);
}

int main(int argc, char **argv) {
    af_driver_config_t cfg;
    af_config_init_default(&cfg);

    int show_device = 0;
    int show_probe = 0;
    int show_plan = 0;
    int show_env = 0;
    int show_tune = 0;
    const char *scan_dir = NULL;
    const char *cfg_file = NULL;
    const char *app_name = NULL;
    const char *clean_dir = NULL;

    for (int i = 1; i < argc; ++i) {
        if (strcmp(argv[i], "--device") == 0) {
            show_device = 1;
        } else if (strcmp(argv[i], "--probe") == 0) {
            show_probe = 1;
        } else if (strcmp(argv[i], "--plan") == 0) {
            show_plan = 1;
        } else if (strcmp(argv[i], "--env") == 0) {
            show_env = 1;
        } else if (strcmp(argv[i], "--tune-script") == 0) {
            show_tune = 1;
        } else if (strcmp(argv[i], "--app") == 0 && i + 1 < argc) {
            app_name = argv[++i];
        } else if (strcmp(argv[i], "--clean-cache") == 0 && i + 1 < argc) {
            clean_dir = argv[++i];
        } else if (strcmp(argv[i], "--scan") == 0 && i + 1 < argc) {
            scan_dir = argv[++i];
        } else if (strcmp(argv[i], "--config") == 0 && i + 1 < argc) {
            cfg_file = argv[++i];
        } else if (strcmp(argv[i], "-h") == 0 || strcmp(argv[i], "--help") == 0) {
            print_usage(argv[0]);
            return 0;
        }
    }

    if (clean_dir) {
        return clean_shader_cache_dir(clean_dir) >= 0 ? 0 : 1;
    }

    if (!show_device && !show_probe && !show_plan && !show_env && !show_tune && !scan_dir && !app_name) {
        show_device = 1;
        show_probe = 1;
        show_plan = 1;
        show_env = 1;
    }

    af_diag_report_t report;
    memset(&report, 0, sizeof(report));

    af_runtime_stats_t rt;
    if (af_device_probe_runtime(&rt) == 0) {
        af_config_adapt_runtime(&cfg, &rt, &report);
    }

    if (app_name) {
        char label[48];
        af_app_profile_t app = af_detect_app_profile(app_name, label, sizeof(label));
        af_config_apply_app_profile(&cfg, app, &report);
        printf("[app] Input='%s' -> matched='%s' (profile=%s)\n",
               app_name, label, af_app_profile_name(app));
    }

    if (cfg_file) {
        int rc = af_icd_load_config_file(cfg_file, &cfg);
        printf("[config] Loaded %d overrides from %s\n", rc >= 0 ? rc : 0, cfg_file);
    }

    if (scan_dir) {
        af_nsp_info_t games[64];
        int found = af_nsp_scan_directory(scan_dir, &cfg, games, 64);
        if (found < 0) {
            fprintf(stderr, "ERROR: Unable to scan directory: %s\n", scan_dir);
            return 1;
        }
        printf("[nsp] Scanned %d valid PFS0 (.nsp) packages in %s:\n", found, scan_dir);
        for (int i = 0; i < found; ++i) {
            printf("  - %s | TitleID=%s | NCA=%u | DB=%s\n",
                   games[i].game_title,
                   games[i].title_id[0] ? games[i].title_id : "UNKNOWN",
                   games[i].nca_count,
                   games[i].matched_db ? "matched" : "generic");
        }
    }

    af_diag_report_t san_report;
    af_config_resolve_issues(&cfg, &san_report);
    if (report.issues_fixed > 0) {
        printf("[adapt] %s\n", report.summary);
    }
    if (san_report.issues_fixed > 0) {
        printf("[sanitize] Auto-fixed %d issues: %s\n", san_report.issues_fixed, san_report.summary);
    }

    if (show_device) print_device_report(&cfg);
    if (show_probe)  print_probe_report(&rt, &cfg);

    if (show_plan) {
        af_sched_plan_t plan;
        af_sched_build_plan(&cfg, &plan);
        printf("\n[plan] SoC=%s | GPU=%s | Active CPU Cores=%d/%d | CPU=%d%% GPU=%d%% NPU=%d%%\n",
               AF_SOC_NAME, AF_GPU_NAME, plan.active_cpu_cores, AF_CPU_CORE_COUNT,
               plan.cpu_share_pct, plan.gpu_share_pct, plan.npu_share_pct);
        for (int i = 0; i < AF_CPU_CORE_COUNT; ++i) {
            printf("  CPU%d (%u-%u MHz): %3u%% [%s]\n",
                   plan.cores[i].cpu_id,
                   plan.cores[i].min_mhz,
                   plan.cores[i].max_ghz_mhz,
                   plan.cores[i].load_pct,
                   plan.cores[i].role);
        }
        for (int s = 0; s < AF_GPU_SLICE_COUNT; ++s) {
            printf("  GPU Slice %d (%d MB GMEM): %3u%%\n",
                   plan.slices[s].slice_id,
                   plan.slices[s].gmem_mb,
                   plan.slices[s].load_pct);
        }
    }

    if (show_env) {
        char tu_buf[256], fd_buf[512], ir3_buf[128];
        af_format_tu_debug(&cfg, tu_buf, sizeof(tu_buf));
        af_format_fd_features(&cfg, fd_buf, sizeof(fd_buf));
        af_format_ir3_debug(&cfg, ir3_buf, sizeof(ir3_buf));
        printf("\n[env] Ready for Turnip / Winlator / Eden:\n");
        printf("export TU_DEBUG=\"%s\"\n", tu_buf);
        printf("export FD_DEV_FEATURES=\"%s\"\n", fd_buf);
        printf("export IR3_SHADER_DEBUG=\"%s\"\n", ir3_buf);
        printf("export MESA_SHADER_CACHE_MAX_SIZE=\"%uG\"\n", (unsigned)cfg.shader_cache_max_gb);
        printf("export AF_CPU_ISA=\"%s\"\n", AF_CPU_ISA_SAFE);
        printf("export AF_CPU_HAS_SVE=\"0\"\n");
        printf("export AF_CPU_GOVERNOR=\"%s\"\n", AF_CPU_GOVERNOR);
        printf("export AF_PRIME_MAX_MHZ=\"%u\"\n", (unsigned)AF_CPU_PRIME_MAX_MHZ);
        printf("export AF_PERF_MAX_MHZ=\"%u\"\n", (unsigned)AF_CPU_PERF_MAX_MHZ);
        printf("export AF_DISPLAY_MODE=\"%ux%u@%u\"\n",
               (unsigned)cfg.render_width, (unsigned)cfg.render_height, (unsigned)cfg.target_refresh_hz);
        printf("export AF_LTPO_RATES=\"%s\"\n", AF_DISPLAY_LTPO_RATES);
        printf("export AF_HDR_MODES=\"%s\"\n", cfg.hdr_enabled ? AF_DISPLAY_HDR_MODES : "SDR");
        printf("export AAUDIO_SAMPLE_RATE=\"48000\"\n");
        printf("export AAUDIO_BUFFER_FRAMES=\"144\"\n");
        printf("export AF_AUDIO_UNPROCESSED=\"0\"\n");
        printf("export AF_VIDEO_HW_DECODE=\"%s\"\n", cfg.hw_video_decode ? AF_VIDEO_HW_DECODE : "SW");
        printf("export AF_VIDEO_HW_ENCODE=\"%s\"\n", cfg.hw_video_decode ? AF_VIDEO_HW_ENCODE : "SW");
        printf("export AF_ZRAM_ALGO=\"%s\"\n", AF_ZRAM_ALGO);
        printf("export AF_STORAGE_FS=\"%s\"\n", AF_STORAGE_FS);
        printf("export CPU_PHYSICS_AFFINITY=\"0x%X\"\n", (unsigned)cfg.physics_cpu_mask);
        printf("export CPU_PHYSICS_THREADS=\"%u\"\n", (unsigned)cfg.physics_threads);
        printf("export CPU_ALL_CORES_BALANCE=\"%d\"\n",
               (cfg.physics_cpu_mask == AF_CPU_MASK_ALL && cfg.physics_threads == AF_CPU_CORE_COUNT) ? 1 : 0);
        printf("export OMP_NUM_THREADS=\"%u\"\n", (unsigned)cfg.physics_threads);
        printf("export QNN_HTP_ENABLE=\"%d\"\n",
               (cfg.npu_upscaling || cfg.npu_frame_assist || cfg.npu_shader_prefetch || cfg.npu_audio_dsp || cfg.npu_thermal_ai) ? 1 : 0);
    }

    if (show_tune) {
        print_tune_script(&cfg);
    }

    return 0;
}
