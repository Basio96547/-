import { useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, Sparkles } from 'lucide-react';
import { optimizeProfile } from '../utils/driverEngine';
import type {
  CoolingMode,
  GpuDriverProfile,
  OptimizationResult,
  WorkloadTarget,
} from '../types/driver';

interface SmartOptimizerViewProps {
  profile: GpuDriverProfile;
  onApplyOptimized: (optimized: GpuDriverProfile) => void;
}

const WORKLOAD_OPTIONS: { id: WorkloadTarget; title: string; subtitle: string }[] = [
  {
    id: 'winlator_dxvk',
    title: 'محاكاة PC (DXVK)',
    subtitle: 'ألعاب DX9/DX11 عبر Winlator بأقل تقطيع مظللات',
  },
  {
    id: 'winlator_vkd3d',
    title: 'محاكاة PC (DX12 / VKD3D)',
    subtitle: 'تفعيل Robustness2 وDescriptor Buffer لألعاب الجيل الجديد',
  },
  {
    id: 'android_gaming',
    title: 'ألعاب أندرويد ثقيلة',
    subtitle: 'استقرار عالٍ وحرارة متوازنة مع Qualcomm v800',
  },
  {
    id: 'console_emulation',
    title: 'محاكاة كونسول',
    subtitle: 'ضبط Turnip وunaligned_store لأفضل توافق رسومي',
  },
  {
    id: 'battery_efficiency',
    title: 'توفير البطارية والحرارة',
    subtitle: 'أطول مدة لعب ممكنة بدرجة حرارة منخفضة ومستقرة',
  },
  {
    id: 'ray_tracing_lab',
    title: 'تتبع الأشعة والتجارب',
    subtitle: 'تفعيل VK_KHR_ray_query مع موازنة الطاقة المتاحة',
  },
];

