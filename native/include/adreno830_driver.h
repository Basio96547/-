#ifndef ADRENO830_DRIVER_H
#define ADRENO830_DRIVER_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

/* =========================================================================
 * Target SoC: Qualcomm Snapdragon 8 Elite (SM8750 — Verified DevCheck Pro Bin)
 *   ABI : arm64-v8a ONLY | ISA: ARMv8.7-A (NO SVE/SVE2!)
 *   CPU : 2x Oryon Phoenix L @ 1017-4473 MHz (bits 6..7, governor: walt)
 *         6x Oryon Phoenix M @  384-3532 MHz (bits 0..5, governor: walt)
 *   GPU : Adreno (TM) 830 (Gen 8 Sliced) — 3 slices, 12 MB GMEM (4 MB/slice)
 *         Stock Ref: OpenGL ES 3.2 V@0800.64.8 | EGL 1.5 | 125 GL ext | 78 fmt
 *   MEM : 12 GB RAM (11.65 GB usable) + 8.59 GB ZRAM (lzo-rle, 3.3x)
 *   FS  : 256 GB UFS / /data on f2fs (4 kB block, /dev/block/dm-81)
 *   DSP : 1440x3120 (19.5:9) LTPO 10/24/30/48/60/80/120 Hz | HDR10/HLG/HDR10+
 *   AUD : 48 kHz / 144 frames / 16-bit Low-Latency & Pro Audio (no unprocessed)
 *   VID : HW Decode AV1/VP9/HEVC/AVC | HW Encode HEVC/AVC
 *   NPU : Hexagon HTP — 45+ TOPS (INT8 / FP16 / Mixed)
 * ========================================================================= */

#define AF_SOC_NAME               "SM8750"
#define AF_SOC_ABI                "arm64-v8a"
#define AF_CPU_ISA_SAFE           "armv8.7-a+fp16+bf16+i8mm+dotprod+crypto"
#define AF_CPU_HAS_SVE            0
#define AF_CPU_GOVERNOR           "walt"
#define AF_CPU_CORE_COUNT         8
#define AF_CPU_PRIME_COUNT        2
#define AF_CPU_PERF_COUNT         6
#define AF_CPU_PRIME_MIN_MHZ      1017
#define AF_CPU_PRIME_MAX_MHZ      4473
#define AF_CPU_PERF_MIN_MHZ       384
#define AF_CPU_PERF_MAX_MHZ       3532
#define AF_CPU_MASK_ALL           0xFFu   /* Bits 0..7: 2 Phoenix L + 6 Phoenix M */
#define AF_CPU_MASK_PRIME         0xC0u   /* Bits 6..7: 2 Phoenix L only          */
#define AF_CPU_MASK_PERF          0x3Fu   /* Bits 0..5: 6 Phoenix M only          */

#define AF_GPU_NAME               "Adreno (TM) 830"
#define AF_GL_VERSION_REF         "OpenGL ES 3.2 V@0800.64.8"
#define AF_EGL_VERSION_REF        "1.5 Android META-EGL"
#define AF_GPU_SLICE_COUNT        3
#define AF_GPU_GMEM_TOTAL_MB      12
#define AF_GPU_MIN_CLK_MHZ        220
#define AF_GPU_MAX_CLK_MHZ        1100
#define AF_GL_MAX_TEXTURE_SIZE    16384
#define AF_GL_MAX_3D_TEXTURE      2048
#define AF_GL_MAX_VIEWPORT        16384
#define AF_GL_MAX_MSAA            4
#define AF_GL_MAX_VERTEX_ATTRIBS  32
#define AF_GL_MAX_VARYING_VECS    124
#define AF_GL_MAX_TEX_UNITS_COMB  96
#define AF_GL_MAX_COLOR_ATTACH    8
#define AF_GL_COMPRESSED_FMTS     78
#define AF_GL_EXTENSION_COUNT     125

