import { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileArchive,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { BACKEND_META } from '../data/presets';
import { generateExportFiles } from '../utils/driverExport';
import type { GpuDriverProfile } from '../types/driver';

interface ExportStudioViewProps {
  profile: GpuDriverProfile;
  savedProfiles: GpuDriverProfile[];
  onSaveProfile: (name: string, version: string, author: string, description: string) => void;
  onLoadProfile: (p: GpuDriverProfile) => void;
  onDeleteProfile: (id: string) => void;
  onImportProfile: (p: GpuDriverProfile) => void;
  onDownloadZip: () => void;
}

export function ExportStudioView({
  profile,
  savedProfiles,
  onSaveProfile,
  onLoadProfile,
  onDeleteProfile,
  onImportProfile,
  onDownloadZip,
}: ExportStudioViewProps) {
  const files = useMemo(() => generateExportFiles(profile), [profile]);
  const [selectedFile, setSelectedFile] = useState(files[0].filename);
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const [saveName, setSaveName] = useState(profile.name);
  const [saveVersion, setSaveVersion] = useState(profile.version);
  const [saveAuthor, setSaveAuthor] = useState(profile.author);
  const [saveDesc, setSaveDesc] = useState(profile.description);
  const [formMsg, setFormMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeFile = files.find((f) => f.filename === selectedFile) ?? files[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedFile(activeFile.filename);
      window.setTimeout(() => setCopiedFile(null), 1800);
    } catch {
      setCopiedFile(null);
    }
  };

  const handleDownloadSingle = () => {
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveName.trim()) {
      setFormMsg({ type: 'err', text: 'يرجى إدخال اسم واضح للتعريف قبل الحفظ.' });
      return;
    }
    onSaveProfile(
      saveName.trim(),
      saveVersion.trim() || '1.0.0',
      saveAuthor.trim() || 'AdrenoForge User',
      saveDesc.trim() || profile.description
    );
    setFormMsg({ type: 'ok', text: `تم حفظ «${saveName.trim()}» في قائمتك المحلية بنجاح.` });
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as GpuDriverProfile;
        if (!parsed.name || !parsed.backend || typeof parsed.gpuMaxClkMhz !== 'number') {
          setFormMsg({ type: 'err', text: 'ملف JSON غير مطابق لبنية تعريف AdrenoForge 8E.' });
          return;
        }
        onImportProfile({
          ...parsed,
          id: `imported-${Date.now()}`,
          updatedAt: new Date().toISOString(),
        });
        setFormMsg({ type: 'ok', text: `تم استيراد التعريف «${parsed.name}» وتفعيله.` });
      } catch {
        setFormMsg({ type: 'err', text: 'تعذّر قراءة ملف JSON. تأكد من سلامة التنسيق.' });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-[#E6EDF3]">
            تصدير حزمة التعريف والمحفوظات
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#8B949E] mt-1">
            حمّل حزمة <span className="font-mono" dir="ltr">ZIP</span> متكاملة تحتوي على <span className="font-mono" dir="ltr">meta.json</span> وملفات <span className="font-mono" dir="ltr">Turnip / KGSL</span> الجاهزة
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2F81F7] hover:bg-[#1F6FEB] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
        >
          <FileArchive className="w-4 h-4" />
          <span>تحميل حزمة AdrenoTools (.zip)</span>
        </button>
      </div>

      {/* Save Form & Saved Library */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSaveSubmit}
          className="xl:col-span-5 glass-panel rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
              حفظ التعريف الحالي
            </h2>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2F81F7] hover:underline whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>استيراد JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
              اسم التعريف
            </label>
            <input
              id="profile-name"
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="مثال: تعريف الألعاب القوي 8 Elite"
              className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="profile-version" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
                الإصدار
              </label>
              <input
                id="profile-version"
                type="text"
                dir="ltr"
                value={saveVersion}
                onChange={(e) => setSaveVersion(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-xs font-mono text-[#0F172A] dark:text-[#E6EDF3]"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="profile-author" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
                المؤلف
              </label>
              <input
                id="profile-author"
                type="text"
                value={saveAuthor}
                onChange={(e) => setSaveAuthor(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-sm text-[#0F172A] dark:text-[#E6EDF3]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-desc" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
              ملاحظات الاستخدام
            </label>
            <textarea
              id="profile-desc"
              rows={2}
              value={saveDesc}
              onChange={(e) => setSaveDesc(e.target.value)}
              className="w-full p-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-xs text-[#0F172A] dark:text-[#E6EDF3]"
            />
          </div>

          {formMsg && (
            <p
              className={`text-xs ${
                formMsg.type === 'ok'
                  ? 'text-[#16A34A] dark:text-[#3FB950]'
                  : 'text-[#DC2626] dark:text-[#F85149]'
              }`}
            >
              {formMsg.text}
            </p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors cursor-pointer shadow-lg shadow-blue-500/20"
          >
            <Save className="w-4 h-4" />
            <span>حفظ في المكتبة المحلية</span>
          </button>
        </form>

        {/* Saved Profiles List */}
        <section className="xl:col-span-7 glass-panel rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-[#CBD5E1]/65 dark:border-white/12">
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
              التعريفات المحفوظة ({savedProfiles.length})
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#8B949E] mt-0.5">
              محفوظة محلياً في متصفحك وجاهزة لإعادة التحميل في أي وقت
            </p>
          </div>
          {savedProfiles.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#64748B] dark:text-[#8B949E]">
              لا توجد تعريفات مخصصة محفوظة بعد. احفظ تعريفك الأول من النموذج المجاور.
            </div>
          ) : (
            <div className="divide-y divide-[#CBD5E1]/55 dark:divide-white/10">
              {savedProfiles.map((sp) => {
                const isActive = profile.id === sp.id;
                return (
                  <div
                    key={sp.id}
                    className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-white/65 dark:hover:bg-white/10"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3] truncate">
                          {sp.name}
                        </span>
                        {isActive && (
                          <span className="text-xs text-[#2F81F7] font-medium">· نشط</span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-[#64748B] dark:text-[#8B949E]" dir="ltr">
                        v{sp.version} · {BACKEND_META[sp.backend].short} · {sp.gpuMaxClkMhz} MHz · {sp.tdpLimitWatts.toFixed(1)} W
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onLoadProfile(sp)}
                        className="px-3 py-1.5 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 text-xs font-medium text-[#0F172A] dark:text-[#E6EDF3] hover:bg-white dark:hover:bg-[#0D1117] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        تحميل
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProfile(sp.id)}
                        aria-label={`حذف ${sp.name}`}
                        className="p-2 rounded-lg text-[#64748B] hover:text-[#DC2626] dark:hover:text-[#F85149] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Real Generated Files Preview */}
      <section className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#CBD5E1]/65 dark:border-white/12 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto min-w-0 pb-1 lg:pb-0">
            {files.map((f) => {
              const active = f.filename === activeFile.filename;
              return (
                <button
                  key={f.filename}
                  type="button"
                  onClick={() => setSelectedFile(f.filename)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-sm shadow-blue-500/20'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#E6EDF3] hover:bg-black/5 dark:hover:bg-white/6'
                  }`}
                  dir="ltr"
                >
                  {f.filename}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 text-xs font-medium text-[#0F172A] dark:text-[#E6EDF3] hover:bg-white/65 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedFile === activeFile.filename ? (
                <Check className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#3FB950]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedFile === activeFile.filename ? 'تم النسخ' : 'نسخ'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadSingle}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 text-xs font-medium text-[#0F172A] dark:text-[#E6EDF3] hover:bg-white/65 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تنزيل الملف</span>
            </button>
          </div>
        </div>

        <div className="px-5 py-2.5 bg-white/40 dark:bg-black/25 border-b border-[#CBD5E1]/65 dark:border-white/12 text-xs text-[#64748B] dark:text-[#8B949E]">
          {activeFile.description}
        </div>

        <pre
          dir="ltr"
          className="p-5 overflow-x-auto text-xs leading-relaxed font-mono text-[#0F172A] dark:text-[#C9D1D9] bg-white/55 dark:bg-black/25 max-h-[420px]"
        >
          <code>{activeFile.content}</code>
        </pre>
      </section>

      <p className="text-xs text-[#64748B] dark:text-[#8B949E] leading-relaxed">
        ملاحظة فنية: تتضمن حزمة <span className="font-mono" dir="ltr">.zip</span> ملف <span className="font-mono" dir="ltr">meta.json</span> القياسي لإدراج التعريف داخل المحاكيات، إضافةً إلى سكربتات <span className="font-mono" dir="ltr">Turnip / DXVK</span> و<span className="font-mono" dir="ltr">KGSL</span> الكاملة. لاستخدامها كحزمة ثنائية كاملة في محاكٍ خارجي، أضف ملف المكتبة المترجم (<span className="font-mono" dir="ltr">{BACKEND_META[profile.backend].libraryName}</span>) داخل نفس الأرشيف.
      </p>
    </div>
  );
}
