import { BACKEND_META, getHeteroConfig, getTurnipConfig } from '../data/presets';
import type { ExportedFile, GpuDriverProfile } from '../types/driver';

function formatHz(mhz: number): number {
  return Math.round(mhz * 1_000_000);
}

export function generateTurnipEnvScript(profile: GpuDriverProfile): string {
  const backend = BACKEND_META[profile.backend];
  const tu = getTurnipConfig(profile);
  const h = getHeteroConfig(profile);
  const tuFlags = [...profile.tuDebugFlags];
  if (tu.highPriorityQueue && !tuFlags.includes('hiprio')) tuFlags.push('hiprio');
  const dxvkAsync = profile.asyncShaderCompile ? '1' : '0';

  const fdFeatures = tu.fdDevFeatures.map((f) => `${f}=1`);
  if (tu.ubwcVersion === 'disabled') fdFeatures.push('disable_ubwc=1');
  if (tu.lrzMode === 'disabled') fdFeatures.push('disable_lrz=1');

  const ir3Flags = [...tu.ir3DebugFlags];
  if (!tu.ir3PreambleOpt && !ir3Flags.includes('nopreamble')) ir3Flags.push('nopreamble');
  if (!tu.ir3UboPushOpt && !ir3Flags.includes('nouboopt')) ir3Flags.push('nouboopt');
  if (!tu.ir3Fp16Promotion && !ir3Flags.includes('nofp16')) ir3Flags.push('nofp16');

  const dxvkConfigParts = [
    `dxgi.maxFrameRate=${profile.maxFpsCap}`,
    `d3d11.maxFeatureLevel=12_1`,
    `dxvk.numCompilerThreads=${tu.compilerThreads}`,
    `d3d11.invariantPosition=${tu.dxvkInvariantPosition ? 'True' : 'False'}`,
    `dxgi.enableDummyCompositionSwapchain=False`,
  ];

  const lines: string[] = [
    '#!/usr/bin/env bash',
    '# ===================================================================',
    '# AdrenoForge 8E — Ultra-Tuned Mesa Turnip A830 GPU Environment',
    `# Profile     : ${profile.name} (v${profile.version})`,
    `# Author      : ${profile.author}`,
    `# Backend     : ${backend.name}`,
    `# Mesa Branch : ${tu.mesaBranch} | Slice: ${tu.sliceStrategy} | UBWC: ${tu.ubwcVersion}`,
    '# ===================================================================',
    '',
    `export ADRENO_DRIVER_PROFILE="${profile.name}"`,
    `export MESA_LOADER_DRIVER_OVERRIDE="${profile.backend === 'hybrid_zink' ? 'zink' : 'kgsl'}"`,
    `export TU_DEBUG="${tuFlags.join(',') || 'gmem'}"`,
    `export FD_DEV_FEATURES="${fdFeatures.join(':')}"`,
    `export IR3_SHADER_DEBUG="${ir3Flags.join(',')}"`,
    `export TU_BREADCRUMBS="${tu.tuBreadcrumbs ? '1' : '0'}"`,
    `export MESA_VK_WSI_PRESENT_MODE="${profile.presentMode}"`,
    `export MESA_SHADER_CACHE_DISABLE="${profile.shaderDiskCache ? 'false' : 'true'}"`,
    `export MESA_SHADER_CACHE_MAX_SIZE="${tu.shaderCacheMaxGb}G"`,
    `export MESA_GL_VERSION_OVERRIDE="4.6COMPAT"`,
    `export MESA_GLES_VERSION_OVERRIDE="3.2"`,
    '',
    '# Adreno 830 Turnip Subsystem Directives',
    `export TU_LRZ_MODE="${tu.lrzMode}"`,
    `export TU_DESCRIPTOR_MODE="${tu.descriptorMode}"`,
    `export TU_UBWC_PROFILE="${tu.ubwcVersion}"`,
    `export TU_SLICE_STRATEGY="${tu.sliceStrategy}"`,
    `export TU_CONCURRENT_BINNING="${tu.concurrentBinning ? '1' : '0'}"`,
    `export TU_VRS_TIER="${tu.vrsTier}"`,
    `export IR3_BINDLESS_TEX="${tu.ir3BindlessTex ? '1' : '0'}"`,
    '',
    '# Vulkan Extension Overrides',
    `export ADRENO_VK_EXT_LIST="${profile.vulkanExtensions.join(',')}"`,
    profile.vulkanExtensions.includes('VK_EXT_descriptor_buffer')
      ? 'export TU_ENABLE_DESCRIPTOR_BUFFER="1"'
      : 'export TU_ENABLE_DESCRIPTOR_BUFFER="0"',
    '',
    '# DXVK / VKD3D Translation Layer',
    `export DXVK_ASYNC="${dxvkAsync}"`,
    `export DXVK_STATE_CACHE="${profile.shaderDiskCache ? '1' : '0'}"`,
    `export DXVK_FRAME_RATE="${profile.maxFpsCap}"`,
    `export DXVK_CONFIG="${dxvkConfigParts.join(';')}"`,
    profile.dxvkStack === 'vkd3d_proton_2_13'
      ? `export VKD3D_CONFIG="dxr11,descriptor_heap${profile.vulkanExtensions.includes('VK_KHR_ray_query') ? '' : ',nodxr'}"`
      : 'export VKD3D_CONFIG="nodxr"',
    profile.dxvkStack === 'vkd3d_proton_2_13'
      ? 'export VKD3D_FEATURE_LEVEL="12_2"'
      : '# VKD3D stack inactive',
    `export VKD3D_SHADER_CACHE_PATH="\${HOME}/.cache/vkd3d_a830"`,
    profile.backend === 'hybrid_zink'
      ? 'export ZINK_DESCRIPTORS="lazy"'
      : '# Zink inactive',
    '',
    '# Heterogeneous Scheduler (CPU Physics / GPU Graphics / NPU Hexagon HTP)',
    `export ADRENO_HETERO_PHYSICS="${h.physicsTarget}"`,
    `export CPU_PHYSICS_THREADS="${h.physicsThreads}"`,
    `export CPU_PHYSICS_AFFINITY="${h.physicsAffinityMask}"`,
    `export CPU_ALL_CORES_BALANCE="${h.physicsAffinityMask === '0xFF' && h.physicsThreads === 8 ? '1' : '0'}"`,
    `export OMP_NUM_THREADS="${h.physicsThreads}"`,
    `export MESA_GLTHREAD="true"`,
    `export GPU_RENDER_ISOLATION="${h.gpuRenderIsolation ? '1' : '0'}"`,
    `export QNN_HTP_ENABLE="${h.npuUpscaling || h.npuFrameAssist || h.npuShaderPrefetch || h.npuAudioSpatial || h.npuThermalGovernor ? '1' : '0'}"`,
    `export QNN_PRECISION="${h.npuPrecision}"`,
    `export QNN_UPSCALING="${h.npuUpscaling ? '1' : '0'}"`,
    `export QNN_FRAME_ASSIST="${h.npuFrameAssist ? '1' : '0'}"`,
    `export QNN_SHADER_PREFETCH="${h.npuShaderPrefetch ? '1' : '0'}"`,
    `export QNN_AUDIO_DSP="${h.npuAudioSpatial ? '1' : '0'}"`,
    `export QNN_THERMAL_AI="${h.npuThermalGovernor ? '1' : '0'}"`,
    '',
    `# Target Anisotropy: ${profile.anisotropicFilter}x | Resolution Scale: ${profile.resolutionScale.toFixed(2)}x`,
  ];

  if (profile.customEnvPairs.trim()) {
    lines.push('', '# Custom User Environment Pairs');
    profile.customEnvPairs
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#') && l.includes('='))
      .forEach((pair) => {
        lines.push(`export ${pair}`);
      });
  }

  lines.push('', 'echo "[AdrenoForge 8E] Turnip A830 ultra environment loaded."', '');
  return lines.join('\n');
}