export function SmartOptimizerView({
  profile,
  onApplyOptimized,
}: SmartOptimizerViewProps) {
  const [workload, setWorkload] = useState<WorkloadTarget>('winlator_dxvk');
  const [coolingMode, setCoolingMode] = useState<CoolingMode>(profile.coolingMode);
  const [ambientTempC, setAmbientTempC] = useState<number>(26);
  const [priority, setPriority] = useState<number>(70);
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [applied, setApplied] = useState(false);

  const handleRunOptimizer = () => {
    const computed = optimizeProfile(profile, {
      workload,
      ambientTempC,
      coolingMode,
      priority,
    });
    setResult(computed);
    setApplied(false);
  };

  const handleApply = () => {
    if (!result) return;
    onApplyOptimized(result.profile);
    setApplied(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-[#0F172A] dark:text-[#E6EDF3]">
          المُحسِّن الذكي التلقائي
        </h1>
        <p className="text-sm text-[#64748B] dark:text-[#8B949E] mt-1">
          يحلّل محرك التحسين متعدد الأهداف طبيعة اللعب، درجة حرارة الجو، ونوع التبريد لبناء أنسب معلمات لـ Adreno 830
        </p>
      </div>

      {/* Input Configuration */}
      <section className="glass-panel rounded-2xl p-6 space-y-6">
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
            1. اختر الهدف الأساسي للتعريف
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {WORKLOAD_OPTIONS.map((opt) => {
              const active = workload === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setWorkload(opt.id)}
                  className={`text-right p-4 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                    active
                      ? 'border-[#2F81F7] bg-[#2F81F7]/8 dark:bg-[#2F81F7]/12'
                      : 'border-[#CBD5E1]/65 dark:border-white/12 hover:bg-white/65 dark:hover:bg-white/10'
                  }`}
                >
                  <div className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                    {opt.title}
                  </div>
                  <div className="text-xs text-[#64748B] dark:text-[#8B949E] leading-relaxed">
                    {opt.subtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-[#CBD5E1]/65 dark:border-white/12 pt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1.5">
            <label htmlFor="opt-cooling" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
              2. حالة التبريد
            </label>
            <div className="relative">
              <select
                id="opt-cooling"
                value={coolingMode}
                onChange={(e) => setCoolingMode(e.target.value as CoolingMode)}
                className="w-full appearance-none h-10 pr-3 pl-9 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-sm text-[#0F172A] dark:text-[#E6EDF3] focus:outline-none focus:border-[#2F81F7]"
              >
                <option value="passive">بدون مبرد خارجي (Passive)</option>
                <option value="air_fan">مبرد هوائي خلفي</option>
                <option value="tec_peltier">مبرد حراري نشط (TEC / Peltier)</option>
              </select>
              <ChevronDown className="w-4 h-4 text-[#64748B] dark:text-[#8B949E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="opt-ambient" className="font-medium text-[#475569] dark:text-[#C9D1D9]">
                3. درجة حرارة الجو المحيط
              </label>
              <span className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                {ambientTempC}°C
              </span>
            </div>
            <input
              id="opt-ambient"
              type="range"
              min={18}
              max={42}
              step={1}
              value={ambientTempC}
              onChange={(e) => setAmbientTempC(Number(e.target.value))}
              className="w-full eng-slider bg-[#CBD5E1] dark:bg-[#263040]"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="opt-priority" className="font-medium text-[#475569] dark:text-[#C9D1D9]">
                4. أولوية الضبط
              </label>
              <span className="text-xs font-medium text-[#2F81F7] tabular-nums">
                {priority >= 70 ? 'أقصى أداء' : priority <= 35 ? 'برودة وبطارية' : 'متوازن'} ({priority}%)
              </span>
            </div>
            <input
              id="opt-priority"
              type="range"
              min={10}
              max={100}
              step={5}
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
              className="w-full eng-slider bg-[#CBD5E1] dark:bg-[#263040]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleRunOptimizer}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2F81F7] hover:bg-[#1F6FEB] text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            <span>حساب التهيئة المثلى</span>
          </button>
          <span className="text-xs text-[#64748B] dark:text-[#8B949E]">
            لا تُعدّل إعداداتك الحالية إلا بعد مراجعة النتيجة والموافقة عليها
          </span>
        </div>
      </section>

      {/* Optimization Results */}
      {result && (
        <section className="glass-panel rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#CBD5E1]/65 dark:border-white/12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                نتيجة التحليل والمقارنة (قبل / بعد)
              </h2>
              <p className="text-xs text-[#64748B] dark:text-[#8B949E] mt-0.5">
                تم اقتراح {result.decisions.length} تعديلات مبنية على معمارية Adreno 830
              </p>
            </div>
            <button
              type="button"
              onClick={handleApply}
              disabled={applied}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                applied
                  ? 'bg-[#16A34A]/15 text-[#16A34A] dark:text-[#3FB950] cursor-default'
                  : 'bg-[#2F81F7] hover:bg-[#1F6FEB] text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{applied ? 'تم تطبيق التهيئة على التعريف' : 'تطبيق التهيئة على التعريف'}</span>
            </button>
          </div>

          {/* Before / After KPI Comparison */}
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-[#CBD5E1]/55 dark:divide-white/10 border-b border-[#CBD5E1]/65 dark:border-white/12">
            {[
              {
                label: 'الأداء المستدام',
                before: `${result.beforeTelemetry.sustainedFps} FPS`,
                after: `${result.afterTelemetry.sustainedFps} FPS`,
                improved: result.afterTelemetry.sustainedFps >= result.beforeTelemetry.sustainedFps,
              },
              {
                label: 'الحرارة المتوازنة',
                before: `${result.beforeTelemetry.equilibriumTempC}°C`,
                after: `${result.afterTelemetry.equilibriumTempC}°C`,
                improved: result.afterTelemetry.equilibriumTempC <= result.beforeTelemetry.equilibriumTempC,
              },
              {
                label: 'أقل 1% إطارات',
                before: `${result.beforeTelemetry.onePercentLowFps} FPS`,
                after: `${result.afterTelemetry.onePercentLowFps} FPS`,
                improved: result.afterTelemetry.onePercentLowFps >= result.beforeTelemetry.onePercentLowFps,
              },
              {
                label: 'كفاءة النطاق',
                before: `${result.beforeTelemetry.bandwidthEfficiencyPct}%`,
                after: `${result.afterTelemetry.bandwidthEfficiencyPct}%`,
                improved: result.afterTelemetry.bandwidthEfficiencyPct >= result.beforeTelemetry.bandwidthEfficiencyPct,
              },
            ].map((m) => (
              <div key={m.label} className="p-5 space-y-1.5">
                <div className="text-xs text-[#64748B] dark:text-[#8B949E]">{m.label}</div>
                <div className="flex items-center justify-end gap-2 flex-wrap" dir="ltr">
                  <span className="text-xs font-mono text-[#64748B] dark:text-[#8B949E] line-through tabular-nums">
                    {m.before}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                  <span
                    className={`text-base font-mono font-semibold tabular-nums ${
                      m.improved
                        ? 'text-[#16A34A] dark:text-[#3FB950]'
                        : 'text-[#0F172A] dark:text-[#E6EDF3]'
                    }`}
                  >
                    {m.after}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Detailed Engineering Decisions Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-white/55 dark:bg-black/25 text-[#64748B] dark:text-[#8B949E] border-b border-[#CBD5E1]/65 dark:border-white/12">
                <tr>
                  <th className="py-3 px-6 font-medium whitespace-nowrap">المعلمة</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">القيمة السابقة</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">القيمة الجديدة</th>
                  <th className="py-3 px-6 font-medium">سبب القرار الهندسي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CBD5E1]/55 dark:divide-white/10">
                {result.decisions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 px-6 text-center text-[#64748B] dark:text-[#8B949E]">
                      إعداداتك الحالية مطابقة بالفعل للتهيئة المثلى لهذا الهدف.
                    </td>
                  </tr>
                ) : (
                  result.decisions.map((d, idx) => (
                    <tr key={`${d.parameter}-${idx}`} className="hover:bg-white/65 dark:hover:bg-white/10">
                      <td className="py-3.5 px-6 font-medium text-[#0F172A] dark:text-[#E6EDF3] whitespace-nowrap">
                        {d.parameter}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#64748B] dark:text-[#8B949E] whitespace-nowrap" dir="ltr">
                        {d.before}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-[#2F81F7] whitespace-nowrap" dir="ltr">
                        {d.after}
                      </td>
                      <td className="py-3.5 px-6 text-[#475569] dark:text-[#C9D1D9] leading-relaxed">
                        {d.reason}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
