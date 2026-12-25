import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_STOCK_PROFILE, GAME_COMPATIBILITY_LIST } from '../data/presets';
import {
  calculateTelemetry,
  detectDiagnostics,
  evaluateGameCompatibility,
  optimizeProfile,
} from './driverEngine';
import { buildZipBytes, crc32, generateExportFiles } from './driverExport';

test('higher GPU max clock raises peak FPS and power draw monotonically', () => {
  const low = calculateTelemetry({ ...DEFAULT_STOCK_PROFILE, gpuMaxClkMhz: 650, maxFpsCap: 0 });
  const high = calculateTelemetry({ ...DEFAULT_STOCK_PROFILE, gpuMaxClkMhz: 1080, maxFpsCap: 0 });

  assert.ok(high.peakFps > low.peakFps, `Expected ${high.peakFps} > ${low.peakFps}`);
  assert.ok(
    high.peakPowerWatts >= low.peakPowerWatts,
    `Expected ${high.peakPowerWatts} >= ${low.peakPowerWatts}`
  );
  assert.equal(high.curve.length, 11);

  // Curve FPS must be monotonically non-increasing as device warms up
  for (let i = 1; i < high.curve.length; i++) {
    assert.ok(
      high.curve[i].fps <= high.curve[i - 1].fps + 0.01,
      `FPS jumped up at step ${i}: ${high.curve[i - 1].fps} -> ${high.curve[i].fps}`
    );
  }

  // Default stock profile matches stock comparison curve exactly
  const stock = calculateTelemetry(DEFAULT_STOCK_PROFILE, 'dxvk_heavy', 25);
  for (const pt of stock.curve) {
    assert.equal(pt.fps, pt.stockFps);
    assert.equal(pt.tempC, pt.stockTempC);
  }
});

test('TEC peltier cooler achieves higher equilibrium stability than passive cooling at high TDP', () => {
  const base = { ...DEFAULT_STOCK_PROFILE, gpuMaxClkMhz: 1080, tdpLimitWatts: 12, maxFpsCap: 0 as const };
  const passive = calculateTelemetry({ ...base, coolingMode: 'passive' });
  const cooled = calculateTelemetry({ ...base, coolingMode: 'tec_peltier' });

  assert.ok(cooled.equilibriumTempC < passive.equilibriumTempC);
  assert.ok(cooled.sustainedFps >= passive.sustainedFps);
});

test('diagnostics catch conflicting gmem + sysmem and missing DXVK extensions', () => {
  const badProfile = {
    ...DEFAULT_STOCK_PROFILE,
    dxvkStack: 'dxvk_2_4_async' as const,
    tuDebugFlags: ['gmem', 'sysmem', 'nobin'] as const,
    vulkanExtensions: [],
  };

  const issues = detectDiagnostics({
    ...badProfile,
    tuDebugFlags: [...badProfile.tuDebugFlags],
  });

  const ids = issues.map((i) => i.id);
  assert.ok(ids.includes('gmem-sysmem-conflict'));
  assert.ok(ids.includes('debug-overhead'));
  assert.ok(ids.includes('dxvk-missing-ext'));
});

test('smart optimizer configures Winlator VKD3D workload with required Vulkan extensions', () => {
  const startProfile = {
    ...DEFAULT_STOCK_PROFILE,
    backend: 'qualcomm_v800' as const,
    tuDebugFlags: ['sysmem', 'nobin'] as const,
    vulkanExtensions: [],
  };
  const result = optimizeProfile(
    { ...startProfile, tuDebugFlags: [...startProfile.tuDebugFlags] },
    { workload: 'winlator_vkd3d', ambientTempC: 26, coolingMode: 'air_fan', priority: 80 }
  );

  assert.equal(result.profile.backend, 'turnip_a8xx');
  assert.equal(result.profile.dxvkStack, 'vkd3d_proton_2_13');
  assert.ok(result.profile.vulkanExtensions.includes('VK_EXT_descriptor_buffer'));
  assert.ok(result.profile.vulkanExtensions.includes('VK_EXT_robustness2'));
  assert.ok(!result.profile.tuDebugFlags.includes('sysmem'));
  assert.ok(!result.profile.tuDebugFlags.includes('nobin'));
  assert.ok(result.decisions.length >= 3);
});

test('game compatibility flags missing requirements and resolves when patch is applied', () => {
  const cyberpunk = GAME_COMPATIBILITY_LIST.find((g) => g.id === 'cyberpunk-2077')!;
  const before = evaluateGameCompatibility(DEFAULT_STOCK_PROFILE, cyberpunk);
  assert.notEqual(before.status, 'optimal');

  const patched = { ...DEFAULT_STOCK_PROFILE, ...cyberpunk.presetPatch };
  const after = evaluateGameCompatibility(patched, cyberpunk);
  assert.equal(after.status, 'optimal');
  assert.ok(after.score >= 90);
});