export function generateMesonCrossFile(profile: GpuDriverProfile): string {
  const tu = getTurnipConfig(profile);
  const ndkVer = tu.ndkVersion === 'r27c' ? '27.2.12479018' : '26.3.11579264';
  const optFlags = [
    "'-O3'",
    `'-march=${tu.marchTune}'`,
    "'-fomit-frame-pointer'",
    "'-funroll-loops'",
    "'-D__ANDROID_API__=31'",
  ].join(', ');

  return [
    '# Meson cross-file generated by AdrenoForge 8E',
    `# Target: Qualcomm Snapdragon 8 Elite (Adreno 830 / ARM64) | NDK ${tu.ndkVersion}`,
    '',
    '[binaries]',
    `ar = '@NDK_PATH@/toolchains/llvm/prebuilt/linux-x86_64/bin/llvm-ar'`,
    `c = ['@NDK_PATH@/toolchains/llvm/prebuilt/linux-x86_64/bin/aarch64-linux-android31-clang']`,
    `cpp = ['@NDK_PATH@/toolchains/llvm/prebuilt/linux-x86_64/bin/aarch64-linux-android31-clang++', '-fno-exceptions', '-fno-unwind-tables', '-fno-asynchronous-unwind-tables', '--start-no-unused-arguments', '-static-libstdc++', '--end-no-unused-arguments']`,
    `strip = '@NDK_PATH@/toolchains/llvm/prebuilt/linux-x86_64/bin/llvm-strip'`,
    `c_ld = 'lld'`,
    `cpp_ld = 'lld'`,
    `pkg-config = '/usr/bin/pkg-config'`,
    '',
    '[built-in options]',
    `c_args = [${optFlags}]`,
    `cpp_args = [${optFlags}]`,
    `c_link_args = ['-Wl,-z,max-page-size=16384', '-Wl,--gc-sections']`,
    `cpp_link_args = ['-Wl,-z,max-page-size=16384', '-Wl,--gc-sections']`,
    '',
    '[host_machine]',
    "system = 'android'",
    "cpu_family = 'aarch64'",
    "cpu = 'generic'",
    "endian = 'little'",
    '',
    `# Recommended NDK build version: ${ndkVer}`,
    '',
  ].join('\n');
}

