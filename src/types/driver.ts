export type DriverBackend = 'qualcomm_v800' | 'turnip_a8xx' | 'hybrid_zink';
export type RenderPath = 'gmem_auto' | 'gmem_forced' | 'sysmem_forced';
export type PresentMode = 'mailbox' | 'fifo' | 'immediate';
export type GpuGovernor = 'msm-adreno-tz' | 'performance' | 'simple_ondemand' | 'powersave';
export type ThermalCurve = 'quiet' | 'adaptive' | 'sustained' | 'cooler_unlocked';
export type DxvkVersion = 'none' | 'dxvk_2_4_async' | 'dxvk_gplasync' | 'vkd3d_proton_2_13';
export type CoolingMode = 'passive' | 'air_fan' | 'tec_peltier';
export type WorkloadTarget =
  | 'android_gaming'
  | 'winlator_dxvk'
  | 'winlator_vkd3d'
  | 'console_emulation'
  | 'battery_efficiency'
  | 'ray_tracing_lab';

export type TuDebugFlag =
  | 'noconform'
  | 'sysmem'
  | 'gmem'
  | 'nobin'
  | 'forcecbuf'
  | 'syncdraw'
  | 'noubwc'
  | 'flushall'
  | 'perfc'
  | 'unaligned_store'
  | 'nolrz'
  | 'nolrzfc'
  | 'nofdm'
  | 'dynamic'
  | 'hiprio'
  | 'rastorder'
  | 'bos'
  | 'perf';

export type Ir3DebugFlag =
  | 'nouboopt'
  | 'nopreamble'
  | 'noconstopt'
  | 'noearlypreamble'
  | 'nofp16'
  | 'spillall'
  | 'scheddbg';

export type FdDevFeature =
  | 'enable_tp_ubwc_flag_hint'
  | 'has_hw_multiview'
  | 'has_fs_tex_prefetch'
  | 'has_sampler_astc_decode_mode'
  | 'has_lrz_dir_tracking'
  | 'has_z24uint_s8uint'
  | 'has_8bit_ubo'
  | 'has_ray_tracing';

export type LrzMode = 'full_fast_clear' | 'standard' | 'no_fast_clear' | 'disabled';
export type DescriptorMode = 'descriptor_buffer' | 'bindless_push' | 'legacy_pool';
export type UbwcVersion = 'ubwc_v5' | 'ubwc_v4_compat' | 'disabled';
export type SliceStrategy = 'auto_sliced' | 'aggressive_gmem' | 'single_slice_compat';
export type VrsTier = 'tier2_auto' | 'tier1_balanced' | 'off';

export interface TurnipAdvancedConfig {
  mesaBranch: 'mesa_main_25_2' | 'turnip_a8xx_exp' | 'mesa_stable_25_1';
  ndkVersion: 'r27c' | 'r26d';
  ltoBuild: boolean;
  marchTune: 'armv8.7-a+fp16+bf16+i8mm+dotprod+crypto' | 'armv8.7-a+simd' | 'armv8.6-a';
  lrzMode: LrzMode;
  descriptorMode: DescriptorMode;
  ubwcVersion: UbwcVersion;
  sliceStrategy: SliceStrategy;
  vrsTier: VrsTier;
  concurrentBinning: boolean;
  highPriorityQueue: boolean;
  compilerThreads: 2 | 4 | 6 | 8;
  ir3PreambleOpt: boolean;
  ir3UboPushOpt: boolean;
  ir3Fp16Promotion: boolean;
  ir3BindlessTex: boolean;
  tuBreadcrumbs: boolean;
  shaderCacheMaxGb: 2 | 4 | 8 | 12;
  dxvkInvariantPosition: boolean;
  ir3DebugFlags: Ir3DebugFlag[];
  fdDevFeatures: FdDevFeature[];
  mesaPatchNotes: string;
}

export type VulkanExtension =
  | 'VK_EXT_descriptor_buffer'
  | 'VK_EXT_graphics_pipeline_library'
  | 'VK_KHR_shader_float16_int8'
  | 'VK_EXT_robustness2'
  | 'VK_KHR_ray_query'
  | 'VK_EXT_depth_clip_enable'
  | 'VK_KHR_dynamic_rendering'
  | 'VK_KHR_push_descriptor'
  | 'VK_EXT_fragment_shading_rate'
  | 'VK_KHR_pipeline_executable_properties';

