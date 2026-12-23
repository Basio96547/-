import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Cpu,
  Download,
  FileArchive,
  Gamepad2,
  Layers,
  LayoutDashboard,
  Menu,
  Moon,
  Sliders,
  Smartphone,
  Sparkles,
  Sun,
  Workflow,
  X,
} from 'lucide-react';
import { BACKEND_META, DEFAULT_STOCK_PROFILE } from './data/presets';
import { calculateTelemetry } from './utils/driverEngine';
import { buildZipBytes, generateExportFiles, generateReadmeAr } from './utils/driverExport';
import { generateNspGamesMapJson } from './utils/nspParser';
import type { NspLibraryItem } from './utils/nspParser';
import { OverviewView } from './components/OverviewView';
import { TurnipLabView } from './components/TurnipLabView';
import { HeteroEngineView } from './components/HeteroEngineView';
import { NspLibraryView } from './components/NspLibraryView';
import { DriverBuilderView } from './components/DriverBuilderView';
import { SmartOptimizerView } from './components/SmartOptimizerView';
import { CompatibilityView } from './components/CompatibilityView';
import { BenchmarkLabView } from './components/BenchmarkLabView';
import { ExportStudioView } from './components/ExportStudioView';
import { ApkBuilderView } from './components/ApkBuilderView';
import type {
  ActiveTab,
  BenchmarkRecord,
  GameTitleEntry,
  GpuDriverProfile,
} from './types/driver';

const STORAGE_KEYS = {
  active: 'adrenoforge8e_active_profile_v1',
  saved: 'adrenoforge8e_saved_profiles_v1',
  history: 'adrenoforge8e_bench_history_v1',
  nsp: 'adrenoforge8e_nsp_library_v1',
  theme: 'adrenoforge8e_theme_v1',
};

