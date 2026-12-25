/**
 * One entry point for the REST-style endpoints. In a browser they hit server.ts;
 * inside the Android app there is no server, so they run the bundled CLI.
 */
import {
  buildPlanResponse,
  parseDeviceFields,
  parsePlanOutput,
  parseTuneScript,
  sanitizeConfigText,
} from '../shared/cli';
import type { TunableConfigInput } from '../shared/cli';
import { nativeBridge } from './native';
import type { AdrenoNativeBridge } from './native';

export interface ApiResult {
  status: number;
  ok: boolean;
  data: any;
}

function runNative(bridge: AdrenoNativeBridge, mode: string, conf = '', app = ''): string {
  const res = JSON.parse(bridge.runCli(mode, conf, app)) as {
    ok: boolean;
    out: string;
    error: string;
  };
  if (!res.ok) throw new Error(res.error || 'تعذر تشغيل أداة adrenoforge_cli');
  return res.out;
}

function handleNative(bridge: AdrenoNativeBridge, path: string, body: any): any {
  const input = (body ?? {}) as TunableConfigInput;
  switch (path) {
    case '/api/health':
      runNative(bridge, 'device');
      return { ok: true, service: 'AdrenoForge 8E (on device)', nativeCliReady: true };
    case '/api/device':
    case '/api/probe': {
      const raw = runNative(bridge, path === '/api/device' ? 'device' : 'probe');
      return { ok: true, fields: parseDeviceFields(raw), raw: raw.trim() };
    }
    case '/api/plan': {
      const { conf, appName } = sanitizeConfigText(input);
      return buildPlanResponse(runNative(bridge, 'plan', conf, appName ?? ''), conf);
    }
    case '/api/app-profile': {
      const raw = runNative(bridge, 'app', '', sanitizeConfigText(input).appName ?? 'generic');
      return { ok: true, ...parsePlanOutput(raw), raw: raw.trim() };
    }
    case '/api/tune-script': {
      const { conf } = sanitizeConfigText(input);
      return parseTuneScript(runNative(bridge, 'tune', conf), conf);
    }
    case '/api/artifacts':
      return { ok: true, target: 'android-arm64', items: JSON.parse(bridge.listNativeLibs()) };
    default:
      throw new Error(`مسار غير معروف: ${path}`);
  }
}

export async function apiRequest(
  method: 'GET' | 'POST',
  path: string,
  body?: unknown,
  signal?: AbortSignal
): Promise<ApiResult> {
  const bridge = nativeBridge();
  if (bridge) {
    try {
      return { status: 200, ok: true, data: handleNative(bridge, path, body) };
    } catch (err) {
      return { status: 500, ok: false, data: { ok: false, error: (err as Error).message } };
    }
  }
  const res = await fetch(path, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });
  let data: any;
  try {
    data = await res.json();
  } catch {
    throw new Error(`الخادم لم يُرجع ردّاً صالحاً (HTTP ${res.status})`);
  }
  return { status: res.status, ok: res.ok, data };
}