#define AF_RAM_TOTAL_GB           12
#define AF_RAM_USABLE_MB          11930   /* 11.65 GB */
#define AF_RAM_TYPICAL_FREE_MB    2437    /* ~2.38 GB observed free */
#define AF_ZRAM_TOTAL_MB          8796    /* 8.59 GB */
#define AF_ZRAM_ALGO              "lzo-rle"
#define AF_STORAGE_TOTAL_GB       256
#define AF_STORAGE_FS             "f2fs"
#define AF_STORAGE_BLOCK_KB       4
#define AF_STORAGE_DATA_FREE_GB   46

#define AF_DISPLAY_NATIVE_W       1440
#define AF_DISPLAY_NATIVE_H       3120
#define AF_DISPLAY_GAME_W         1080
#define AF_DISPLAY_GAME_H         2340
#define AF_DISPLAY_FALLBACK_W     720
#define AF_DISPLAY_FALLBACK_H     1560
#define AF_DISPLAY_MAX_HZ         120
#define AF_DISPLAY_LTPO_RATES     "10,24,30,48,60,80,120"
#define AF_DISPLAY_HDR_MODES      "HDR10,HLG,HDR10+"
#define AF_DISPLAY_PPI            502
#define AF_DISPLAY_DPI            560

#define AF_AUDIO_RATE_HZ          48000
#define AF_AUDIO_BUFFER_FRAMES    144
#define AF_AUDIO_BIT_DEPTH        16
#define AF_AUDIO_LOW_LATENCY      1
#define AF_AUDIO_PRO_SUPPORT      1
#define AF_AUDIO_UNPROCESSED      0

#define AF_VIDEO_HW_DECODE        "AV1,VP9,HEVC,AVC"
#define AF_VIDEO_HW_ENCODE        "HEVC,AVC"

/* Export visibility macro for shared objects (.so) */
#if defined(__GNUC__) || defined(__clang__)
#define AF_API __attribute__((visibility("default")))
#else
#define AF_API
#endif

/* ---- Driver / Turnip configuration bitflags ---- */
typedef enum {
    AF_BACKEND_TURNIP_A8XX   = 0,
    AF_BACKEND_QUALCOMM_V800 = 1,
    AF_BACKEND_HYBRID_ZINK   = 2
} af_backend_t;

typedef enum {
    AF_RENDER_GMEM_AUTO   = 0,
    AF_RENDER_GMEM_FORCED = 1,
    AF_RENDER_SYSMEM      = 2
} af_render_path_t;

typedef enum {
    AF_COOLING_PASSIVE    = 0,
    AF_COOLING_AIR_FAN    = 1,
    AF_COOLING_TEC        = 2
} af_cooling_t;

typedef enum {
    AF_PHYSICS_CPU_ALL_CORES  = 0, /* 2 Phoenix L + 6 Phoenix M (0xFF, 8 threads) */
    AF_PHYSICS_CPU_PERF_ONLY  = 1, /* 6 Phoenix M (0x3F, 6 threads)               */
    AF_PHYSICS_GPU_LEGACY     = 2  /* Legacy GPU compute (discouraged)            */
} af_physics_target_t;

typedef enum {
    AF_NPU_INT8       = 0,
    AF_NPU_FP16       = 1,
    AF_NPU_MIXED      = 2
} af_npu_precision_t;

typedef enum {
    AF_TU_GMEM            = 1u << 0,
    AF_TU_SYSMEM          = 1u << 1,
    AF_TU_NOCONFORM       = 1u << 2,
    AF_TU_NOBIN           = 1u << 3,
    AF_TU_FLUSHALL        = 1u << 4,
    AF_TU_NOUBWC          = 1u << 5,
    AF_TU_NOLRZ           = 1u << 6,
    AF_TU_NOLRZFC         = 1u << 7,
    AF_TU_FORCECBUF       = 1u << 8,
    AF_TU_UNALIGNED_STORE = 1u << 9,
    AF_TU_DYNAMIC         = 1u << 10,
    AF_TU_HIPRIO          = 1u << 11
} af_tu_flags_t;