const NAV_ITEMS: { id: ActiveTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'نظرة عامة', icon: LayoutDashboard },
  { id: 'turnip', label: 'مختبر Turnip', icon: Layers },
  { id: 'hetero', label: 'توزيع CPU/GPU/NPU', icon: Workflow },
  { id: 'nsp', label: 'مكتبة NSP', icon: FileArchive },
  { id: 'builder', label: 'باني التعريف', icon: Sliders },
  { id: 'optimizer', label: 'المُحسِّن الذكي', icon: Sparkles },
  { id: 'compatibility', label: 'توافق الألعاب', icon: Gamepad2 },
  { id: 'benchmark', label: 'مختبر الأداء', icon: Activity },
  { id: 'export', label: 'التصدير والمحفوظات', icon: Download },
  { id: 'apk', label: 'تطبيق APK', icon: Smartphone },
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });

  const [profile, setProfile] = useState<GpuDriverProfile>(() =>
    safeReadJson<GpuDriverProfile>(STORAGE_KEYS.active, DEFAULT_STOCK_PROFILE)
  );
  const [savedProfiles, setSavedProfiles] = useState<GpuDriverProfile[]>(() =>
    safeReadJson<GpuDriverProfile[]>(STORAGE_KEYS.saved, [])
  );
  const [benchHistory, setBenchHistory] = useState<BenchmarkRecord[]>(() =>
    safeReadJson<BenchmarkRecord[]>(STORAGE_KEYS.history, [])
  );
  const [nspGames, setNspGames] = useState<NspLibraryItem[]>(() =>
    safeReadJson<NspLibraryItem[]>(STORAGE_KEYS.nsp, [])
  );

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.active, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedProfiles));
    } catch {
      // ignore
    }
  }, [savedProfiles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(benchHistory));
    } catch {
      // ignore
    }
  }, [benchHistory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.nsp, JSON.stringify(nspGames));
    } catch {
      // ignore
    }
  }, [nspGames]);

  const telemetry = useMemo(() => calculateTelemetry(profile), [profile]);

  const patchProfile = (patch: Partial<GpuDriverProfile>) => {
    setProfile((prev) => ({
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleAddNspGames = (items: NspLibraryItem[]) => {
    setNspGames((prev) => {
      const existing = new Set(prev.map((p) => p.id));
      const fresh = items.filter((i) => !existing.has(i.id));
      return [...fresh, ...prev];
    });
  };

  const handleApplyGamePreset = (game: GameTitleEntry) => {
    setProfile((prev) => ({
      ...prev,
      ...game.presetPatch,
      name: `${game.title} — Adreno 830`,
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleSaveProfile = (
    name: string,
    version: string,
    author: string,
    description: string
  ) => {
    const now = new Date().toISOString();
    const record: GpuDriverProfile = {
      ...profile,
      id: `custom-${Date.now()}`,
      name,
      version,
      author,
      description,
      createdAt: now,
      updatedAt: now,
    };
    setProfile(record);
    setSavedProfiles((prev) => [record, ...prev]);
  };

  const handleDownloadZip = () => {
    const files = generateExportFiles(profile).map((f) => ({
      name: f.filename,
      content: f.content,
    }));
    if (nspGames.length > 0) {
      files.push({
        name: 'nsp-games-map.json',
        content: generateNspGamesMapJson(nspGames),
      });
    }
    files.push({
      name: 'README-AR.txt',
      content: generateReadmeAr(profile),
    });
    const zipBytes = buildZipBytes(files);
    const buffer = zipBytes.buffer.slice(
      zipBytes.byteOffset,
      zipBytes.byteOffset + zipBytes.byteLength
    ) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const safeName = profile.name.replace(/[^\w\u0600-\u06FF-]+/g, '_').slice(0, 40) || 'adreno830';
    const a = document.createElement('a');
    a.href = url;
    a.download = `AdrenoForge8E-${safeName}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'نظرة عامة';

  return (
    <div className="min-h-screen flex text-[#0F172A] dark:text-[#E6EDF3]">
      {/* Desktop Right Sidebar (RTL Liquid Glass) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-l glass-chrome sticky top-0 h-screen">
        <div className="px-6 py-5 border-b border-[#0F172A]/10 dark:border-white/10 flex items-center gap-2.5">
          <Cpu className="w-5 h-5 text-[#3B82F6] shrink-0" />
          <span className="text-base font-bold tracking-tight text-[#0F172A] dark:text-[#E6EDF3] whitespace-nowrap" dir="ltr">
            AdrenoForge 8E
          </span>
        </div>

        <nav aria-label="التنقل الرئيسي" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#2563EB]/16 dark:bg-[#3B82F6]/20 text-[#2563EB] dark:text-[#93C5FD] border border-[#3B82F6]/30'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:bg-black/5 dark:hover:bg-white/6 hover:text-[#0F172A] dark:hover:text-[#E6EDF3] border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'nsp' && nspGames.length > 0 && (
                  <span className="text-[11px] font-mono tabular-nums opacity-80">{nspGames.length}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-[#0F172A]/10 dark:border-white/10 space-y-3">
          <div className="px-2 space-y-0.5">
            <div className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">التعريف النشط</div>
            <div className="text-xs font-medium text-[#0F172A] dark:text-[#E6EDF3] truncate">
              {profile.name}
            </div>
            <div className="text-[11px] font-mono text-[#64748B] dark:text-[#94A3B8] tabular-nums text-right" dir="ltr">
              {BACKEND_META[profile.backend].short} · {profile.gpuMaxClkMhz} MHz
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-[#0F172A]/12 dark:border-white/12 bg-white/40 dark:bg-white/5 text-xs font-medium text-[#334155] dark:text-[#CBD5E1] hover:bg-white/65 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[82vw] glass-chrome h-full flex flex-col border-l">
            <div className="px-5 py-4 border-b border-[#0F172A]/10 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[#3B82F6]" />
                <span className="text-base font-bold" dir="ltr">AdrenoForge 8E</span>
              </div>
              <button
                type="button"
                aria-label="إغلاق القائمة"
                onClick={() => setMobileNavOpen(false)}
                className="p-2 rounded-lg text-[#475569] dark:text-[#CBD5E1]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav aria-label="قائمة الجوال" className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium whitespace-nowrap ${
                      active
                        ? 'bg-[#2563EB]/16 dark:bg-[#3B82F6]/20 text-[#2563EB] dark:text-[#93C5FD]'
                        : 'text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'nsp' && nspGames.length > 0 && (
                      <span className="text-xs font-mono">{nspGames.length}</span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#0F172A]/10 dark:border-white/10">
              <button
                type="button"
                onClick={() => setIsDark((d) => !d)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-[#0F172A]/12 dark:border-white/12 text-xs font-medium"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span>{isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Glass Header */}
        <header className="sticky top-0 z-30 h-14 px-4 md:px-8 border-b glass-chrome flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="فتح القائمة"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -mr-2 rounded-lg text-[#475569] dark:text-[#CBD5E1] shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#64748B] dark:text-[#94A3B8] whitespace-nowrap">
                Adreno 830
              </span>
              <span className="hidden sm:inline text-[#CBD5E1] dark:text-white/20">/</span>
              <span className="font-semibold text-[#0F172A] dark:text-[#E6EDF3] truncate">
                {activeNavLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadZip}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-lg shadow-blue-500/20"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تصدير الحزمة</span>
          </button>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 md:px-8 py-6 md:py-8">
          {activeTab === 'overview' && (
            <OverviewView
              profile={profile}
              telemetry={telemetry}
              onSelectPreset={(preset) => setProfile(preset)}
              onApplyPatch={patchProfile}
              onNavigate={setActiveTab}
              onDownloadZip={handleDownloadZip}
            />
          )}

          {activeTab === 'turnip' && (
            <TurnipLabView
              profile={profile}
              telemetry={telemetry}
              onChange={patchProfile}
              onDownloadZip={handleDownloadZip}
            />
          )}

          {activeTab === 'hetero' && (
            <HeteroEngineView
              profile={profile}
              telemetry={telemetry}
              onChange={patchProfile}
            />
          )}

          {activeTab === 'nsp' && (
            <NspLibraryView
              profile={profile}
              games={nspGames}
              onAddGames={handleAddNspGames}
              onRemoveGame={(id) =>
                setNspGames((prev) => prev.filter((item) => item.id !== id))
              }
              onClearGames={() => setNspGames([])}
              onApplyProfilePatch={patchProfile}
            />
          )}

          {activeTab === 'builder' && (
            <DriverBuilderView
              profile={profile}
              telemetry={telemetry}
              onChange={patchProfile}
              onReset={() => setProfile(DEFAULT_STOCK_PROFILE)}
            />
          )}

          {activeTab === 'optimizer' && (
            <SmartOptimizerView
              profile={profile}
              onApplyOptimized={(next) => setProfile(next)}
            />
          )}

          {activeTab === 'compatibility' && (
            <CompatibilityView
              profile={profile}
              onApplyGamePreset={handleApplyGamePreset}
            />
          )}

          {activeTab === 'benchmark' && (
            <BenchmarkLabView
              profile={profile}
              history={benchHistory}
              onAddRecord={(rec) => setBenchHistory((prev) => [rec, ...prev])}
              onClearHistory={() => setBenchHistory([])}
              onDeleteRecord={(id) =>
                setBenchHistory((prev) => prev.filter((item) => item.id !== id))
              }
            />
          )}

          {activeTab === 'export' && (
            <ExportStudioView
              profile={profile}
              savedProfiles={savedProfiles}
              onSaveProfile={handleSaveProfile}
              onLoadProfile={(p) => setProfile(p)}
              onDeleteProfile={(id) =>
                setSavedProfiles((prev) => prev.filter((item) => item.id !== id))
              }
              onImportProfile={(p) => {
                setProfile(p);
                setSavedProfiles((prev) => [p, ...prev]);
              }}
              onDownloadZip={handleDownloadZip}
            />
          )}

          {activeTab === 'apk' && (
            <ApkBuilderView profile={profile} nspGames={nspGames} />
          )}
        </main>
      </div>
    </div>
  );
}
