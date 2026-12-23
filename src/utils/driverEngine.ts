import {
  BENCHMARK_SCENARIOS,
  DEFAULT_STOCK_PROFILE,
  getHeteroConfig,
  getTurnipConfig,
} from '../data/presets';
import type {
  CompatibilityVerdict,
  DiagnosticIssue,
  DriverTelemetry,
  GameTitleEntry,
  GpuDriverProfile,
  OptimizationDecision,
  OptimizationResult,
  TelemetryPoint,
  WorkloadTarget,
} from '../types/driver';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function detectDiagnostics(profile: GpuDriverProfile): DiagnosticIssue[] {
  const issues: DiagnosticIssue[] = [];

  if (profile.tuDebugFlags.includes('sysmem') || profile.renderPath === 'sysmem_forced') {
    issues.push({
      id: 'sysmem-bandwidth',
      severity: 'warning',
      title: 'مسار sysmem يستهلك نطاق الذاكرة ويخفض الأداء',
      detail: 'تجاوز ذاكرة GMEM المدمجة (12MB) يرفع استهلاك LPDDR5X ويؤدي لهبوط يصل إلى 18% في الأداء.',
      fixActionLabel: 'التبديل إلى GMEM',
      fixPatch: {
        renderPath: 'gmem_forced',
        tuDebugFlags: profile.tuDebugFlags.filter((f) => f !== 'sysmem').concat(
          profile.tuDebugFlags.includes('gmem') ? [] : ['gmem']
        ),
      },
    });
  }

  if (profile.tuDebugFlags.includes('flushall') || profile.tuDebugFlags.includes('nobin')) {
    issues.push({
      id: 'debug-overhead',
      severity: 'error',
      title: 'أعلام تشخيص ثقيلة مُفعّلة (flushall / nobin)',
      detail: 'هذه الأعلام مخصصة لمطوري التعريف فقط وتسبب هبوطاً شديداً جداً في معدل الإطارات.',
      fixActionLabel: 'إزالة أعلام التشخيص',
      fixPatch: {
        tuDebugFlags: profile.tuDebugFlags.filter((f) => f !== 'flushall' && f !== 'nobin'),
      },
    });
  }

  if (!profile.ubwcEnabled || profile.tuDebugFlags.includes('noubwc')) {
    issues.push({
      id: 'ubwc-disabled',
      severity: 'warning',
      title: 'ضغط النطاق UBWC مُعطّل',
      detail: 'تعطيل UBWC يرفع الضغط على ناقل الذاكرة ويزيد الحرارة دون داعٍ في معظم الألعاب الحديثة.',
      fixActionLabel: 'تفعيل UBWC',
      fixPatch: {
        ubwcEnabled: true,
        tuDebugFlags: profile.tuDebugFlags.filter((f) => f !== 'noubwc'),
      },
    });
  }

  if (profile.gpuMinClkMhz > profile.gpuMaxClkMhz - 80) {
    issues.push({
      id: 'clock-window-narrow',
      severity: 'warning',
      title: 'فجوة تردد GPU ضيقة جداً',
      detail: 'تقارب الحد الأدنى والأقصى يمنع خفض الجهد عند الخمول ويرفع استهلاك البطارية.',
      fixActionLabel: 'ضبط الحد الأدنى',
      fixPatch: { gpuMinClkMhz: Math.max(260, Math.min(480, profile.gpuMaxClkMhz - 300)) },
    });
  }

  if (
    profile.dxvkStack !== 'none' &&
    (!profile.vulkanExtensions.includes('VK_EXT_descriptor_buffer') ||
      !profile.vulkanExtensions.includes('VK_EXT_graphics_pipeline_library'))
  ) {
    issues.push({
      id: 'dxvk-missing-ext',
      severity: 'error',
      title: 'إضافات Vulkan ناقصة لطبقة DXVK / VKD3D',
      detail: 'ينصح بشدة بتفعيل VK_EXT_descriptor_buffer وVK_EXT_graphics_pipeline_library لتفادي التقطيع والانهيارات.',
      fixActionLabel: 'تفعيل الإضافات المطلوبة',
      fixPatch: {
        vulkanExtensions: Array.from(
          new Set([
            ...profile.vulkanExtensions,
            'VK_EXT_descriptor_buffer',
            'VK_EXT_graphics_pipeline_library',
            'VK_EXT_robustness2',
          ])
        ),
      },
    });
  }

  if (profile.coolingMode === 'passive' && profile.tdpLimitWatts >= 11.0) {
    issues.push({
      id: 'passive-high-tdp',
      severity: 'warning',
      title: 'سقف طاقة مرتفع بدون تبريد نشط',
      detail: `تشغيل GPU بسقف ${profile.tdpLimitWatts.toFixed(1)}W على التبريد السلبي سيسبب خنقاً حرارياً سريعاً.`,
      fixActionLabel: 'خفض السقف إلى 8.5W',
      fixPatch: { tdpLimitWatts: 8.5, thermalCurve: 'adaptive' },
    });
  }

  if (
    profile.forceClkOn &&
    profile.forceRailOn &&
    profile.coolingMode === 'passive'
  ) {
    issues.push({
      id: 'forced-rail-passive',
      severity: 'info',
      title: 'تثبيت مسار الطاقة والساعة في الوضع السلبي',
      detail: 'تفعيل force_clk_on وforce_rail_on يرفع استهلاك الشاشة المغلقة والبطارية خارج جلسات التبريد الخارجي.',
      fixActionLabel: 'إيقاف التثبيت الإجباري',
      fixPatch: { forceClkOn: false, forceRailOn: false },
    });
  }

  if (!profile.shaderDiskCache || !profile.asyncShaderCompile) {
    issues.push({
      id: 'shader-cache-off',
      severity: 'info',
      title: 'تحسين تجميع المظللات غير مكتمل',
      detail: 'تفعيل الذاكرة القرصية والتجميع غير المتزامن يقلل تقطعات اللعب الأولى بشكل ملموس.',
      fixActionLabel: 'تفعيلهما معاً',
      fixPatch: { shaderDiskCache: true, asyncShaderCompile: true },
    });
  }

  if (profile.tuDebugFlags.includes('gmem') && profile.tuDebugFlags.includes('sysmem')) {
    issues.push({
      id: 'gmem-sysmem-conflict',
      severity: 'error',
      title: 'تعارض مباشر بين gmem وsysmem',
      detail: 'لا يمكن إجبار مسارين متعاكسين في متغير TU_DEBUG؛ أزل sysmem للحفاظ على الكفاءة.',
      fixActionLabel: 'إزالة sysmem',
      fixPatch: {
        tuDebugFlags: profile.tuDebugFlags.filter((f) => f !== 'sysmem'),
        renderPath: 'gmem_forced',
      },
    });
  }

  const tu = getTurnipConfig(profile);
  if (profile.tuDebugFlags.includes('nolrz') || tu.lrzMode === 'disabled') {
    issues.push({
      id: 'lrz-disabled',
      severity: 'warning',
      title: 'مسار العمق المبكر LRZ مُعطّل',
      detail: 'تعطيل LRZ يجبر المظللات على معالجة بكسلات مخفية ويرفع استهلاك الطاقة بنسبة قد تصل إلى 12%.',
      fixActionLabel: 'تفعيل LRZ الكامل',
      fixPatch: {
        tuDebugFlags: profile.tuDebugFlags.filter((f) => f !== 'nolrz'),
        turnip: { ...tu, lrzMode: 'full_fast_clear' },
      },
    });
  }

  if (tu.ir3DebugFlags.some((f) => f === 'spillall' || f === 'nopreamble' || f === 'nouboopt')) {
    issues.push({
      id: 'ir3-perf-penalty',
      severity: 'error',
      title: 'أعلام مترجم IR3 تبطّئ تنفيذ المظللات',
      detail: 'أحد أعلام التصحيح (spillall / nopreamble / nouboopt) مُفعّل وسيؤثر سلباً على الأداء الخام.',
      fixActionLabel: 'تنظيف IR3_SHADER_DEBUG',
      fixPatch: {
        turnip: {
          ...tu,
          ir3DebugFlags: tu.ir3DebugFlags.filter(
            (f) => f !== 'spillall' && f !== 'nopreamble' && f !== 'nouboopt'
          ),
        },
      },
    });
  }

  if (tu.tuBreadcrumbs) {
    issues.push({
      id: 'tu-breadcrumbs-on',
      severity: 'info',
      title: 'تتبع أعطال TU_BREADCRUMBS مُفعّل',
      detail: 'مفيد جداً لتشخيص انهيارات GPU لكنه يضيف عبئاً بسيطاً على زمن الإطار.',
      fixActionLabel: 'إيقاف التتبع للّعب',
      fixPatch: {
        turnip: { ...tu, tuBreadcrumbs: false },
      },
    });
  }

  if (
    profile.backend === 'turnip_a8xx' &&
    profile.vulkanExtensions.includes('VK_KHR_ray_query') &&
    !tu.fdDevFeatures.includes('has_ray_tracing')
  ) {
    issues.push({
      id: 'rt-feature-mismatch',
      severity: 'warning',
      title: 'VK_KHR_ray_query مفعّل بدون has_ray_tracing',
      detail: 'في Turnip A830 يجب تفعيل ميزة Freedreno العتادية has_ray_tracing لتشغيل استعلامات تتبع الأشعة.',
      fixActionLabel: 'تفعيل has_ray_tracing',
      fixPatch: {
        turnip: {
          ...tu,
          fdDevFeatures: [...tu.fdDevFeatures, 'has_ray_tracing'],
        },
      },
    });
  }

  const hetero = getHeteroConfig(profile);
  if (hetero.physicsTarget === 'gpu_compute_legacy') {
    issues.push({
      id: 'physics-on-gpu-legacy',
      severity: 'warning',
      title: 'الفيزياء تعمل حالياً على GPU (الوضع القديم)',
      detail: 'تشغيل حسابات الفيزياء على Adreno 830 يزاحم أوامر الرسم. يُنصح بنقل الفيزياء إلى أنوية Oryon V2 CPU وعزل GPU للرسوم.',
      fixActionLabel: 'نقل الفيزياء إلى CPU',
      fixPatch: {
        hetero: {
          ...hetero,
          physicsTarget: 'cpu_prime_perf',
          physicsThreads: 8,
          physicsAffinityMask: '0xFF',
          gpuRenderIsolation: true,
        },
      },
    });
  } else if (hetero.physicsAffinityMask !== '0xFF' || hetero.physicsThreads < 8) {
    issues.push({
      id: 'partial-cpu-cores',
      severity: 'info',
      title: 'بعض أنوية CPU غير مستغلة لتوزيع الحمل',
      detail: `الحمل موزع حالياً على ${hetero.physicsThreads} خيوط بقناع ${hetero.physicsAffinityMask}. يمكن تفعيل جميع أنوية Oryon V2 الثمانية (0xFF) لخفض زمن الفيزياء وتوزيع الحرارة بالتساوي.`,
      fixActionLabel: 'توزيع على جميع الأنوية',
      fixPatch: {
        hetero: {
          ...hetero,
          physicsTarget: 'cpu_prime_perf',
          physicsThreads: 8,
          physicsAffinityMask: '0xFF',
        },
      },
    });
  }

  if (issues.length === 0) {
    issues.push({
      id: 'all-clean',
      severity: 'optimal',
      title: 'تكوين التعريف متوازن وخالٍ من التعارضات',
      detail: 'جميع الإضافات ومسارات GMEM وIR3 وتوزيع CPU/GPU/NPU متناسقة مع معمارية Snapdragon 8 Elite.',
    });
  }

  return issues;
}