test('export files contain valid JSON manifests and active TU_DEBUG flags', () => {
  const profile = {
    ...DEFAULT_STOCK_PROFILE,
    backend: 'turnip_a8xx' as const,
    gpuMaxClkMhz: 1050,
    tuDebugFlags: ['noconform', 'gmem', 'forcecbuf'] as const,
  };
  const files = generateExportFiles({ ...profile, tuDebugFlags: [...profile.tuDebugFlags] });
  assert.equal(files.length, 7);

  const meta = JSON.parse(files.find((f) => f.filename === 'meta.json')!.content);
  assert.equal(meta.schemaVersion, 1);
  assert.equal(meta.libraryName, 'libvulkan_freedreno.so');

  const env = files.find((f) => f.filename === 'turnip-8elite.env.sh')!.content;
  assert.ok(env.includes('TU_DEBUG="noconform,gmem,forcecbuf,hiprio"'));
  assert.ok(env.includes('FD_DEV_FEATURES='));
  assert.ok(env.includes('IR3_SHADER_DEBUG='));

  const buildSh = files.find((f) => f.filename === 'build-turnip-a830.sh')!.content;
  assert.ok(buildSh.includes('meson setup'));
  assert.ok(buildSh.includes('libvulkan_freedreno.so'));

  const cross = files.find((f) => f.filename === 'android-arm64-ndk27.cross')!.content;
  assert.ok(cross.includes('aarch64-linux-android31-clang'));

  const kgsl = files.find((f) => f.filename === 'kgsl-adreno830-tune.sh')!.content;
  assert.ok(kgsl.includes('1050000000'));
  assert.ok(kgsl.includes('pin_physics_pid'));
  assert.ok(env.includes('ADRENO_HETERO_PHYSICS='));
  assert.ok(env.includes('QNN_HTP_ENABLE='));
});

test('heterogeneous scheduler boosts FPS when physics runs on CPU vs legacy GPU compute', async () => {
  const { DEFAULT_HETERO_CONFIG } = await import('../data/presets');

  const cpuProfile = {
    ...DEFAULT_STOCK_PROFILE,
    maxFpsCap: 0 as const,
    hetero: {
      ...DEFAULT_HETERO_CONFIG,
      physicsTarget: 'cpu_prime_perf' as const,
      gpuRenderIsolation: true,
      npuUpscaling: true,
      npuFrameAssist: true,
      npuShaderPrefetch: true,
    },
  };
  const gpuLegacyProfile = {
    ...DEFAULT_STOCK_PROFILE,
    maxFpsCap: 0 as const,
    hetero: {
      ...DEFAULT_HETERO_CONFIG,
      physicsTarget: 'gpu_compute_legacy' as const,
      gpuRenderIsolation: false,
      npuUpscaling: false,
      npuFrameAssist: false,
      npuShaderPrefetch: false,
      npuAudioSpatial: false,
      npuThermalGovernor: false,
    },
  };

  const cpuTel = calculateTelemetry(cpuProfile);
  const gpuTel = calculateTelemetry(gpuLegacyProfile);
  assert.ok(cpuTel.peakFps > gpuTel.peakFps);
  assert.ok(cpuTel.shaderCompileLatencyMs < gpuTel.shaderCompileLatencyMs);

  const legacyDiags = detectDiagnostics(gpuLegacyProfile);
  assert.ok(legacyDiags.some((d) => d.id === 'physics-on-gpu-legacy'));

  assert.equal(DEFAULT_HETERO_CONFIG.physicsAffinityMask, '0xFF');
  assert.equal(DEFAULT_HETERO_CONFIG.physicsThreads, 8);

  const envAllCore = generateExportFiles(DEFAULT_STOCK_PROFILE).find(
    (f) => f.filename === 'turnip-8elite.env.sh'
  )!.content;
  assert.ok(envAllCore.includes('CPU_ALL_CORES_BALANCE="1"'));
  assert.ok(envAllCore.includes('CPU_PHYSICS_AFFINITY="0xFF"'));
});

