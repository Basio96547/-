// Shared by the Node server and the Android app: both drive adrenoforge_cli.

export interface TunableConfigInput {
  backend?: string;
  cooling?: string;
  max_clk?: number;
  min_clk?: number;
  tdp?: number;
  physics_mask?: string;
  physics_threads?: number;
  cache_gb?: number;
  zram_safe?: boolean;
  render_res?: string;
  refresh_hz?: number;
  hdr?: boolean;
  audio_ll?: boolean;
  hw_video?: boolean;
  npu?: boolean;
  dxvk?: boolean;
  app?: string;
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

function clampFloat(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Number(n.toFixed(1))));
}

export function sanitizeConfigText(input: TunableConfigInput): { conf: string; appName: string | null } {
  const backend =
    input.backend === 'qualcomm' || input.backend === 'zink' ? input.backend : 'turnip';
  const cooling =
    input.cooling === 'tec' || input.cooling === 'fan' || input.cooling === 'air_fan'
      ? input.cooling === 'air_fan'
        ? 'fan'
        : input.cooling
      : 'passive';
  const maxClk = clampInt(input.max_clk, 450, 1100, 960);
  const minClk = clampInt(input.min_clk, 220, Math.max(220, maxClk - 80), 320);
  const tdp = clampFloat(input.tdp, 4.5, 14.0, 8.5);
  const mask = input.physics_mask === '0x3F' || input.physics_mask === '0xC0' ? input.physics_mask : '0xFF';
  const threads = clampInt(input.physics_threads, 2, 8, 8);
  const cacheGb = clampInt(input.cache_gb, 2, 12, 4);
  const zramSafe = input.zram_safe === false ? 0 : 1;
  const renderRes =
    input.render_res === '1440x3120' || input.render_res === '720x1560'
      ? input.render_res
      : '1080x2340';
  const refreshHz = clampInt(input.refresh_hz, 10, 120, 120);
  const hdr = input.hdr === false ? 0 : 1;
  const audioLl = input.audio_ll === false ? 0 : 1;
  const hwVideo = input.hw_video === false ? 0 : 1;
  const npu = input.npu === false ? 0 : 1;
  const dxvk = input.dxvk === false ? 0 : 1;

  const conf = [
    `backend=${backend}`,
    `cooling=${cooling}`,
    `max_clk=${maxClk}`,
    `min_clk=${minClk}`,
    `tdp=${tdp}`,
    `physics_mask=${mask}`,
    `physics_threads=${threads}`,
    `cache_gb=${cacheGb}`,
    `zram_safe=${zramSafe}`,
    `render_res=${renderRes}`,
    `refresh_hz=${refreshHz}`,
    `hdr=${hdr}`,
    `audio_ll=${audioLl}`,
    `hw_video=${hwVideo}`,
    `npu=${npu}`,
    `dxvk=${dxvk}`,
    '',
  ].join('\n');

  const rawApp = typeof input.app === 'string' ? input.app.trim() : '';
  const safeApp = rawApp && /^[a-zA-Z0-9._-]{1,64}$/.test(rawApp) ? rawApp : null;

  return { conf, appName: safeApp };
}

function parseKeyValSection(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (trimmed.startsWith('export ')) {
      const m = /^export\s+([A-Z0-9_]+)="?(.*?)"?$/.exec(trimmed);
      if (m) out[m[1]] = m[2];
    }
  }
  return out;
}

export function parsePlanOutput(raw: string) {
  const cores: { id: number; minMhz: number; maxMhz: number; loadPct: number; role: string }[] = [];
  const slices: { id: number; gmemMb: number; loadPct: number }[] = [];
  const fixes: string[] = [];
  let cpuSharePct = 0;
  let gpuSharePct = 0;
  let npuSharePct = 0;
  let activeCpuCores = 0;
  let detectedApp: string | null = null;
  let matchedProfile: string | null = null;

  for (const line of raw.split('\n')) {
    const appM = /^\[app\]\s+Input='[^']*'\s+->\s+matched='([^']+)'\s+\(profile=([^)]+)\)/.exec(
      line.trim()
    );
    if (appM) {
      detectedApp = appM[1];
      matchedProfile = appM[2];
    }
    const sanM = /^\[sanitize\]\s+Auto-fixed\s+\d+\s+issues:\s+(.*)$/.exec(line.trim());
    if (sanM) {
      fixes.push(...sanM[1].split(' | ').map((s) => s.trim()).filter(Boolean));
    }
    const adaptM = /^\[adapt\]\s+(.*)$/.exec(line.trim());
    if (adaptM) {
      fixes.push(...adaptM[1].split(' | ').map((s) => s.trim()).filter(Boolean));
    }
    const planM =
      /^\[plan\].*Active CPU Cores=(\d+)\/\d+\s+\|\s+CPU=(\d+)%\s+GPU=(\d+)%\s+NPU=(\d+)%/.exec(
        line.trim()
      );
    if (planM) {
      activeCpuCores = Number(planM[1]);
      cpuSharePct = Number(planM[2]);
      gpuSharePct = Number(planM[3]);
      npuSharePct = Number(planM[4]);
    }
    const coreM = /^\s*CPU(\d+)\s+\((\d+)-(\d+)\s+MHz\):\s+(\d+)%\s+\[([^\]]+)\]/.exec(line);
    if (coreM) {
      cores.push({
        id: Number(coreM[1]),
        minMhz: Number(coreM[2]),
        maxMhz: Number(coreM[3]),
        loadPct: Number(coreM[4]),
        role: coreM[5],
      });
    }
    const sliceM = /^\s*GPU Slice\s+(\d+)\s+\((\d+)\s+MB GMEM\):\s+(\d+)%/.exec(line);
    if (sliceM) {
      slices.push({
        id: Number(sliceM[1]),
        gmemMb: Number(sliceM[2]),
        loadPct: Number(sliceM[3]),
      });
    }
  }

  return {
    activeCpuCores,
    cpuSharePct,
    gpuSharePct,
    npuSharePct,
    cores,
    slices,
    fixes,
    detectedApp,
    matchedProfile,
    env: parseKeyValSection(raw),
  };
}

export function parseDeviceFields(raw: string): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const line of raw.split('\n')) {
    const m = /^\s{2}([A-Za-z /]+?)\s*:\s*(.+)$/.exec(line);
    if (m) fields[m[1].trim()] = m[2].trim();
  }
  return fields;
}

export function parseTuneScript(raw: string, confText: string) {
  const shebangIdx = raw.indexOf('#!/system/bin/sh');
  const script = (shebangIdx >= 0 ? raw.slice(shebangIdx) : raw).trim();
  const notices =
    shebangIdx > 0
      ? raw
          .slice(0, shebangIdx)
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
      : [];
  return { ok: true, confText, script, notices };
}

export function buildPlanResponse(raw: string, confText: string) {
  return {
    ok: true,
    confText,
    ...parsePlanOutput(raw),
    deviceFields: parseDeviceFields(raw),
    raw: raw.trim(),
  };
}