export function generateTurnipBuildScript(profile: GpuDriverProfile): string {
  const tu = getTurnipConfig(profile);
  const mesaRepo =
    tu.mesaBranch === 'turnip_a8xx_exp'
      ? 'https://gitlab.freedesktop.org/mesa/mesa.git'
      : tu.mesaBranch === 'mesa_main_25_2'
      ? 'https://gitlab.freedesktop.org/mesa/mesa.git'
      : 'https://gitlab.freedesktop.org/mesa/mesa.git';
  const branch =
    tu.mesaBranch === 'mesa_stable_25_1' ? 'mesa-25.1' : 'main';
  const ndkTag = tu.ndkVersion === 'r27c' ? 'android-ndk-r27c' : 'android-ndk-r26d';

  return [
    '#!/usr/bin/env bash',
    'set -euo pipefail',
    '# ===================================================================',
    '# AdrenoForge 8E — Automated Mesa Turnip (Adreno 830) Builder',
    `# Profile     : ${profile.name} (v${profile.version})`,
    `# Mesa Branch : ${branch} | NDK: ${ndkTag} | LTO: ${tu.ltoBuild ? 'ON' : 'OFF'}`,
    `# March Tune  : ${tu.marchTune}`,
    '# Requirements: Linux/WSL2, git, meson, ninja, python3, zip, unzip, curl',
    '# ===================================================================',
    '',
    `WORKDIR="\${PWD}/turnip-a830-build"`,
    `NDK_DIR="\${WORKDIR}/${ndkTag}"`,
    `MESA_DIR="\${WORKDIR}/mesa"`,
    `BUILD_DIR="\${MESA_DIR}/build-android-arm64"`,
    `OUT_ZIP="\${PWD}/Turnip-8Elite-Adreno830-v${profile.version}.zip"`,
    '',
    'mkdir -p "${WORKDIR}"',
    '',
    '# 1. Download Android NDK if missing',
    'if [ ! -d "${NDK_DIR}" ]; then',
    `  echo "[1/5] Downloading ${ndkTag}..."`,
    `  curl -fsSL "https://dl.google.com/android/repository/${ndkTag}-linux.zip" -o "\${WORKDIR}/ndk.zip"`,
    '  unzip -q "${WORKDIR}/ndk.zip" -d "${WORKDIR}"',
    '  rm -f "${WORKDIR}/ndk.zip"',
    'fi',
    '',
    '# 2. Clone Mesa source',
    'if [ ! -d "${MESA_DIR}" ]; then',
    `  echo "[2/5] Cloning Mesa (${branch})..."`,
    `  git clone --depth=1 --branch "${branch}" "${mesaRepo}" "\${MESA_DIR}"`,
    'fi',
    '',
    '# 3. Apply optional AdrenoForge 8E reference tuning patch if present',
    'if [ -f "0001-turnip-a830-tuning.patch" ]; then',
    '  echo "[3/5] Inspecting reference tuning patch..."',
    '  git -C "${MESA_DIR}" apply --check "${PWD}/0001-turnip-a830-tuning.patch" || echo "NOTE: Apply manually against matching Mesa commit."',
    'fi',
    '',
    '# 4. Prepare cross-file and configure Meson',
    'echo "[4/5] Configuring Meson + Ninja..."',
    'sed "s|@NDK_PATH@|${NDK_DIR}|g" android-arm64-ndk27.cross > "${WORKDIR}/android-arm64.cross"',
    'meson setup "${BUILD_DIR}" "${MESA_DIR}" \\',
    '  --cross-file "${WORKDIR}/android-arm64.cross" \\',
    '  -Dbuildtype=release \\',
    `  -Db_lto=${tu.ltoBuild ? 'true' : 'false'} \\`,
    '  -Db_ndebug=true \\',
    '  -Dplatforms=android \\',
    '  -Dplatform-sdk-version=31 \\',
    '  -Dandroid-stub=true \\',
    '  -Dgallium-drivers= \\',
    '  -Dvulkan-drivers=freedreno \\',
    '  -Dfreedreno-kmds=kgsl \\',
    '  -Degl=disabled \\',
    '  -Dglx=disabled \\',
    '  -Dllvm=disabled',
    '',
    'ninja -C "${BUILD_DIR}" -j"$(nproc)"',
    '',
    '# 5. Strip & Package AdrenoTools Driver ZIP',
    'echo "[5/5] Packaging AdrenoTools ZIP..."',
    'LIB_SO="${BUILD_DIR}/src/freedreno/vulkan/libvulkan_freedreno.so"',
    '"${NDK_DIR}/toolchains/llvm/prebuilt/linux-x86_64/bin/llvm-strip" --strip-unneeded "${LIB_SO}"',
    'STAGE="${WORKDIR}/pkg"',
    'rm -rf "${STAGE}" && mkdir -p "${STAGE}"',
    'cp "${LIB_SO}" "${STAGE}/libvulkan_freedreno.so"',
    'cp "${PWD}/meta.json" "${STAGE}/meta.json"',
    'cp "${PWD}/turnip-8elite.env.sh" "${STAGE}/turnip-8elite.env.sh"',
    '(cd "${STAGE}" && zip -9 -r "${OUT_ZIP}" .)',
    '',
    'echo "DONE! Ready to import into Winlator / Eden / Dolphin:"',
    'echo "  -> ${OUT_ZIP}"',
    '',
  ].join('\n');
}

