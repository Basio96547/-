import express from 'express';
import type { Request, Response } from 'express';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import {
  buildPlanResponse,
  parseDeviceFields,
  parsePlanOutput,
  parseTuneScript,
  sanitizeConfigText,
} from './src/shared/cli';
import type { TunableConfigInput } from './src/shared/cli';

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
        return buildPlanResponse(await runCli(args), confText);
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
        return parseTuneScript(await runCli(['--config', confPath, '--tune-script']), confText);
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