typedef enum {
    AF_IR3_SPILLALL       = 1u << 0,
    AF_IR3_NOPREAMBLE     = 1u << 1,
    AF_IR3_NOUBOOPT       = 1u << 2,
    AF_IR3_NOFP16         = 1u << 3
} af_ir3_debug_t;

typedef enum {
    AF_EXT_DESCRIPTOR_BUFFER = 1u << 0,
    AF_EXT_GPL               = 1u << 1,
    AF_EXT_ROBUSTNESS2       = 1u << 2,
    AF_EXT_FLOAT16_INT8      = 1u << 3,
    AF_EXT_RAY_QUERY         = 1u << 4,
    AF_EXT_FSR               = 1u << 5,
    AF_EXT_DYNAMIC_RENDERING = 1u << 6
} af_vk_ext_t;

typedef enum {
    AF_FD_UBWC_FLAG_HINT  = 1u << 0,
    AF_FD_HW_MULTIVIEW    = 1u << 1,
    AF_FD_FS_TEX_PREFETCH = 1u << 2,
    AF_FD_ASTC_DECODE     = 1u << 3,
    AF_FD_LRZ_DIR_TRACK   = 1u << 4,
    AF_FD_Z24UINT_S8UINT  = 1u << 5,
    AF_FD_8BIT_UBO        = 1u << 6,
    AF_FD_RAY_TRACING     = 1u << 7
} af_fd_features_t;

typedef struct {
    char     soc_name[32];
    char     abi[16];
    char     safe_isa[64];
    uint8_t  has_sve;
    char     governor[16];
    uint32_t prime_min_mhz;
    uint32_t prime_max_mhz;
    uint32_t perf_min_mhz;
    uint32_t perf_max_mhz;
    char     gpu_name[32];
    char     gl_version_ref[48];
    uint32_t gl_max_texture_size;
    uint32_t gl_max_msaa;
    uint32_t gl_compressed_fmts;
    uint32_t gl_extension_count;
    uint8_t  supports_astc;
    uint8_t  supports_compute_shaders;
    uint8_t  supports_tessellation;
    uint32_t ram_total_gb;
    uint32_t zram_total_mb;
    char     zram_algo[16];
    char     storage_fs[16];
    uint32_t storage_block_kb;
    uint32_t display_w;
    uint32_t display_h;
    uint32_t display_max_hz;
    char     ltpo_rates[40];
    char     hdr_modes[32];
    uint32_t audio_rate_hz;
    uint32_t audio_buffer_frames;
    uint8_t  audio_low_latency;
    uint8_t  audio_unprocessed;
    char     video_hw_decode[32];
    char     video_hw_encode[24];
} af_device_caps_t;

typedef struct {
    af_backend_t        backend;
    af_render_path_t    render_path;
    af_cooling_t        cooling;
    uint8_t             dxvk_active;         /* 1 if DXVK/VKD3D translation active */
    uint8_t             ubwc_enabled;        /* UBWC v5 hardware compression */
    uint8_t             lrz_enabled;         /* LRZ early depth rejection */
    uint8_t             concurrent_binning;  /* 3-slice parallel binning */
    uint8_t             compiler_threads;    /* IR3 shader compiler threads (2..8) */
    uint32_t            gpu_min_clk_mhz;
    uint32_t            gpu_max_clk_mhz;
    float               tdp_limit_watts;
    float               thermal_ceiling_c;
    uint32_t            tu_flags;            /* af_tu_flags_t bitmask */
    uint32_t            ir3_debug;           /* af_ir3_debug_t bitmask */
    uint32_t            vk_extensions;       /* af_vk_ext_t bitmask */
    uint32_t            fd_features;         /* af_fd_features_t bitmask */

    /* Heterogeneous CPU / GPU / NPU allocation */
    af_physics_target_t physics_target;
    uint8_t             physics_threads;     /* Default: 8 across all cores */
    uint32_t            physics_cpu_mask;    /* Default: 0xFF (all 8 cores) */
    uint8_t             gpu_render_isolation;
    uint8_t             npu_upscaling;
    uint8_t             npu_frame_assist;
    uint8_t             npu_shader_prefetch;
    uint8_t             npu_audio_dsp;
    uint8_t             npu_thermal_ai;
    af_npu_precision_t  npu_precision;

    /* Verified SM8750 subsystem compatibility tuning */
    uint32_t            shader_cache_max_gb; /* Safe default: 4 GB (f2fs + 12GB RAM) */
    uint8_t             zram_safe_mode;      /* 1 = clamp memory churn for lzo-rle ZRAM */
    uint32_t            render_width;        /* Default: 1080 (scaled down from 1440) */
    uint32_t            render_height;       /* Default: 2340 (19.5:9 exact match) */
    uint32_t            target_refresh_hz;   /* LTPO-matched: 10/24/30/48/60/80/120 */
    uint8_t             hdr_enabled;         /* 1 = HDR10/HLG/HDR10+ hint */
    uint8_t             audio_low_latency;   /* 1 = 48 kHz / 144 frames / no unprocessed */
    uint8_t             hw_video_decode;     /* 1 = expose HW AV1/VP9/HEVC/AVC hints */
} af_driver_config_t;

