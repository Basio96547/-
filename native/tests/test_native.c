#define _POSIX_C_SOURCE 200809L
#include "adreno830_driver.h"

#include <assert.h>
#include <dlfcn.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    /* 1. Verify exact SM8750 DevCheck Pro hardware capabilities (NO SVE!) */
    af_device_caps_t caps;
    af_device_get_caps(&caps);
    assert(strcmp(caps.soc_name, "SM8750") == 0);
    assert(caps.has_sve == 0);
    assert(strstr(caps.safe_isa, "armv8.7-a") != NULL);
    assert(strstr(caps.safe_isa, "sve") == NULL);
    assert(strcmp(caps.governor, "walt") == 0);
    assert(caps.prime_min_mhz == 1017 && caps.prime_max_mhz == 4473);
    assert(caps.perf_min_mhz == 384 && caps.perf_max_mhz == 3532);
    assert(caps.gl_max_texture_size == 16384);
    assert(caps.gl_compressed_fmts == 78);
    assert(caps.gl_extension_count == 125);
    assert(strcmp(caps.zram_algo, "lzo-rle") == 0);
    assert(strcmp(caps.storage_fs, "f2fs") == 0);
    assert(caps.display_w == 1440 && caps.display_h == 3120 && caps.display_max_hz == 120);
    assert(caps.audio_rate_hz == 48000 && caps.audio_buffer_frames == 144 && caps.audio_unprocessed == 0);
    assert(strcmp(caps.video_hw_decode, "AV1,VP9,HEVC,AVC") == 0);
    printf("[PASS] Verified SM8750 caps: ISA=%s (SVE=0) | Phoenix L=%uMHz M=%uMHz | gov=%s\n",
           caps.safe_isa, caps.prime_max_mhz, caps.perf_max_mhz, caps.governor);

    /* 2. Default config uses all 8 Oryon cores (0xFF) + ZRAM-safe 4G cache + 1080x2340@120Hz */
    af_driver_config_t cfg;
    af_config_init_default(&cfg);
    assert(cfg.physics_target == AF_PHYSICS_CPU_ALL_CORES);
    assert(cfg.physics_cpu_mask == 0xFFu);
    assert(cfg.physics_threads == 8);
    assert(cfg.compiler_threads == 8);
    assert(cfg.gpu_render_isolation == 1);
    assert(cfg.shader_cache_max_gb == 4);
    assert(cfg.zram_safe_mode == 1);
    assert(cfg.render_width == 1080 && cfg.render_height == 2340);
    assert(cfg.target_refresh_hz == 120);

    af_sched_plan_t plan;
    af_sched_build_plan(&cfg, &plan);
    assert(plan.active_cpu_cores == 8);
    assert(plan.cores[0].min_mhz == 384 && plan.cores[0].max_ghz_mhz == 3532);
    assert(plan.cores[6].min_mhz == 1017 && plan.cores[6].max_ghz_mhz == 4473);
    assert(plan.cpu_share_pct + plan.gpu_share_pct + plan.npu_share_pct == 100);
    assert(plan.slices[0].gmem_mb == 4);
    assert(plan.slices[1].gmem_mb == 4);
    assert(plan.slices[2].gmem_mb == 4);

    /* 3. Conflict sanitizer fixes gmem+sysmem, nobin, IR3, TDP, ZRAM cache, LTPO snap, partial cores */
    cfg.tu_flags |= AF_TU_SYSMEM | AF_TU_NOBIN | AF_TU_FLUSHALL | AF_TU_NOUBWC | AF_TU_NOLRZ;
    cfg.ir3_debug |= AF_IR3_SPILLALL | AF_IR3_NOPREAMBLE;
    cfg.vk_extensions &= ~(AF_EXT_DESCRIPTOR_BUFFER | AF_EXT_GPL);
    cfg.vk_extensions |= AF_EXT_RAY_QUERY;
    cfg.fd_features &= ~(AF_FD_RAY_TRACING | AF_FD_ASTC_DECODE);
    cfg.cooling = AF_COOLING_PASSIVE;
    cfg.tdp_limit_watts = 13.5f;
    cfg.gpu_min_clk_mhz = 1050;
    cfg.gpu_max_clk_mhz = 1080;
    cfg.physics_target = AF_PHYSICS_GPU_LEGACY;
    cfg.physics_cpu_mask = 0xC0u;
    cfg.physics_threads = 2;
    cfg.shader_cache_max_gb = 12; /* Exceeds ZRAM-safe cap */
    cfg.target_refresh_hz = 77;   /* Snaps to 80 Hz LTPO step */

    af_diag_report_t report;
    int fixed = af_config_resolve_issues(&cfg, &report);
    assert(fixed >= 10);
    assert(!(cfg.tu_flags & AF_TU_SYSMEM));
    assert(!(cfg.tu_flags & AF_TU_NOBIN));
    assert(!(cfg.tu_flags & AF_TU_FLUSHALL));
    assert(cfg.ubwc_enabled == 1);
    assert(cfg.lrz_enabled == 1);
    assert(!(cfg.ir3_debug & AF_IR3_SPILLALL));
    assert((cfg.vk_extensions & AF_EXT_DESCRIPTOR_BUFFER) != 0);
    assert((cfg.fd_features & AF_FD_RAY_TRACING) != 0);
    assert((cfg.fd_features & AF_FD_ASTC_DECODE) != 0);
    assert(cfg.tdp_limit_watts <= 8.6f);
    assert(cfg.gpu_min_clk_mhz + 80 <= cfg.gpu_max_clk_mhz);
    assert(cfg.physics_cpu_mask == 0xFFu);
    assert(cfg.physics_threads == 8);
    assert(cfg.shader_cache_max_gb == 4);
    assert(cfg.target_refresh_hz == 80);
    printf("[PASS] Conflict resolver fixed %d issues: %s\n", fixed, report.summary);

    /* 4. Binary PFS0 (.nsp) parser & unified Turnip profile */
    assert(af_nsp_detect_kind("0100F2C0115B6000") == AF_PKG_BASE);
    assert(af_nsp_detect_kind("0100F2C0115B6800") == AF_PKG_UPDATE);
    assert(af_nsp_detect_kind("0100F2C0115B7001") == AF_PKG_DLC);

    const char *totk_names[] = { "0100f2c0115b60000000000000000001.tik", "main.nca" };
    const uint64_t totk_sizes[] = { 704ull, 16000000000ull };
    uint8_t buf1[512];
    size_t len1 = af_nsp_build_synthetic_pfs0(totk_names, totk_sizes, 2, buf1, sizeof(buf1));
    assert(len1 > 32);

    af_nsp_info_t games[2];
    assert(af_nsp_parse_pfs0(buf1, len1, "Zelda.nsp", &games[0]) == 0);
    assert(games[0].valid_pfs0 == 1);
    assert(games[0].matched_db == 1);
    assert(games[0].nca_count == 1);
    assert(games[0].tik_count == 1);
    assert(games[0].needs_unaligned_store == 1);

    const char *sc_names[] = { "0100a3d008c5c0000000000000000001.tik", "scarlet.nca" };
    const uint64_t sc_sizes[] = { 704ull, 6800000000ull };
    uint8_t buf2[512];
    size_t len2 = af_nsp_build_synthetic_pfs0(sc_names, sc_sizes, 2, buf2, sizeof(buf2));
    assert(af_nsp_parse_pfs0(buf2, len2, "Scarlet.nsp", &games[1]) == 0);
    assert(games[1].needs_nolrzfc == 1);

    assert(af_nsp_apply_unified_profile(games, 2, &cfg) == 0);
    assert((cfg.tu_flags & AF_TU_UNALIGNED_STORE) != 0);
    assert((cfg.tu_flags & AF_TU_NOLRZFC) != 0);
    assert((cfg.fd_features & AF_FD_ASTC_DECODE) != 0);
    printf("[PASS] PFS0 NSP parser matched: %s + %s\n", games[0].game_title, games[1].game_title);

    /* 5. Real shared library (.so) lazy on-demand Vulkan ICD shim & env exports */
    af_icd_counters_t pre_ctr;
    af_icd_get_counters(&pre_ctr);
    assert(pre_ctr.backend_loaded == 0 && pre_ctr.negotiate_calls == 0);

    uint32_t ver = 7;
    assert(vk_icdNegotiateLoaderICDInterfaceVersion(&ver) == 0);
    assert(ver == 5);
    assert(af_icd_apply_profile_env(&cfg, &report) == 0);
    assert(strcmp(getenv("AF_EXEC_MODE"), "on_demand") == 0);
    assert(strcmp(getenv("CPU_ALL_CORES_BALANCE"), "1") == 0);
    assert(strcmp(getenv("CPU_PHYSICS_AFFINITY"), "0xFF") == 0);
    assert(strcmp(getenv("OMP_NUM_THREADS"), "8") == 0);
    assert(strcmp(getenv("QNN_HTP_ENABLE"), "1") == 0);
    assert(strcmp(getenv("AF_CPU_HAS_SVE"), "0") == 0);
    assert(strstr(getenv("AF_CPU_ISA"), "sve") == NULL);
    assert(strcmp(getenv("AF_CPU_GOVERNOR"), "walt") == 0);
    assert(strcmp(getenv("AF_PRIME_MAX_MHZ"), "4473") == 0);
    assert(strcmp(getenv("AF_PERF_MAX_MHZ"), "3532") == 0);
    assert(strcmp(getenv("MESA_SHADER_CACHE_MAX_SIZE"), "4G") == 0);
    assert(strcmp(getenv("AF_ZRAM_ALGO"), "lzo-rle") == 0);
    assert(strcmp(getenv("AF_STORAGE_FS"), "f2fs") == 0);
    assert(strcmp(getenv("AAUDIO_SAMPLE_RATE"), "48000") == 0);
    assert(strcmp(getenv("AAUDIO_BUFFER_FRAMES"), "144") == 0);
    assert(strcmp(getenv("AF_AUDIO_UNPROCESSED"), "0") == 0);
    assert(strcmp(getenv("AF_VIDEO_HW_DECODE"), "AV1,VP9,HEVC,AVC") == 0);
    assert(strstr(getenv("AF_HDR_MODES"), "HDR10+") != NULL);
    assert(strstr(getenv("TU_DEBUG"), "unaligned_store") != NULL);
    assert(strstr(getenv("TU_DEBUG"), "nolrzfc") != NULL);
    assert(strcmp(af_icd_active_backend_so(&cfg), "libvulkan_freedreno.so") == 0);

    /* 6. Real config file loader & POSIX .nsp directory scanner */
    const char *tmp_cfg = "/tmp/af_test.conf";
    FILE *cf = fopen(tmp_cfg, "w");
    assert(cf != NULL);
    fprintf(cf,
            "backend=turnip\ncooling=tec\nmax_clk=1080\ntdp=12.0\n"
            "physics_mask=0xFF\nphysics_threads=8\nnpu=1\n"
            "cache_gb=4\nzram_safe=1\nrender_res=1080x2340\nrefresh_hz=120\nhdr=1\naudio_ll=1\nhw_video=1\n");
    fclose(cf);
    af_driver_config_t cfg_loaded;
    af_config_init_default(&cfg_loaded);
    assert(af_icd_load_config_file(tmp_cfg, &cfg_loaded) >= 12);
    assert(cfg_loaded.gpu_max_clk_mhz == 1080);
    assert(cfg_loaded.cooling == AF_COOLING_TEC);
    assert(cfg_loaded.render_width == 1080 && cfg_loaded.render_height == 2340);
    assert(cfg_loaded.target_refresh_hz == 120);
    remove(tmp_cfg);

    system("mkdir -p /tmp/af_nsp_test");
    FILE *nf = fopen("/tmp/af_nsp_test/zelda_totk.nsp", "wb");
    assert(nf != NULL);
    assert(fwrite(buf1, 1, len1, nf) == len1);
    fclose(nf);
    af_nsp_info_t scanned[8];
    int n_found = af_nsp_scan_directory("/tmp/af_nsp_test", &cfg_loaded, scanned, 8);
    assert(n_found == 1);
    assert(scanned[0].matched_db == 1);
    system("rm -rf /tmp/af_nsp_test");

    printf("[PASS] Config loader & POSIX NSP directory scanner verified (%d game)\n", n_found);

    /* 7. Live runtime hardware probe & dynamic RAM/thermal adaptation */
    af_runtime_stats_t rt;
    assert(af_device_probe_runtime(&rt) == 0);
    assert(rt.probed_ok == 1 && rt.mem_total_mb > 0 && rt.cpu_online_count >= 1);

    af_driver_config_t dyn_cfg;
    af_config_init_default(&dyn_cfg);
    af_runtime_stats_t hot_low_ram = { 1, 12000, 1400, 8796, 1200, 8, 0, 4473, 3532, 48.5f, "walt" };
    af_diag_report_t dyn_rep;
    memset(&dyn_rep, 0, sizeof(dyn_rep));
    assert(af_config_adapt_runtime(&dyn_cfg, &hot_low_ram, &dyn_rep) == 0);
    assert(dyn_cfg.shader_cache_max_gb == 2);
    assert(dyn_cfg.gpu_max_clk_mhz == 820);
    printf("[PASS] Live probe ok (mem=%u/%uMB, cpus=%u) & dynamic RAM/thermal adapt verified\n",
           rt.mem_available_mb, rt.mem_total_mb, rt.cpu_online_count);

    /* 8. Automatic process / emulator detection */
    char label[48];
    assert(af_detect_app_profile("org.eden.emulator", label, sizeof(label)) == AF_APP_SWITCH_EMU);
    assert(strcmp(label, "eden") == 0);
    assert(af_detect_app_profile("com.winlator.cmod", label, sizeof(label)) == AF_APP_WINLATOR_PC);
    assert(strcmp(label, "winlator") == 0);
    assert(af_detect_app_profile("org.ppsspp.ppsspp", label, sizeof(label)) == AF_APP_RETRO_GL_VK);
    assert(strcmp(label, "ppsspp") == 0);
    assert(af_detect_app_profile("com.example.unknown", label, sizeof(label)) == AF_APP_GENERIC);

    af_driver_config_t sw_cfg;
    af_config_init_default(&sw_cfg);
    af_config_apply_app_profile(&sw_cfg, AF_APP_SWITCH_EMU, NULL);
    assert((sw_cfg.tu_flags & AF_TU_UNALIGNED_STORE) != 0);
    assert(sw_cfg.target_refresh_hz == 60);
    assert(sw_cfg.dxvk_active == 0);
    printf("[PASS] Auto app profile detection verified (Eden / Winlator / PPSSPP)\n");

    /* 9. Real dlopen Vulkan ICD chaining + active vkCreateDevice/extension interception */
    const char *stub_src = "/tmp/af_stub_icd.c";
    const char *stub_so  = "/tmp/af_stub_icd.so";
    FILE *sf = fopen(stub_src, "w");
    assert(sf != NULL);
    fprintf(sf,
            "#include <stdint.h>\n"
            "#include <string.h>\n"
            "static int32_t stub_create_dev(void *p, const void *ci, const void *a, void **d) {\n"
            "  (void)p; (void)ci; (void)a; if (d) *d = (void*)0x1234; return 0;\n"
            "}\n"
            "static int32_t stub_enum_ext(void *p, const char *l, uint32_t *cnt, void *props) {\n"
            "  (void)p; (void)l; (void)props; if (cnt) *cnt = 125; return 0;\n"
            "}\n"
            "int vk_icdNegotiateLoaderICDInterfaceVersion(uint32_t *v) { if (*v > 6) *v = 6; return 0; }\n"
            "void *vk_icdGetInstanceProcAddr(void *inst, const char *name) {\n"
            "  (void)inst;\n"
            "  if (strcmp(name, \"vkCreateDevice\") == 0) return (void*)stub_create_dev;\n"
            "  if (strcmp(name, \"vkEnumerateDeviceExtensionProperties\") == 0) return (void*)stub_enum_ext;\n"
            "  return NULL;\n"
            "}\n"
            "void *vk_icdGetPhysicalDeviceProcAddr(void *i, const char *n) { (void)i; (void)n; return NULL; }\n");
    fclose(sf);
    assert(system("gcc -shared -fPIC /tmp/af_stub_icd.c -o /tmp/af_stub_icd.so") == 0);

    setenv("AF_CHAIN_ICD_SO", stub_so, 1);
    setenv("AF_FORCE_APP", "org.eden.emulator", 1);
    af_icd_reinit();

    uint32_t neg_ver = 7;
    assert(vk_icdNegotiateLoaderICDInterfaceVersion(&neg_ver) == 0);
    assert(neg_ver == 6);

    typedef int32_t (*pfn_cd_t)(void *, const void *, const void *, void **);
    typedef int32_t (*pfn_ee_t)(void *, const char *, uint32_t *, void *);
    pfn_cd_t fn_cd = (pfn_cd_t)vk_icdGetInstanceProcAddr(NULL, "vkCreateDevice");
    pfn_ee_t fn_ee = (pfn_ee_t)vk_icdGetInstanceProcAddr(NULL, "vkEnumerateDeviceExtensionProperties");
    assert(fn_cd != NULL && fn_ee != NULL);
    assert(vk_icdGetInstanceProcAddr(NULL, "vkGetInstanceProcAddr") == (void *)vk_icdGetInstanceProcAddr);

    void *fake_dev = NULL;
    uint32_t ext_cnt = 0;
    assert(fn_cd(NULL, NULL, NULL, &fake_dev) == 0 && fake_dev == (void *)0x1234);
    assert(fn_ee(NULL, NULL, &ext_cnt, NULL) == 0 && ext_cnt == 125);

    af_icd_counters_t ctr;
    af_icd_get_counters(&ctr);
    assert(ctr.backend_loaded == 1);
    assert(ctr.create_device_calls == 1);
    assert(ctr.enum_dev_ext_calls == 1);
    assert(ctr.last_dev_ext_count == 125);
    assert(strcmp(ctr.detected_app, "eden") == 0);

    unsetenv("AF_CHAIN_ICD_SO");
    unsetenv("AF_FORCE_APP");
    remove(stub_src);
    remove(stub_so);

    printf("[PASS] Real dlopen ICD chain & vkCreateDevice/ext interception verified (app=%s, ext=%u)\n",
           ctr.detected_app, ctr.last_dev_ext_count);
    printf("[PASS] ICD shim env ready: ISA=%s | MODE=%s | AUDIO=%sHz/%sf | CACHE=%s\n",
           getenv("AF_CPU_ISA"), getenv("AF_DISPLAY_MODE"),
           getenv("AAUDIO_SAMPLE_RATE"), getenv("AAUDIO_BUFFER_FRAMES"),
           getenv("MESA_SHADER_CACHE_MAX_SIZE"));
    printf("[ALL NATIVE .SO TESTS PASSED]\n");
    return 0;
}