test('Android project exporter adds generated driver files to the real sources', async () => {
  const { generateApkProjectFiles } = await import('./apkExport');
  const files = generateApkProjectFiles(DEFAULT_STOCK_PROFILE, [], {
    'app/src/main/AndroidManifest.xml': '<manifest/>',
    'README-APK-AR.txt': 'stale copy from the repository',
  });
  const names = files.map((f) => f.filename);
  assert.equal(new Set(names).size, names.length);
  assert.ok(names.includes('app/src/main/AndroidManifest.xml'));
  assert.ok(names.includes('app/src/main/assets/driver/turnip-8elite.env.sh'));

  const readme = files.find((f) => f.filename === 'README-APK-AR.txt')!.content;
  assert.ok(!readme.includes('stale copy'));
  const workflow = files.find((f) => f.filename === '.github/workflows/build-apk.yml')!.content;
  assert.ok(workflow.includes('libadrenoforge_cli.so'));
  assert.ok(workflow.includes('${{ steps.ndk.outputs.ndk-path }}'));
});

test('emulator presets survive the CLI config override', async (t) => {
  const { existsSync, mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
  const { execFileSync } = await import('node:child_process');
  const os = await import('node:os');
  const path = await import('node:path');
  const cli = path.resolve('native/build/linux/adrenoforge_cli');
  if (!existsSync(cli)) return t.skip('run native/build-so-linux.sh first');

  const { APP_TARGETS } = await import('../data/appTargets');
  const { DEFAULT_TUNABLE_CONFIG } = await import('../types/api');
  const { sanitizeConfigText } = await import('../shared/cli');
  const dir = mkdtempSync(path.join(os.tmpdir(), 'af-test-'));
  try {
    for (const target of APP_TARGETS) {
      const patch = target.settings(DEFAULT_TUNABLE_CONFIG);
      const conf = path.join(dir, 'a.conf');
      writeFileSync(conf, sanitizeConfigText({ ...DEFAULT_TUNABLE_CONFIG, ...patch }).conf);
      const run = (args: string[]) => execFileSync(cli, args, { encoding: 'utf8' });
      const maxLine = /echo (\d+)000000 > "\$KGSL\/max_freq"/;
      const combined = maxLine.exec(run(['--app', target.id, '--config', conf, '--tune-script']))![1];
      assert.equal(Number(combined), patch.max_clk, target.id);
      // A preset must not ask for less than the C profile applies on its own.
      if (target.id !== 'generic') {
        const alone = maxLine.exec(run(['--app', target.id, '--tune-script']))![1];
        assert.equal(Number(alone), patch.max_clk, target.id);
      }
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('binary PFS0 NSP header parser extracts entries, Title ID, and builds unified Turnip driver', async () => {
  const {
    buildSyntheticNspHeader,
    buildUnifiedTurnipProfile,
    detectPackageKind,
    parseNspHeader,
  } = await import('./nspParser');

  assert.equal(detectPackageKind('0100F2C0115B6000').kind, 'base');
  assert.equal(detectPackageKind('0100F2C0115B6800').kind, 'update');
  assert.equal(detectPackageKind('0100F2C0115B7001').kind, 'dlc');

  const buf = buildSyntheticNspHeader([
    { name: '0100f2c0115b60000000000000000001.tik', size: 704 },
    { name: 'main_program.nca', size: 16_000_000_000 },
  ]);
  const totk = parseNspHeader(buf, 'Zelda TOTK.nsp', 16_000_001_000);
  assert.equal(totk.isValidPfs0, true);
  assert.equal(totk.titleId, '0100F2C0115B6000');
  assert.equal(totk.ncaCount, 1);
  assert.equal(totk.tikCount, 1);
  assert.equal(totk.matchedInDatabase, true);

  const scarletBuf = buildSyntheticNspHeader([
    { name: '0100a3d008c5c0000000000000000001.tik', size: 704 },
    { name: 'scarlet.nca', size: 6_800_000_000 },
  ]);
  const scarlet = parseNspHeader(scarletBuf, 'Pokemon Scarlet.nsp', 6_800_001_000);

  const unified = buildUnifiedTurnipProfile(DEFAULT_STOCK_PROFILE, [totk, scarlet]);
  assert.equal(unified.backend, 'turnip_a8xx');
  assert.ok(unified.tuDebugFlags?.includes('unaligned_store'));
  assert.ok(unified.tuDebugFlags?.includes('nolrzfc'));
  assert.equal(unified.turnip?.lrzMode, 'no_fast_clear');
});

test('pure TS ZIP builder emits valid PK zip magic bytes and deterministic CRC32', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);
  const zip = buildZipBytes([
    { name: 'meta.json', content: '{"schemaVersion":1}' },
    { name: 'turnip.env.sh', content: 'export TU_DEBUG="gmem"\n' },
  ]);
  const view = new DataView(zip.buffer);
  assert.equal(view.getUint32(0, true), 0x04034b50); // Local file header magic
  assert.ok(zip.length > 100);
});
