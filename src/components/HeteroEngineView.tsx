import { Cpu, Gauge, Layers, Sparkles, ChevronDown } from 'lucide-react';
import { getHeteroConfig } from '../data/presets';
import type {
  AffinityMask,
  DriverTelemetry,
  GpuDriverProfile,
  HeterogeneousConfig,
  NpuPrecision,
  PhysicsTarget,
} from '../types/driver';

interface HeteroEngineViewProps {
  profile: GpuDriverProfile;
  telemetry: DriverTelemetry;
  onChange: (patch: Partial<GpuDriverProfile>) => void;
}

export function calculateHeteroSplit(h: HeterogeneousConfig): {
  cpuSharePct: number;
  gpuSharePct: number;
  npuSharePct: number;
  savedGpuMs: number;
  physicsMs: number;
} {
  let npuTasks = 0;
  if (h.npuUpscaling) npuTasks += 5;
  if (h.npuFrameAssist) npuTasks += 4;
  if (h.npuShaderPrefetch) npuTasks += 3;
  if (h.npuAudioSpatial) npuTasks += 3;
  if (h.npuThermalGovernor) npuTasks += 2;

  const npuSharePct = Math.min(22, npuTasks);
  let cpuSharePct = h.physicsTarget === 'gpu_compute_legacy' ? 14 : h.physicsTarget === 'cpu_perf_only' ? 28 : 32;
  if (h.gpuRenderIsolation) cpuSharePct += 3;

  const gpuSharePct = Math.max(42, 100 - cpuSharePct - npuSharePct);
  const physicsMs =
    h.physicsTarget === 'cpu_prime_perf'
      ? Math.max(1.4, 3.2 - h.physicsThreads * 0.18)
      : h.physicsTarget === 'cpu_perf_only'
      ? Math.max(1.9, 3.8 - h.physicsThreads * 0.15)
      : 4.1;
  const savedGpuMs =
    Math.round(
      ((h.physicsTarget !== 'gpu_compute_legacy' ? 1.8 : 0) +
        (h.gpuRenderIsolation ? 0.6 : 0) +
        npuTasks * 0.12) *
        10
    ) / 10;

  return {
    cpuSharePct,
    gpuSharePct,
    npuSharePct,
    savedGpuMs,
    physicsMs: Math.round(physicsMs * 10) / 10,
  };
}

export function computeCoreLoads(h: HeterogeneousConfig): {
  cpuCores: { id: number; label: string; kind: 'prime' | 'perf'; ghz: string; active: boolean; loadPct: number }[];
  gpuSlices: { id: number; label: string; gmem: string; loadPct: number }[];
  npuActive: boolean;
  activeCoreCount: number;
} {
  const maskValue = parseInt(h.physicsAffinityMask, 16);
  const cpuCores = Array.from({ length: 8 }, (_, idx) => {
    // Bits 6 & 7 = 2 Prime cores (4.32 GHz), Bits 0..5 = 6 Perf cores (3.53 GHz)
    const isPrime = idx >= 6;
    const inMask = h.physicsTarget !== 'gpu_compute_legacy' && (maskValue & (1 << idx)) !== 0;
    const baseLoad = inMask
      ? h.physicsAffinityMask === '0xFF'
        ? isPrime
          ? 74
          : 66
        : isPrime
        ? 88
        : 78
      : isPrime
      ? 18
      : 12;
    const threadScale = Math.min(1.08, 0.72 + h.physicsThreads * 0.045);
    return {
      id: idx,
      label: isPrime ? `Prime ${idx - 5}` : `Perf ${idx + 1}`,
      kind: (isPrime ? 'prime' : 'perf') as 'prime' | 'perf',
      ghz: isPrime ? '4.32 GHz' : '3.53 GHz',
      active: inMask,
      loadPct: Math.min(96, Math.round(baseLoad * (inMask ? threadScale : 1))),
    };
  });

  const activeCoreCount = cpuCores.filter((c) => c.active).length;
  const gpuLoadBase = h.physicsTarget === 'gpu_compute_legacy' ? 92 : 76;
  const gpuSlices = [
    { id: 0, label: 'Slice 0', gmem: '4 MB GMEM', loadPct: gpuLoadBase },
    { id: 1, label: 'Slice 1', gmem: '4 MB GMEM', loadPct: Math.max(40, gpuLoadBase - 2) },
    { id: 2, label: 'Slice 2', gmem: '4 MB GMEM', loadPct: Math.max(40, gpuLoadBase - 1) },
  ];

  const npuActive =
    h.npuUpscaling ||
    h.npuFrameAssist ||
    h.npuShaderPrefetch ||
    h.npuAudioSpatial ||
    h.npuThermalGovernor;

  return { cpuCores, gpuSlices, npuActive, activeCoreCount };
}