export function generateTurnipPatchTemplate(profile: GpuDriverProfile): string {
  const tu = getTurnipConfig(profile);
  return [
    `# AdrenoForge 8E — Turnip Adreno 830 Tuning Patch Template`,
    `# Profile: ${profile.name} (v${profile.version})`,
    `# Branch : ${tu.mesaBranch}`,
    `# Notes  : ${tu.mesaPatchNotes}`,
    `#`,
    `# Reference configuration directives for freedreno/turnip source:`,
    `#   GMEM Budget        : ${profile.gmemSizeMb} MB (${tu.sliceStrategy})`,
    `#   UBWC Profile       : ${tu.ubwcVersion}`,
    `#   LRZ Mode           : ${tu.lrzMode}`,
    `#   Concurrent Binning : ${tu.concurrentBinning ? 'ENABLED' : 'DISABLED'}`,
    `#   High Priority KGSL : ${tu.highPriorityQueue ? 'ENABLED' : 'DISABLED'}`,
    `#   IR3 Early Preamble : ${tu.ir3PreambleOpt ? 'ENABLED' : 'DISABLED'}`,
    `#   IR3 UBO Push Opt   : ${tu.ir3UboPushOpt ? 'ENABLED' : 'DISABLED'}`,
    `#   IR3 FP16 Promotion : ${tu.ir3Fp16Promotion ? 'ENABLED' : 'DISABLED'}`,
    `#   Descriptor Mode    : ${tu.descriptorMode}`,
    `#   Ray Tracing Feature: ${tu.fdDevFeatures.includes('has_ray_tracing') ? 'ENABLED' : 'DISABLED'}`,
    `#`,
    `# NOTE: Exact line offsets differ across Mesa commits; apply these settings`,
    `# via tu_env / FD_DEV_FEATURES above first, or match against fd_dev_info.c`,
    `# in your local Mesa tree before compiling with build-turnip-a830.sh.`,
    '',
    `diff --git a/src/freedreno/common/freedreno_devices.py b/src/freedreno/common/freedreno_devices.py`,
    `--- a/src/freedreno/common/freedreno_devices.py`,
    `+++ b/src/freedreno/common/freedreno_devices.py`,
    `@@ Adreno 830 (Gen 8 Sliced) Reference Properties @@`,
    `+ # gmem_size_kb = ${profile.gmemSizeMb * 1024}`,
    `+ # has_lrz_dir_tracking = ${tu.fdDevFeatures.includes('has_lrz_dir_tracking') ? 'True' : 'False'}`,
    `+ # has_fs_tex_prefetch = ${tu.fdDevFeatures.includes('has_fs_tex_prefetch') ? 'True' : 'False'}`,
    `+ # has_sampler_astc_decode_mode = ${tu.fdDevFeatures.includes('has_sampler_astc_decode_mode') ? 'True' : 'False'}`,
    `+ # has_ray_tracing = ${tu.fdDevFeatures.includes('has_ray_tracing') ? 'True' : 'False'}`,
    `+ # enable_tp_ubwc_flag_hint = ${tu.fdDevFeatures.includes('enable_tp_ubwc_flag_hint') ? 'True' : 'False'}`,
    '',
  ].join('\n');
}