export interface GpuDriverProfile {
  id: string;
  name: string;
  author: string;
  version: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  backend: DriverBackend;
  renderPath: RenderPath;
  presentMode: PresentMode;
  dxvkStack: DxvkVersion;
  gpuMaxClkMhz: number; // 450 - 1100
  gpuMinClkMhz: number; // 220 - 680
  gpuGovernor: GpuGovernor;
  adrenoBoostLevel: 0 | 1 | 2 | 3;
  forceBusOn: boolean;
  forceClkOn: boolean;
  forceRailOn: boolean;
  ubwcEnabled: boolean;
  shaderDiskCache: boolean;
  asyncShaderCompile: boolean;
  gmemSizeMb: 6 | 8 | 12;
  resolutionScale: number; // 0.5 - 1.5
  anisotropicFilter: 0 | 2 | 4 | 8 | 16;
  maxFpsCap: 0 | 30 | 45 | 60 | 90 | 120 | 144;
  tdpLimitWatts: number; // 4.5 - 14.0
  thermalCeilingC: number; // 38 - 52
  thermalCurve: ThermalCurve;
  bypassCharging: boolean;
  coolingMode: CoolingMode;
  primeCpuCapGhz: number; // 3.0 - 4.32
  tuDebugFlags: TuDebugFlag[];
  vulkanExtensions: VulkanExtension[];
  customEnvPairs: string; // KEY=VALUE lines
  turnip?: TurnipAdvancedConfig;
  hetero?: HeterogeneousConfig;
}

export type PhysicsTarget = 'cpu_prime_perf' | 'cpu_perf_only' | 'gpu_compute_legacy';
export type NpuPrecision = 'int8' | 'fp16' | 'mixed_int8_fp16';
export type AffinityMask = '0xC0' | '0xFC' | '0xFF' | '0x3F';

export interface HeterogeneousConfig {
  physicsTarget: PhysicsTarget;
  physicsThreads: 2 | 4 | 6 | 8;
  physicsAffinityMask: AffinityMask;
  gpuRenderIsolation: boolean;
  npuUpscaling: boolean;
  npuFrameAssist: boolean;
  npuShaderPrefetch: boolean;
  npuAudioSpatial: boolean;
  npuThermalGovernor: boolean;
  npuPrecision: NpuPrecision;
}

export interface DiagnosticIssue {
  id: string;
  severity: 'error' | 'warning' | 'info' | 'optimal';
  title: string;
  detail: string;
  fixActionLabel?: string;
  fixPatch?: Partial<GpuDriverProfile>;
}

export interface TelemetryPoint {
  minute: number;
  fps: number;
  stockFps: number;
  tempC: number;
  stockTempC: number;
  powerW: number;
  frameTimeMs: number;
}

export interface DriverTelemetry {
  peakFps: number;
  sustainedFps: number;
  onePercentLowFps: number;
  avgPowerWatts: number;
  peakPowerWatts: number;
  equilibriumTempC: number;
  throttleRisk: 'منخفض' | 'متوسط' | 'مرتفع';
  bandwidthEfficiencyPct: number;
  shaderCompileLatencyMs: number;
  batteryDrainMahPerHr: number;
  estimatedPlaytimeHours: number;
  stabilityIndexPct: number;
  frameTimeVarianceMs: number;
  curve: TelemetryPoint[];
  diagnostics: DiagnosticIssue[];
}

export interface OptimizationDecision {
  parameter: string;
  before: string;
  after: string;
  reason: string;
}

export interface OptimizationResult {
  profile: GpuDriverProfile;
  decisions: OptimizationDecision[];
  beforeTelemetry: DriverTelemetry;
  afterTelemetry: DriverTelemetry;
}

export type GameCategory = 'all' | 'pc_emu' | 'android' | 'console_emu' | 'compute';

export interface GameTitleEntry {
  id: string;
  title: string;
  engineLabel: string;
  category: Exclude<GameCategory, 'all'>;
  categoryLabel: string;
  targetBackend: DriverBackend;
  requiredExtensions: VulkanExtension[];
  avoidTuFlags: TuDebugFlag[];
  recommendedTuFlags: TuDebugFlag[];
  recommendedMinClk: number;
  recommendedMaxClk: number;
  recommendedDxvk: DxvkVersion;
  recommendedRenderPath: RenderPath;
  recommendedUbwc: boolean;
  recommendedAsync: boolean;
  recommendedTdp: number;
  recommendedNotes: string;
  presetPatch: Partial<GpuDriverProfile>;
}

export interface CompatibilityVerdict {
  status: 'optimal' | 'good' | 'needs_tuning' | 'conflict';
  label: string;
  score: number;
  reasons: string[];
}

export interface BenchmarkScenario {
  id: string;
  label: string;
  shortLabel: string;
  loadMultiplier: number;
  bandwidthWeight: number;
  shaderStress: number;
  rayQueryWeight: number;
  description: string;
}

export interface BenchmarkRecord {
  id: string;
  timestamp: string;
  profileName: string;
  backend: DriverBackend;
  scenarioLabel: string;
  ambientTempC: number;
  gpuMaxClkMhz: number;
  tdpLimitWatts: number;
  peakFps: number;
  sustainedFps: number;
  onePercentLowFps: number;
  maxTempC: number;
  avgPowerWatts: number;
  stabilityPct: number;
}

export interface ExportedFile {
  filename: string;
  language: 'bash' | 'json' | 'text';
  label: string;
  description: string;
  content: string;
}

export type ActiveTab =
  | 'overview'
  | 'turnip'
  | 'hetero'
  | 'nsp'
  | 'builder'
  | 'optimizer'
  | 'compatibility'
  | 'benchmark'
  | 'export'
  | 'apk';
