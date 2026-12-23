import express from 'express';
import type { Request, Response } from 'express';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const ROOT = process.cwd();
const NATIVE_DIR = path.resolve(ROOT, 'native/build/linux');
const CLI_BIN = path.join(NATIVE_DIR, 'adrenoforge_cli');
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const ALLOWED_ARTIFACTS: Readonly<Record<string, { filename: string; desc: string }>> = {
  'libadreno830_sched.so': {
    filename: 'libadreno830_sched.so',
    desc: 'SM8750 8-core Oryon Phoenix L+M scheduler, live /proc+/sys probe & sanitizer',
  },
  'libadreno830_nsp.so': {
    filename: 'libadreno830_nsp.so',
    desc: 'Binary PFS0 (.nsp) header parser & unified Turnip profile builder',
  },
  'libadrenoforge_icd.so': {
    filename: 'libadrenoforge_icd.so',
    desc: 'Vulkan ICD wrapper with active vkCreateDevice interception & dladdr Turnip chain',
  },
  adrenoforge_cli: {
    filename: 'adrenoforge_cli',
    desc: 'Native CLI diagnostic, live probe, cache cleaner & tuning script generator',
  },
};

interface TunableConfigInput {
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

function sanitizeConfigText(input: TunableConfigInput): { conf: string; appName: string | null } {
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

function parsePlanOutput(raw: string) {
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

function parseDeviceFields(raw: string): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const line of raw.split('\n')) {
    const m = /^\s{2}([A-Za-z /]+?)\s*:\s*(.+)$/.exec(line);
    if (m) fields[m[1].trim()] = m[2].trim();
  }
  return fields;
}

async function runCli(args: string[]): Promise<string> {
  const { stdout } = await execFileAsync(CLI_BIN, args, {
    timeout: 5000,
    maxBuffer: 1024 * 1024,
  });
  return stdout;
}

async function withTempConfig<T>(
  input: TunableConfigInput,
  fn: (confPath: string, confText: string, appName: string | null) => Promise<T>
): Promise<T> {
  const { conf, appName } = sanitizeConfigText(input);
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'af-api-'));
  const confPath = path.join(tmpDir, 'adrenoforge.conf');
  try {
    await fs.writeFile(confPath, conf, 'utf8');
    return await fn(confPath, conf, appName);
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => undefined);
  }
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      await fs.access(CLI_BIN);
      res.json({
        ok: true,
        service: 'AdrenoForge 8E Native API',
        soc: 'SM8750',
        isa: 'armv8.7-a+fp16+bf16+i8mm+dotprod+crypto',
        sveEnabled: false,
        nativeCliReady: true,
      });
    } catch {
      res.status(503).json({
        ok: false,
        service: 'AdrenoForge 8E Native API',
        nativeCliReady: false,
        error: 'Native CLI binary not found. Run ./native/build-so-linux.sh',
      });
    }
  });

  let cachedDevice: { ok: true; fields: Record<string, string>; raw: string } | null = null;

  app.get('/api/device', async (_req: Request, res: Response) => {
    try {
      if (!cachedDevice) {
        const raw = await runCli(['--device']);
        cachedDevice = { ok: true, fields: parseDeviceFields(raw), raw: raw.trim() };
      }
      res.json(cachedDevice);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  app.get('/api/probe', async (_req: Request, res: Response) => {
    try {
      const raw = await runCli(['--probe']);
      res.json({ ok: true, fields: parseDeviceFields(raw), raw: raw.trim() });
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  app.post('/api/plan', async (req: Request, res: Response) => {
    try {
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as TunableConfigInput;
      const result = await withTempConfig(body, async (confPath, confText, appName) => {
        const args = ['--config', confPath, '--plan', '--env', '--device'];
        if (appName) args.push('--app', appName);
        const raw = await runCli(args);
        return {
          ok: true,
          confText,
          ...parsePlanOutput(raw),
          deviceFields: parseDeviceFields(raw),
          raw: raw.trim(),
        };
      });
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  app.post('/api/app-profile', async (req: Request, res: Response) => {
    try {
      const rawName = typeof req.body?.app === 'string' ? req.body.app.trim() : 'generic';
      if (!/^[a-zA-Z0-9._-]{1,64}$/.test(rawName)) {
        res.status(400).json({ ok: false, error: 'Invalid app identifier characters.' });
        return;
      }
      const raw = await runCli(['--app', rawName, '--plan', '--env']);
      res.json({ ok: true, ...parsePlanOutput(raw), raw: raw.trim() });
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  app.post('/api/tune-script', async (req: Request, res: Response) => {
    try {
      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as TunableConfigInput;
      const result = await withTempConfig(body, async (confPath, confText) => {
        const raw = await runCli(['--config', confPath, '--tune-script']);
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
      });
      res.json(result);
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  app.get('/api/artifacts', async (_req: Request, res: Response) => {
    try {
      const items = [];
      for (const [key, meta] of Object.entries(ALLOWED_ARTIFACTS)) {
        const filePath = path.join(NATIVE_DIR, meta.filename);
        try {
          const st = await fs.stat(filePath);
          items.push({
            name: key,
            sizeBytes: st.size,
            updatedAt: st.mtime.toISOString(),
            description: meta.desc,
            downloadUrl: `/api/artifacts/${encodeURIComponent(key)}`,
          });
        } catch {
          // Skip missing artifact cleanly
        }
      }
      res.json({ ok: true, target: 'linux-host-verified', items });
    } catch (err) {
      res.status(500).json({ ok: false, error: (err as Error).message });
    }
  });

  app.get('/api/artifacts/:name', async (req: Request, res: Response) => {
    const rawName = String(req.params.name || '');
    const meta = Object.prototype.hasOwnProperty.call(ALLOWED_ARTIFACTS, rawName)
      ? ALLOWED_ARTIFACTS[rawName]
      : undefined;
    if (!meta) {
      res.status(404).json({ ok: false, error: 'Artifact not found.' });
      return;
    }
    const filePath = path.join(NATIVE_DIR, meta.filename);
    try {
      await fs.access(filePath);
      res.download(filePath, meta.filename);
    } catch {
      res.status(404).json({ ok: false, error: 'Artifact missing on disk.' });
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(ROOT, 'dist');
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AdrenoForge 8E API & UI listening on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error(err);
  process.exit(1);
});