typedef struct {
    int      issues_fixed;
    char     summary[640];
} af_diag_report_t;

typedef struct {
    int      cpu_id;          /* 0..7 */
    uint8_t  is_prime;        /* 1 for Oryon Phoenix L (bits 6..7), 0 for Phoenix M (0..5) */
    uint32_t min_mhz;         /* 1017 or 384 */
    uint32_t max_ghz_mhz;     /* 4473 or 3532 */
    uint8_t  active;
    uint8_t  load_pct;
    char     role[32];
} af_core_plan_t;

typedef struct {
    int      slice_id;        /* 0..2 */
    int      gmem_mb;         /* 4 MB per slice */
    uint8_t  load_pct;
} af_gpu_slice_plan_t;

typedef struct {
    int                 active_cpu_cores;
    int                 cpu_share_pct;
    int                 gpu_share_pct;
    int                 npu_share_pct;
    af_core_plan_t      cores[AF_CPU_CORE_COUNT];
    af_gpu_slice_plan_t slices[AF_GPU_SLICE_COUNT];
} af_sched_plan_t;

typedef enum {
    AF_APP_GENERIC     = 0,
    AF_APP_SWITCH_EMU  = 1, /* Eden / Yuzu / Sudachi / Citron / Skyline / Ryujinx */
    AF_APP_WINLATOR_PC = 2, /* Winlator / Box64 / Mobox / MiceWine / GameHub      */
    AF_APP_RETRO_GL_VK = 3  /* Dolphin / PPSSPP / NetherSX2 / DuckStation / Vita3K */
} af_app_profile_t;

typedef struct {
    uint8_t  probed_ok;
    uint32_t mem_total_mb;
    uint32_t mem_available_mb;
    uint32_t swap_total_mb;
    uint32_t swap_free_mb;
    uint32_t cpu_online_count;
    uint8_t  has_sve_live;
    uint32_t prime_max_mhz_live;
    uint32_t perf_max_mhz_live;
    float    thermal_c_live;
    char     governor_live[24];
} af_runtime_stats_t;

typedef struct {
    uint32_t negotiate_calls;
    uint32_t get_inst_proc_calls;
    uint32_t get_phys_proc_calls;
    uint32_t create_device_calls;
    uint32_t enum_dev_ext_calls;
    uint32_t last_dev_ext_count;
    uint8_t  backend_loaded;
    char     loaded_backend_so[64];
    char     detected_app[48];
} af_icd_counters_t;

/* ---- Scheduler, Device Caps, Runtime Probe & Sanitizer API (libadreno830_sched.so) ---- */
AF_API void             af_device_get_caps(af_device_caps_t *caps);
AF_API int              af_device_probe_runtime(af_runtime_stats_t *out);
AF_API int              af_config_adapt_runtime(af_driver_config_t *cfg,
                                                const af_runtime_stats_t *rt,
                                                af_diag_report_t *report);
