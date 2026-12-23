import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Search,
  SlidersHorizontal,
  Wrench,
  XCircle,
} from 'lucide-react';
import { BACKEND_META, GAME_COMPATIBILITY_LIST } from '../data/presets';
import { evaluateGameCompatibility } from '../utils/driverEngine';
import type { GameCategory, GameTitleEntry, GpuDriverProfile } from '../types/driver';

interface CompatibilityViewProps {
  profile: GpuDriverProfile;
  onApplyGamePreset: (game: GameTitleEntry) => void;
}

const CATEGORIES: { id: GameCategory; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'pc_emu', label: 'محاكاة PC' },
  { id: 'android', label: 'ألعاب أندرويد' },
  { id: 'console_emu', label: 'محاكاة كونسول' },
  { id: 'compute', label: 'حوسبة وذكاء' },
];

export function CompatibilityView({
  profile,
  onApplyGamePreset,
}: CompatibilityViewProps) {
  const [category, setCategory] = useState<GameCategory>('all');
  const [query, setQuery] = useState('');
  const [lastAppliedId, setLastAppliedId] = useState<string | null>(null);

  const entries = useMemo(() => {
    return GAME_COMPATIBILITY_LIST.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.engineLabel.toLowerCase().includes(q) ||
          item.categoryLabel.includes(q)
        );
      }
      return true;
    }).map((game) => ({
      game,
      verdict: evaluateGameCompatibility(profile, game),
    }));
  }, [category, query, profile]);

  const optimalCount = entries.filter((e) => e.verdict.status === 'optimal').length;

  const handleApply = (game: GameTitleEntry) => {
    onApplyGamePreset(game);
    setLastAppliedId(game.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-[#E6EDF3]">
            مصفوفة التوافق والألعاب والمحاكيات
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#8B949E] mt-1">
            تقييم مباشر لمدى ملاءمة تعريفك الحالي (<span className="font-mono" dir="ltr">{BACKEND_META[profile.backend].short}</span>) — {optimalCount} من أصل {entries.length} مطابق بشكل ممتاز
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="تصفية حسب الفئة"
          className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-white/45 dark:bg-white/6 backdrop-blur-md border border-[#CBD5E1]/65 dark:border-white/12 w-fit max-w-full"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#2F81F7] text-[#0F172A] dark:text-white shadow-sm'
                    : 'text-[#475569] dark:text-[#8B949E] hover:text-[#0F172A] dark:hover:text-[#E6EDF3]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#64748B] dark:text-[#8B949E] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="ابحث في الألعاب أو المحركات"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالاسم أو المحرك..."
            className="w-full h-10 pr-9 pl-3 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-white/6 text-sm text-[#0F172A] dark:text-[#E6EDF3] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2F81F7]"
          />
        </div>
      </div>

      {/* Compatibility List */}
      {entries.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center space-y-2">
          <SlidersHorizontal className="w-6 h-6 mx-auto text-[#64748B]" />
          <p className="text-sm font-medium text-[#0F172A] dark:text-[#E6EDF3]">
            لا توجد نتائج مطابقة لبحثك
          </p>
          <p className="text-xs text-[#64748B] dark:text-[#8B949E]">
            جرّب تغيير الفئة أو مسح كلمة البحث لعرض جميع الألعاب والمحاكيات.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {entries.map(({ game, verdict }) => {
            const statusStyle =
              verdict.status === 'optimal'
                ? {
                    text: 'text-[#16A34A] dark:text-[#3FB950]',
                    icon: <CheckCircle2 className="w-4 h-4 text-[#16A34A] dark:text-[#3FB950] shrink-0" />,
                  }
                : verdict.status === 'good'
                ? {
                    text: 'text-[#2F81F7]',
                    icon: <CheckCircle2 className="w-4 h-4 text-[#2F81F7] shrink-0" />,
                  }
                : verdict.status === 'needs_tuning'
                ? {
                    text: 'text-[#D97706] dark:text-[#D29922]',
                    icon: <AlertTriangle className="w-4 h-4 text-[#D97706] dark:text-[#D29922] shrink-0" />,
                  }
                : {
                    text: 'text-[#DC2626] dark:text-[#F85149]',
                    icon: <XCircle className="w-4 h-4 text-[#DC2626] dark:text-[#F85149] shrink-0" />,
                  };

            return (
              <article
                key={game.id}
                className="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-0.5">
                      <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
                        {game.title}
                      </h2>
                      <p className="text-xs text-[#64748B] dark:text-[#8B949E]">
                        {game.categoryLabel} · <span className="font-mono" dir="ltr">{game.engineLabel}</span>
                      </p>
                    </div>
                    <div className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${statusStyle.text}`}>
                      {statusStyle.icon}
                      <span>{verdict.label}</span>
                    </div>
                  </div>

                  <p className="text-xs text-[#475569] dark:text-[#C9D1D9] leading-relaxed">
                    {game.recommendedNotes}
                  </p>

                  <div className="text-xs text-[#64748B] dark:text-[#8B949E] space-y-1 border-t border-[#CBD5E1]/65 dark:border-white/12 pt-3">
                    {verdict.reasons.map((r, i) => (
                      <div key={i}>· {r}</div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-[11px] font-mono tabular-nums text-[#64748B] dark:text-[#8B949E]" dir="ltr">
                    {BACKEND_META[game.targetBackend].short} · {game.recommendedMaxClk} MHz · {game.recommendedTdp} W
                  </span>
                  <button
                    type="button"
                    onClick={() => handleApply(game)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      verdict.status === 'optimal' && lastAppliedId === game.id
                        ? 'bg-[#16A34A]/15 text-[#16A34A] dark:text-[#3FB950]'
                        : 'bg-[#2F81F7] hover:bg-[#1F6FEB] text-white'
                    }`}
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    <span>
                      {verdict.status === 'optimal' && lastAppliedId === game.id
                        ? 'تم التطبيق'
                        : 'تطبيق إعدادات اللعبة'}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