function computeRawPerfFactor(profile: GpuDriverProfile): {
  perf: number;
  bandwidthEff: number;
  shaderLatencyMs: number;
  powerW: number;
} {
  const clkRatio = profile.gpuMaxClkMhz / 960;
  let perf = Math.pow(clkRatio, 0.86);

  // Resolution scaling impact (pixel load)
  const resFactor = 1 / Math.pow(profile.resolutionScale, 1.15);
  perf *= resFactor;

  // Backend efficiency
  if (profile.backend === 'turnip_a8xx') {
    perf *= profile.dxvkStack !== 'none' ? 1.07 : 1.01;
  } else if (profile.backend === 'hybrid_zink') {
    perf *= 0.96;
  }

  // Render path & GMEM
  let bandwidthEff = 84;
  if (profile.renderPath === 'gmem_forced') {
    perf *= 1.04;
    bandwidthEff += 7;
  } else if (profile.renderPath === 'sysmem_forced') {
    perf *= 0.84;
    bandwidthEff -= 18;
  }
  if (profile.gmemSizeMb === 12) bandwidthEff += 4;
  else if (profile.gmemSizeMb === 6) bandwidthEff -= 6;

  // UBWC
  if (profile.ubwcEnabled && !profile.tuDebugFlags.includes('noubwc')) {
    bandwidthEff += 5;
  } else {
    perf *= 0.89;
    bandwidthEff -= 15;
  }

  // TU_DEBUG flags
  const tu = getTurnipConfig(profile);
  if (profile.tuDebugFlags.includes('noconform')) perf *= 1.02;
  if (profile.tuDebugFlags.includes('sysmem')) {
    perf *= 0.86;
    bandwidthEff -= 12;
  }
  if (profile.tuDebugFlags.includes('nobin')) perf *= 0.72;
  if (profile.tuDebugFlags.includes('flushall')) perf *= 0.58;
  if (profile.tuDebugFlags.includes('syncdraw')) perf *= 0.87;
  if (profile.tuDebugFlags.includes('perfc')) perf *= 0.99;
  if (profile.tuDebugFlags.includes('nolrz')) {
    perf *= 0.88;
    bandwidthEff -= 6;
  } else if (profile.tuDebugFlags.includes('nolrzfc')) {
    perf *= 0.975;
  }
  if (profile.tuDebugFlags.includes('nofdm')) perf *= 0.95;
  if (profile.tuDebugFlags.includes('dynamic')) perf *= 1.015;
  if (profile.tuDebugFlags.includes('hiprio')) perf *= 1.01;
  if (profile.tuDebugFlags.includes('bos')) perf *= 0.97;

  // Turnip A830 deep subsystems
  if (profile.backend === 'turnip_a8xx' || profile.backend === 'hybrid_zink') {
    if (tu.lrzMode === 'full_fast_clear') {
      perf *= 1.035;
      bandwidthEff += 3;
    } else if (tu.lrzMode === 'disabled') {
      perf *= 0.9;
      bandwidthEff -= 6;
    }

    if (tu.ubwcVersion === 'ubwc_v5' && profile.ubwcEnabled) {
      perf *= 1.025;
      bandwidthEff += 3;
    } else if (tu.ubwcVersion === 'disabled') {
      perf *= 0.92;
      bandwidthEff -= 10;
    }

    if (tu.sliceStrategy === 'aggressive_gmem') {
      perf *= 1.02;
      bandwidthEff += 2;
    } else if (tu.sliceStrategy === 'single_slice_compat') {
      perf *= 0.92;
    }

    if (tu.concurrentBinning) perf *= 1.02;
    if (tu.highPriorityQueue) perf *= 1.01;
    if (tu.descriptorMode === 'descriptor_buffer') perf *= 1.025;
    else if (tu.descriptorMode === 'legacy_pool') perf *= 0.96;

    if (tu.vrsTier === 'tier2_auto') perf *= 1.035;
    else if (tu.vrsTier === 'tier1_balanced') perf *= 1.018;

    if (tu.ir3PreambleOpt) perf *= 1.03;
    if (tu.ir3UboPushOpt) perf *= 1.02;
    if (tu.ir3Fp16Promotion) perf *= 1.02;
    if (tu.ir3BindlessTex) perf *= 1.015;

    if (tu.ir3DebugFlags.includes('nopreamble')) perf *= 0.91;
    if (tu.ir3DebugFlags.includes('nouboopt')) perf *= 0.94;
    if (tu.ir3DebugFlags.includes('spillall')) perf *= 0.68;
    if (tu.ir3DebugFlags.includes('nofp16')) perf *= 0.96;

    if (tu.fdDevFeatures.includes('has_lrz_dir_tracking')) perf *= 1.025;
    if (tu.fdDevFeatures.includes('has_fs_tex_prefetch')) perf *= 1.02;
    if (tu.fdDevFeatures.includes('enable_tp_ubwc_flag_hint')) bandwidthEff += 2;
    if (tu.tuBreadcrumbs) perf *= 0.975;
  }

  // Vulkan extensions
  let shaderLatencyMs = 4.2;
  if (profile.vulkanExtensions.includes('VK_EXT_descriptor_buffer')) perf *= 1.04;
  if (profile.vulkanExtensions.includes('VK_EXT_graphics_pipeline_library')) {
    shaderLatencyMs -= 1.6;
  }
  if (profile.vulkanExtensions.includes('VK_KHR_shader_float16_int8')) perf *= 1.035;
  if (profile.vulkanExtensions.includes('VK_EXT_fragment_shading_rate')) perf *= 1.06;
  if (profile.vulkanExtensions.includes('VK_KHR_dynamic_rendering')) perf *= 1.015;
  if (profile.vulkanExtensions.includes('VK_KHR_push_descriptor')) perf *= 1.015;
  if (profile.vulkanExtensions.includes('VK_KHR_pipeline_executable_properties')) {
    shaderLatencyMs += 1.4;
    perf *= 0.97;
  }
  if (profile.asyncShaderCompile) shaderLatencyMs -= 0.95;
  if (profile.shaderDiskCache) shaderLatencyMs -= 0.75;
  if (profile.backend === 'turnip_a8xx') {
    shaderLatencyMs -= (tu.compilerThreads - 2) * 0.14;
    if (tu.shaderCacheMaxGb >= 8) shaderLatencyMs -= 0.25;
  }

  // Heterogeneous CPU (Physics) / GPU (Graphics) / NPU (Hexagon HTP AI) offloading
  const hetero = getHeteroConfig(profile);
  if (hetero.physicsTarget === 'cpu_prime_perf') {
    perf *= 1.045;
    bandwidthEff += 2;
  } else if (hetero.physicsTarget === 'cpu_perf_only') {
    perf *= 1.03;
    bandwidthEff += 2;
  } else {
    // Legacy physics on GPU compute competes with graphics queues
    perf *= 0.94;
    bandwidthEff -= 4;
  }
  if (hetero.physicsTarget !== 'gpu_compute_legacy') {
    const coreBonus =
      hetero.physicsAffinityMask === '0xFF' && hetero.physicsThreads === 8
        ? 1.028
        : hetero.physicsThreads >= 6
        ? 1.015
        : hetero.physicsAffinityMask === '0xC0'
        ? 0.985
        : 1.0;
    perf *= coreBonus;
    shaderLatencyMs -= (hetero.physicsThreads - 2) * 0.08;
    if (hetero.physicsAffinityMask === '0xFF') bandwidthEff += 1;
  }
  if (hetero.gpuRenderIsolation && hetero.physicsTarget !== 'gpu_compute_legacy') {
    perf *= 1.02;
  }
  if (hetero.npuUpscaling) {
    perf *= hetero.npuPrecision === 'int8' ? 1.055 : 1.04;
  }
  if (hetero.npuFrameAssist) {
    perf *= 1.035;
  }
  if (hetero.npuShaderPrefetch) {
    shaderLatencyMs -= 0.55;
  }
  if (hetero.npuAudioSpatial) {
    perf *= 1.008;
  }

  // Anisotropic filtering slight cost
  perf *= 1 - (profile.anisotropicFilter / 16) * 0.035;

  // Power calculation (Watts)
  let powerW =
    3.4 +
    Math.pow(profile.gpuMaxClkMhz / 1000, 1.85) * 4.9 +
    profile.adrenoBoostLevel * 0.55 +
    (profile.primeCpuCapGhz - 3.0) * 1.1;

  if (profile.forceClkOn) powerW += 0.65;
  if (profile.forceBusOn) powerW += 0.35;
  if (profile.forceRailOn) powerW += 0.45;
  if (profile.vulkanExtensions.includes('VK_KHR_ray_query')) powerW += 0.75;
  if (profile.vulkanExtensions.includes('VK_KHR_shader_float16_int8')) powerW -= 0.35;
  if (profile.ubwcEnabled && !profile.tuDebugFlags.includes('noubwc')) powerW -= 0.4;
  if (profile.backend === 'turnip_a8xx') {
    if (tu.lrzMode === 'full_fast_clear') powerW -= 0.32;
    if (tu.ubwcVersion === 'ubwc_v5') powerW -= 0.25;
    if (tu.ir3Fp16Promotion) powerW -= 0.2;
    if (tu.ir3DebugFlags.includes('nofp16')) powerW += 0.35;
  }
  if (profile.renderPath === 'sysmem_forced' || profile.tuDebugFlags.includes('sysmem')) {
    powerW += 0.85;
  }
  if (hetero.physicsTarget === 'cpu_perf_only') powerW -= 0.28;
  else if (hetero.physicsTarget === 'cpu_prime_perf') powerW -= 0.12;
  else powerW += 0.45;
  if (hetero.npuUpscaling) powerW -= 0.35;
  if (hetero.npuThermalGovernor) powerW -= 0.18;
  if (hetero.npuAudioSpatial) powerW -= 0.12;
  if (profile.bypassCharging) powerW *= 0.94; // less battery charging heat overhead

  powerW = clamp(powerW, 3.2, 15.0);

  return {
    perf: clamp(perf, 0.35, 1.6),
    bandwidthEff: clamp(Math.round(bandwidthEff), 35, 99),
    shaderLatencyMs: clamp(round1(shaderLatencyMs), 0.7, 9.5),
    powerW,
  };
}