AF_API af_app_profile_t af_detect_app_profile(const char *proc_name,
                                              char *matched_label,
                                              size_t label_len);
AF_API int              af_read_self_cmdline(char *out, size_t out_len);
AF_API int              af_config_apply_app_profile(af_driver_config_t *cfg,
                                                    af_app_profile_t app,
                                                    af_diag_report_t *report);
AF_API const char      *af_app_profile_name(af_app_profile_t app);
AF_API void             af_config_init_default(af_driver_config_t *cfg);
AF_API int              af_config_apply_device_tuning(af_driver_config_t *cfg, af_diag_report_t *report);
AF_API int              af_config_resolve_issues(af_driver_config_t *cfg, af_diag_report_t *report);
AF_API void             af_sched_build_plan(const af_driver_config_t *cfg, af_sched_plan_t *plan);
AF_API int              af_sched_apply_affinity_mask(uint32_t mask);
AF_API int              af_format_tu_debug(const af_driver_config_t *cfg, char *out, size_t out_len);
AF_API int              af_format_fd_features(const af_driver_config_t *cfg, char *out, size_t out_len);
AF_API int              af_format_ir3_debug(const af_driver_config_t *cfg, char *out, size_t out_len);

/* ---- Binary PFS0 (.nsp) Parser API (libadreno830_nsp.so) ---- */
#define AF_NSP_MAX_ENTRIES 64

typedef enum {
    AF_PKG_UNKNOWN = 0,
    AF_PKG_BASE    = 1,
    AF_PKG_UPDATE  = 2,
    AF_PKG_DLC     = 3
} af_pkg_kind_t;

typedef struct {
    char     name[128];
    uint64_t offset;
    uint64_t size;
} af_pfs0_entry_t;

typedef struct {
    uint8_t          valid_pfs0;
    uint32_t         entry_count;
    uint32_t         nca_count;
    uint32_t         tik_count;
    char             title_id[17];     /* Uppercase 16 hex + NUL */
    af_pkg_kind_t    kind;
    uint8_t          matched_db;
    char             game_title[96];
    uint8_t          needs_unaligned_store;
    uint8_t          needs_nolrzfc;
    uint8_t          needs_astc_decode;
    af_pfs0_entry_t  entries[AF_NSP_MAX_ENTRIES];
} af_nsp_info_t;

AF_API af_pkg_kind_t af_nsp_detect_kind(const char *title_id);
AF_API int           af_nsp_parse_pfs0(const uint8_t *buf, size_t buf_len,
                                       const char *filename, af_nsp_info_t *out);
AF_API int           af_nsp_apply_unified_profile(const af_nsp_info_t *games, size_t count,
                                                  af_driver_config_t *cfg);
AF_API int           af_nsp_scan_directory(const char *dir_path, af_driver_config_t *cfg,
                                           af_nsp_info_t *out_games, size_t max_games);
AF_API size_t        af_nsp_build_synthetic_pfs0(const char *const *names,
                                                 const uint64_t *sizes,
                                                 size_t count,
                                                 uint8_t *out,
                                                 size_t out_cap);

/* ---- Vulkan ICD Wrapper API (libadrenoforge_icd.so) ---- */
AF_API int         af_icd_load_config_file(const char *path, af_driver_config_t *cfg);
AF_API int         af_icd_apply_profile_env(const af_driver_config_t *cfg, af_diag_report_t *report);
AF_API const char *af_icd_active_backend_so(const af_driver_config_t *cfg);
AF_API void        af_icd_get_counters(af_icd_counters_t *out);
AF_API void        af_icd_reinit(void);
AF_API int         vk_icdNegotiateLoaderICDInterfaceVersion(uint32_t *pVersion);
AF_API void       *vk_icdGetInstanceProcAddr(void *instance, const char *pName);
AF_API void       *vk_icdGetPhysicalDeviceProcAddr(void *instance, const char *pName);

#ifdef __cplusplus
}
#endif

#endif /* ADRENO830_DRIVER_H */
