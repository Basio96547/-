import { useMemo, useState } from 'react';
import { Check, Cloud, Copy, Download, Smartphone, Terminal } from 'lucide-react';
import { getHeteroConfig } from '../data/presets';
import type { GpuDriverProfile } from '../types/driver';
import { APK_PACKAGE_ID, generateApkProjectFiles } from '../utils/apkExport';
import { buildZipBytes } from '../utils/driverExport';
import type { NspLibraryItem } from '../utils/nspParser';

interface ApkBuilderViewProps {
  profile: GpuDriverProfile;
  nspGames: NspLibraryItem[];
}

export function ApkBuilderView({ profile, nspGames }: ApkBuilderViewProps) {
  const files = useMemo(() => generateApkProjectFiles(profile, nspGames), [profile, nspGames]);
  const [selectedName, setSelectedName] = useState(files[0].filename);
  const [copied, setCopied] = useState(false);

  const activeFile = files.find((f) => f.filename === selectedName) ?? files[0];
  const h = getHeteroConfig(profile);

  const handleDownloadApkProject = () => {
    const zipBytes = buildZipBytes(
      files.map((f) => ({ name: f.filename, content: f.content }))
    );
    const buffer = zipBytes.buffer.slice(
      zipBytes.byteOffset,
      zipBytes.byteOffset + zipBytes.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AdrenoForge8E-Android-APK-Project.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-[#E6EDF3]">
            تصدير تطبيق Android (APK Project)
          </h1>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1">
            مشروع Kotlin / Gradle حقيقي مخصّص لـ <span className="font-mono" dir="ltr">ARM64 (API 31–35)</span> مع تضمين تعريفك الحالي وتوزيع الأنوية (<span className="font-mono" dir="ltr">{h.physicsAffinityMask}</span>)
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadApkProject}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-blue-500/20"
        >
          <Download className="w-4 h-4" />
          <span>تحميل مشروع APK (.zip)</span>
        </button>
      </div>

      {/* Honest Platform Note + 3 Build Options */}
      <section className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
            كيفية استخراج ملف <span className="font-mono" dir="ltr">.apk</span> وتثبيته على هاتفك
          </h2>
          <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
            نظراً لأن هذه البيئة مخصصة لتشغيل تطبيقات الويب، لا يمكن إنتاج ملف <span className="font-mono" dir="ltr">.apk</span> ثنائي موقّع داخل المتصفح مباشرة. لذا يولّد هذا القسم مشروع Android أصلي جاهز بالكامل (<span className="font-mono" dir="ltr">{APK_PACKAGE_ID}</span>) لإخراج APK فعلي بإحدى الطرق الثلاث:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[#2563EB]/35 bg-[#2563EB]/8 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
              <Cloud className="w-4 h-4 text-[#3B82F6]" />
              <span>1. بناء سحابي (بدون برامج)</span>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              ارفع ملفات الأرشيف إلى مستودع GitHub، ثم افتح تبويب Actions وشغّل <span className="font-mono" dir="ltr">Build AdrenoForge 8E APK</span> لتحميل ملف الـ APK جاهزاً خلال دقيقتين.
            </p>
          </div>

          <div className="rounded-xl border border-[#CBD5E1]/65 dark:border-white/12 bg-white/45 dark:bg-black/20 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
              <Smartphone className="w-4 h-4 text-[#38BDF8]" />
              <span>2. عبر Android Studio</span>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              فك ضغط المشروع وافتحه مباشرة في Android Studio، ثم اختر من القائمة العلوية: Build ثم Build APK(s).
            </p>
          </div>

          <div className="rounded-xl border border-[#CBD5E1]/65 dark:border-white/12 bg-white/45 dark:bg-black/20 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
              <Terminal className="w-4 h-4 text-[#818CF8]" />
              <span>3. سطر الأوامر المحلي</span>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed">
              على Linux أو WSL أو macOS (مع JDK 17 وAndroid SDK) شغّل الأمر: <span className="font-mono block mt-1 text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">./build-apk.sh</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1 text-xs">
          <div className="rounded-xl border border-[#CBD5E1]/55 dark:border-white/10 bg-white/35 dark:bg-black/20 px-3.5 py-2.5">
            <div className="text-[#64748B] dark:text-[#94A3B8]">المعمارية</div>
            <div className="font-mono font-semibold text-[#0F172A] dark:text-[#E6EDF3] mt-0.5" dir="ltr">arm64-v8a</div>
          </div>
          <div className="rounded-xl border border-[#CBD5E1]/55 dark:border-white/10 bg-white/35 dark:bg-black/20 px-3.5 py-2.5">
            <div className="text-[#64748B] dark:text-[#94A3B8]">إصدار Android</div>
            <div className="font-mono font-semibold text-[#0F172A] dark:text-[#E6EDF3] mt-0.5" dir="ltr">API 31–35</div>
          </div>
          <div className="rounded-xl border border-[#CBD5E1]/55 dark:border-white/10 bg-white/35 dark:bg-black/20 px-3.5 py-2.5">
            <div className="text-[#64748B] dark:text-[#94A3B8]">الملفات المولّدة</div>
            <div className="font-mono font-semibold text-[#0F172A] dark:text-[#E6EDF3] mt-0.5 tabular-nums">{files.length} ملف</div>
          </div>
          <div className="rounded-xl border border-[#CBD5E1]/55 dark:border-white/10 bg-white/35 dark:bg-black/20 px-3.5 py-2.5">
            <div className="text-[#64748B] dark:text-[#94A3B8]">خريطة NSP المضمّنة</div>
            <div className="font-mono font-semibold text-[#0F172A] dark:text-[#E6EDF3] mt-0.5 tabular-nums">{nspGames.length} لعبة</div>
          </div>
        </div>
      </section>

      {/* File Inspector */}
      <section className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#CBD5E1]/65 dark:border-white/12 flex flex-col lg:flex-row lg:items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {files.map((f) => {
              const active = f.filename === activeFile.filename;
              return (
                <button
                  key={f.filename}
                  type="button"
                  onClick={() => setSelectedName(f.filename)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#E6EDF3] hover:bg-black/5 dark:hover:bg-white/6'
                  }`}
                  dir="ltr"
                >
                  {f.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 text-xs font-medium text-[#0F172A] dark:text-[#E6EDF3] hover:bg-white/65 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#4ADE80]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
          </button>
        </div>
        <div className="px-5 py-2.5 bg-white/40 dark:bg-black/25 border-b border-[#CBD5E1]/65 dark:border-white/12 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B] dark:text-[#94A3B8]">
          <span>{activeFile.description}</span>
          <span className="font-mono text-[11px]" dir="ltr">{activeFile.filename}</span>
        </div>
        <pre
          className="p-5 overflow-x-auto text-xs font-mono leading-relaxed text-[#0F172A] dark:text-[#E6EDF3] max-h-[420px] bg-white/30 dark:bg-black/35 text-left"
          dir="ltr"
        >
          <code>{activeFile.content}</code>
        </pre>
      </section>
    </div>
  );
}
