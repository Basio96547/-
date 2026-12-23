import { useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileUp,
  Layers,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  buildDemoNspLibrary,
  buildUnifiedTurnipProfile,
  formatBytes,
  parseNspHeader,
} from '../utils/nspParser';
import type { NspLibraryItem } from '../utils/nspParser';
import type { GpuDriverProfile } from '../types/driver';

interface NspLibraryViewProps {
  profile: GpuDriverProfile;
  games: NspLibraryItem[];
  onAddGames: (items: NspLibraryItem[]) => void;
  onRemoveGame: (id: string) => void;
  onClearGames: () => void;
  onApplyProfilePatch: (patch: Partial<GpuDriverProfile>) => void;
}

export function NspLibraryView({
  profile,
  games,
  onAddGames,
  onRemoveGame,
  onClearGames,
  onApplyProfilePatch,
}: NspLibraryViewProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const parsed: NspLibraryItem[] = [];

    for (const file of files) {
      // Read ONLY the first 64 KB PFS0 container header so multi-GB NSP files parse instantaneously
      const slice = file.slice(0, 65536);
      const buffer = await slice.arrayBuffer();
      parsed.push(parseNspHeader(buffer, file.name, file.size));
    }

    onAddGames(parsed);
    const matchedCount = parsed.filter((p) => p.matchedInDatabase).length;
    setStatusMsg(
      `تم فحص ${parsed.length} ملف NSP بنجاح (${matchedCount} تم التعرف عليها بالاسم وTitle ID).`
    );
  };

  const handleLoadDemo = () => {
    const demos = buildDemoNspLibrary();
    onAddGames(demos);
    setStatusMsg(`تم توليد وفحص ${demos.length} ترويسات PFS0 ثنائية تجريبية.`);
  };

  const handleApplySingleGame = (game: NspLibraryItem) => {
    onApplyProfilePatch({
      name: `Turnip A830 · ${game.detectedName}`,
      description: game.recommendedProfile.notes,
      backend: 'turnip_a8xx',
      dxvkStack: 'none',
      renderPath: 'gmem_forced',
      ubwcEnabled: game.recommendedProfile.ubwcVersion !== 'disabled',
      shaderDiskCache: true,
      asyncShaderCompile: true,
      gpuMaxClkMhz: game.recommendedProfile.gpuMaxClkMhz,
      gpuMinClkMhz: game.recommendedProfile.gpuMinClkMhz,
      tdpLimitWatts: game.recommendedProfile.tdpLimitWatts,
      tuDebugFlags: game.recommendedProfile.tuDebugFlags,
      vulkanExtensions: game.recommendedProfile.vulkanExtensions,
      turnip: {
        ...(profile.turnip ?? {
          mesaBranch: 'turnip_a8xx_exp',
          ndkVersion: 'r27c',
          ltoBuild: true,
          marchTune: 'armv9-a+fp16+sve',
          descriptorMode: 'descriptor_buffer',
          sliceStrategy: 'auto_sliced',
          vrsTier: 'tier2_auto',
          concurrentBinning: true,
          highPriorityQueue: true,
          compilerThreads: 8,
          ir3PreambleOpt: true,
          ir3UboPushOpt: true,
          ir3Fp16Promotion: true,
          ir3BindlessTex: true,
          tuBreadcrumbs: false,
          shaderCacheMaxGb: 12,
          dxvkInvariantPosition: true,
          ir3DebugFlags: [],
          mesaPatchNotes: '',
        }),
        lrzMode: game.recommendedProfile.lrzMode,
        ubwcVersion: game.recommendedProfile.ubwcVersion,
        fdDevFeatures: game.recommendedProfile.fdFeatures,
      },
    });
    setStatusMsg(`تم تفعيل تعريف Turnip A830 المخصص للعبة «${game.detectedName}».`);
  };

  const handleBuildUnified = () => {
    if (games.length === 0) return;
    const patch = buildUnifiedTurnipProfile(profile, games);
    onApplyProfilePatch(patch);
    setStatusMsg(`تم دمج وتفعيل تعريف Turnip موحّد يغطي جميع الألعاب (${games.length}).`);
  };

  const knownCount = games.filter((g) => g.matchedInDatabase).length;
  const pfs0Count = games.filter((g) => g.isValidPfs0).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-[#E6EDF3]">
            مكتبة ملفات NSP والتعرّف التلقائي
          </h1>
          <p className="text-sm text-[#475569] dark:text-[#94A3B8] mt-1">
            أضف ملفات <span className="font-mono" dir="ltr">.nsp</span> لقراءة ترويسة <span className="font-mono" dir="ltr">PFS0</span> و<span className="font-mono" dir="ltr">Title ID</span> محلياً في المتصفح وتوليد إعداد Turnip A830 لكل لعبة أو لجميعها معاً
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleLoadDemo}
            className="glass-panel px-3.5 py-2 rounded-xl text-xs font-medium text-[#0F172A] dark:text-[#E6EDF3] hover:border-[#3B82F6]/60 transition-colors cursor-pointer whitespace-nowrap"
          >
            تجربة عينات NSP
          </button>
          <button
            type="button"
            onClick={handleBuildUnified}
            disabled={games.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shadow-lg shadow-blue-500/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>دمج تعريف شامل لجميع الألعاب</span>
          </button>
        </div>
      </div>

      {/* Liquid Glass Dropzone */}
      <section
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        aria-label="إضافة ملفات NSP لفحصها"
        className={`glass-panel rounded-2xl p-8 text-center cursor-pointer transition-all border-dashed ${
          dragging
            ? 'border-[#2563EB] bg-[#2563EB]/10 scale-[1.005]'
            : 'hover:border-[#3B82F6]/60'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".nsp"
          multiple
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />
        <FileUp className="w-8 h-8 mx-auto text-[#3B82F6] mb-3" />
        <p className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
          اسحب ملفات <span className="font-mono" dir="ltr">.nsp</span> وأفلتها هنا، أو اضغط للاختيار من جهازك
        </p>
        <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1.5 max-w-xl mx-auto leading-relaxed">
          يقرأ المتصفح أول <span className="font-mono" dir="ltr">64 KB</span> فقط من ترويسة الملف محلياً بسرعة فائقة دون رفع أي ملف أو فك تشفير محتوى الألعاب.
        </p>
      </section>

      {statusMsg && (
        <div className="glass-panel rounded-xl px-4 py-3 flex items-center gap-2.5 text-xs text-[#16A34A] dark:text-[#4ADE80]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Library Summary Strip */}
      <div className="glass-panel rounded-2xl grid grid-cols-3 divide-x divide-x-reverse divide-[#CBD5E1]/60 dark:divide-white/10">
        <div className="p-4 text-center">
          <div className="text-xs text-[#475569] dark:text-[#94A3B8]">إجمالي الألعاب</div>
          <div className="text-xl font-bold font-mono tabular-nums text-[#0F172A] dark:text-[#E6EDF3] mt-0.5">
            {games.length}
          </div>
        </div>
        <div className="p-4 text-center">
          <div className="text-xs text-[#475569] dark:text-[#94A3B8]">تعرّف كامل من القاعدة</div>
          <div className="text-xl font-bold font-mono tabular-nums text-[#2563EB] dark:text-[#60A5FA] mt-0.5">
            {knownCount}
          </div>
        </div>
        <div className="p-4 text-center">
          <div className="text-xs text-[#475569] dark:text-[#94A3B8]">ترويسة PFS0 أصلية</div>
          <div className="text-xl font-bold font-mono tabular-nums text-[#16A34A] dark:text-[#4ADE80] mt-0.5">
            {pfs0Count}
          </div>
        </div>
      </div>

      {/* Parsed Games List */}
      <section className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#CBD5E1]/60 dark:border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#3B82F6]" />
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
              الألعاب والحزم المكتشفة ({games.length})
            </h2>
          </div>
          {games.length > 0 && (
            <button
              type="button"
              onClick={onClearGames}
              className="text-xs font-medium text-[#DC2626] dark:text-[#F87171] hover:underline cursor-pointer whitespace-nowrap"
            >
              مسح المكتبة
            </button>
          )}
        </div>

        {games.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#475569] dark:text-[#94A3B8] space-y-2">
            <p>لم تتم إضافة أي ملفات NSP بعد.</p>
            <p>ارفع ملفاتك أو اضغط على «تجربة عينات NSP» لرؤية التحليل التلقائي وبناء تعريف Turnip موحّد.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#CBD5E1]/60 dark:divide-white/10">
            {games.map((game) => {
              const expanded = expandedId === game.id;
              return (
                <article key={game.id} className="p-5 space-y-3">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                          {game.detectedName}
                        </h3>
                        <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
                          · {game.packageKindLabel}
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            game.matchedInDatabase
                              ? 'text-[#16A34A] dark:text-[#4ADE80]'
                              : 'text-[#D97706] dark:text-[#FBBF24]'
                          }`}
                        >
                          · {game.matchedInDatabase ? 'معروفة بالقاعدة' : 'إعداد عام'}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-[#475569] dark:text-[#94A3B8] text-right" dir="ltr">
                        {game.titleId ?? 'NO-TITLE-ID'} · {game.headerFormat} · {formatBytes(game.fileSizeBytes)} · {game.ncaCount} NCA · {game.detectedEngine}
                      </p>
                      <p className="text-xs text-[#334155] dark:text-[#CBD5E1]">
                        {game.recommendedProfile.notes}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setExpandedId(expanded ? null : game.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#CBD5E1] dark:border-white/15 text-xs font-medium text-[#0F172A] dark:text-[#E6EDF3] hover:bg-white/40 dark:hover:bg-white/5 cursor-pointer whitespace-nowrap"
                      >
                        {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        <span>التفاصيل</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplySingleGame(game)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium cursor-pointer whitespace-nowrap"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>تفعيل تعريف اللعبة</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`حذف ${game.detectedName}`}
                        onClick={() => onRemoveGame(game.id)}
                        className="p-2 rounded-lg text-[#64748B] hover:text-[#DC2626] dark:hover:text-[#F87171] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {expanded && (
                    <div className="rounded-xl bg-[#0F172A]/90 dark:bg-black/45 border border-white/10 p-4 space-y-3 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[#CBD5E1]" dir="ltr">
                        <div className="font-mono">
                          <span className="text-[#94A3B8]">TU_DEBUG=</span>
                          {game.recommendedProfile.tuDebugFlags.join(',')}
                        </div>
                        <div className="font-mono">
                          <span className="text-[#94A3B8]">GPU=</span>
                          {game.recommendedProfile.gpuMinClkMhz}–{game.recommendedProfile.gpuMaxClkMhz} MHz · {game.recommendedProfile.tdpLimitWatts}W · LRZ:{game.recommendedProfile.lrzMode}
                        </div>
                      </div>
                      {game.entriesPreview.length > 0 && (
                        <div className="border-t border-white/10 pt-3">
                          <div className="text-[#94A3B8] mb-1.5">محتويات ترويسة PFS0:</div>
                          <div className="space-y-1 font-mono text-[11px] text-[#E2E8F0]" dir="ltr">
                            {game.entriesPreview.map((entry, idx) => (
                              <div key={idx} className="flex justify-between gap-4">
                                <span className="truncate">{entry.name}</span>
                                <span className="text-[#94A3B8] shrink-0">{formatBytes(entry.size)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
