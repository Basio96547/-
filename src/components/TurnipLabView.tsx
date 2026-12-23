import { useState } from 'react';
import { Check, ChevronDown, Code2, Cpu, Download, Layers, Zap } from 'lucide-react';
import {
  FD_DEV_FEATURES_CATALOG,
  IR3_DEBUG_CATALOG,
  TURNIP_ULTRA_PRESETS,
  getTurnipConfig,
} from '../data/presets';
import type {
  DescriptorMode,
  DriverTelemetry,
  FdDevFeature,
  GpuDriverProfile,
  Ir3DebugFlag,
  LrzMode,
  SliceStrategy,
  TurnipAdvancedConfig,
  UbwcVersion,
  VrsTier,
} from '../types/driver';

type TurnipSection = 'subsystems' | 'ir3' | 'features' | 'build';

interface TurnipLabViewProps {
  profile: GpuDriverProfile;
  telemetry: DriverTelemetry;
  onChange: (patch: Partial<GpuDriverProfile>) => void;
  onDownloadZip: () => void;
}

const TABS: { id: TurnipSection; label: string }[] = [
  { id: 'subsystems', label: 'الذاكرة وLRZ / UBWC' },
  { id: 'ir3', label: 'مترجم IR3 والمظللات' },
  { id: 'features', label: 'ميزات Freedreno' },
  { id: 'build', label: 'بناء Mesa + NDK' },
];