function getThermalResistance(coolingMode: GpuDriverProfile['coolingMode']): number {
  switch (coolingMode) {
    case 'tec_peltier':
      return 1.35;
    case 'air_fan':
      return 1.95;
    case 'passive':
    default:
      return 2.7;
  }
}

export function calculateTelemetry(
  profile: GpuDriverProfile,
  scenarioId = 'dxvk_heavy',
  ambientTempC = 25
): DriverTelemetry {
  const scenario =
    BENCHMARK_SCENARIOS.find((s) => s.id === scenarioId) ?? BENCHMARK_SCENARIOS[0];
  const raw = computeRawPerfFactor(profile);
  const stockRaw = computeRawPerfFactor(DEFAULT_STOCK_PROFILE);

  const baseTargetFps = scenario.id === 'esports_120' ? 124 : scenario.id === 'steel_nomad' ? 86 : 74;
  const rawPeakFps = baseTargetFps * raw.perf * (1 / Math.sqrt(scenario.loadMultiplier));
  const peakFps = profile.maxFpsCap > 0 ? Math.min(profile.maxFpsCap, rawPeakFps) : rawPeakFps;

  const stockRawPeakFps =
    baseTargetFps * stockRaw.perf * (1 / Math.sqrt(scenario.loadMultiplier));
  const stockPeakFps =
    DEFAULT_STOCK_PROFILE.maxFpsCap > 0
      ? Math.min(DEFAULT_STOCK_PROFILE.maxFpsCap, stockRawPeakFps)
      : stockRawPeakFps;

  const thermalR = getThermalResistance(profile.coolingMode);
  const stockThermalR = getThermalResistance(DEFAULT_STOCK_PROFILE.coolingMode);

  const effectivePowerBudget = Math.min(raw.powerW * scenario.loadMultiplier, profile.tdpLimitWatts);
  const stockEffectiveBudget = Math.min(
    stockRaw.powerW * scenario.loadMultiplier,
    DEFAULT_STOCK_PROFILE.tdpLimitWatts
  );

  // Build 30-minute thermal + FPS curve (every 3 minutes = 11 points)
  const curve: TelemetryPoint[] = [];
  let tempC = ambientTempC + 4;
  let stockTempC = ambientTempC + 4;

  const ceiling = profile.thermalCeilingC;
  const stockCeiling = DEFAULT_STOCK_PROFILE.thermalCeilingC;

  for (let m = 0; m <= 30; m += 3) {
    const heatProgress = 1 - Math.exp(-m / 9);
    const targetTemp = ambientTempC + effectivePowerBudget * thermalR * (profile.bypassCharging ? 0.92 : 1);
    const stockTargetTemp = ambientTempC + stockEffectiveBudget * stockThermalR;

    tempC = ambientTempC + 4 + (targetTemp - (ambientTempC + 4)) * heatProgress;
    stockTempC = ambientTempC + 4 + (stockTargetTemp - (ambientTempC + 4)) * heatProgress;

    // Independent thermal ceiling and TDP power throttling (monotonic, never jumps upward)
    const activePowerNeed = raw.powerW * scenario.loadMultiplier;
    const tdpFactor =
      activePowerNeed > profile.tdpLimitWatts
        ? clamp(Math.pow(profile.tdpLimitWatts / activePowerNeed, 0.55), 0.62, 1.0)
        : 1.0;

    const heteroCurve = getHeteroConfig(profile);
    let thermalFactor = 1.0;
    if (tempC > ceiling) {
      const overshoot = tempC - ceiling;
      const baseSlope =
        profile.thermalCurve === 'cooler_unlocked'
          ? 0.025
          : profile.thermalCurve === 'sustained'
          ? 0.036
          : 0.046;
      const slope = heteroCurve.npuThermalGovernor ? baseSlope * 0.82 : baseSlope;
      thermalFactor = clamp(1 - overshoot * slope, 0.58, 1.0);
      tempC = ceiling + overshoot * (heteroCurve.npuThermalGovernor ? 0.36 : 0.42);
    }
    const throttleFactor = Math.min(tdpFactor, thermalFactor);

    const stockPowerNeed = stockRaw.powerW * scenario.loadMultiplier;
    const stockTdpFactor =
      stockPowerNeed > DEFAULT_STOCK_PROFILE.tdpLimitWatts
        ? clamp(
            Math.pow(DEFAULT_STOCK_PROFILE.tdpLimitWatts / stockPowerNeed, 0.55),
            0.62,
            1.0
          )
        : 1.0;

    let stockThermalFactor = 1.0;
    if (stockTempC > stockCeiling) {
      const overshoot = stockTempC - stockCeiling;
      stockThermalFactor = clamp(1 - overshoot * 0.046, 0.58, 1.0);
      stockTempC = stockCeiling + overshoot * 0.42;
    }
    const stockThrottle = Math.min(stockTdpFactor, stockThermalFactor);

    const stepFps = peakFps * throttleFactor;
    const stockStepFps = stockPeakFps * stockThrottle;
    const currentPower = clamp(effectivePowerBudget * (0.85 + 0.15 * throttleFactor), 2.5, 14.5);

    curve.push({
      minute: m,
      fps: round1(stepFps),
      stockFps: round1(stockStepFps),
      tempC: round1(tempC),
      stockTempC: round1(stockTempC),
      powerW: round1(currentPower),
      frameTimeMs: round1(1000 / Math.max(stepFps, 1)),
    });
  }

  const last = curve[curve.length - 1];
  const sustainedFps = round1(last.fps);
  const avgPowerWatts = round1(
    curve.reduce((sum, pt) => sum + pt.powerW, 0) / curve.length
  );
  const peakPowerWatts = round1(Math.max(...curve.map((p) => p.powerW), effectivePowerBudget));
  const equilibriumTempC = round1(last.tempC);

  const stabilityIndexPct = clamp(
    Math.round((sustainedFps / Math.max(peakFps, 1)) * 100),
    42,
    100
  );

  // 1% low drops more if shader latency is high or min clock is too low
  const minClockBonus = clamp((profile.gpuMinClkMhz - 260) / 500, 0, 0.08);
  const shaderPenalty = clamp((raw.shaderLatencyMs - 1.5) * 0.03, 0, 0.22);
  const onePercentRatio = clamp(0.76 + minClockBonus - shaderPenalty, 0.48, 0.93);
  const onePercentLowFps = round1(sustainedFps * onePercentRatio);

  const frameTimeVarianceMs = round1(
    Math.max(0.6, 1000 / Math.max(onePercentLowFps, 1) - 1000 / Math.max(sustainedFps, 1))
  );

  // Battery estimates (assuming 5800 mAh @ 3.87V ≈ 22.4 Wh)
  const displaySystemDrawW = 2.1;
  const totalSystemW = profile.bypassCharging ? 0.6 : avgPowerWatts + displaySystemDrawW;
  const batteryDrainMahPerHr = Math.round((totalSystemW / 3.87) * 1000);
  const estimatedPlaytimeHours = profile.bypassCharging
    ? 99
    : round1(clamp(5800 / Math.max(batteryDrainMahPerHr, 200), 1.2, 12.0));

  const throttleRisk: DriverTelemetry['throttleRisk'] =
    equilibriumTempC >= profile.thermalCeilingC + 1.5 || stabilityIndexPct < 74
      ? 'مرتفع'
      : equilibriumTempC >= profile.thermalCeilingC - 1.8 || stabilityIndexPct < 88
      ? 'متوسط'
      : 'منخفض';

  return {
    peakFps: round1(peakFps),
    sustainedFps,
    onePercentLowFps,
    avgPowerWatts,
    peakPowerWatts,
    equilibriumTempC,
    throttleRisk,
    bandwidthEfficiencyPct: raw.bandwidthEff,
    shaderCompileLatencyMs: raw.shaderLatencyMs,
    batteryDrainMahPerHr,
    estimatedPlaytimeHours,
    stabilityIndexPct,
    frameTimeVarianceMs,
    curve,
    diagnostics: detectDiagnostics(profile),
  };
}