export function generateKgslTuningScript(profile: GpuDriverProfile): string {
  const h = getHeteroConfig(profile);
  const maxHz = formatHz(profile.gpuMaxClkMhz);
  const minHz = formatHz(profile.gpuMinClkMhz);
  const pwrLevel = profile.gpuMaxClkMhz >= 1050 ? 0 : profile.gpuMaxClkMhz >= 920 ? 1 : profile.gpuMaxClkMhz >= 780 ? 2 : 3;

  return [
    '#!/system/bin/sh',
    '# ===================================================================',
    '# AdrenoForge 8E — Android Root / Magisk / KernelSU KGSL GPU Tuner',
    '# Target SoC : Qualcomm Snapdragon 8 Elite (SM8750 / Adreno 830)',
    `# Profile    : ${profile.name} (v${profile.version})`,
    '# Safety     : Checks node existence & writability before applying.',
    '# Usage      : su -c "sh kgsl-adreno830-tune.sh" (or place in service.d)',
    '# ===================================================================',
    '',
    'KGSL="/sys/class/kgsl/kgsl-3d0"',
    'DEVFREQ="$KGSL/devfreq"',
    '',
    'write_node() {',
    '  NODE="$1"',
    '  VAL="$2"',
    '  if [ -e "$NODE" ]; then',
    '    chmod 644 "$NODE" 2>/dev/null',
    '    echo "$VAL" > "$NODE" 2>/dev/null && echo "OK: $NODE -> $VAL" || echo "SKIP: $NODE"',
    '  else',
    '    echo "MISSING: $NODE"',
    '  fi',
    '}',
    '',
    'if [ "$(id -u)" -ne 0 ]; then',
    '  echo "ERROR: Root privileges required to write KGSL sysfs nodes."',
    '  exit 1',
    'fi',
    '',
    '# 1. GPU Clock Bounds (Hz)',
    `write_node "$KGSL/max_gpuclk" "${maxHz}"`,
    `write_node "$DEVFREQ/max_freq" "${maxHz}"`,
    `write_node "$DEVFREQ/min_freq" "${minHz}"`,
    '',
    '# 2. Governor & Power Level',
    `write_node "$DEVFREQ/governor" "${profile.gpuGovernor}"`,
    `write_node "$KGSL/default_pwrlevel" "${pwrLevel}"`,
    `write_node "$KGSL/adrenoboost" "${profile.adrenoBoostLevel}"`,
    '',
    '# 3. Bus / Clock / Power Rail Locks',
    `write_node "$KGSL/force_bus_on" "${profile.forceBusOn ? 1 : 0}"`,
    `write_node "$KGSL/force_clk_on" "${profile.forceClkOn ? 1 : 0}"`,
    `write_node "$KGSL/force_rail_on" "${profile.forceRailOn ? 1 : 0}"`,
    '',
    '# 4. Thermal Guard & Power Ceiling',
    `# Target Thermal Ceiling: ${profile.thermalCeilingC}C | TDP Budget: ${profile.tdpLimitWatts.toFixed(1)}W`,
    `write_node "$KGSL/throttling" "${profile.coolingMode === 'tec_peltier' && profile.thermalCurve === 'cooler_unlocked' ? 0 : 1}"`,
    '',
    '# 5. Bypass Charging (if kernel supports battery bypass)',
    profile.bypassCharging
      ? 'write_node "/sys/class/power_supply/battery/charging_enabled" "0"'
      : '# Bypass charging disabled in profile',
    '',
    '# 6. Heterogeneous CPU Physics Affinity Helper (Oryon V2 — All-Core Ready)',
    `# Active Mask: ${h.physicsAffinityMask} (${h.physicsAffinityMask === '0xFF' ? 'All 8 Cores: 2 Prime + 6 Perf' : `${h.physicsThreads} threads`})`,
    `# Usage: pin_physics_pid <game_pid>`,
    'pin_physics_pid() {',
    '  PID="$1"',
    `  if [ -n "$PID" ] && command -v taskset >/dev/null 2>&1; then`,
    `    taskset -a -p ${h.physicsAffinityMask} "$PID" && echo "OK: Pinned PID $PID across mask ${h.physicsAffinityMask} (${h.physicsThreads} threads)"`,
    '  fi',
    '}',
    '',
    'echo "[AdrenoForge 8E] Applied Adreno 830 tuning profile."',
    '',
  ].join('\n');
}

