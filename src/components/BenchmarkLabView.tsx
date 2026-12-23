import { useMemo, useRef, useState, useEffect } from 'react';
import { ChevronDown, Play, Trash2 } from 'lucide-react';
import { BACKEND_META, BENCHMARK_SCENARIOS } from '../data/presets';
import { calculateTelemetry } from '../utils/driverEngine';
import type { BenchmarkRecord, GpuDriverProfile } from '../types/driver';

interface BenchmarkLabViewProps {
  profile: GpuDriverProfile;
  history: BenchmarkRecord[];
  onAddRecord: (record: BenchmarkRecord) => void;
  onClearHistory: () => void;
  onDeleteRecord: (id: string) => void;
}

function LineChart({
  title,
  unit,
  seriesA,
  seriesB,
  labelA,
  labelB,
  colorA,
  colorB,
  ceiling,
  yMin,
  yMax,
}: {
  title: string;
  unit: string;
  seriesA: { x: number; y: number }[];
  seriesB: { x: number; y: number }[];
  labelA: string;
  labelB: string;
  colorA: string;
  colorB: string;
  ceiling?: number;
  yMin: number;
  yMax: number;
}) {
  const width = 560;
  const height = 210;
  const pad = { top: 20, right: 20, bottom: 32, left: 46 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const mapX = (minute: number) => pad.left + (minute / 30) * plotW;
  const mapY = (val: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, val));
    return pad.top + plotH - ((clamped - yMin) / Math.max(yMax - yMin, 1)) * plotH;
  };

  const toPath = (pts: { x: number; y: number }[]) =>
    pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(p.x).toFixed(1)} ${mapY(p.y).toFixed(1)}`).join(' ');

  const ticksY = [0, 0.25, 0.5, 0.75, 1].map((t) => yMin + t * (yMax - yMin));
  const ticksX = [0, 6, 12, 18, 24, 30];

  return (
    <div className="glass-panel rounded-2xl p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#E6EDF3]">{title}</h2>
        <div className="flex items-center gap-4 text-[11px] text-[#64748B] dark:text-[#8B949E]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 inline-block" style={{ backgroundColor: colorA }} />
            {labelA}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 inline-block border-t border-dashed" style={{ borderColor: colorB }} />
            {labelB}
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto" dir="ltr">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[320px]"
          role="img"
          aria-label={title}
        >
          {/* Horizontal Grid */}
          {ticksY.map((val, i) => (
            <g key={i}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={mapY(val)}
                y2={mapY(val)}
                stroke="currentColor"
                className="text-[#E2E8F0] dark:text-[#263040]"
                strokeWidth="1"
              />
              <text
                x={pad.left - 8}
                y={mapY(val) + 4}
                textAnchor="end"
                fontSize="10"
                className="fill-[#64748B] dark:fill-[#8B949E] font-mono"
              >
                {Math.round(val)}
                {unit}
              </text>
            </g>
          ))}

          {/* X Axis Labels */}
          {ticksX.map((m) => (
            <text
              key={m}
              x={mapX(m)}
              y={height - 10}
              textAnchor="middle"
              fontSize="10"
              className="fill-[#64748B] dark:fill-[#8B949E] font-mono"
            >
              {m}m
            </text>
          ))}

          {/* Ceiling Reference Line */}
          {ceiling !== undefined && (
            <g>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={mapY(ceiling)}
                y2={mapY(ceiling)}
                stroke="#DC2626"
                strokeWidth="1"
                strokeDasharray="4 4"
                opacity="0.7"
              />
              <text
                x={width - pad.right}
                y={mapY(ceiling) - 4}
                textAnchor="end"
                fontSize="9"
                fill="#DC2626"
                className="font-mono"
              >
                Ceiling {ceiling}°C
              </text>
            </g>
          )}

          {/* Stock Comparison Line */}
          <path
            d={toPath(seriesB)}
            fill="none"
            stroke={colorB}
            strokeWidth="2"
            strokeDasharray="5 4"
          />

          {/* Active Profile Line */}
          <path
            d={toPath(seriesA)}
            fill="none"
            stroke={colorA}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Points */}
          {seriesA.map((p, i) => (
            <circle key={i} cx={mapX(p.x)} cy={mapY(p.y)} r="2.6" fill={colorA} />
          ))}
        </svg>
      </div>
    </div>
  );
}

export function BenchmarkLabView({
  profile,
  history,
  onAddRecord,
  onClearHistory,
  onDeleteRecord,
}: BenchmarkLabViewProps) {
  const [scenarioId, setScenarioId] = useState(BENCHMARK_SCENARIOS[0].id);
  const [ambientTempC, setAmbientTempC] = useState(25);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const scenario = BENCHMARK_SCENARIOS.find((s) => s.id === scenarioId) ?? BENCHMARK_SCENARIOS[0];
  const sim = useMemo(
    () => calculateTelemetry(profile, scenarioId, ambientTempC),
    [profile, scenarioId, ambientTempC]
  );

  const handleRunTest = () => {
    if (running) return;
    setRunning(true);
    setProgress(12);
    let current = 12;
    timerRef.current = window.setInterval(() => {
      current += 22;
      if (current >= 100) {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setProgress(100);
        setRunning(false);
        const now = new Date();
        onAddRecord({
          id: `bench-${now.getTime()}`,
          timestamp: now.toLocaleString('ar-SA', {
            hour: '2-digit',
            minute: '2-digit',
            day: '2-digit',
            month: '2-digit',
          }),
          profileName: profile.name,
          backend: profile.backend,
          scenarioLabel: scenario.shortLabel,
          ambientTempC,
          gpuMaxClkMhz: profile.gpuMaxClkMhz,
          tdpLimitWatts: profile.tdpLimitWatts,
          peakFps: sim.peakFps,
          sustainedFps: sim.sustainedFps,
          onePercentLowFps: sim.onePercentLowFps,
          maxTempC: Math.max(...sim.curve.map((c) => c.tempC)),
          avgPowerWatts: sim.avgPowerWatts,
          stabilityPct: sim.stabilityIndexPct,
        });
      } else {
        setProgress(current);
      }
    }, 120);
  };

  const maxFpsY = Math.max(
    60,
    Math.ceil(Math.max(...sim.curve.map((p) => Math.max(p.fps, p.stockFps))) / 20) * 20
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F172A] dark:text-[#E6EDF3]">
            مختبر الأداء والاستقرار الحراري
          </h1>
          <p className="text-sm text-[#64748B] dark:text-[#8B949E] mt-1">
            محاكاة لمدة 30 دقيقة تقارن تعريفك الحالي بالتعريف الرسمي القياسي على Adreno 830
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunTest}
          disabled={running}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2F81F7] hover:bg-[#1F6FEB] disabled:opacity-70 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{running ? `جارٍ الاختبار ${progress}%` : 'تشغيل الاختبار وتسجيل النتيجة'}</span>
        </button>
      </div>

      {/* Controls Row */}
      <section className="glass-panel rounded-2xl p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-7 space-y-1.5">
          <label htmlFor="bench-scenario" className="block text-xs font-medium text-[#475569] dark:text-[#C9D1D9]">
            سيناريو الاختبار
          </label>
          <div className="relative">
            <select
              id="bench-scenario"
              value={scenarioId}
              onChange={(e) => setScenarioId(e.target.value)}
              className="w-full appearance-none h-10 pr-3 pl-9 rounded-lg border border-[#CBD5E1]/65 dark:border-white/12 bg-white/55 dark:bg-black/25 text-sm text-[#0F172A] dark:text-[#E6EDF3] focus:outline-none focus:border-[#2F81F7]"
            >
              {BENCHMARK_SCENARIOS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#64748B] dark:text-[#8B949E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <p className="text-xs text-[#64748B] dark:text-[#8B949E]">{scenario.description}</p>
        </div>

        <div className="md:col-span-5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="bench-ambient" className="font-medium text-[#475569] dark:text-[#C9D1D9]">
              درجة حرارة الغرفة
            </label>
            <span className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#E6EDF3]" dir="ltr">
              {ambientTempC}°C
            </span>
          </div>
          <input
            id="bench-ambient"
            type="range"
            min={18}
            max={40}
            step={1}
            value={ambientTempC}
            onChange={(e) => setAmbientTempC(Number(e.target.value))}
            className="w-full eng-slider bg-[#CBD5E1] dark:bg-[#263040]"
          />
          {running && (
            <div className="w-full h-1.5 rounded-full bg-[#E2E8F0] dark:bg-[#263040] overflow-hidden">
              <div
                className="h-full bg-[#2F81F7] transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
      </section>

      {/* Dual Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <LineChart
          title="ثبات معدل الإطارات (30 دقيقة)"
          unit=""
          labelA="تعريفك الحالي"
          labelB="القياسي"
          colorA="#2F81F7"
          colorB="#8B949E"
          yMin={0}
          yMax={maxFpsY}
          seriesA={sim.curve.map((c) => ({ x: c.minute, y: c.fps }))}
          seriesB={sim.curve.map((c) => ({ x: c.minute, y: c.stockFps }))}
        />

        <LineChart
          title="منحنى الحرارة مقابل عتبة الخنق"
          unit="°"
          labelA="تعريفك الحالي"
          labelB="القياسي"
          colorA="#D97706"
          colorB="#8B949E"
          ceiling={profile.thermalCeilingC}
          yMin={20}
          yMax={60}
          seriesA={sim.curve.map((c) => ({ x: c.minute, y: c.tempC }))}
          seriesB={sim.curve.map((c) => ({ x: c.minute, y: c.stockTempC }))}
        />
      </div>

      {/* Recorded History Table */}
      <section className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#CBD5E1]/65 dark:border-white/12 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A] dark:text-[#E6EDF3]">
              سجل نتائج الاختبارات ({history.length})
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#8B949E] mt-0.5">
              يُحفظ تلقائياً محلياً للمقارنة بين إصدارات تعريفك
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="text-xs font-medium text-[#DC2626] dark:text-[#F85149] hover:underline whitespace-nowrap cursor-pointer"
            >
              مسح السجل
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#64748B] dark:text-[#8B949E]">
            لم تُسجّل أي اختبارات بعد. اضغط على «تشغيل الاختبار وتسجيل النتيجة» لإضافة أول قراءة مقارنة.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead className="bg-white/55 dark:bg-black/25 text-[#64748B] dark:text-[#8B949E] border-b border-[#CBD5E1]/65 dark:border-white/12">
                <tr>
                  <th className="py-3 px-5 font-medium whitespace-nowrap">التعريف</th>
                  <th className="py-3 px-3 font-medium whitespace-nowrap">الاختبار</th>
                  <th className="py-3 px-3 font-medium whitespace-nowrap">التردد / TDP</th>
                  <th className="py-3 px-3 font-medium whitespace-nowrap">المستدام</th>
                  <th className="py-3 px-3 font-medium whitespace-nowrap">1% Low</th>
                  <th className="py-3 px-3 font-medium whitespace-nowrap">أقصى حرارة</th>
                  <th className="py-3 px-3 font-medium whitespace-nowrap">الاستقرار</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CBD5E1]/55 dark:divide-white/10">
                {history.map((rec) => (
                  <tr key={rec.id} className="hover:bg-white/65 dark:hover:bg-white/10">
                    <td className="py-3 px-5">
                      <div className="font-medium text-[#0F172A] dark:text-[#E6EDF3]">{rec.profileName}</div>
                      <div className="text-[11px] text-[#64748B] dark:text-[#8B949E]">
                        {BACKEND_META[rec.backend].short} · {rec.timestamp}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-[#475569] dark:text-[#C9D1D9] whitespace-nowrap" dir="ltr">
                      {rec.scenarioLabel}
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-[#475569] dark:text-[#C9D1D9] whitespace-nowrap" dir="ltr">
                      {rec.gpuMaxClkMhz}MHz / {rec.tdpLimitWatts.toFixed(1)}W
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#E6EDF3] whitespace-nowrap" dir="ltr">
                      {rec.sustainedFps} FPS
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-[#475569] dark:text-[#C9D1D9] whitespace-nowrap" dir="ltr">
                      {rec.onePercentLowFps} FPS
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-[#D97706] dark:text-[#D29922] whitespace-nowrap" dir="ltr">
                      {rec.maxTempC.toFixed(1)}°C
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-[#16A34A] dark:text-[#3FB950] whitespace-nowrap" dir="ltr">
                      {rec.stabilityPct}%
                    </td>
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(rec.id)}
                        aria-label={`حذف نتيجة ${rec.profileName}`}
                        className="p-1.5 rounded-md text-[#64748B] hover:text-[#DC2626] dark:hover:text-[#F85149] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