export function evaluateGameCompatibility(
  profile: GpuDriverProfile,
  game: GameTitleEntry
): CompatibilityVerdict {
  let score = 100;
  const reasons: string[] = [];

  if (profile.backend !== game.targetBackend) {
    const minorMismatch =
      (profile.backend === 'turnip_a8xx' && game.targetBackend === 'hybrid_zink') ||
      (profile.backend === 'qualcomm_v800' && game.category === 'android');
    if (minorMismatch) {
      score -= 8;
      reasons.push(`يعمل بشكل جيد، لكن ${game.targetBackend === 'hybrid_zink' ? 'Hybrid Zink' : 'Qualcomm v800'} يُعد الخيار الموصى به.`);
    } else {
      score -= 22;
      reasons.push(`الواجهة الموصى بها لهذه اللعبة هي ${game.targetBackend === 'turnip_a8xx' ? 'Mesa Turnip' : game.targetBackend === 'qualcomm_v800' ? 'Qualcomm v800' : 'Hybrid Zink'}.`);
    }
  }

  const missingExt = game.requiredExtensions.filter(
    (ext) => !profile.vulkanExtensions.includes(ext)
  );
  if (missingExt.length > 0) {
    score -= missingExt.length * 16;
    reasons.push(`إضافات Vulkan ناقصة: ${missingExt.join('، ')}`);
  }

  const badFlags = game.avoidTuFlags.filter((f) => profile.tuDebugFlags.includes(f));
  if (badFlags.length > 0) {
    score -= badFlags.length * 14;
    reasons.push(`أعلام TU_DEBUG غير مناسبة: ${badFlags.join('، ')}`);
  }

  if (!profile.ubwcEnabled && game.recommendedUbwc) {
    score -= 10;
    reasons.push('تفعيل ضغط UBWC يرفع كفاءة الذاكرة لهذه اللعبة.');
  }

  if (profile.gpuMaxClkMhz < game.recommendedMaxClk - 160) {
    score -= 10;
    reasons.push(`التردد الحالي (${profile.gpuMaxClkMhz} MHz) أقل من الموصى به (${game.recommendedMaxClk} MHz).`);
  }

  if (game.recommendedDxvk !== 'none' && profile.dxvkStack === 'none') {
    score -= 14;
    reasons.push(`تتطلب هذه اللعبة تفعيل طبقة ترجمة (${game.recommendedDxvk === 'vkd3d_proton_2_13' ? 'VKD3D-Proton' : 'DXVK'}).`);
  }

  score = clamp(Math.round(score), 15, 100);

  if (score >= 90) {
    return {
      status: 'optimal',
      label: 'ممتاز ومطابق',
      score,
      reasons: reasons.length ? reasons : ['جميع متطلبات التشغيل والإضافات والذاكرة مطابقة بالكامل.'],
    };
  }
  if (score >= 72) {
    return {
      status: 'good',
      label: 'جيد جداً',
      score,
      reasons,
    };
  }
  if (score >= 50) {
    return {
      status: 'needs_tuning',
      label: 'يحتاج تعديل',
      score,
      reasons,
    };
  }
  return {
    status: 'conflict',
    label: 'تعارض',
    score,
    reasons,
  };
}

