import {
  AlertTriangle,
  ArrowUpLeft,
  CheckCircle2,
  Cpu,
  Download,
  Flame,
  Info,
  Sliders,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import { BACKEND_META, HERO_CHIP_IMAGE, PRESET_PROFILES, SOC_SPECS } from '../data/presets';
import type {
  ActiveTab,
  DriverTelemetry,
  GpuDriverProfile,
} from '../types/driver';

interface OverviewViewProps {
  profile: GpuDriverProfile;
  telemetry: DriverTelemetry;
  onSelectPreset: (preset: GpuDriverProfile) => void;
  onApplyPatch: (patch: Partial<GpuDriverProfile>) => void;
  onNavigate: (tab: ActiveTab) => void;
  onDownloadZip: () => void;
}

export function OverviewView({
  profile,
  telemetry,
  onSelectPreset,
  onApplyPatch,
  onNavigate,
  onDownloadZip,
}: OverviewViewProps) {
  const backend = BACKEND_META[profile.backend];
  const issueCount = telemetry.diagnostics.filter(
    (d) => d.severity === 'error' || d.severity === 'warning'
  ).length;

  return (
    <div className="space-y-8">
      {/* Flagship Hero Showcase */}
      <section className="relative overflow-hidden rounded-xl border border-[#D6DCE5] dark:border-[#263040] bg-[#0D1117] min-h-[270px] flex flex-col justify-end">
        <img
          src={HERO_CHIP_IMAGE}
          alt="شريحة معالج Snapdragon 8 Elite ومعمارية Adreno 830 الرسومية"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0D1117] via-[#0D1117]/75 to-[#0D1117]/25"
        />
        <div className="relative z-10 p-6 md:p-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl space-y-2.5 text-right">
            <p className="text-xs font-medium text-[#9DB7D8] tracking-wide text-right" dir="ltr">
              SM8750-AB · Adreno 830 · {backend.short}
            </p>
            <h1 className="text-2xl md:text-4xl font-bold text-white leading-tight [text-wrap:balance]">
              تعريف GPU ذكي ومتكامل لمعالج Snapdragon 8 Elite
            </h1>
            <p className="text-sm md:text-[15px] text-[#CBD5E1] leading-relaxed max-w-xl">
              {profile.name} — تردد أقصى{' '}
              <span className="font-mono tabular-nums text-white" dir="ltr">
                {profile.gpuMaxClkMhz} MHz
              </span>{' '}
              · سقف طاقة{' '}
              <span className="font-mono tabular-nums text-white" dir="ltr">
                {profile.tdpLimitWatts.toFixed(1)} W
              </span>{' '}
              · {profile.vulkanExtensions.length} إضافات Vulkan مفعّلة.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('turnip')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-blue-500/25"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>مختبر Turnip</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('nsp')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/22 text-white border border-white/25 backdrop-blur-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>مكتبة NSP</span>
            </button>
            <button
              type="button"
              onClick={onDownloadZip}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/8 hover:bg-white/18 text-white border border-white/20 backdrop-blur-md text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>تحميل الحزمة</span>
            </button>
          </div>
        </div>
      </section>

      {/* Primary Telemetry Row — Liquid Glass Hairline Dividers */}
      <section aria-label="ملخص الأداء المتوقع للتعريف الحالي">
        <div className="glass-panel grid grid-cols-2 lg:grid-cols-4 rounded-2xl divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-[#CBD5E1]/60 dark:divide-white/10">
          <div className="p-5 space-y-1.5">
            <div className="text-xs text-[#64748B] dark:text-[#8B949E]">الأداء المستدام (30 د)</div>
            <div className="flex items-baseline justify-end gap-2" dir="ltr">
              <span className="text-2xl font-semibold font-mono tabular-nums text-[#0F172A] dark:text-[#E6EDF3]">
                {telemetry.sustainedFps}
              </span>
              <span className="text-xs text-[#64748B] dark:text-[#8B949E]">FPS</span>
            </div>
            <div className="text-xs text-[#64748B] dark:text-[#8B949E] tabular-nums">
              ذروة {telemetry.peakFps} · استقرار {telemetry.stabilityIndexPct}%
            </div>
          </div>

          <div className="p-5 space-y-1.5">
            <div className="text-xs text-[#64748B] dark:text-[#8B949E]">الحرارة المتوازنة</div>
            <div className="flex items-baseline justify-end gap-2" dir="ltr">
              <span className="text-2xl font-semibold font-mono tabular-nums text-[#0F172A] dark:text-[#E6EDF3]">
                {telemetry.equilibriumTempC}°C
              </span>
              <span className="text-xs text-[#64748B] dark:text-[#8B949E]">
                / {profile.thermalCeilingC}°C
              </span>
            </div>
            <div className="text-xs text-[#64748B] dark:text-[#8B949E]">
              خطر الخنق:{' '}
              <span
                className={
                  telemetry.throttleRisk === 'منخفض'
                    ? 'text-[#16A34A] dark:text-[#3FB950] font-medium'
                    : telemetry.throttleRisk === 'متوسط'
                    ? 'text-[#D97706] dark:text-[#D29922] font-medium'
                    : 'text-[#DC2626] dark:text-[#F85149] font-medium'
                }
              >
                {telemetry.throttleRisk}
              </span>
            </div>
          </div>

          <div className="p-5 space-y-1.5">
            <div className="text-xs text-[#64748B] dark:text-[#8B949E]">استهلاك الطاقة</div>
            <div className="flex items-baseline justify-end gap-2" dir="ltr">
              <span className="text-2xl font-semibold font-mono tabular-nums text-[#0F172A] dark:text-[#E6EDF3]">
                {telemetry.avgPowerWatts.toFixed(1)}
              </span>
              <span className="text-xs text-[#64748B] dark:text-[#8B949E]">W</span>
            </div>
            <div className="text-xs text-[#64748B] dark:text-[#8B949E] tabular-nums">
              {profile.bypassCharging
                ? 'شحن مباشر مفعل (Bypass)'
                : `~${telemetry.estimatedPlaytimeHours} ساعة لعب`}
            </div>
          </div>

          <div className="p-5 space-y-1.5">
            <div className="text-xs text-[#64748B] dark:text-[#8B949E]">كفاءة النطاق والمظللات</div>
            <div className="flex items-baseline justify-end gap-2" dir="ltr">
              <span className="text-2xl font-semibold font-mono tabular-nums text-[#0F172A] dark:text-[#E6EDF3]">
                {telemetry.bandwidthEfficiencyPct}%
              </span>
              <span className="text-xs text-[#64748B] dark:text-[#8B949E]">GMEM</span>
            </div>
            <div className="text-xs text-[#64748B] dark:text-[#8B949E] tabular-nums">
              زمن المظلل {telemetry.shaderCompileLatencyMs} ms
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Presets + Smart Diagnostics */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Quick Preset Switcher */}
        <section className="xl:col-span-7 glass-panel rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#D6DCE5] dark:border-[#263040] flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                الملفات المرجعية الجاهزة
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#8B949E] mt-0.5">
                بدّل فوراً بين تعريفات مضبوطة هندسياً حسب نمط الاستخدام
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('builder')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F81F7] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>تخصيص دقيق</span>
              <ArrowUpLeft className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#D6DCE5] dark:divide-[#263040]">
            {PRESET_PROFILES.map((preset) => {
              const isActive = profile.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset)}
                  className={`w-full text-right px-6 py-4 flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#2F81F7]/8 dark:bg-[#2F81F7]/12'
                      : 'hover:bg-[#F4F6F9] dark:hover:bg-[#1C2430]'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                        {preset.name}
                      </span>
                      {isActive && (
                        <span className="text-xs font-medium text-[#2F81F7]">· نشط حالياً</span>
                      )}
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-[#8B949E] leading-relaxed">
                      {preset.description}
                    </p>
                    <p className="text-[11px] font-mono text-[#64748B] dark:text-[#8B949E] tabular-nums text-right" dir="ltr">
                      {BACKEND_META[preset.backend].short} · {preset.gpuMaxClkMhz} MHz · {preset.tdpLimitWatts.toFixed(1)} W · {preset.coolingMode === 'tec_peltier' ? 'TEC Cooler' : preset.coolingMode === 'air_fan' ? 'Air Fan' : 'Passive'}
                    </p>
                  </div>
                  <span
                    className={`mt-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                      isActive ? 'text-[#2F81F7]' : 'text-[#64748B] dark:text-[#8B949E]'
                    }`}
                  >
                    {isActive ? 'مُفعّل' : 'تطبيق'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Live Smart Diagnostics */}
        <section className="xl:col-span-5 glass-panel rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#D6DCE5] dark:border-[#263040] flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                التشخيص الهندسي المباشر
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#8B949E] mt-0.5">
                {issueCount === 0
                  ? 'لا توجد تعارضات أو تحذيرات في التعريف الحالي'
                  : `تم رصد ${issueCount} ملاحظة قابلة للإصلاح الفوري`}
              </p>
            </div>
            <Sliders className="w-4 h-4 text-[#64748B] dark:text-[#8B949E] shrink-0" />
          </div>
          <div className="divide-y divide-[#D6DCE5] dark:divide-[#263040]">
            {telemetry.diagnostics.map((issue) => {
              const icon =
                issue.severity === 'error' ? (
                  <XCircle className="w-4 h-4 text-[#DC2626] dark:text-[#F85149] shrink-0 mt-0.5" />
                ) : issue.severity === 'warning' ? (
                  <AlertTriangle className="w-4 h-4 text-[#D97706] dark:text-[#D29922] shrink-0 mt-0.5" />
                ) : issue.severity === 'optimal' ? (
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#3FB950] shrink-0 mt-0.5" />
                ) : (
                  <Info className="w-4 h-4 text-[#2F81F7] shrink-0 mt-0.5" />
                );

              return (
                <div key={issue.id} className="px-6 py-4 space-y-2">
                  <div className="flex items-start gap-2.5">
                    {icon}
                    <div className="space-y-1 min-w-0">
                      <h3 className="text-sm font-medium text-[#0F172A] dark:text-[#E6EDF3]">
                        {issue.title}
                      </h3>
                      <p className="text-xs text-[#64748B] dark:text-[#8B949E] leading-relaxed">
                        {issue.detail}
                      </p>
                    </div>
                  </div>
                  {issue.fixPatch && issue.fixActionLabel && (
                    <div className="pr-6">
                      <button
                        type="button"
                        onClick={() => onApplyPatch(issue.fixPatch!)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F81F7] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>{issue.fixActionLabel}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Snapdragon 8 Elite Hardware Reference */}
      <section className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#D6DCE5] dark:border-[#263040] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-4 h-4 text-[#64748B] dark:text-[#8B949E]" />
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
              مواصفات المنصة المستهدفة — Snapdragon 8 Elite
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#64748B] dark:text-[#8B949E]">
            <Flame className="w-3.5 h-3.5" />
            <span className="font-mono" dir="ltr">SM8750 · TSMC 3nm</span>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y divide-[#D6DCE5] dark:divide-[#263040]">
          {SOC_SPECS.map((spec) => (
            <div key={spec.label} className="p-5 sm:border-l sm:border-[#D6DCE5] dark:sm:border-[#263040] space-y-1">
              <div className="text-xs text-[#64748B] dark:text-[#8B949E]">{spec.label}</div>
              <div className="text-sm font-semibold font-mono text-[#0F172A] dark:text-[#E6EDF3] text-right" dir="ltr">
                {spec.value}
              </div>
              <div className="text-xs text-[#64748B] dark:text-[#8B949E]">{spec.detail}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