export function TurnipLabView({
  profile,
  telemetry,
  onChange,
  onDownloadZip,
}: TurnipLabViewProps) {
  const [section, setSection] = useState<TurnipSection>('subsystems');
  const tu = getTurnipConfig(profile);

  const patchTurnip = (patch: Partial<TurnipAdvancedConfig>) => {
    onChange({
      backend: profile.backend === 'qualcomm_v800' ? 'turnip_a8xx' : profile.backend,
      turnip: { ...tu, ...patch },
    });
  };

  const toggleFdFeature = (feat: FdDevFeature) => {
    const exists = tu.fdDevFeatures.includes(feat);
    patchTurnip({
      fdDevFeatures: exists
        ? tu.fdDevFeatures.filter((f) => f !== feat)
        : [...tu.fdDevFeatures, feat],
    });
  };

  const toggleIr3Flag = (flag: Ir3DebugFlag) => {
    const exists = tu.ir3DebugFlags.includes(flag);
    patchTurnip({
      ir3DebugFlags: exists
        ? tu.ir3DebugFlags.filter((f) => f !== flag)
        : [...tu.ir3DebugFlags, flag],
    });
  };

  const activeFdString = tu.fdDevFeatures.map((f) => `${f}=1`).join(':') || 'none';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-[#E6EDF3]">
            مختبر Turnip A830 المتقدم
          </h1>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1">
            تحكم عميق في معمارية Mesa Turnip ومترجم IR3 وUBWC v5 وتوليد سكربت بناء NDK كامل جاهز للترجمة
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto shadow-lg shadow-blue-500/20"
        >
          <Download className="w-4 h-4" />
          <span>تحميل حزمة Turnip + سكربت البناء</span>
        </button>
      </div>

      {/* Turnip Ultra Presets */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {TURNIP_ULTRA_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => onChange({ ...preset.patch, name: preset.name })}
            className="glass-panel rounded-2xl p-4 text-right flex flex-col justify-between gap-2.5 hover:border-[#3B82F6]/60 transition-colors cursor-pointer"
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-[#3B82F6] font-semibold" dir="ltr">
                  {preset.tag}
                </span>
                <Zap className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" />
              </div>
              <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                {preset.name}
              </h2>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                {preset.summary}
              </p>
            </div>
            <span className="text-[11px] font-medium text-[#2563EB] dark:text-[#60A5FA]">
              تطبيق فوري
            </span>
          </button>
        ))}
      </section>

      {/* Segmented Navigation */}
      <div
        role="tablist"
        aria-label="أقسام مختبر Turnip"
        className="glass-panel rounded-xl p-1 inline-flex flex-wrap items-center gap-1 max-w-full"
      >
        {TABS.map((t) => {
          const active = section === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSection(t.id)}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#E6EDF3]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Main Controls */}
      <section className="glass-panel rounded-2xl overflow-hidden">
        {section === 'subsystems' && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <div className="space-y-1.5">
                <label htmlFor="tu-lrz" className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                  نظام العمق المبكر LRZ
                </label>
                <div className="relative">
                  <select
                    id="tu-lrz"
                    value={tu.lrzMode}
                    onChange={(e) => patchTurnip({ lrzMode: e.target.value as LrzMode })}
                    className="w-full appearance-none h-10 pr-3 pl-9 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="full_fast_clear">LRZ + Fast Clear (أسرع وأبرد)</option>
                    <option value="standard">LRZ قياسي (متوازن)</option>
                    <option value="no_fast_clear">بدون Fast Clear (إصلاح وميض DX12)</option>
                    <option value="disabled">معطّل (تشخيص فقط)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tu-ubwc" className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                  ملف ضغط النطاق UBWC
                </label>
                <div className="relative">
                  <select
                    id="tu-ubwc"
                    value={tu.ubwcVersion}
                    onChange={(e) => patchTurnip({ ubwcVersion: e.target.value as UbwcVersion })}
                    className="w-full appearance-none h-10 pr-3 pl-9 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="ubwc_v5">UBWC v5 (مُحسّن لـ Adreno 830)</option>
                    <option value="ubwc_v4_compat">UBWC v4 (توافق إضافي)</option>
                    <option value="disabled">معطّل (تشخيص الخطوط)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tu-slice" className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                  تخطيط شرائح Adreno 830 الثلاث
                </label>
                <div className="relative">
                  <select
                    id="tu-slice"
                    value={tu.sliceStrategy}
                    onChange={(e) => patchTurnip({ sliceStrategy: e.target.value as SliceStrategy })}
                    className="w-full appearance-none h-10 pr-3 pl-9 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="auto_sliced">توزيع تلقائي للشرائح الثلاث</option>
                    <option value="aggressive_gmem">GMEM هجومي (أقصى كفاءة)</option>
                    <option value="single_slice_compat">شريحة موحّدة (توافق قديم)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tu-desc" className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                  نمط الواصفات (Descriptors)
                </label>
                <div className="relative">
                  <select
                    id="tu-desc"
                    value={tu.descriptorMode}
                    onChange={(e) => patchTurnip({ descriptorMode: e.target.value as DescriptorMode })}
                    className="w-full appearance-none h-10 pr-3 pl-9 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="descriptor_buffer">Descriptor Buffer (الأسرع)</option>
                    <option value="bindless_push">Bindless Push (ممتاز لـ Switch)</option>
                    <option value="legacy_pool">Legacy Pool (توافق كلاسيكي)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tu-vrs" className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                  التظليل متغير المعدل (VRS / FDM)
                </label>
                <div className="relative">
                  <select
                    id="tu-vrs"
                    value={tu.vrsTier}
                    onChange={(e) => patchTurnip({ vrsTier: e.target.value as VrsTier })}
                    className="w-full appearance-none h-10 pr-3 pl-9 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="tier2_auto">Tier 2 تلقائي (+أداء وحرارة أقل)</option>
                    <option value="tier1_balanced">Tier 1 متوازن</option>
                    <option value="off">مغلق (دقة تظليل كاملة)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tu-cache" className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                  سقف ذاكرة المظللات القرصية
                </label>
                <div className="relative">
                  <select
                    id="tu-cache"
                    value={tu.shaderCacheMaxGb}
                    onChange={(e) =>
                      patchTurnip({ shaderCacheMaxGb: Number(e.target.value) as 2 | 4 | 8 | 12 })
                    }
                    className="w-full appearance-none h-10 pr-3 pl-9 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value={2}>2 GB</option>
                    <option value={4}>4 GB</option>
                    <option value={8}>8 GB (موصى به)</option>
                    <option value={12}>12 GB (للمكتبات الضخمة)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="border-t border-[#CBD5E1]/60 dark:border-white/10 pt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {[
                { key: 'concurrentBinning' as const, title: 'Concurrent Binning', desc: 'تجزئة متوازية مع الرسم' },
                { key: 'highPriorityQueue' as const, title: 'KGSL High Priority', desc: 'أولوية قصوى لطابور اللعبة' },
                { key: 'dxvkInvariantPosition' as const, title: 'Invariant Position', desc: 'منع وميض الأسطح في DXVK' },
                { key: 'tuBreadcrumbs' as const, title: 'TU_BREADCRUMBS', desc: 'تتبع سبب انهيار GPU' },
              ].map((opt) => (
                <label
                  key={opt.key}
                  className="flex items-start gap-2.5 p-3.5 rounded-xl border border-[#CBD5E1]/70 dark:border-white/12 bg-white/40 dark:bg-black/20 cursor-pointer hover:border-[#3B82F6]/50 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={tu[opt.key]}
                    onChange={(e) => patchTurnip({ [opt.key]: e.target.checked })}
                    className="mt-0.5 w-4 h-4 accent-[#2563EB] cursor-pointer"
                  />
                  <span className="space-y-0.5 min-w-0">
                    <span className="block text-xs font-mono font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                      {opt.title}
                    </span>
                    <span className="block text-[11px] text-[#475569] dark:text-[#94A3B8]">
                      {opt.desc}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        )}

        {section === 'ir3' && (
          <div className="divide-y divide-[#CBD5E1]/60 dark:divide-white/10">
            <div className="p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                    تحسينات مترجم المظللات IR3
                  </h2>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
                    مفاتيح الأداء الحرجة لتسريع تحويل مظللات SPIR-V إلى شيفرة Adreno 830
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#475569] dark:text-[#94A3B8]">خيوط التجميع:</span>
                  {([2, 4, 6, 8] as const).map((threads) => (
                    <button
                      key={threads}
                      type="button"
                      onClick={() => patchTurnip({ compilerThreads: threads })}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono cursor-pointer transition-colors ${
                        tu.compilerThreads === threads
                          ? 'bg-[#2563EB] text-white'
                          : 'border border-[#CBD5E1] dark:border-white/15 text-[#475569] dark:text-[#94A3B8]'
                      }`}
                    >
                      {threads}T
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {[
                  { key: 'ir3PreambleOpt' as const, title: 'Early Preamble', desc: 'رفع الحسابات المشتركة خارج الحلقة' },
                  { key: 'ir3UboPushOpt' as const, title: 'UBO Push Const', desc: 'نقل الثوابت مباشرة للسجلات' },
                  { key: 'ir3Fp16Promotion' as const, title: 'FP16 Promotion', desc: 'تسريع الإضاءة وخفض الحرارة' },
                  { key: 'ir3BindlessTex' as const, title: 'Bindless Textures', desc: 'وصول مباشر للخامات دون إعادة ربط' },
                ].map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-start gap-2.5 p-3.5 rounded-xl border border-[#CBD5E1]/70 dark:border-white/12 bg-white/40 dark:bg-black/20 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={tu[opt.key]}
                      onChange={(e) => patchTurnip({ [opt.key]: e.target.checked })}
                      className="mt-0.5 w-4 h-4 accent-[#2563EB] cursor-pointer"
                    />
                    <span className="space-y-0.5">
                      <span className="block text-xs font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                        {opt.title}
                      </span>
                      <span className="block text-[11px] text-[#475569] dark:text-[#94A3B8]">
                        {opt.desc}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <div className="px-6 py-3.5 bg-white/30 dark:bg-black/20">
                <h3 className="text-xs font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                  أعلام تصحيح <span className="font-mono" dir="ltr">IR3_SHADER_DEBUG</span>
                </h3>
              </div>
              <div className="divide-y divide-[#CBD5E1]/50 dark:divide-white/8">
                {IR3_DEBUG_CATALOG.map((item) => {
                  const checked = tu.ir3DebugFlags.includes(item.flag);
                  return (
                    <label
                      key={item.flag}
                      className="flex items-start justify-between gap-4 px-6 py-3.5 hover:bg-white/40 dark:hover:bg-white/5 cursor-pointer"
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleIr3Flag(item.flag)}
                          className="mt-1 w-4 h-4 accent-[#2563EB] cursor-pointer"
                        />
                        <div>
                          <div className="text-xs font-medium text-[#0F172A] dark:text-[#E6EDF3]">
                            <span className="font-mono font-semibold" dir="ltr">{item.flag}</span> — {item.titleAr}
                          </div>
                          <div className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">{item.impact}</div>
                        </div>
                      </div>
                      <span className="text-[11px] text-[#475569] dark:text-[#94A3B8] whitespace-nowrap shrink-0">
                        {item.perfNote}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {section === 'features' && (
          <div className="divide-y divide-[#CBD5E1]/60 dark:divide-white/10">
            <div className="px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
                  ميزات العتاد <span className="font-mono" dir="ltr">FD_DEV_FEATURES</span>
                </h2>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
                  مفعّل {tu.fdDevFeatures.length} من أصل {FD_DEV_FEATURES_CATALOG.length} ميزة مخصصة لـ Adreno 830
                </p>
              </div>
              <Layers className="w-4 h-4 text-[#3B82F6] shrink-0" />
            </div>

            {FD_DEV_FEATURES_CATALOG.map((item) => {
              const checked = tu.fdDevFeatures.includes(item.flag);
              return (
                <label
                  key={item.flag}
                  className="flex items-start justify-between gap-4 px-6 py-4 hover:bg-white/40 dark:hover:bg-white/5 cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleFdFeature(item.flag)}
                      className="mt-1 w-4 h-4 accent-[#2563EB] cursor-pointer"
                    />
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                          {item.flag}=1
                        </span>
                        <span className="text-xs text-[#334155] dark:text-[#CBD5E1]">· {item.titleAr}</span>
                      </div>
                      <p className="text-xs text-[#475569] dark:text-[#94A3B8]">{item.impact}</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[#2563EB] dark:text-[#60A5FA] whitespace-nowrap shrink-0">
                    {item.perfNote}
                  </span>
                </label>
              );
            })}
          </div>
        )}

        {section === 'build' && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="tu-branch" className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                  فرع مصدر Mesa
                </label>
                <div className="relative">
                  <select
                    id="tu-branch"
                    value={tu.mesaBranch}
                    onChange={(e) =>
                      patchTurnip({
                        mesaBranch: e.target.value as TurnipAdvancedConfig['mesaBranch'],
                      })
                    }
                    className="w-full appearance-none h-10 pr-3 pl-9 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-xs font-mono text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="turnip_a8xx_exp">turnip-a8xx (تجريبي متقدم)</option>
                    <option value="mesa_main_25_2">mesa/main (25.2 أحدث فرع)</option>
                    <option value="mesa_stable_25_1">mesa-25.1 (مستقر)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tu-ndk" className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                  إصدار Android NDK
                </label>
                <div className="relative">
                  <select
                    id="tu-ndk"
                    value={tu.ndkVersion}
                    onChange={(e) =>
                      patchTurnip({ ndkVersion: e.target.value as 'r27c' | 'r26d' })
                    }
                    className="w-full appearance-none h-10 pr-3 pl-9 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-xs font-mono text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="r27c">NDK r27c (Clang 18 · موصى به)</option>
                    <option value="r26d">NDK r26d (Clang 17)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tu-march" className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                  تخصيص معمارية ARM
                </label>
                <div className="relative">
                  <select
                    id="tu-march"
                    value={tu.marchTune}
                    onChange={(e) =>
                      patchTurnip({
                        marchTune: e.target.value as TurnipAdvancedConfig['marchTune'],
                      })
                    }
                    className="w-full appearance-none h-10 pr-3 pl-9 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-xs font-mono text-[#0F172A] dark:text-[#E6EDF3]"
                  >
                    <option value="armv9-a+fp16+sve">armv9-a+fp16+sve (Oryon V2)</option>
                    <option value="armv9-a+simd">armv9-a+simd</option>
                    <option value="armv8.6-a">armv8.6-a (توافق أوسع)</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <label className="flex items-center justify-between gap-3 px-4 h-10 mt-[22px] rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/40 dark:bg-black/20 cursor-pointer">
                <span className="text-xs font-medium text-[#0F172A] dark:text-[#E6EDF3]">
                  تفعيل LTO (`-Db_lto=true`)
                </span>
                <input
                  type="checkbox"
                  checked={tu.ltoBuild}
                  onChange={(e) => patchTurnip({ ltoBuild: e.target.checked })}
                  className="w-4 h-4 accent-[#2563EB] cursor-pointer"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tu-patch-notes" className="block text-xs font-medium text-[#334155] dark:text-[#CBD5E1]">
                ملاحظات التعديل داخل ملف <span className="font-mono" dir="ltr">0001-turnip-a830-tuning.patch</span>
              </label>
              <textarea
                id="tu-patch-notes"
                rows={2}
                value={tu.mesaPatchNotes}
                onChange={(e) => patchTurnip({ mesaPatchNotes: e.target.value })}
                className="w-full p-3 rounded-xl border border-[#CBD5E1] dark:border-white/15 bg-white/70 dark:bg-black/30 text-xs text-[#0F172A] dark:text-[#E6EDF3]"
              />
            </div>

            <div className="rounded-xl border border-[#CBD5E1]/70 dark:border-white/12 bg-white/50 dark:bg-black/30 p-4 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-2.5 text-xs text-[#334155] dark:text-[#CBD5E1]">
                <Check className="w-4 h-4 text-[#16A34A] dark:text-[#3FB950] shrink-0" />
                <span>
                  عند تحميل الحزمة سيتم تضمين <span className="font-mono" dir="ltr">build-turnip-a830.sh</span> و<span className="font-mono" dir="ltr">android-arm64-ndk27.cross</span> و<span className="font-mono" dir="ltr">0001-turnip-a830-tuning.patch</span> جاهزة للبناء.
                </span>
              </div>
              <span className="text-xs font-mono text-[#3B82F6] font-semibold" dir="ltr">
                Sustained: {telemetry.sustainedFps} FPS · {telemetry.bandwidthEfficiencyPct}% GMEM
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Live Export Variables Strip */}
      <section className="glass-panel rounded-2xl p-5 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
            <Code2 className="w-4 h-4 text-[#3B82F6]" />
            <span>معاينة أوامر Turnip الحية</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#475569] dark:text-[#94A3B8]" dir="ltr">
            <Cpu className="w-3.5 h-3.5" />
            <span>libvulkan_freedreno.so</span>
          </div>
        </div>
        <pre
          dir="ltr"
          className="p-3.5 rounded-xl bg-[#0F172A]/95 dark:bg-black/55 border border-white/10 text-[11px] font-mono text-[#CBD5E1] overflow-x-auto leading-relaxed"
        >
{`export TU_DEBUG="${profile.tuDebugFlags.join(',') || 'gmem'}"
export FD_DEV_FEATURES="${activeFdString}"
export IR3_SHADER_DEBUG="${tu.ir3DebugFlags.join(',')}"
export MESA_SHADER_CACHE_MAX_SIZE="${tu.shaderCacheMaxGb}G"`}
        </pre>
      </section>
    </div>
  );
}
