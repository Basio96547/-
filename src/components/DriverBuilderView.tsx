import { useState } from 'react';
import { RotateCcw, ShieldAlert, Check } from 'lucide-react';
import {
  BACKEND_META,
  DEFAULT_STOCK_PROFILE,
  TU_DEBUG_CATALOG,
  VULKAN_EXTENSION_CATALOG,
} from '../data/presets';
import type {
  CoolingMode,
  DriverBackend,
  DriverTelemetry,
  DxvkVersion,
  GpuDriverProfile,
  GpuGovernor,
  PresentMode,
  RenderPath,
  ThermalCurve,
  TuDebugFlag,
  VulkanExtension,
} from '../types/driver';

type BuilderSection = 'pipeline' | 'vulkan' | 'tudebug' | 'thermal';

interface DriverBuilderViewProps {
  profile: GpuDriverProfile;
  telemetry: DriverTelemetry;
  onChange: (patch: Partial<GpuDriverProfile>) => void;
  onReset: () => void;
}

const SECTION_TABS: { id: BuilderSection; label: string }[] = [
  { id: 'pipeline', label: 'الواجهة والمسار' },
  { id: 'vulkan', label: 'إضافات Vulkan' },
  { id: 'tudebug', label: 'أعلام TU_DEBUG' },
  { id: 'thermal', label: 'التردد والحرارة' },
];

