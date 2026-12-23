import { Download } from 'lucide-react';
import { DEFAULT_STOCK_PROFILE } from '../data/presets';
import type { ArtifactItem, PlanResponse, TunableConfig } from '../types/api';
import { triggerBytesDownload, triggerTextDownload } from '../types/api';
import { generateApkProjectFiles } from '../utils/apkExport';
import { buildZipBytes } from '../utils/driverExport';
import type { NspLibraryItem } from '../utils/nspParser';
import { formatBytes } from '../utils/nspParser';

interface ExportViewProps {
  config: TunableConfig;
  plan: PlanResponse | null;
  artifacts: ArtifactItem[];
  nspGames: NspLibraryItem[];
  onExportApk: () => void;
}

export function ExportView({
  config,
  plan,
  artifacts,
  nspGames,
  onExportApk,
}: ExportViewProps) {
  const downloadConf = () => {
    const text =
      plan?.confText ??
      Object.entries(config)
        .filter(([k]) => k !== 'app')
        .map(([k, v]) => `${k}=${typeof v === 'boolean' ? (v ? 1 : 0) : v}`)
        .join('\n') + '\n';
    triggerTextDownload('adrenoforge.conf', text);
  };

  const downloadTuneScript = async () => {
    const res = await fetch('/api/tune-script', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    const data = await res.json();
    if (data.ok && data.script) {
      triggerTextDownload('tune-sm8750.sh', data.script + '\n');
    }
  };

  const downloadEnvScript = () => {
    const lines = Object.entries(plan?.env ?? {}).map(([k, v]) => `export ${k}="${v}"`);
    triggerTextDownload('turnip-8elite.env.sh', '#!/system/bin/sh\n' + lines.join('\n') + '\n');
  };

  const downloadCustomApkZip = () => {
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
    const bytes = buildZipBytes(
      files.map((f) => ({ name: f.filename, content: f.content }))
    );
    triggerBytesDownload('AdrenoForge8E-APK-Project.zip', bytes);
    onExportApk();
  };

  return (
    <div className="space-y-8">
      <section className="space-y-2 border-b border-white/10 pb-6">
        <h1 className="text-2xl font-bold text-[#F1F5F9]">الحزم ومشروع تطبيق Android (APK)</h1>
        <p className="text-sm text-[#94A3B8] max-w-2xl leading-relaxed">
          حمّل ملفات الإعداد التشغيلية أو مشروع Kotlin/Gradle المجهّز لـ Android 12–15 بمحاذاة <span className="font-mono" dir="ltr">16KB</span> وجسر قراءة العتاد الحي. ملف <span dir="ltr">.apk</span> النهائي يُبنى تلقائياً عبر GitHub Actions أو Android Studio.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={downloadCustomApkZip}
          className="text-right rounded-xl border border-[#3B82F6]/50 bg-[#172554]/40 hover:bg-[#172554]/60 p-5 space-y-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#93C5FD]">
            <span className="text-xs font-medium">مشروع Android كامل</span>
            <Download className="w-4 h-4" />
          </div>
          <p className="font-mono text-sm font-semibold text-[#F1F5F9]" dir="ltr">
            APK Project .zip
          </p>
          <p className="text-xs text-[#94A3B8]">يُولَّد عند الطلب (Kotlin/Gradle + جسر العتاد)</p>
        </button>

        <button
          type="button"
          onClick={downloadConf}
          className="text-right rounded-xl border border-white/10 bg-[#111722] hover:border-white/25 p-5 space-y-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#CBD5E1]">
            <span className="text-xs font-medium">إعداد وقت التشغيل</span>
            <Download className="w-4 h-4" />
          </div>
          <p className="font-mono text-sm font-semibold text-[#F1F5F9]" dir="ltr">
            adrenoforge.conf
          </p>
          <p className="text-xs text-[#94A3B8]" dir="ltr">
            /data/local/tmp/adrenoforge.conf
          </p>
        </button>

        <button
          type="button"
          onClick={downloadTuneScript}
          className="text-right rounded-xl border border-white/10 bg-[#111722] hover:border-white/25 p-5 space-y-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#CBD5E1]">
            <span className="text-xs font-medium">سكربت ADB / Root</span>
            <Download className="w-4 h-4" />
          </div>
          <p className="font-mono text-sm font-semibold text-[#F1F5F9]" dir="ltr">
            tune-sm8750.sh
          </p>
          <p className="text-xs text-[#94A3B8]">walt · 4473/3532 MHz · KGSL</p>
        </button>

        <button
          type="button"
          onClick={downloadEnvScript}
          className="text-right rounded-xl border border-white/10 bg-[#111722] hover:border-white/25 p-5 space-y-2 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[#CBD5E1]">
            <span className="text-xs font-medium">متغيرات Turnip</span>
            <Download className="w-4 h-4" />
          </div>
          <p className="font-mono text-sm font-semibold text-[#F1F5F9]" dir="ltr">
            turnip-8elite.env.sh
          </p>
          <p className="text-xs text-[#94A3B8]">TU_DEBUG · FD_DEV_FEATURES · QNN</p>
        </button>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#111722] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[#F1F5F9]">المكتبات الثنائية المبنية على الخادم (Linux Host)</h2>
          <span className="text-xs text-[#94A3B8]">
            لنسخة Android <span dir="ltr">arm64-v8a</span> تُبنى تلقائياً عبر GitHub Actions
          </span>
        </div>

        <div className="divide-y divide-white/5 text-xs">
          {artifacts.map((item) => (
            <div key={item.name} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0 sm:flex-1 sm:text-left" dir="ltr">
                <p className="font-mono text-sm text-[#F1F5F9]">
                  {item.name}
                </p>
                <p className="text-[#94A3B8]">{item.description}</p>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="font-mono tabular-nums text-[#94A3B8]" dir="ltr">
                  {formatBytes(item.sizeBytes)}
                </span>
                <a
                  href={item.downloadUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/15 bg-[#161F2E] text-[#E6EDF3] hover:bg-[#1E2A3E] transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تنزيل</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