export function HeteroEngineView({
  profile,
  telemetry,
  onChange,
}: HeteroEngineViewProps) {
  const h = getHeteroConfig(profile);
  const split = calculateHeteroSplit(h);
  const coreGrid = computeCoreLoads(h);
  const allCoresActive = h.physicsTarget === 'cpu_prime_perf' && h.physicsThreads === 8 && h.physicsAffinityMask === '0xFF';

  const patchHetero = (patch: Partial<HeterogeneousConfig>) => {
    onChange({
      hetero: { ...h, ...patch },
    });
  };

  const activateAllCores = () => {
    patchHetero({
      physicsTarget: 'cpu_prime_perf',
      physicsThreads: 8,
      physicsAffinityMask: '0xFF',
      gpuRenderIsolation: true,
      npuUpscaling: true,
      npuFrameAssist: true,
      npuShaderPrefetch: true,
      npuAudioSpatial: true,
      npuThermalGovernor: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-[#E6EDF3]">
            توزيع المحرك غير المتجانس (CPU / GPU / NPU)
          </h1>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1">
            توزيع متوازن عبر كامل أنوية <span className="font-mono" dir="ltr">Oryon V2 (8 Cores)</span>، وشرائح <span className="font-mono" dir="ltr">Adreno 830 (3 Slices)</span>، ومسارات <span className="font-mono" dir="ltr">Hexagon NPU</span>
          </p>
        </div>
        <button
          type="button"
          onClick={activateAllCores}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            allCoresActive
              ? 'border border-[#16A34A]/40 bg-[#16A34A]/12 text-[#16A34A] dark:text-[#4ADE80]'
              : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white shadow-lg shadow-blue-500/20'
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>{allCoresActive ? 'جميع الأنوية الـ 8 مفعّلة' : 'تفعيل جميع الأنوية (0xFF)'}</span>
        </button>
      </div>

      {/* Live 3-Processor Allocation Bar */}
      <section className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
              توزيع حمل الإطار الواحد بين وحدات الشريحة ({coreGrid.activeCoreCount}/8 أنوية CPU نشطة)
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              توفير مقدّر على الـ GPU:{' '}
              <span className="font-mono font-semibold text-[#16A34A] dark:text-[#4ADE80]" dir="ltr">
                -{split.savedGpuMs} ms / frame
              </span>{' '}
              · الأداء المستدام الحالي:{' '}
              <span className="font-mono font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                {telemetry.sustainedFps} FPS
              </span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#475569] dark:text-[#94A3B8]">
            <Gauge className="w-4 h-4 text-[#3B82F6]" />
            <span className="font-mono" dir="ltr">Snapdragon 8 Elite</span>
          </div>
        </div>

        {/* Stacked Distribution Bar */}
        <div className="h-4 w-full rounded-full overflow-hidden flex bg-black/10 dark:bg-white/10" dir="ltr">
          <div
            className="bg-[#38BDF8] transition-all duration-200"
            style={{ width: `${split.cpuSharePct}%` }}
            title={`CPU Physics: ${split.cpuSharePct}%`}
          />
          <div
            className="bg-[#2563EB] transition-all duration-200"
            style={{ width: `${split.gpuSharePct}%` }}
            title={`GPU Graphics: ${split.gpuSharePct}%`}
          />
          <div
            className="bg-[#818CF8] transition-all duration-200"
            style={{ width: `${split.npuSharePct}%` }}
            title={`NPU AI Assist: ${split.npuSharePct}%`}
          />
        </div>

        {/* All 8 Oryon V2 CPU Cores + 3 Adreno 830 Slices Live Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-1">
          <div className="lg:col-span-8 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">
                خريطة توزيع الحمل على أنوية CPU الثمانية (Oryon V2)
              </span>
              <span className="font-mono text-[#64748B] dark:text-[#94A3B8]" dir="ltr">
                Mask {h.physicsAffinityMask} · {h.physicsThreads}T
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" dir="ltr">
              {coreGrid.cpuCores.map((core) => (
                <div
                  key={core.id}
                  className={`rounded-xl border p-2.5 space-y-1.5 transition-colors ${
                    core.active
                      ? core.kind === 'prime'
                        ? 'border-[#38BDF8]/45 bg-[#38BDF8]/10'
                        : 'border-[#2563EB]/35 bg-[#2563EB]/8'
                      : 'border-[#CBD5E1]/50 dark:border-white/10 bg-black/5 dark:bg-white/3 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                      {core.label}
                    </span>
                    <span className="font-mono tabular-nums text-[#475569] dark:text-[#94A3B8]">
                      {core.loadPct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        core.active
                          ? core.kind === 'prime'
                            ? 'bg-[#38BDF8]'
                            : 'bg-[#3B82F6]'
                          : 'bg-[#64748B]'
                      }`}
                      style={{ width: `${core.loadPct}%` }}
                    />
                  </div>
                  <div className="text-[10px] font-mono text-[#64748B] dark:text-[#94A3B8]">
                    {core.ghz}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#334155] dark:text-[#CBD5E1]">
                شرائح GPU الثلاث (Adreno 830)
              </span>
              <span className="font-mono text-[#64748B] dark:text-[#94A3B8]" dir="ltr">
                12 MB GMEM
              </span>
            </div>
            <div className="space-y-2" dir="ltr">
              {coreGrid.gpuSlices.map((slice) => (
                <div
                  key={slice.id}
                  className="rounded-xl border border-[#2563EB]/35 bg-[#2563EB]/8 p-2.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                      {slice.label} · {slice.gmem}
                    </span>
                    <span className="font-mono tabular-nums text-[#475569] dark:text-[#94A3B8]">
                      {slice.loadPct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2563EB] transition-all duration-200"
                      style={{ width: `${slice.loadPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div className="rounded-xl border border-[#CBD5E1]/70 dark:border-white/12 bg-white/45 dark:bg-black/25 p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#38BDF8]" />
                <span className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                  CPU · الفيزياء والمنطق
                </span>
              </div>
              <span className="font-mono text-sm font-bold text-[#0284C7] dark:text-[#38BDF8] tabular-nums">
                {split.cpuSharePct}%
              </span>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Havok / Bullet / PhysX / تصادم الأجسام / حركة الشخصيات
            </p>
            <p className="text-[11px] font-mono text-[#64748B] dark:text-[#94A3B8]" dir="ltr">
              Oryon V2 · {h.physicsThreads}T · Mask {h.physicsAffinityMask} · {split.physicsMs} ms
            </p>
          </div>

          <div className="rounded-xl border border-[#CBD5E1]/70 dark:border-white/12 bg-white/45 dark:bg-black/25 p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#2563EB]" />
                <span className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                  GPU · الرسوميات فقط
                </span>
              </div>
              <span className="font-mono text-sm font-bold text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                {split.gpuSharePct}%
              </span>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              الهندسة، التظليل، الإضاءة، الخامات، UBWC v5 وLRZ
            </p>
            <p className="text-[11px] font-mono text-[#64748B] dark:text-[#94A3B8]" dir="ltr">
              Adreno 830 · {profile.gpuMaxClkMhz} MHz · {h.gpuRenderIsolation ? 'Isolated' : 'Shared'}
            </p>
          </div>

          <div className="rounded-xl border border-[#CBD5E1]/70 dark:border-white/12 bg-white/45 dark:bg-black/25 p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#818CF8]" />
                <span className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                  NPU · وظائف ذكية مساعدة
                </span>
              </div>
              <span className="font-mono text-sm font-bold text-[#4F46E5] dark:text-[#818CF8] tabular-nums">
                {split.npuSharePct}%
              </span>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              رفع الدقة، توقع المظللات، الصوت المكاني، التنبؤ الحراري
            </p>
            <p className="text-[11px] font-mono text-[#64748B] dark:text-[#94A3B8]" dir="ltr">
              Hexagon HTP · 45+ TOPS · {h.npuPrecision.toUpperCase()}
            </p>
          </div>
        </div>
      </section>

      {/* CPU Physics & GPU Isolation Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-6 glass-panel rounded-2xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
              إعدادات الفيزياء على CPU وعزل GPU
            </h2>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
              تُحقن تلقائياً داخل سكربت <span className="font-mono" dir="ltr">turnip-8elite.env.sh</span> وتوجيهات <span className="font-mono" dir="ltr">taskset</span>
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="het-physics" className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                مسار تنفيذ محرك الفيزياء
              </label>
              <div className="relative">
                <select
                  id="het-physics"
                  value={h.physicsTarget}
                  onChange={(e) => patchHetero({ physicsTarget: e.target.value as PhysicsTarget })}
                  className="w-full appearance-none h-10 pr-3 pl-9 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                >
                  <option value="cpu_prime_perf">CPU Oryon Prime + Perf (أسرع وأكثر دقة)</option>
                  <option value="cpu_perf_only">CPU Perf فقط (تبريد أفضل وحفظ Prime للمنطق)</option>
                  <option value="gpu_compute_legacy">GPU Compute تقليدي (غير موصى به)</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="het-threads" className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                  عدد خيوط الفيزياء
                </label>
                <div className="relative">
                  <select
                    id="het-threads"
                    value={h.physicsThreads}
                    onChange={(e) =>
                      patchHetero({ physicsThreads: Number(e.target.value) as 2 | 4 | 6 | 8 })
                    }
                    className="w-full appearance-none h-10 pr-3 pl-9 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-sm font-mono text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value={2}>2 Threads</option>
                    <option value={4}>4 Threads (موصى به)</option>
                    <option value={6}>6 Threads</option>
                    <option value={8}>8 Threads</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="het-mask" className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                  قناع ربط الأنوية (Affinity)
                </label>
                <div className="relative">
                  <select
                    id="het-mask"
                    value={h.physicsAffinityMask}
                    onChange={(e) =>
                      patchHetero({ physicsAffinityMask: e.target.value as AffinityMask })
                    }
                    className="w-full appearance-none h-10 pr-3 pl-9 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-xs font-mono text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="0xFC">0xFC (2 Prime + 4 Perf)</option>
                    <option value="0xC0">0xC0 (2 Prime فقط)</option>
                    <option value="0x3F">0x3F (6 Perf فقط)</option>
                    <option value="0xFF">0xFF (كامل الأنوية الـ 8)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <label className="flex items-start gap-3 p-4 rounded-xl border border-[#CBD5E1]/70 dark:border-white/12 bg-white/40 dark:bg-black/20 cursor-pointer">
              <input
                type="checkbox"
                checked={h.gpuRenderIsolation}
                onChange={(e) => patchHetero({ gpuRenderIsolation: e.target.checked })}
                className="mt-1 w-4 h-4 accent-[#2563EB] cursor-pointer"
              />
              <span className="space-y-0.5">
                <span className="block text-xs font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                  تخصيص Adreno 830 للرسوميات فقط (Render Isolation)
                </span>
                <span className="block text-xs text-[#475569] dark:text-[#94A3B8]">
                  يمنع تداخل مهام الفيزياء الثقيلة مع خط الرسم للحفاظ على زمن إطار ثابت.
                </span>
              </span>
            </label>
          </div>
        </section>

        {/* NPU Hexagon HTP Controls */}
        <section className="xl:col-span-6 glass-panel rounded-2xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                وظائف الذكاء الموزّعة على NPU (Hexagon HTP)
              </h2>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
                تخفّف العبء عن GPU وتقلل الحرارة باستهلاك طاقة ضئيل عبر <span className="font-mono" dir="ltr">QNN</span>
              </p>
            </div>
            <div className="relative w-40 shrink-0">
              <select
                aria-label="دقة حسابات NPU"
                value={h.npuPrecision}
                onChange={(e) => patchHetero({ npuPrecision: e.target.value as NpuPrecision })}
                className="w-full appearance-none h-9 pr-3 pl-8 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-xs font-mono text-[#0F172A] dark:text-[#E6EDF3]"
              >
                <option value="mixed_int8_fp16">INT8 + FP16</option>
                <option value="int8">INT8 (الأبرد)</option>
                <option value="fp16">FP16 (الأدق)</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-2.5">
            {[
              {
                key: 'npuUpscaling' as const,
                title: 'رفع الدقة الذكي (QNN Super Resolution)',
                desc: 'يعرض اللعبة بدقة أقل ويرفع الوضوح عبر NPU لرفع معدل الإطارات.',
              },
              {
                key: 'npuFrameAssist' as const,
                title: 'تنعيم الإطارات وتقدير الحركة (Frame Pacing Assist)',
                desc: 'يحسن سلاسة الحركة ويقلل تذبذب 1% Low على شاشات 120Hz.',
              },
              {
                key: 'npuShaderPrefetch' as const,
                title: 'التنبؤ المسبق بالمظللات (Predictive Shader Hint)',
                desc: 'يحضّر المظللات التالية قبل انتقال الكاميرا لمنع التقطيع.',
              },
              {
                key: 'npuAudioSpatial' as const,
                title: 'تفريغ معالجة الصوت المكاني وعزل الضوضاء',
                desc: 'ينقل حسابات الصوت المحيطي إلى معالج Hexagon لتوفير أنوية CPU.',
              },
              {
                key: 'npuThermalGovernor' as const,
                title: 'التنبؤ الحراري التكيّفي (Smart Thermal AI)',
                desc: 'يضبط سقف التردد استباقياً قبل الوصول إلى نقطة الخنق الحراري.',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start gap-3 p-3.5 rounded-xl border border-[#CBD5E1]/70 dark:border-white/12 bg-white/40 dark:bg-black/20 cursor-pointer hover:border-[#818CF8]/60 transition-colors"
              >
                <input
                  type="checkbox"
                  checked={h[item.key]}
                  onChange={(e) => patchHetero({ [item.key]: e.target.checked })}
                  className="mt-0.5 w-4 h-4 accent-[#4F46E5] cursor-pointer"
                />
                <span className="space-y-0.5">
                  <span className="block text-xs font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                    {item.title}
                  </span>
                  <span className="block text-[11px] text-[#475569] dark:text-[#94A3B8]">
                    {item.desc}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