export function generateAdrenoToolsManifest(profile: GpuDriverProfile): string {
  const backend = BACKEND_META[profile.backend];
  const tu = getTurnipConfig(profile);
  const h = getHeteroConfig(profile);
  const manifest = {
    schemaVersion: 1,
    name: profile.name,
    description: `${profile.description} | Turnip ${tu.mesaBranch} · ${tu.ubwcVersion} · LRZ:${tu.lrzMode} · Max ${profile.gpuMaxClkMhz}MHz`,
    author: profile.author,
    packageVersion: '1',
    vendor: backend.vendor,
    driverVersion: profile.version,
    minApi: 31,
    libraryName: backend.libraryName,
    targetChipset: 'SM8750-AB / Adreno 830',
    adrenoForgeMeta: {
      backend: profile.backend,
      gpuMaxClkMhz: profile.gpuMaxClkMhz,
      gpuMinClkMhz: profile.gpuMinClkMhz,
      tdpLimitWatts: profile.tdpLimitWatts,
      thermalCeilingC: profile.thermalCeilingC,
      ubwcEnabled: profile.ubwcEnabled,
      dxvkStack: profile.dxvkStack,
      vulkanExtensions: profile.vulkanExtensions,
      tuDebugFlags: profile.tuDebugFlags,
      turnip: tu,
      hetero: h,
    },
  };
  return JSON.stringify(manifest, null, 2);
}

export function generateReadmeAr(profile: GpuDriverProfile): string {
  const tu = getTurnipConfig(profile);
  return [
    `حزمة تعريف AdrenoForge 8E — Snapdragon 8 Elite (Adreno 830 / Turnip)`,
    `====================================================================`,
    `الاسم: ${profile.name}`,
    `الإصدار: ${profile.version}`,
    `المؤلف: ${profile.author}`,
    `الواجهة: ${BACKEND_META[profile.backend].name}`,
    `فرع Mesa: ${tu.mesaBranch} | NDK: ${tu.ndkVersion} | المعمارية: ${tu.marchTune}`,
    ``,
    `محتويات الحزمة الكاملة (7 ملفات):`,
    `1. meta.json                   — ملف وصف AdrenoTools المتوافق مع المحاكيات.`,
    `2. turnip-8elite.env.sh        — متغيرات Turnip وIR3 وFD_DEV_FEATURES وDXVK/VKD3D.`,
    `3. build-turnip-a830.sh        — سكربت بناء libvulkan_freedreno.so من مصدر Mesa باستخدام NDK.`,
    `4. android-arm64-ndk27.cross   — ملف إعداد Meson للترجمة المتقاطعة إلى ARM64 Android.`,
    `5. 0001-turnip-a830-tuning.patch — قالب توثيق تعديلات Freedreno/Adreno 830 المرجعي.`,
    `6. kgsl-adreno830-tune.sh      — سكربت ضبط ترددات وحاكم KGSL (يتطلب Root / Magisk / KernelSU).`,
    `7. gpu-profile.json            — نسخة كاملة قابلة لإعادة الاستيراد داخل AdrenoForge 8E.`,
    ``,
    `خطوات بناء الحزمة الثنائية الجاهزة للاستيراد في Winlator أو Eden أو Dolphin:`,
    `  chmod +x build-turnip-a830.sh && ./build-turnip-a830.sh`,
    `سينتج تلقائياً ملف Turnip-8Elite-Adreno830-v${profile.version}.zip يتضمن المكتبة الثنائية المترجمة.`,
    ``,
  ].join('\n');
}

