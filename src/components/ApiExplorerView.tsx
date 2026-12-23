import { Play } from 'lucide-react';
import { useState } from 'react';
import type { TunableConfig } from '../types/api';
import { apiRequest } from '../utils/apiClient';
import { nativeBridge } from '../utils/native';

interface ApiExplorerViewProps {
  config: TunableConfig;
}

interface EndpointDef {
  method: 'GET' | 'POST';
  path: string;
  title: string;
  body?: () => unknown;
}

export function ApiExplorerView({ config }: ApiExplorerViewProps) {
  const endpoints: EndpointDef[] = [
    { method: 'GET', path: '/api/health', title: 'فحص جاهزية الخادم والأداة الأصلية' },
    { method: 'GET', path: '/api/device', title: 'مواصفات SM8750 المرجعية الكاملة' },
    { method: 'GET', path: '/api/probe', title: 'قراءة حية للرام والحرارة وحالة SVE' },
    { method: 'POST', path: '/api/plan', title: 'حساب خطة الأنوية الثمانية وتنظيف التعارضات', body: () => config },
    { method: 'POST', path: '/api/app-profile', title: 'اختبار كشف المحاكي (Eden)', body: () => ({ app: 'org.eden.emulator' }) },
    { method: 'POST', path: '/api/tune-script', title: 'توليد سكربت ADB/Root الآمن', body: () => config },
    { method: 'GET', path: '/api/artifacts', title: 'سرد ملفات .so المبنية فعلياً وأحجامها' },
  ];

  const [selected, setSelected] = useState<EndpointDef>(endpoints[0]);
  const [responseText, setResponseText] = useState<string>('');
  const [statusLine, setStatusLine] = useState<string>('');
  const [running, setRunning] = useState(false);

  const runEndpoint = async (ep: EndpointDef) => {
    setSelected(ep);
    setRunning(true);
    setResponseText('');
    const t0 = performance.now();
    try {
      const res = await apiRequest(ep.method, ep.path, ep.body?.());
      const ms = Math.round(performance.now() - t0);
      setStatusLine(`HTTP ${res.status} · ${ms} ms`);
      setResponseText(JSON.stringify(res.data, null, 2));
    } catch (err) {
      setStatusLine('Error');
      setResponseText(String(err));
    } finally {
      setRunning(false);
    }
  };

  const curlSnippet =
    selected.method === 'GET'
      ? `curl -s http://localhost:3000${selected.path}`
      : `curl -s -X POST http://localhost:3000${selected.path} -H "Content-Type: application/json" -d '${JSON.stringify(
          selected.body ? selected.body() : {}
        )}'`;

  return (
    <div className="space-y-8">
      <section className="space-y-2 border-b border-white/10 pb-6">
        <h1 className="text-2xl font-bold text-[#F1F5F9]">الواجهة البرمجية و ABI بلغة C11</h1>
        <p className="text-sm text-[#94A3B8] max-w-2xl leading-relaxed">
          {nativeBridge()
            ? 'داخل التطبيق لا يوجد خادم: هذه المسارات تشغّل أداة C على هاتفك مباشرة. '
            : ''}
          جميع المسارات التالية تنفّذ ثنائيات <span className="font-mono text-[#CBD5E1]" dir="ltr">adrenoforge_cli</span> المبنية من الكود المصدري داخل <span className="font-mono" dir="ltr">/native</span> (نِسب التحميل في الخطة تقديرية).
        </p>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-xl border border-white/10 bg-[#111722] p-4 divide-y divide-white/5">
          {endpoints.map((ep) => {
            const active = selected.path === ep.path;
            return (
              <button
                key={ep.path}
                type="button"
                onClick={() => runEndpoint(ep)}
                className={`w-full py-3 px-3 flex items-center justify-between gap-3 text-right rounded-lg transition-colors cursor-pointer ${
                  active ? 'bg-[#172554]/50' : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 font-mono text-xs" dir="ltr">
                    <span className={ep.method === 'POST' ? 'text-[#93C5FD]' : 'text-[#86EFAC]'}>
                      {ep.method}
                    </span>
                    <span className="text-[#F1F5F9] truncate">{ep.path}</span>
                  </div>
                  <p className="text-xs text-[#94A3B8] truncate">{ep.title}</p>
                </div>
                <Play className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 rounded-xl border border-white/10 bg-[#111722] p-5 space-y-4 flex flex-col">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-[#CBD5E1]" dir="ltr">
              {selected.method} {selected.path}
            </span>
            <span className="font-mono text-xs text-[#94A3B8]" dir="ltr">
              {running ? 'Running…' : statusLine || 'Ready'}
            </span>
          </div>

          {!nativeBridge() && (
            <pre className="font-mono text-[11px] text-[#94A3B8] bg-[#0A0F18] rounded-lg p-3 overflow-x-auto" dir="ltr">
              {curlSnippet}
            </pre>
          )}

          <pre
            className="flex-1 min-h-[260px] max-h-[420px] font-mono text-xs text-[#E6EDF3] bg-[#0A0F18] rounded-lg p-4 overflow-auto leading-relaxed"
            dir={responseText ? 'ltr' : 'rtl'}
          >
            {responseText || 'اضغط أي مسار على اليمين لتشغيله وعرض الاستجابة الحقيقية.'}
          </pre>
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-[#111722] p-6 space-y-4">
        <h2 className="text-base font-semibold text-[#F1F5F9]">الدوال المصدّرة داخل مكتبات C11 (.so)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-right">
            <thead className="border-b border-white/10 text-[#94A3B8]">
              <tr>
                <th className="py-2.5 px-2 font-medium">المكتبة</th>
                <th className="py-2.5 px-2 font-medium">الدوال الأساسية (C ABI)</th>
                <th className="py-2.5 px-2 font-medium">الدور</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <tr>
                <td className="py-3 px-2 font-mono text-[#F1F5F9] whitespace-nowrap" dir="ltr">
                  libadreno830_sched.so
                </td>
                <td className="py-3 px-2 font-mono text-[#93C5FD]" dir="ltr">
                  af_device_get_caps · af_device_probe_runtime · af_detect_app_profile · af_config_resolve_issues
                </td>
                <td className="py-3 px-2 text-[#94A3B8]">الجدولة، القراءة اللحظية، وحماية ARMv8.7-A</td>
              </tr>
              <tr>
                <td className="py-3 px-2 font-mono text-[#F1F5F9] whitespace-nowrap" dir="ltr">
                  libadreno830_nsp.so
                </td>
                <td className="py-3 px-2 font-mono text-[#93C5FD]" dir="ltr">
                  af_nsp_parse_pfs0 · af_nsp_scan_directory · af_nsp_apply_unified_profile
                </td>
                <td className="py-3 px-2 text-[#94A3B8]">تحليل ترويسات PFS0 وتوحيد رايات الألعاب</td>
              </tr>
              <tr>
                <td className="py-3 px-2 font-mono text-[#F1F5F9] whitespace-nowrap" dir="ltr">
                  libadrenoforge_icd.so
                </td>
                <td className="py-3 px-2 font-mono text-[#93C5FD]" dir="ltr">
                  vk_icdNegotiateLoaderICDInterfaceVersion · vk_icdGetInstanceProcAddr · af_icd_get_counters
                </td>
                <td className="py-3 px-2 text-[#94A3B8]">اعتراض Vulkan وتمرير التنفيذ إلى Turnip</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
