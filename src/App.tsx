import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiExplorerView } from './components/ApiExplorerView';
import { AppsNspView } from './components/AppsNspView';
import { DeviceView } from './components/DeviceView';
import { ExportView } from './components/ExportView';
import { DEFAULT_STOCK_PROFILE } from './data/presets';
import {
  DEFAULT_TUNABLE_CONFIG,
  triggerBytesDownload,
} from './types/api';
import type {
  ArtifactItem,
  ConsoleSection,
  FieldsResponse,
  PlanResponse,
  TunableConfig,
} from './types/api';
import { generateApkProjectFiles } from './utils/apkExport';
import { buildZipBytes } from './utils/driverExport';
import type { NspLibraryItem } from './utils/nspParser';

declare global {
  interface Window {
    AdrenoNative?: {
      getCpuCoreCount?: () => number;
      getActiveConfigSummary?: () => string;
      getDeviceSpecsJson?: () => string;
      getLiveThermalC?: () => number;
    };
  }
}

const NAV_ITEMS: { id: ConsoleSection; label: string }[] = [
  { id: 'device', label: 'العتاد' },
  { id: 'apps', label: 'المحاكيات' },
  { id: 'api', label: 'البرمجية' },
  { id: 'export', label: 'الحزم' },
];

export default function App() {
  const [section, setSection] = useState<ConsoleSection>('device');
  const [config, setConfig] = useState<TunableConfig>(DEFAULT_TUNABLE_CONFIG);
  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [probe, setProbe] = useState<FieldsResponse | null>(null);
  const [artifacts, setArtifacts] = useState<ArtifactItem[]>([]);
  const [nspGames, setNspGames] = useState<NspLibraryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [nativeSpecs, setNativeSpecs] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const planAbortRef = useRef<AbortController | null>(null);
  const probeLoadedRef = useRef(false);
  const artifactsLoadedRef = useRef(false);
  const lastPlanKeyRef = useRef<string>('');

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      planAbortRef.current?.abort();
    };
  }, []);

  const fetchPlan = useCallback(async (cfg: TunableConfig) => {
    planAbortRef.current?.abort();
    const controller = new AbortController();
    planAbortRef.current = controller;
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cfg),
        signal: controller.signal,
      });
      const data = (await res.json()) as PlanResponse;
      if (!res.ok || !data.ok) throw new Error('تعذر تشغيل أداة adrenoforge_cli');
      setPlan(data);
      lastPlanKeyRef.current = JSON.stringify(cfg);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setApiError((err as Error).message);
      }
    } finally {
      if (planAbortRef.current === controller) {
        setLoading(false);
      }
    }
  }, []);

  const fetchProbe = useCallback(async () => {
    try {
      const res = await fetch('/api/probe');
      if (res.ok) {
        setProbe((await res.json()) as FieldsResponse);
        probeLoadedRef.current = true;
      }
    } catch {
      // Surface backend connectivity errors through plan banner
    }
  }, []);

  const fetchArtifacts = useCallback(async () => {
    try {
      const res = await fetch('/api/artifacts');
      if (res.ok) {
        const d = await res.json();
        setArtifacts(d.items ?? []);
        artifactsLoadedRef.current = true;
      }
    } catch {
      // Keep UI clean if backend is offline
    }
  }, []);

  // Read Android WebView bridge once if present (zero background work)
  useEffect(() => {
    if (window.AdrenoNative?.getDeviceSpecsJson) {
      try {
        setNativeSpecs(window.AdrenoNative.getDeviceSpecsJson());
      } catch {
        setNativeSpecs(null);
      }
    }
  }, []);

  // Strictly on-demand data loading: fetch only what the active section actually needs
  useEffect(() => {
    if (section === 'device' && !probeLoadedRef.current) {
      fetchProbe();
    }
    if (section === 'export' && !artifactsLoadedRef.current) {
      fetchArtifacts();
    }
  }, [section, fetchProbe, fetchArtifacts]);

  useEffect(() => {
    if (section !== 'device' && section !== 'apps') return;
    const key = JSON.stringify(config);
    if (key === lastPlanKeyRef.current) return;
    const timer = window.setTimeout(() => {
      fetchPlan(config);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [section, config, fetchPlan]);

  const updateConfig = useCallback((patch: Partial<TunableConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleQuickExportApk = () => {
    const files = generateApkProjectFiles(
      {
        ...DEFAULT_STOCK_PROFILE,
        gpuMaxClkMhz: config.max_clk,
        gpuMinClkMhz: config.min_clk,
        tdpLimitWatts: config.tdp,
        coolingMode:
          config.cooling === 'tec'
            ? 'tec_peltier'
            : config.cooling === 'fan'
            ? 'air_fan'
            : 'passive',
      },
      nspGames
    );
    const bytes = buildZipBytes(files.map((f) => ({ name: f.filename, content: f.content })));
    triggerBytesDownload('AdrenoForge8E-APK-Project.zip', bytes);
    showToast('تم تجهيز وتحميل حزمة مشروع Android APK.');
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#090D14] text-[#E6EDF3] font-sans">
      {/* Strict 3-zone Top Bar Contract (wraps nav cleanly on narrow mobile) */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#090D14]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-5 py-3 sm:py-0 sm:h-16 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-4 gap-y-2.5 sm:gap-8">
          <button
            type="button"
            onClick={() => setSection('device')}
            className="order-1 text-base sm:text-lg font-bold tracking-tight text-[#F8FAFC] whitespace-nowrap shrink-0 cursor-pointer"
            dir="ltr"
          >
            AdrenoForge 8E
          </button>

          <nav className="order-3 sm:order-2 w-full sm:w-auto flex items-center justify-between sm:justify-center gap-4 sm:gap-6 text-sm font-medium border-t border-white/5 pt-2 sm:border-t-0 sm:pt-0">
            {NAV_ITEMS.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#3B82F6] text-[#F8FAFC]'
                      : 'border-transparent text-[#94A3B8] hover:text-[#E6EDF3]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleQuickExportApk}
            className="order-2 sm:order-3 px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-medium rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            تصدير APK
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-8 space-y-6">
        {apiError && (
          <div className="rounded-xl border border-[#DC2626]/40 bg-[#450A0A]/40 px-4 py-3 text-xs text-[#FCA5A5]">
            {apiError}
          </div>
        )}

        {section === 'device' && (
          <DeviceView
            config={config}
            onChange={updateConfig}
            plan={plan}
            probe={probe}
            loading={loading}
            onRefreshProbe={() => {
              fetchProbe();
              fetchPlan(config);
            }}
            nativeSpecs={nativeSpecs}
          />
        )}

        {section === 'apps' && (
          <AppsNspView
            config={config}
            onChange={updateConfig}
            plan={plan}
            nspGames={nspGames}
            onNspGamesChange={setNspGames}
          />
        )}

        {section === 'api' && <ApiExplorerView config={config} />}

        {section === 'export' && (
          <ExportView
            config={config}
            plan={plan}
            artifacts={artifacts}
            nspGames={nspGames}
            onExportApk={() => showToast('تم تحميل حزمة AdrenoForge8E-APK-Project.zip.')}
          />
        )}
      </main>

      <footer className="max-w-6xl mx-auto px-5 py-8 mt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
        <span>AdrenoForge 8E · SM8750 (ARMv8.7-A) · Adreno (TM) 830</span>
        <span dir="ltr">GitHub Actions: .github/workflows/build-native-so.yml</span>
      </footer>

      {toast && (
        <div className="fixed bottom-5 left-5 z-40 rounded-lg border border-white/15 bg-[#161F2E] px-4 py-2.5 text-xs text-[#F1F5F9] shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