export function generateExportFiles(profile: GpuDriverProfile): ExportedFile[] {
  return [
    {
      filename: 'meta.json',
      language: 'json',
      label: 'AdrenoTools meta.json',
      description: 'ملف التعريف القياسي المعتمد من المحاكيات لإدراج بيانات الحزمة.',
      content: generateAdrenoToolsManifest(profile),
    },
    {
      filename: 'turnip-8elite.env.sh',
      language: 'bash',
      label: 'متغيرات Turnip / IR3 / DXVK',
      description: 'كامل متغيرات TU_DEBUG وIR3_SHADER_DEBUG وFD_DEV_FEATURES لبيئات Winlator وTermux.',
      content: generateTurnipEnvScript(profile),
    },
    {
      filename: 'build-turnip-a830.sh',
      language: 'bash',
      label: 'سكربت بناء Mesa + NDK',
      description: 'يبني ملف libvulkan_freedreno.so ويحزمه تلقائياً مع meta.json داخل أرشيف ZIP جاهز.',
      content: generateTurnipBuildScript(profile),
    },
    {
      filename: 'android-arm64-ndk27.cross',
      language: 'text',
      label: 'ملف Meson Cross-File',
      description: 'إعداد المترجم المتقاطع ARM64 بضبط -O3 و-march=armv8.7-a (بدون SVE) وأحدث Clang من Android NDK.',
      content: generateMesonCrossFile(profile),
    },
    {
      filename: '0001-turnip-a830-tuning.patch',
      language: 'text',
      label: 'قالب تعديل مصدر Mesa',
      description: 'ملف مرجعي يلخص إعدادات GMEM وLRZ وUBWC v5 وRay Tracing لبناء Turnip من المصدر.',
      content: generateTurnipPatchTemplate(profile),
    },
    {
      filename: 'kgsl-adreno830-tune.sh',
      language: 'bash',
      label: 'سكربت KGSL Root',
      description: 'ضبط آمن لعُقد نواة Adreno 830 عبر Magisk أو KernelSU.',
      content: generateKgslTuningScript(profile),
    },
    {
      filename: 'gpu-profile.json',
      language: 'json',
      label: 'ملف التعريف الكامل',
      description: 'نسخة احتياطية كاملة يمكن استيرادها ومشاركتها داخل الأداة.',
      content: JSON.stringify(profile, null, 2),
    },
  ];
}

// ===================================================================
// Pure TypeScript CRC32 + Uncompressed ZIP Archive Builder
// Zero external dependencies, works in Node tests and browsers alike.
// ===================================================================
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

export function crc32(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc = CRC_TABLE[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function buildZipBytes(files: { name: string; content: string }[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = encoder.encode(file.name);
    const dataBytes = encoder.encode(file.content);
    const checksum = crc32(dataBytes);
    const size = dataBytes.length;

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, checksum, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(centralHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, checksum, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + dataBytes.length;
  }

  const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + centralSize + eocd.length;
  const result = new Uint8Array(totalSize);
  let pos = 0;
  for (const part of localParts) {
    result.set(part, pos);
    pos += part.length;
  }
  for (const part of centralParts) {
    result.set(part, pos);
    pos += part.length;
  }
  result.set(eocd, pos);
  return result;
}