export function optimizeProfile(
  current: GpuDriverProfile,
  options: {
    workload: WorkloadTarget;
    ambientTempC: number;
    coolingMode: GpuDriverProfile['coolingMode'];
    priority: number; // 0 = battery/cool, 100 = max performance
  }
): OptimizationResult {
  const beforeTelemetry = calculateTelemetry(current, 'dxvk_heavy', options.ambientTempC);
  const next: GpuDriverProfile = { ...current, coolingMode: options.coolingMode };
  const decisions: OptimizationDecision[] = [];

  const perfBias = options.priority / 100;
  const coolingBonus =
    options.coolingMode === 'tec_peltier' ? 1.0 : options.coolingMode === 'air_fan' ? 0.55 : 0;

  const record = (parameter: string, before: string, after: string, reason: string) => {
    if (before !== after) {
      decisions.push({ parameter, before, after, reason });
    }
  };

  // Backend & DXVK stack
  let targetBackend = next.backend;
  let targetDxvk = next.dxvkStack;
  if (options.workload === 'winlator_dxvk') {
    targetBackend = 'turnip_a8xx';
    targetDxvk = 'dxvk_gplasync';
  } else if (options.workload === 'winlator_vkd3d') {
    targetBackend = 'turnip_a8xx';
    targetDxvk = 'vkd3d_proton_2_13';
  } else if (options.workload === 'console_emulation') {
    targetBackend = 'turnip_a8xx';
    targetDxvk = 'none';
  } else if (options.workload === 'android_gaming' || options.workload === 'battery_efficiency') {
    targetBackend = 'qualcomm_v800';
    targetDxvk = 'none';
  } else if (options.workload === 'ray_tracing_lab') {
    targetBackend = 'turnip_a8xx';
    targetDxvk = 'vkd3d_proton_2_13';
  }
  record('واجهة التعريف', next.backend, targetBackend, 'اختيار المكدس الرسومي الأمثل لطبيعة عبء العمل المستهدف.');
  next.backend = targetBackend;
  record('طبقة الترجمة DXVK/VKD3D', next.dxvkStack, targetDxvk, 'مطابقة طبقة تحويل أوامر Direct3D مع بيئة التشغيل.');
  next.dxvkStack = targetDxvk;

  // Clocks & TDP
  const ambientPenalty = Math.max(0, (options.ambientTempC - 26) * 0.14);
  const rawMaxClk =
    options.workload === 'battery_efficiency'
      ? 680 + perfBias * 140
      : 820 + perfBias * 230 + coolingBonus * 70 - ambientPenalty * 65;
  const newMaxClk = Math.round(clamp(rawMaxClk, 580, 1100) / 10) * 10;
  const newMinClk = Math.round(clamp(260 + perfBias * 220 + coolingBonus * 80, 240, newMaxClk - 220) / 10) * 10;
  record('تردد GPU الأقصى', `${next.gpuMaxClkMhz} MHz`, `${newMaxClk} MHz`, 'موازنة الأداء الخام مع درجة حرارة الجو وقدرة التبريد.');
  next.gpuMaxClkMhz = newMaxClk;
  record('تردد GPU الأدنى', `${next.gpuMinClkMhz} MHz`, `${newMinClk} MHz`, 'منع هبوط التردد المفاجئ وتحسين إطارات 1% Low.');
  next.gpuMinClkMhz = newMinClk;

  const rawTdp =
    options.workload === 'battery_efficiency'
      ? 4.8 + perfBias * 1.4
      : 6.4 + perfBias * 3.8 + coolingBonus * 3.1 - ambientPenalty * 1.1;
  const newTdp = round1(clamp(rawTdp, 4.5, options.coolingMode === 'passive' ? 9.8 : 13.8));
  record('سقف الطاقة TDP', `${next.tdpLimitWatts.toFixed(1)} W`, `${newTdp.toFixed(1)} W`, 'تجنب الخنق الحراري المبكر مع الحفاظ على أعلى طاقة مستدامة.');
  next.tdpLimitWatts = newTdp;

  // Render path & UBWC
  const prevPath = next.renderPath;
  next.renderPath = 'gmem_forced';
  next.ubwcEnabled = true;
  next.shaderDiskCache = true;
  next.asyncShaderCompile = true;
  record('مسار التصيير', prevPath, 'gmem_forced', 'تثبيت مسار GMEM (12MB) لتحقيق أعلى كفاءة لنطاق LPDDR5X.');

  // Thermal curve & ceiling
  const prevCurve = next.thermalCurve;
  const newCurve =
    options.coolingMode === 'tec_peltier' && perfBias > 0.65
      ? 'cooler_unlocked'
      : options.workload === 'battery_efficiency'
      ? 'quiet'
      : perfBias > 0.6
      ? 'sustained'
      : 'adaptive';
  next.thermalCurve = newCurve;
  next.thermalCeilingC =
    options.coolingMode === 'tec_peltier'
      ? 49
      : options.coolingMode === 'air_fan'
      ? 46
      : options.workload === 'battery_efficiency'
      ? 40
      : 44;
  record('منحنى الحرارة', prevCurve, newCurve, 'تكييف سرعة خفض التردد لحماية البطارية وثبات الإطارات.');

  // Clean conflicting TU_DEBUG flags & apply optimal ones
  const nextFlags = new Set(
    next.tuDebugFlags.filter(
      (f) => !['sysmem', 'nobin', 'flushall', 'noubwc', 'syncdraw', 'nolrz', 'bos'].includes(f)
    )
  );
  nextFlags.add('gmem');
  if (targetBackend === 'turnip_a8xx') {
    nextFlags.add('noconform');
    nextFlags.add('dynamic');
    nextFlags.add('hiprio');
    if (options.workload === 'winlator_dxvk' || options.workload === 'winlator_vkd3d') {
      nextFlags.add('forcecbuf');
    }
    if (options.workload === 'winlator_vkd3d') {
      nextFlags.add('nolrzfc');
    }
    if (options.workload === 'console_emulation') {
      nextFlags.add('unaligned_store');
    }
  }
  const prevFlagsStr = [...next.tuDebugFlags].sort().join(',') || 'none';
  next.tuDebugFlags = [...nextFlags];
  const nextFlagsStr = [...next.tuDebugFlags].sort().join(',');
  record('أعلام TU_DEBUG', prevFlagsStr, nextFlagsStr, 'إزالة الأعلام المبطِّئة وتفعيل المسارات المثلى للمهمة.');

  // Deep Turnip A830 auto-tuning
  const currentTu = getTurnipConfig(next);
  const nextFd = new Set(currentTu.fdDevFeatures);
  nextFd.add('enable_tp_ubwc_flag_hint');
  nextFd.add('has_fs_tex_prefetch');
  nextFd.add('has_lrz_dir_tracking');
  nextFd.add('has_z24uint_s8uint');
  nextFd.add('has_8bit_ubo');
  if (options.workload === 'console_emulation') nextFd.add('has_sampler_astc_decode_mode');
  if (options.workload === 'ray_tracing_lab') nextFd.add('has_ray_tracing');
  else nextFd.delete('has_ray_tracing');

  next.turnip = {
    ...currentTu,
    mesaBranch: options.workload === 'console_emulation' ? 'mesa_main_25_2' : 'turnip_a8xx_exp',
    lrzMode: options.workload === 'winlator_vkd3d' ? 'no_fast_clear' : 'full_fast_clear',
    descriptorMode:
      options.workload === 'console_emulation' ? 'bindless_push' : 'descriptor_buffer',
    ubwcVersion: 'ubwc_v5',
    sliceStrategy: perfBias >= 0.65 ? 'aggressive_gmem' : 'auto_sliced',
    vrsTier: options.workload === 'battery_efficiency' ? 'tier2_auto' : perfBias >= 0.6 ? 'tier2_auto' : 'tier1_balanced',
    concurrentBinning: true,
    highPriorityQueue: true,
    compilerThreads: perfBias >= 0.65 ? 8 : 6,
    ir3PreambleOpt: true,
    ir3UboPushOpt: true,
    ir3Fp16Promotion: true,
    ir3BindlessTex: true,
    tuBreadcrumbs: false,
    shaderCacheMaxGb: options.workload === 'winlator_vkd3d' ? 12 : 8,
    ir3DebugFlags: [],
    fdDevFeatures: [...nextFd],
  };
  if (targetBackend === 'turnip_a8xx') {
    record(
      'مُسرّعات Turnip / IR3',
      `LRZ=${currentTu.lrzMode}`,
      `UBWC v5 · LRZ=${next.turnip.lrzMode} · ${next.turnip.compilerThreads}T`,
      'تفعيل Early Preamble وUBO Push وLRZ Dir Tracking لاستغلال كامل شرائح Adreno 830.'
    );
  }

  // Vulkan extensions
  const nextExts = new Set(
    next.vulkanExtensions.filter((e) => e !== 'VK_KHR_pipeline_executable_properties')
  );
  nextExts.add('VK_KHR_shader_float16_int8');
  nextExts.add('VK_EXT_graphics_pipeline_library');
  nextExts.add('VK_KHR_dynamic_rendering');
  nextExts.add('VK_EXT_fragment_shading_rate');
  if (options.workload === 'winlator_dxvk' || options.workload === 'winlator_vkd3d') {
    nextExts.add('VK_EXT_descriptor_buffer');
    nextExts.add('VK_EXT_robustness2');
    nextExts.add('VK_EXT_depth_clip_enable');
  }
  if (options.workload === 'console_emulation') {
    nextExts.add('VK_EXT_depth_clip_enable');
    nextExts.add('VK_EXT_robustness2');
  }
  if (options.workload === 'ray_tracing_lab') {
    nextExts.add('VK_KHR_ray_query');
    nextExts.add('VK_EXT_descriptor_buffer');
    nextExts.add('VK_EXT_robustness2');
  } else if (options.workload === 'battery_efficiency') {
    nextExts.delete('VK_KHR_ray_query');
  }
  const prevExtCount = next.vulkanExtensions.length;
  next.vulkanExtensions = [...nextExts];
  if (next.vulkanExtensions.length !== prevExtCount) {
    record(
      'إضافات Vulkan',
      `${prevExtCount} إضافات`,
      `${next.vulkanExtensions.length} إضافات`,
      'تفعيل الإضافات الأساسية لمنع التقطيع وتحسين كفاءة المظللات.'
    );
  }

  // Bypass / governor
  next.gpuGovernor =
    options.coolingMode === 'tec_peltier' && perfBias > 0.75
      ? 'performance'
      : options.workload === 'battery_efficiency'
      ? 'simple_ondemand'
      : 'msm-adreno-tz';
  next.adrenoBoostLevel =
    options.workload === 'battery_efficiency'
      ? 0
      : options.coolingMode === 'tec_peltier' && perfBias > 0.7
      ? 3
      : perfBias > 0.55
      ? 2
      : 1;
  // Heterogeneous CPU/GPU/NPU auto-tuning
  const currentHetero = getHeteroConfig(next);
  next.hetero = {
    ...currentHetero,
    physicsTarget: options.workload === 'battery_efficiency' ? 'cpu_perf_only' : 'cpu_prime_perf',
    physicsThreads: options.workload === 'battery_efficiency' ? 6 : 8,
    physicsAffinityMask: options.workload === 'battery_efficiency' ? '0x3F' : '0xFF',
    gpuRenderIsolation: true,
    npuUpscaling: true,
    npuFrameAssist: options.workload !== 'battery_efficiency' && perfBias >= 0.5,
    npuShaderPrefetch: true,
    npuAudioSpatial: true,
    npuThermalGovernor: true,
    npuPrecision: options.workload === 'battery_efficiency' ? 'int8' : 'mixed_int8_fp16',
  };
  record(
    'توزيع المعالجات',
    currentHetero.physicsTarget,
    `${next.hetero.physicsTarget} + NPU HTP`,
    'توجيه الفيزياء لأنوية Oryon V2 CPU، وعزل Adreno 830 للرسوم، وتشغيل الذكاء والصوت على Hexagon NPU.'
  );

  next.forceBusOn = perfBias > 0.55;
  next.forceClkOn = options.coolingMode === 'tec_peltier' && perfBias > 0.8;
  next.forceRailOn = options.coolingMode === 'tec_peltier' && perfBias > 0.8;
  next.updatedAt = new Date().toISOString();

  const afterTelemetry = calculateTelemetry(next, 'dxvk_heavy', options.ambientTempC);

  return {
    profile: next,
    decisions,
    beforeTelemetry,
    afterTelemetry,
  };
}
