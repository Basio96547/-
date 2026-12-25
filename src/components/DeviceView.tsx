import { RefreshCw } from 'lucide-react';
import { nativeBridge } from '../utils/native';
import type { FieldsResponse, PlanResponse, TunableConfig } from '../types/api';

interface DeviceViewProps {
  config: TunableConfig;
  onChange: (patch: Partial<TunableConfig>) => void;
  plan: PlanResponse | null;
  probe: FieldsResponse | null;
  loading: boolean;
  onRefreshProbe: () => void;
  nativeSpecs: string | null;
}

export function DeviceView({
  config,
  onChange,
  plan,
  probe,
  loading,
  onRefreshProbe,
  nativeSpecs,
}: DeviceViewProps) {
  const onDevice = !!nativeBridge();
  const deviceRows = plan
    ? Object.entries(plan.deviceFields)
    : [];

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-white/10 pb-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs text-[#94A3B8]" dir="ltr">
            SM8750 · ARMv8.7-A (no SVE) · Adreno (TM) 830 V@0800.64.8
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#F1F5F9] tracking-tight" style={{ textWrap: 'balance' }}>
            خطة ضبط التعريف وتوزيع الأنوية الثمانية
          </h1>
          <p className="text-sm text-[#94A3B8] leading-relaxed">
            كل قيمة هنا تُرسَل مباشرة إلى أداة <span className="font-mono text-[#CBD5E1]" dir="ltr">adrenoforge_cli</span> المبنية بلغة C11 للتحقق من التعارضات وتوليد خطة الأنوية ومتغيرات Turnip. التطبيق لا يغيّر تعريف كرت الشاشة بنفسه، بل يولّد ملفات الإعداد.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefreshProbe}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-white/15 bg-[#161F2E] text-[#E6EDF3] hover:bg-[#1E2A3E] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>تحديث القراءة الحية</span>
        </button>
      </section>

      {nativeSpecs && (
        <section className="rounded-xl border border-[#3B82F6]/30 bg-[#111722] p-5 space-y-1.5">
          <h2 className="text-sm font-semibold text-[#F1F5F9]">قراءة مباشرة من جسر Android APK</h2>
          <p className="font-mono text-xs text-[#93C5FD] break-all" dir="ltr">
            {nativeSpecs}
          </p>
        </section>
      )}

      {/* Flat 4-metric summary strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-xl border border-white/10 bg-[#111722] p-3.5 sm:p-4 space-y-1 min-w-0">
          <p className="text-xs text-[#94A3B8]">الأنوية النشطة</p>
          <p className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#F1F5F9] whitespace-nowrap" dir="ltr">
            {plan ? `${plan.activeCpuCores}/8` : '—'}
          </p>
          <p className="text-[11px] sm:text-xs text-[#64748B] truncate" dir="ltr">Oryon Phoenix L + M</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#111722] p-3.5 sm:p-4 space-y-1 min-w-0">
          <p className="text-xs text-[#94A3B8]">سقف كاش المظللات</p>
          <p className="text-xl sm:text-2xl font-bold font-mono tabular-nums text-[#F1F5F9] whitespace-nowrap" dir="ltr">
            {plan?.env.MESA_SHADER_CACHE_MAX_SIZE ?? `${config.cache_gb}G`}
          </p>
          <p className="text-[11px] sm:text-xs text-[#64748B] truncate">حماية f2fs و ZRAM</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#111722] p-3.5 sm:p-4 space-y-1 min-w-0">
          <p className="text-xs text-[#94A3B8]">دقة العرض والتحديث</p>
          <p className="text-sm sm:text-xl font-bold font-mono tabular-nums text-[#F1F5F9] whitespace-nowrap" dir="ltr">
            {plan?.env.AF_DISPLAY_MODE ?? `${config.render_res}@${config.refresh_hz}`}
          </p>
          <p className="text-[11px] sm:text-xs text-[#64748B] truncate" dir="ltr">LTPO · HDR10+</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#111722] p-3.5 sm:p-4 space-y-1 min-w-0">
          <p className="text-xs text-[#94A3B8]">توزيع مقترح (تقدير)</p>
          <p className="text-sm sm:text-lg font-bold font-mono tabular-nums text-[#F1F5F9] whitespace-nowrap" dir="ltr">
            {plan ? `${plan.cpuSharePct}% · ${plan.gpuSharePct}% · ${plan.npuSharePct}%` : '—'}
          </p>
          <p className="text-[11px] sm:text-xs text-[#64748B] truncate" dir="ltr">CPU · GPU · NPU</p>
        </div>
      </section>

      {/* Main 2-column split: Tuning controls + Live 8-core & 3-slice plan */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#111722] p-6 space-y-5">
          <h2 className="text-base font-semibold text-[#F1F5F9]">إعدادات التعريف التشغيلية</h2>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs text-[#94A3B8] block">محرك الرسوميات الخلفي</label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#0A0F18] rounded-lg">
                {(
                  [
                    ['turnip', 'Turnip 8xx'],
                    ['qualcomm', 'Qualcomm'],
                    ['zink', 'Hybrid Zink'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onChange({ backend: value })}
                    className={`py-2 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      config.backend === value
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-[#94A3B8] block">نظام التبريد</label>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#0A0F18] rounded-lg">
                {(
                  [
                    ['passive', 'سلبي'],
                    ['fan', 'مروحة هواء'],
                    ['tec', 'مبرد TEC'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onChange({ cooling: value })}
                    className={`py-2 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      config.cooling === value
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#94A3B8]">أقصى تردد لـ GPU</span>
                <span className="font-mono tabular-nums text-[#E6EDF3]" dir="ltr">
                  {config.max_clk} MHz
                </span>
              </div>
              <input
                type="range"
                min={520}
                max={1100}
                step={20}
                value={config.max_clk}
                onChange={(e) => onChange({ max_clk: Number(e.target.value) })}
                className="eng-slider w-full bg-white/10"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#94A3B8]">حد الطاقة الحراري TDP</span>
                <span className="font-mono tabular-nums text-[#E6EDF3]" dir="ltr">
                  {config.tdp.toFixed(1)} W
                </span>
              </div>
              <input
                type="range"
                min={4.5}
                max={14}
                step={0.5}
                value={config.tdp}
                onChange={(e) => onChange({ tdp: Number(e.target.value) })}
                className="eng-slider w-full bg-white/10"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1.5 text-xs">
                <span className="text-[#94A3B8] block">دقة العرض</span>
                <select
                  value={config.render_res}
                  onChange={(e) =>
                    onChange({ render_res: e.target.value as TunableConfig['render_res'] })
                  }
                  className="w-full rounded-lg border border-white/15 bg-[#0A0F18] px-3 py-2 text-xs text-[#E6EDF3] font-mono focus:outline-none focus:border-[#3B82F6]"
                  dir="ltr"
                >
                  <option value="1440x3120">1440x3120</option>
                  <option value="1080x2340">1080x2340</option>
                  <option value="720x1560">720x1560</option>
                </select>
              </label>
              <label className="space-y-1.5 text-xs">
                <span className="text-[#94A3B8] block">معدل التحديث LTPO</span>
                <select
                  value={config.refresh_hz}
                  onChange={(e) => onChange({ refresh_hz: Number(e.target.value) })}
                  className="w-full rounded-lg border border-white/15 bg-[#0A0F18] px-3 py-2 text-xs text-[#E6EDF3] font-mono focus:outline-none focus:border-[#3B82F6]"
                  dir="ltr"
                >
                  {[120, 80, 60, 48, 30, 24, 10].map((hz) => (
                    <option key={hz} value={hz}>
                      {hz} Hz
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
              {(
                [
                  ['zram_safe', 'حماية ZRAM (lzo-rle)'],
                  ['hdr', 'تلميحات HDR10+'],
                  ['audio_ll', 'صوت 48kHz / 144f'],
                  ['hw_video', 'فيديو عتادي AV1/HEVC'],
                  ['npu', 'تفريغ Hexagon NPU'],
                  ['dxvk', 'توافق DXVK / VKD3D'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChange({ [key]: !config[key] })}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-right transition-colors cursor-pointer ${
                    config[key]
                      ? 'border-[#3B82F6]/50 bg-[#172554]/45 text-[#E6EDF3]'
                      : 'border-white/10 bg-[#0A0F18] text-[#64748B] hover:text-[#CBD5E1]'
                  }`}
                >
                  <span className="truncate">{label}</span>
                  <span className="font-mono text-[11px] shrink-0 mr-2" dir="ltr">
                    {config[key] ? 'ON' : 'OFF'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#111722] p-6 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-[#F1F5F9]">خطة الأنوية الثمانية</h2>
              <span className="font-mono text-xs text-[#94A3B8] shrink-0" dir="ltr">
                mask={config.physics_mask} · {config.physics_threads}T
              </span>
            </div>

            <p className="text-[11px] text-[#64748B]">النِّسب تقديرية من معادلات ثابتة، وليست قياساً لحمل جهازك.</p>

            <div className="divide-y divide-white/5">
              {(plan?.cores ?? []).map((core) => (
                <div key={core.id} className="py-2.5 flex items-center gap-4 text-xs">
                  <span className="font-mono tabular-nums text-[#E6EDF3] w-14 shrink-0" dir="ltr">
                    CPU{core.id}
                  </span>
                  <span className="font-mono tabular-nums text-[#94A3B8] w-28 shrink-0 hidden sm:inline" dir="ltr">
                    {core.minMhz}–{core.maxMhz} MHz
                  </span>
                  <div className="flex-1 h-2 bg-[#0A0F18] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#3B82F6] transition-transform origin-left"
                      style={{ width: `${Math.min(100, core.loadPct)}%` }}
                    />
                  </div>
                  <span className="font-mono tabular-nums text-[#E6EDF3] w-10 text-left shrink-0" dir="ltr">
                    {core.loadPct}%
                  </span>
                  <span className="text-[#94A3B8] w-36 truncate hidden md:inline" dir="ltr">
                    {core.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-white/10">
            <h3 className="text-sm font-medium text-[#CBD5E1]">
              شرائح Adreno 830 الثلاث <span dir="ltr" className="inline-block">(12 MB GMEM)</span>
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {(plan?.slices ?? []).map((slice) => (
                <div key={slice.id} className="bg-[#0A0F18] rounded-lg p-3 space-y-1">
                  <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                    <span dir="ltr">Slice {slice.id}</span>
                    <span className="font-mono tabular-nums" dir="ltr">
                      {slice.gmemMb} MB
                    </span>
                  </div>
                  <p className="font-mono text-lg font-semibold tabular-nums text-[#F1F5F9]" dir="ltr">
                    {slice.loadPct}%
                  </p>
                </div>
              ))}
            </div>

            {plan && plan.fixes.length > 0 && (
              <div className="pt-2 space-y-1 text-xs text-[#93C5FD]">
                <p className="font-medium">إصلاحات تلقائية نفّذها المحرك:</p>
                <p className="text-[#94A3B8] leading-relaxed" dir="ltr">
                  {plan.fixes.join(' · ')}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Hardware verification table + Live Host Probe */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-xl border border-white/10 bg-[#111722] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#F1F5F9]">ملف التوافق المرجعي لجهازك (SM8750)</h2>
          <div className="divide-y divide-white/5 text-xs">
            {deviceRows.map(([key, value]) => (
              <div key={key} className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                <span className="text-[#94A3B8] shrink-0" dir="ltr">
                  {key}
                </span>
                <span className="font-mono text-[#E6EDF3] sm:text-left break-words" dir="ltr">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-white/10 bg-[#111722] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#F1F5F9]">{onDevice ? 'فحص الجهاز (--probe)' : 'فحص الخادم الحي (--probe)'}</h2>
          <div className="divide-y divide-white/5 text-xs">
            {probe
              ? Object.entries(probe.fields).map(([k, v]) => (
                  <div key={k} className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#94A3B8] shrink-0" dir="ltr">
                      {k}
                    </span>
                    <span className="font-mono text-[#E6EDF3] text-left truncate" dir="ltr">
                      {v}
                    </span>
                  </div>
                ))
              : (
                <p className="text-[#64748B] py-4">{loading ? 'جارٍ قراءة البيانات الحية…' : 'لا توجد قراءة بعد.'}</p>
              )}
          </div>
          <p className="text-[11px] text-[#64748B] leading-relaxed">
            {onDevice
              ? 'قراءة من هاتفك. قد يمنع Android بعض القيم (مثل الحرارة) عن التطبيقات العادية.'
              : 'يعرض هذا الفحص حالة بيئة Linux المستضيفة، وليس هاتفك.'}
          </p>
        </div>
      </section>
    </div>
  );
}
