import { Upload, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import type { PlanResponse, TunableConfig } from '../types/api';
import {
  buildDemoNspLibrary,
  buildUnifiedTurnipProfile,
  formatBytes,
  parseNspHeader,
} from '../utils/nspParser';
import type { NspLibraryItem } from '../utils/nspParser';
import { DEFAULT_STOCK_PROFILE } from '../data/presets';

interface AppsNspViewProps {
  config: TunableConfig;
  onChange: (patch: Partial<TunableConfig>) => void;
  plan: PlanResponse | null;
  nspGames: NspLibraryItem[];
  onNspGamesChange: (games: NspLibraryItem[]) => void;
}

const APP_TARGETS = [
  { id: 'org.eden.emulator', title: 'Eden / Yuzu / Sudachi', desc: 'ASTC + unaligned_store + 60Hz' },
  { id: 'com.winlator.cmod', title: 'Winlator / Box64 / GameHub', desc: 'forcecbuf + GPL + Robustness2' },
  { id: 'org.ppsspp.ppsspp', title: 'Dolphin / PPSSPP / NetherSX2', desc: '820MHz + 6.0W + 120Hz' },
  { id: 'generic', title: 'ملف عام متوازن', desc: 'ضبط قياسي لجميع الألعاب' },
];

export function AppsNspView({
  config,
  onChange,
  plan,
  nspGames,
  onNspGamesChange,
}: AppsNspViewProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [unifiedNotice, setUnifiedNotice] = useState<string | null>(null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setParseError(null);
    const added: NspLibraryItem[] = [];
    for (const file of Array.from(fileList)) {
      try {
        // Read strictly the leading 64 KB PFS0 header — never loads multi-GB game payloads.
        const slice = file.slice(0, Math.min(file.size, 65536));
        const buf = await slice.arrayBuffer();
        added.push(parseNspHeader(buf, file.name, file.size));
      } catch {
        setParseError(`تعذرت قراءة ترويسة الملف: ${file.name}`);
      }
    }
    if (added.length > 0) {
      onNspGamesChange([...nspGames, ...added]);
    }
  };

  const applyUnified = () => {
    const patch = buildUnifiedTurnipProfile(DEFAULT_STOCK_PROFILE, nspGames);
    if (!patch.gpuMaxClkMhz) return;
    onChange({
      app: 'org.eden.emulator',
      max_clk: Math.min(1100, patch.gpuMaxClkMhz),
      min_clk: Math.max(220, patch.gpuMinClkMhz ?? 320),
      tdp: patch.tdpLimitWatts ?? 8.5,
      dxvk: false,
      refresh_hz: 60,
    });
    setUnifiedNotice(
      `تم دمج متطلبات ${nspGames.length} لعبة وتحديث إعدادات Switch في المحرك.`
    );
  };

  return (
    <div className="space-y-8">
      <section className="space-y-2 border-b border-white/10 pb-6">
        <h1 className="text-2xl font-bold text-[#F1F5F9]">ملفات المحاكيات التلقائية ومحلل NSP</h1>
        <p className="text-sm text-[#94A3B8] max-w-2xl leading-relaxed">
          يختار <span className="font-mono text-[#CBD5E1]" dir="ltr">libadrenoforge_icd.so</span> هذا الملف تلقائياً عند التشغيل من <span className="font-mono text-[#CBD5E1]" dir="ltr">/proc/self/cmdline</span>. ويمكنك فحص ترويسات <span className="font-mono" dir="ltr">.nsp</span> محلياً داخل المتصفح (أول 64 KB فقط بدون رفع الملفات).
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-[#F1F5F9]">اختر محاكياً لمعاينة ملفه التلقائي</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {APP_TARGETS.map((item) => {
            const active = config.app === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange({ app: item.id })}
                className={`text-right rounded-xl border p-4 space-y-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#3B82F6] bg-[#172554]/45'
                    : 'border-white/10 bg-[#111722] hover:border-white/25'
                }`}
              >
                <p className="text-sm font-semibold text-[#F1F5F9] truncate">{item.title}</p>
                <p className="text-xs text-[#94A3B8] font-mono truncate" dir="ltr">
                  {item.desc}
                </p>
              </button>
            );
          })}
        </div>

        {plan?.env && (
          <div className="rounded-xl border border-white/10 bg-[#111722] p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#CBD5E1]">
                المتغيرات المطبّقة للمحاكي النشط
              </span>
              <span className="font-mono text-[#94A3B8]" dir="ltr">
                profile={plan.matchedProfile ?? 'generic'} · detected={plan.detectedApp ?? 'generic'}
              </span>
            </div>
            <pre className="font-mono text-xs text-[#93C5FD] overflow-x-auto leading-relaxed bg-[#0A0F18] rounded-lg p-4" dir="ltr">
{`TU_DEBUG="${plan.env.TU_DEBUG ?? ''}"
FD_DEV_FEATURES="${plan.env.FD_DEV_FEATURES ?? ''}"
MESA_SHADER_CACHE_MAX_SIZE="${plan.env.MESA_SHADER_CACHE_MAX_SIZE ?? ''}"
AF_DISPLAY_MODE="${plan.env.AF_DISPLAY_MODE ?? ''}"
AF_CPU_ISA="${plan.env.AF_CPU_ISA ?? ''}"`}
            </pre>
          </div>
        )}
      </section>

      <section className="rounded-xl border border-white/10 bg-[#111722] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[#F1F5F9]">محلل ترويسات PFS0 لملفات .nsp</h2>
            <p className="text-xs text-[#94A3B8]">
              يستخرج Title ID ونوع الحزمة ويطابقها لبناء إعداد Turnip موحّد لكل مكتبتك.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={inputRef}
              type="file"
              accept=".nsp,.nsz"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>اختيار ملفات .nsp</span>
            </button>
            <button
              type="button"
              onClick={() => onNspGamesChange(buildDemoNspLibrary())}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-white/15 bg-[#161F2E] text-[#CBD5E1] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              تجربة بعينة
            </button>
          </div>
        </div>

        {parseError && (
          <p className="text-xs text-[#FCA5A5]">{parseError}</p>
        )}
        {unifiedNotice && (
          <p className="text-xs text-[#86EFAC]">{unifiedNotice}</p>
        )}

        {nspGames.length === 0 ? (
          <div className="rounded-lg border border-dashed border-white/15 bg-[#0A0F18] py-10 px-4 text-center space-y-2">
            <p className="text-sm text-[#CBD5E1]">لم تُضَف ملفات بعد</p>
            <p className="text-xs text-[#64748B]">
              اختر ملفات <span dir="ltr">.nsp</span> من جهازك أو اضغط «تجربة بعينة» لفحص الترويسة وبناء ملف موحّد.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead className="border-b border-white/10 text-[#94A3B8]">
                  <tr>
                    <th className="py-2.5 px-2 font-medium">اللعبة</th>
                    <th className="py-2.5 px-2 font-medium">Title ID</th>
                    <th className="py-2.5 px-2 font-medium">النوع</th>
                    <th className="py-2.5 px-2 font-medium">الحجم</th>
                    <th className="py-2.5 px-2 font-medium">التردد</th>
                    <th className="py-2.5 px-2 font-medium" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {nspGames.map((g) => (
                    <tr key={g.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-2 text-[#F1F5F9] font-medium">
                        {g.detectedName}
                        <span className="block text-[11px] text-[#64748B] font-normal">
                          {g.detectedEngine}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-mono text-[#94A3B8]" dir="ltr">
                        {g.titleId ?? '—'}
                      </td>
                      <td className="py-3 px-2 text-[#CBD5E1]">{g.packageKindLabel}</td>
                      <td className="py-3 px-2 font-mono tabular-nums text-[#94A3B8]" dir="ltr">
                        {formatBytes(g.fileSizeBytes)}
                      </td>
                      <td className="py-3 px-2 font-mono tabular-nums text-[#E6EDF3]" dir="ltr">
                        {g.recommendedProfile.gpuMaxClkMhz} MHz
                      </td>
                      <td className="py-3 px-2 text-left">
                        <button
                          type="button"
                          onClick={() =>
                            onNspGamesChange(nspGames.filter((item) => item.id !== g.id))
                          }
                          aria-label="حذف"
                          className="p-1.5 text-[#64748B] hover:text-[#FCA5A5] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
              <p className="text-xs text-[#94A3B8]">
                {nspGames.length} ملف مفحوص · يتم الدمج دون أي تعطيل لمسار GMEM أو UBWC v5
              </p>
              <button
                type="button"
                onClick={applyUnified}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                تطبيق الإعداد الموحّد على المحرك
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