export function DriverBuilderView({
  profile,
  telemetry,
  onChange,
  onReset,
}: DriverBuilderViewProps) {
  const [section, setSection] = useState<BuilderSection>('pipeline');

  const toggleExtension = (ext: VulkanExtension) => {
    const exists = profile.vulkanExtensions.includes(ext);
    onChange({
      vulkanExtensions: exists
        ? profile.vulkanExtensions.filter((e) => e !== ext)
        : [...profile.vulkanExtensions, ext],
    });
  };

  const toggleTuFlag = (flag: TuDebugFlag) => {
    const exists = profile.tuDebugFlags.includes(flag);
    onChange({
      tuDebugFlags: exists
        ? profile.tuDebugFlags.filter((f) => f !== flag)
        : [...profile.tuDebugFlags, flag],
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Section Tabs */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-[#E6EDF3]">
            باني تعريف Adreno 830
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#8B949E] mt-1">
            تحكم هندسي كامل في مكدس التعريف، إضافات Vulkan، مسارات GMEM، وسقوف التردد والحرارة
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-white/6 text-xs font-medium text-[#0F172A] dark:text-[#E6EDF3] hover:bg-[#EDF1F6] dark:hover:bg-[#1C2430] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>إعادة للوضع القياسي</span>
        </button>
      </div>

      {/* Segmented Navigation Bar */}
      <div
        role="tablist"
        aria-label="أقسام باني التعريف"
        className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white/45 dark:bg-white/6 backdrop-blur-md border border-[#CBD5E1]/65 dark:border-white/12 w-fit max-w-full"
      >
        {SECTION_TABS.map((tab) => {
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSection(tab.id)}
              className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white dark:bg-[#2F81F7] text-[#0F172A] dark:text-white shadow-sm'
                  : 'text-[#475569] dark:text-[#8B949E] hover:text-[#0F172A] dark:hover:text-[#E6EDF3]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Main Control Canvas */}
        <div className="xl:col-span-8 glass-panel rounded-2xl overflow-hidden">
          {section === 'pipeline' && (
            <div className="p-6 space-y-6">
              {/* Driver Backend Selection */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                  محرك التعريف الرسومي (Backend)
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {(Object.keys(BACKEND_META) as DriverBackend[]).map((key) => {
                    const meta = BACKEND_META[key];
                    const selected = profile.backend === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onChange({ backend: key })}
                        className={`text-right p-4 rounded-lg border transition-colors cursor-pointer space-y-1.5 ${
                          selected
                            ? 'border-[#2F81F7] bg-[#2F81F7]/8 dark:bg-[#2F81F7]/12'
                            : 'border-[#CBD5E1]/65 dark:border-white/12 hover:bg-white/65 dark:hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                            {meta.short}
                          </span>
                          {selected && <Check className="w-4 h-4 text-[#2F81F7] shrink-0" />}
                        </div>
                        <p className="text-xs text-[#64748B] dark:text-[#8B949E] leading-relaxed">
                          {meta.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#CBD5E1]/65 dark:border-white/12 pt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="render-path" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
                    مسار التصيير (Tiling / Memory Path)
                  </label>
                  <select
                    id="render-path"
                    value={profile.renderPath}
                    onChange={(e) => onChange({ renderPath: e.target.value as RenderPath })}
                    className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="gmem_forced">GMEM إجباري (أقصى سرعة وكفاءة)</option>
                    <option value="gmem_auto">GMEM تلقائي (متوازن)</option>
                    <option value="sysmem_forced">Sysmem مباشر (لتشخيص الأخطاء فقط)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="dxvk-stack" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
                    طبقة ترجمة Direct3D (للمحاكيات)
                  </label>
                  <select
                    id="dxvk-stack"
                    value={profile.dxvkStack}
                    onChange={(e) => onChange({ dxvkStack: e.target.value as DxvkVersion })}
                    className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="none">غير مفعّل (ألعاب أندرويد / Vulkan الأصلي)</option>
                    <option value="dxvk_2_4_async">DXVK 2.4 Async (ألعاب DX9 / DX11)</option>
                    <option value="dxvk_gplasync">DXVK GPLAsync (منع التقطيع المتقدم)</option>
                    <option value="vkd3d_proton_2_13">VKD3D-Proton 2.13 (ألعاب DX12)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="present-mode" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
                    نمط العرض (WSI Present Mode)
                  </label>
                  <select
                    id="present-mode"
                    value={profile.presentMode}
                    onChange={(e) => onChange({ presentMode: e.target.value as PresentMode })}
                    className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="mailbox">Mailbox (استجابة سريعة بدون تمزق)</option>
                    <option value="fifo">FIFO VSync (أقل حرارة واستهلاك)</option>
                    <option value="immediate">Immediate (أدنى تأخير للألعاب التنافسية)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="gmem-size" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
                    ميزانية ذاكرة المربعات GMEM
                  </label>
                  <select
                    id="gmem-size"
                    value={profile.gmemSizeMb}
                    onChange={(e) => onChange({ gmemSizeMb: Number(e.target.value) as 6 | 8 | 12 })}
                    className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value={12}>12 MB (كامل شرائح Adreno 830)</option>
                    <option value={8}>8 MB (متحفظ لبعض المحاكيات القديمة)</option>
                    <option value={6}>6 MB (توفير ذاكرة للتطبيقات المتعددة)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="af-level" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
                    التنقية التباينية Anisotropic Filtering
                  </label>
                  <select
                    id="af-level"
                    value={profile.anisotropicFilter}
                    onChange={(e) =>
                      onChange({ anisotropicFilter: Number(e.target.value) as 0 | 2 | 4 | 8 | 16 })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value={0}>تلقائي حسب اللعبة</option>
                    <option value={2}>2x</option>
                    <option value={4}>4x</option>
                    <option value={8}>8x (موصى به)</option>
                    <option value={16}>16x (أعلى وضوح)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="fps-cap" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
                    سقف معدل الإطارات (FPS Cap)
                  </label>
                  <select
                    id="fps-cap"
                    value={profile.maxFpsCap}
                    onChange={(e) =>
                      onChange({
                        maxFpsCap: Number(e.target.value) as 0 | 30 | 45 | 60 | 90 | 120 | 144,
                      })
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value={0}>مفتوح (بدون حد)</option>
                    <option value={30}>30 FPS</option>
                    <option value={45}>45 FPS</option>
                    <option value={60}>60 FPS</option>
                    <option value={90}>90 FPS</option>
                    <option value={120}>120 FPS</option>
                    <option value={144}>144 FPS</option>
                  </select>
                </div>
              </div>

              {/* Resolution Scale */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="res-scale" className="font-medium text-[#475569] dark:text-[#C9D1D9]">
                    مقياس دقة التصيير الداخلي
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                    {profile.resolutionScale.toFixed(2)}x
                  </span>
                </div>
                <input
                  id="res-scale"
                  type="range"
                  min={0.5}
                  max={1.5}
                  step={0.05}
                  value={profile.resolutionScale}
                  onChange={(e) => onChange({ resolutionScale: Number(e.target.value) })}
                  className="w-full eng-slider bg-[#CBD5E1] dark:bg-[#263040]"
                />
                <div className="flex justify-between text-[11px] text-[#64748B] dark:text-[#8B949E]">
                  <span>0.50x (أعلى أداء)</span>
                  <span>1.00x (أصلي)</span>
                  <span>1.50x (وضوح فائق)</span>
                </div>
              </div>

              {/* Pipeline Toggles */}
              <div className="border-t border-[#CBD5E1]/65 dark:border-white/12 pt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    key: 'ubwcEnabled' as const,
                    title: 'ضغط النطاق UBWC',
                    desc: 'يقلل استهلاك الذاكرة والحرارة',
                    checked: profile.ubwcEnabled,
                  },
                  {
                    key: 'shaderDiskCache' as const,
                    title: 'ذاكرة مظللات قرصية',
                    desc: 'يحفظ المظللات لتسريع التحميل',
                    checked: profile.shaderDiskCache,
                  },
                  {
                    key: 'asyncShaderCompile' as const,
                    title: 'تجميع مظللات غير متزامن',
                    desc: 'يمنع التوقفات المفاجئة أثناء اللعب',
                    checked: profile.asyncShaderCompile,
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start gap-3 p-3.5 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 cursor-pointer hover:bg-white/65 dark:hover:bg-white/10 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => onChange({ [item.key]: e.target.checked })}
                      className="mt-1 w-4 h-4 accent-[#2F81F7] rounded cursor-pointer"
                    />
                    <span className="space-y-0.5">
                      <span className="block text-xs font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                        {item.title}
                      </span>
                      <span className="block text-[11px] text-[#64748B] dark:text-[#8B949E]">
                        {item.desc}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {section === 'vulkan' && (
            <div className="divide-y divide-[#CBD5E1]/55 dark:divide-white/10">
              <div className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                    إضافات Vulkan المفعّلة ({profile.vulkanExtensions.length}/{VULKAN_EXTENSION_CATALOG.length})
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-[#8B949E] mt-0.5">
                    اختر الإضافات التي سيُعلن عنها التعريف للتطبيقات والمحاكيات
                  </p>
                </div>
              </div>
              {VULKAN_EXTENSION_CATALOG.map((item) => {
                const enabled = profile.vulkanExtensions.includes(item.flag);
                return (
                  <label
                    key={item.flag}
                    className="flex items-start justify-between gap-4 px-6 py-4 hover:bg-white/65 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={() => toggleExtension(item.flag)}
                        className="mt-1 w-4 h-4 accent-[#2F81F7] cursor-pointer shrink-0"
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-sm font-medium text-[#0F172A] dark:text-[#E6EDF3]">
                            {item.titleAr}
                          </span>
                          <span className="text-[11px] font-mono text-[#64748B] dark:text-[#8B949E]" dir="ltr">
                            {item.flag}
                          </span>
                        </div>
                        <p className="text-xs text-[#64748B] dark:text-[#8B949E] leading-relaxed">
                          {item.impact}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[#2F81F7] whitespace-nowrap shrink-0 mt-0.5">
                      {item.perfNote}
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          {section === 'tudebug' && (
            <div className="divide-y divide-[#CBD5E1]/55 dark:divide-white/10">
              <div className="px-6 py-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                    متغير البيئة <span className="font-mono" dir="ltr">TU_DEBUG</span>
                  </h2>
                  <p className="text-xs text-[#64748B] dark:text-[#8B949E] mt-0.5">
                    القيمة الحالية:{' '}
                    <span className="font-mono text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                      TU_DEBUG=&quot;{profile.tuDebugFlags.join(',') || 'none'}&quot;
                    </span>
                  </p>
                </div>
              </div>
              {TU_DEBUG_CATALOG.map((item) => {
                const enabled = profile.tuDebugFlags.includes(item.flag);
                return (
                  <label
                    key={item.flag}
                    className="flex items-start justify-between gap-4 px-6 py-3.5 hover:bg-white/65 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={() => toggleTuFlag(item.flag)}
                        className="mt-1 w-4 h-4 accent-[#2F81F7] cursor-pointer shrink-0"
                      />
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-mono font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                            {item.flag}
                          </span>
                          <span className="text-xs text-[#475569] dark:text-[#C9D1D9]">
                            — {item.titleAr}
                          </span>
                          {item.defaultRisk === 'high' && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#DC2626] dark:text-[#F85149]">
                              <ShieldAlert className="w-3 h-3" />
                              حذر
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#64748B] dark:text-[#8B949E] leading-relaxed">
                          {item.impact}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-[#64748B] dark:text-[#8B949E] whitespace-nowrap shrink-0 mt-0.5">
                      {item.perfNote}
                    </span>
                  </label>
                );
              })}

              <div className="p-6 space-y-2">
                <label htmlFor="custom-env" className="block text-xs font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                  متغيرات بيئة مخصصة إضافية (سطر لكل متغير)
                </label>
                <textarea
                  id="custom-env"
                  dir="ltr"
                  rows={3}
                  placeholder={'DXVK_HUD=fps,gpuload\nWINED3D_SHADER_CACHE=1'}
                  value={profile.customEnvPairs}
                  onChange={(e) => onChange({ customEnvPairs: e.target.value })}
                  className="w-full p-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-xs font-mono text-[#0F172A] dark:text-[#E6EDF3] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2F81F7]"
                />
              </div>
            </div>
          )}

          {section === 'thermal' && (
            <div className="p-6 space-y-6">
              {/* Clocks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="gpu-max-clk" className="font-medium text-[#475569] dark:text-[#C9D1D9]">
                      التردد الأقصى لـ GPU
                    </label>
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                      {profile.gpuMaxClkMhz} MHz
                    </span>
                  </div>
                  <input
                    id="gpu-max-clk"
                    type="range"
                    min={450}
                    max={1100}
                    step={10}
                    value={profile.gpuMaxClkMhz}
                    onChange={(e) => onChange({ gpuMaxClkMhz: Number(e.target.value) })}
                    className="w-full eng-slider bg-[#CBD5E1] dark:bg-[#263040]"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="gpu-min-clk" className="font-medium text-[#475569] dark:text-[#C9D1D9]">
                      التردد الأدنى لـ GPU
                    </label>
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                      {profile.gpuMinClkMhz} MHz
                    </span>
                  </div>
                  <input
                    id="gpu-min-clk"
                    type="range"
                    min={220}
                    max={680}
                    step={10}
                    value={profile.gpuMinClkMhz}
                    onChange={(e) => onChange({ gpuMinClkMhz: Number(e.target.value) })}
                    className="w-full eng-slider bg-[#CBD5E1] dark:bg-[#263040]"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="tdp-limit" className="font-medium text-[#475569] dark:text-[#C9D1D9]">
                      سقف الطاقة (TDP Budget)
                    </label>
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                      {profile.tdpLimitWatts.toFixed(1)} W
                    </span>
                  </div>
                  <input
                    id="tdp-limit"
                    type="range"
                    min={4.5}
                    max={14.0}
                    step={0.5}
                    value={profile.tdpLimitWatts}
                    onChange={(e) => onChange({ tdpLimitWatts: Number(e.target.value) })}
                    className="w-full eng-slider bg-[#CBD5E1] dark:bg-[#263040]"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="thermal-ceil" className="font-medium text-[#475569] dark:text-[#C9D1D9]">
                      عتبة الخنق الحراري
                    </label>
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                      {profile.thermalCeilingC}°C
                    </span>
                  </div>
                  <input
                    id="thermal-ceil"
                    type="range"
                    min={38}
                    max={52}
                    step={1}
                    value={profile.thermalCeilingC}
                    onChange={(e) => onChange({ thermalCeilingC: Number(e.target.value) })}
                    className="w-full eng-slider bg-[#CBD5E1] dark:bg-[#263040]"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="prime-cpu" className="font-medium text-[#475569] dark:text-[#C9D1D9]">
                      سقف نواة Oryon Prime
                    </label>
                    <span className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                      {profile.primeCpuCapGhz.toFixed(2)} GHz
                    </span>
                  </div>
                  <input
                    id="prime-cpu"
                    type="range"
                    min={3.0}
                    max={4.32}
                    step={0.06}
                    value={profile.primeCpuCapGhz}
                    onChange={(e) => onChange({ primeCpuCapGhz: Number(e.target.value) })}
                    className="w-full eng-slider bg-[#CBD5E1] dark:bg-[#263040]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="gpu-governor" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
                    حاكم تردد الرسوميات (Governor)
                  </label>
                  <select
                    id="gpu-governor"
                    value={profile.gpuGovernor}
                    onChange={(e) => onChange({ gpuGovernor: e.target.value as GpuGovernor })}
                    className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="msm-adreno-tz">msm-adreno-tz (الموصى به)</option>
                    <option value="performance">performance (تثبيت التردد الأعلى)</option>
                    <option value="simple_ondemand">simple_ondemand (مرن للطاقة)</option>
                    <option value="powersave">powersave (توفير أقصى)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="cooling-mode" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
                    نوع التبريد المتاح
                  </label>
                  <select
                    id="cooling-mode"
                    value={profile.coolingMode}
                    onChange={(e) => onChange({ coolingMode: e.target.value as CoolingMode })}
                    className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="passive">بدون مبرد خارجي (Passive)</option>
                    <option value="air_fan">مبرد هوائي خلفي</option>
                    <option value="tec_peltier">مبرد حراري نشط (TEC / Peltier)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="thermal-curve" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
                    استجابة المنحنى الحراري
                  </label>
                  <select
                    id="thermal-curve"
                    value={profile.thermalCurve}
                    onChange={(e) => onChange({ thermalCurve: e.target.value as ThermalCurve })}
                    className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="quiet">هادئ (خفض مبكر للحفاظ على البرودة)</option>
                    <option value="adaptive">متكيّف متدرج</option>
                    <option value="sustained">ثبات مستدام للجلسات الطويلة</option>
                    <option value="cooler_unlocked">مفتوح للمبردات الخارجية</option>
                  </select>
                </div>
              </div>

              {/* Adreno Boost Segmented Level */}
              <div className="space-y-2 pt-2 border-t border-[#CBD5E1]/65 dark:border-white/12">
                <span className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
                  مستوى تسريع الاستجابة (AdrenoBoost)
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {([0, 1, 2, 3] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onChange({ adrenoBoostLevel: lvl })}
                      className={`py-2 px-3 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                        profile.adrenoBoostLevel === lvl
                          ? 'bg-[#2F81F7] border-[#2F81F7] text-white'
                          : 'border-[#CBD5E1]/65 dark:border-white/12 text-[#475569] dark:text-[#8B949E] hover:text-[#0F172A] dark:hover:text-[#E6EDF3]'
                      }`}
                    >
                      {lvl === 0 ? 'إيقاف (0)' : `مستوى ${lvl}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* KGSL Locks & Bypass Charging */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { key: 'forceBusOn' as const, label: 'force_bus_on', sub: 'إبقاء ناقل الذاكرة نشطاً' },
                  { key: 'forceClkOn' as const, label: 'force_clk_on', sub: 'تثبيت ساعة GPU' },
                  { key: 'forceRailOn' as const, label: 'force_rail_on', sub: 'تثبيت مسار التغذية' },
                  { key: 'bypassCharging' as const, label: 'Bypass Charge', sub: 'تغذية مباشرة دون شحن' },
                ].map((toggle) => (
                  <label
                    key={toggle.key}
                    className="flex items-start gap-2.5 p-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 cursor-pointer hover:bg-white/65 dark:hover:bg-white/10"
                  >
                    <input
                      type="checkbox"
                      checked={profile[toggle.key]}
                      onChange={(e) => onChange({ [toggle.key]: e.target.checked })}
                      className="mt-1 w-4 h-4 accent-[#2F81F7] cursor-pointer"
                    />
                    <span className="space-y-0.5 min-w-0">
                      <span className="block text-xs font-mono font-medium text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                        {toggle.label}
                      </span>
                      <span className="block text-[11px] text-[#64748B] dark:text-[#8B949E]">
                        {toggle.sub}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Live Impact Summary */}
        <aside className="xl:col-span-4 xl:sticky xl:top-20 glass-panel rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#CBD5E1]/65 dark:border-white/12">
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
              الأثر الفوري للتعديلات
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#8B949E] mt-0.5">
              قراءة محاكاة مباشرة لـ DXVK / Vulkan
            </p>
          </div>
          <div className="divide-y divide-[#CBD5E1]/55 dark:divide-white/10 text-sm">
            {[
              { label: 'معدل الذروة', value: `${telemetry.peakFps} FPS` },
              { label: 'المعدل المستدام (30 د)', value: `${telemetry.sustainedFps} FPS` },
              { label: 'أقل 1% من الإطارات', value: `${telemetry.onePercentLowFps} FPS` },
              { label: 'استقرار الإطارات', value: `${telemetry.stabilityIndexPct}%` },
              { label: 'الحرارة عند التوازن', value: `${telemetry.equilibriumTempC}°C` },
              { label: 'متوسط استهلاك الطاقة', value: `${telemetry.avgPowerWatts.toFixed(1)} W` },
              { label: 'تذبذب زمن الإطار', value: `${telemetry.frameTimeVarianceMs} ms` },
              { label: 'كفاءة نطاق الذاكرة', value: `${telemetry.bandwidthEfficiencyPct}%` },
              { label: 'زمن تجميع المظللات', value: `${telemetry.shaderCompileLatencyMs} ms` },
            ].map((row) => (
              <div key={row.label} className="px-5 py-3 flex items-center justify-between gap-4">
                <span className="text-xs text-[#64748B] dark:text-[#8B949E]">{row.label}</span>
                <span className="text-xs font-mono font-semibold tabular-nums text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
          <div className="px-5 py-4 border-t border-[#CBD5E1]/65 dark:border-white/12 space-y-2">
            <div className="text-xs text-[#64748B] dark:text-[#8B949E]">
              ملاحظات التشخيص الحالية: {telemetry.diagnostics.length}
            </div>
            <p className="text-xs text-[#475569] dark:text-[#C9D1D9] leading-relaxed">
              {telemetry.diagnostics[0]?.title ?? DEFAULT_STOCK_PROFILE.description}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
