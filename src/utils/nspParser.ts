import { DEFAULT_TURNIP_CONFIG } from '../data/presets';
import type {
  FdDevFeature,
  GpuDriverProfile,
  LrzMode,
  TuDebugFlag,
  UbwcVersion,
  VulkanExtension,
} from '../types/driver';

export type NspPackageKind = 'base' | 'update' | 'dlc' | 'unknown';

export interface SwitchGameKnowledge {
  titleId: string;
  name: string;
  engine: string;
  recommendedMaxClk: number;
  recommendedMinClk: number;
  recommendedTdp: number;
  lrzMode: LrzMode;
  ubwcVersion: UbwcVersion;
  tuDebugFlags: TuDebugFlag[];
  fdFeatures: FdDevFeature[];
  vulkanExtensions: VulkanExtension[];
  needsAstc: boolean;
  notes: string;
}

export interface NspParsedEntry {
  name: string;
  offset: number;
  size: number;
}

export interface NspLibraryItem {
  id: string;
  filename: string;
  fileSizeBytes: number;
  addedAt: string;
  isValidPfs0: boolean;
  headerFormat: 'PFS0 (NSP)' | 'Filename Heuristic';
  titleId: string | null;
  baseTitleId: string | null;
  packageKind: NspPackageKind;
  packageKindLabel: string;
  detectedName: string;
  detectedEngine: string;
  matchedInDatabase: boolean;
  ncaCount: number;
  tikCount: number;
  entriesPreview: NspParsedEntry[];
  recommendedProfile: {
    gpuMaxClkMhz: number;
    gpuMinClkMhz: number;
    tdpLimitWatts: number;
    lrzMode: LrzMode;
    ubwcVersion: UbwcVersion;
    tuDebugFlags: TuDebugFlag[];
    fdFeatures: FdDevFeature[];
    vulkanExtensions: VulkanExtension[];
    needsAstc: boolean;
    notes: string;
  };
}

export const SWITCH_GAME_DATABASE: SwitchGameKnowledge[] = [
  {
    titleId: '0100F2C0115B6000',
    name: 'The Legend of Zelda: Tears of the Kingdom',
    engine: 'Nintendo EPD ModuleSystem',
    recommendedMaxClk: 1020,
    recommendedMinClk: 460,
    recommendedTdp: 9.2,
    lrzMode: 'full_fast_clear',
    ubwcVersion: 'ubwc_v5',
    tuDebugFlags: ['noconform', 'gmem', 'unaligned_store', 'dynamic', 'hiprio'],
    fdFeatures: [
      'enable_tp_ubwc_flag_hint',
      'has_hw_multiview',
      'has_fs_tex_prefetch',
      'has_sampler_astc_decode_mode',
      'has_lrz_dir_tracking',
      'has_z24uint_s8uint',
      'has_8bit_ubo',
    ],
    vulkanExtensions: [
      'VK_EXT_descriptor_buffer',
      'VK_EXT_graphics_pipeline_library',
      'VK_KHR_shader_float16_int8',
      'VK_EXT_robustness2',
      'VK_EXT_depth_clip_enable',
      'VK_KHR_dynamic_rendering',
      'VK_KHR_push_descriptor',
    ],
    needsAstc: true,
    notes: 'تفعيل unaligned_store وASTC العتادي يعالج الضباب والظلال مع حفظ سرعة GMEM الكاملة.',
  },
  {
    titleId: '01007EF00011E000',
    name: 'The Legend of Zelda: Breath of the Wild',
    engine: 'Nintendo EPD Havok',
    recommendedMaxClk: 960,
    recommendedMinClk: 420,
    recommendedTdp: 8.2,
    lrzMode: 'full_fast_clear',
    ubwcVersion: 'ubwc_v5',
    tuDebugFlags: ['noconform', 'gmem', 'dynamic', 'hiprio'],
    fdFeatures: [
      'enable_tp_ubwc_flag_hint',
      'has_fs_tex_prefetch',
      'has_sampler_astc_decode_mode',
      'has_lrz_dir_tracking',
      'has_z24uint_s8uint',
    ],
    vulkanExtensions: [
      'VK_EXT_graphics_pipeline_library',
      'VK_KHR_shader_float16_int8',
      'VK_EXT_depth_clip_enable',
      'VK_KHR_dynamic_rendering',
      'VK_EXT_robustness2',
    ],
    needsAstc: true,
    notes: 'أداء ثابت على 60 FPS مع ضغط UBWC v5 وحرارة منخفضة جداً على Adreno 830.',
  },
  {
    titleId: '0100000000010000',
    name: 'Super Mario Odyssey',
    engine: 'Nintendo EPD sead',
    recommendedMaxClk: 940,
    recommendedMinClk: 400,
    recommendedTdp: 7.8,
    lrzMode: 'full_fast_clear',
    ubwcVersion: 'ubwc_v5',
    tuDebugFlags: ['noconform', 'gmem', 'dynamic', 'hiprio'],
    fdFeatures: [
      'enable_tp_ubwc_flag_hint',
      'has_fs_tex_prefetch',
      'has_sampler_astc_decode_mode',
      'has_lrz_dir_tracking',
    ],
    vulkanExtensions: [
      'VK_EXT_graphics_pipeline_library',
      'VK_KHR_shader_float16_int8',
      'VK_KHR_dynamic_rendering',
      'VK_KHR_push_descriptor',
    ],
    needsAstc: true,
    notes: 'متوافق تماماً مع 60 FPS المستدامة باستخدام Early Preamble وGMEM 12MB.',
  },
  {
    titleId: '0100152000022000',
    name: 'Mario Kart 8 Deluxe',
    engine: 'Nintendo LunchPack',
    recommendedMaxClk: 880,
    recommendedMinClk: 360,
    recommendedTdp: 7.0,
    lrzMode: 'full_fast_clear',
    ubwcVersion: 'ubwc_v5',
    tuDebugFlags: ['noconform', 'gmem', 'dynamic'],
    fdFeatures: [
      'enable_tp_ubwc_flag_hint',
      'has_fs_tex_prefetch',
      'has_sampler_astc_decode_mode',
    ],
    vulkanExtensions: [
      'VK_EXT_graphics_pipeline_library',
      'VK_KHR_shader_float16_int8',
      'VK_KHR_dynamic_rendering',
    ],
    needsAstc: true,
    notes: 'تعمل بكفاءة استثنائية مع توفير بطارية مرتفع حتى بدقة 2x.',
  },
  {
    titleId: '01006A800016E000',
    name: 'Super Smash Bros. Ultimate',
    engine: 'Bandai Namco / Sora',
    recommendedMaxClk: 980,
    recommendedMinClk: 460,
    recommendedTdp: 8.5,
    lrzMode: 'full_fast_clear',
    ubwcVersion: 'ubwc_v5',
    tuDebugFlags: ['noconform', 'gmem', 'dynamic', 'hiprio'],
    fdFeatures: [
      'enable_tp_ubwc_flag_hint',
      'has_fs_tex_prefetch',
      'has_sampler_astc_decode_mode',
      'has_lrz_dir_tracking',
    ],
    vulkanExtensions: [
      'VK_EXT_graphics_pipeline_library',
      'VK_EXT_descriptor_buffer',
      'VK_KHR_shader_float16_int8',
      'VK_KHR_dynamic_rendering',
    ],
    needsAstc: true,
    notes: 'طابور hiprio مع GPL يلغي أي تقطيع عند تنفيذ الضربات القاضية والمؤثرات السريعة.',
  },
  {
    titleId: '0100A3D008C5C000',
    name: 'Pokémon Scarlet',
    engine: 'Game Freak Trinity',
    recommendedMaxClk: 1040,
    recommendedMinClk: 460,
    recommendedTdp: 9.4,
    lrzMode: 'no_fast_clear',
    ubwcVersion: 'ubwc_v5',
    tuDebugFlags: ['noconform', 'gmem', 'nolrzfc', 'forcecbuf', 'hiprio'],
    fdFeatures: [
      'enable_tp_ubwc_flag_hint',
      'has_fs_tex_prefetch',
      'has_sampler_astc_decode_mode',
      'has_z24uint_s8uint',
      'has_8bit_ubo',
    ],
    vulkanExtensions: [
      'VK_EXT_descriptor_buffer',
      'VK_EXT_graphics_pipeline_library',
      'VK_EXT_robustness2',
      'VK_EXT_depth_clip_enable',
      'VK_KHR_shader_float16_int8',
    ],
    needsAstc: true,
    notes: 'تعطيل LRZ Fast Clear يصلح وميض الأراضي والظلال في المناطق المفتوحة الواسعة.',
  },
  {
    titleId: '01006F8002326000',
    name: 'Animal Crossing: New Horizons',
    engine: 'Nintendo EPD LunchPack',
    recommendedMaxClk: 820,
    recommendedMinClk: 320,
    recommendedTdp: 6.4,
    lrzMode: 'full_fast_clear',
    ubwcVersion: 'ubwc_v5',
    tuDebugFlags: ['noconform', 'gmem'],
    fdFeatures: [
      'enable_tp_ubwc_flag_hint',
      'has_sampler_astc_decode_mode',
      'has_fs_tex_prefetch',
    ],
    vulkanExtensions: [
      'VK_EXT_graphics_pipeline_library',
      'VK_KHR_shader_float16_int8',
      'VK_KHR_dynamic_rendering',
    ],
    needsAstc: true,
    notes: 'استهلاك طاقة منخفض للغاية وحرارة هادئة لفترات لعب طويلة.',
  },
  {
    titleId: '010093801237C000',
    name: 'Metroid Dread',
    engine: 'MercurySteam Engine',
    recommendedMaxClk: 860,
    recommendedMinClk: 380,
    recommendedTdp: 6.8,
    lrzMode: 'full_fast_clear',
    ubwcVersion: 'ubwc_v5',
    tuDebugFlags: ['noconform', 'gmem', 'dynamic', 'hiprio'],
    fdFeatures: [
      'enable_tp_ubwc_flag_hint',
      'has_fs_tex_prefetch',
      'has_sampler_astc_decode_mode',
    ],
    vulkanExtensions: [
      'VK_EXT_graphics_pipeline_library',
      'VK_KHR_shader_float16_int8',
      'VK_KHR_dynamic_rendering',
    ],
    needsAstc: true,
    notes: 'ثبات كامل عند 60/120 FPS مع أقل زمن استجابة إطار ممكن.',
  },
  {
    titleId: '010074F013262000',
    name: 'Xenoblade Chronicles 3',
    engine: 'Monolith Soft Engine',
    recommendedMaxClk: 1050,
    recommendedMinClk: 480,
    recommendedTdp: 9.6,
    lrzMode: 'full_fast_clear',
    ubwcVersion: 'ubwc_v5',
    tuDebugFlags: ['noconform', 'gmem', 'forcecbuf', 'unaligned_store', 'hiprio'],
    fdFeatures: [
      'enable_tp_ubwc_flag_hint',
      'has_fs_tex_prefetch',
      'has_sampler_astc_decode_mode',
      'has_lrz_dir_tracking',
      'has_z24uint_s8uint',
    ],
    vulkanExtensions: [
      'VK_EXT_descriptor_buffer',
      'VK_EXT_graphics_pipeline_library',
      'VK_EXT_robustness2',
      'VK_EXT_depth_clip_enable',
      'VK_KHR_shader_float16_int8',
    ],
    needsAstc: true,
    notes: 'مُحسّن للمناطق المفتوحة الضخمة وإخفاء تقطيع الجسيمات القتالية.',
  },
  {
    titleId: '0100B04011742000',
    name: 'Monster Hunter Rise',
    engine: 'Capcom RE Engine',
    recommendedMaxClk: 1020,
    recommendedMinClk: 460,
    recommendedTdp: 9.0,
    lrzMode: 'full_fast_clear',
    ubwcVersion: 'ubwc_v5',
    tuDebugFlags: ['noconform', 'gmem', 'dynamic', 'hiprio'],
    fdFeatures: [
      'enable_tp_ubwc_flag_hint',
      'has_fs_tex_prefetch',
      'has_sampler_astc_decode_mode',
      'has_lrz_dir_tracking',
      'has_8bit_ubo',
    ],
    vulkanExtensions: [
      'VK_EXT_descriptor_buffer',
      'VK_EXT_graphics_pipeline_library',
      'VK_KHR_shader_float16_int8',
      'VK_KHR_dynamic_rendering',
      'VK_KHR_push_descriptor',
    ],
    needsAstc: true,
    notes: 'محرك RE Engine يستجيب بامتياز مع 8-bit UBO وTexture Prefetch.',
  },
  {
    titleId: '01007820196A6000',
    name: 'Red Dead Redemption',
    engine: 'Rockstar RAGE (Double Eleven)',
    recommendedMaxClk: 1000,
    recommendedMinClk: 450,
    recommendedTdp: 8.8,
    lrzMode: 'full_fast_clear',
    ubwcVersion: 'ubwc_v5',
    tuDebugFlags: ['noconform', 'gmem', 'forcecbuf', 'dynamic', 'hiprio'],
    fdFeatures: [
      'enable_tp_ubwc_flag_hint',
      'has_fs_tex_prefetch',
      'has_lrz_dir_tracking',
      'has_z24uint_s8uint',
      'has_8bit_ubo',
    ],
    vulkanExtensions: [
      'VK_EXT_descriptor_buffer',
      'VK_EXT_graphics_pipeline_library',
      'VK_EXT_robustness2',
      'VK_KHR_shader_float16_int8',
      'VK_EXT_depth_clip_enable',
    ],
    needsAstc: false,
    notes: 'مع تفعيل forcecbuf وDescriptor Buffer تحقق 60 FPS ثابتة بسلاسة عالية.',
  },
  {
    titleId: '0100633007D48000',
    name: 'Hollow Knight',
    engine: 'Unity 2D',
    recommendedMaxClk: 720,
    recommendedMinClk: 280,
    recommendedTdp: 5.4,
    lrzMode: 'full_fast_clear',
    ubwcVersion: 'ubwc_v5',
    tuDebugFlags: ['noconform', 'gmem'],
    fdFeatures: ['enable_tp_ubwc_flag_hint', 'has_fs_tex_prefetch'],
    vulkanExtensions: [
      'VK_KHR_shader_float16_int8',
      'VK_KHR_dynamic_rendering',
      'VK_EXT_graphics_pipeline_library',
    ],
    needsAstc: false,
    notes: 'مثالية لتوفير البطارية بأقصى سلاسة وإطارات مستقرة بدون أي حرارة.',
  },
];

export function detectPackageKind(titleId: string | null): {
  kind: NspPackageKind;
  label: string;
  baseTitleId: string | null;
} {
  if (!titleId || !/^[0-9A-F]{16}$/i.test(titleId)) {
    return { kind: 'unknown', label: 'غير محدد', baseTitleId: null };
  }
  const upper = titleId.toUpperCase();
  const suffix = upper.slice(13);
  if (suffix === '000') {
    return { kind: 'base', label: 'لعبة أساسية', baseTitleId: upper };
  }
  if (suffix === '800') {
    return {
      kind: 'update',
      label: 'تحديث',
      baseTitleId: `${upper.slice(0, 13)}000`,
    };
  }
  // DLC usually has baseTitleId = prefix with -0x1000 masked or 000 suffix on aligned block
  const num = BigInt(`0x${upper}`);
  const dlcBase = (num & BigInt('0xFFFFFFFFFFFFE000')) - BigInt('0x1000');
  const guessedBase = dlcBase >= 0n ? dlcBase.toString(16).toUpperCase().padStart(16, '0') : null;
  return { kind: 'dlc', label: 'محتوى إضافي DLC', baseTitleId: guessedBase };
}

export function extractTitleIdFromText(text: string): string | null {
  const match = text.match(/(0100[0-9A-Fa-f]{12})/);
  return match ? match[1].toUpperCase() : null;
}

export function cleanGameNameFromFilename(filename: string): string {
  return filename
    .replace(/\.nsp$/i, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\([^)]*\)/g, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim() || filename;
}

export function matchSwitchGame(
  titleId: string | null,
  filename: string
): SwitchGameKnowledge | null {
  if (titleId) {
    const info = detectPackageKind(titleId);
    const exact = SWITCH_GAME_DATABASE.find(
      (g) =>
        g.titleId.toUpperCase() === titleId.toUpperCase() ||
        (info.baseTitleId && g.titleId.toUpperCase() === info.baseTitleId.toUpperCase())
    );
    if (exact) return exact;
  }

  const lowerName = cleanGameNameFromFilename(filename).toLowerCase();
  return (
    SWITCH_GAME_DATABASE.find((g) => {
      const target = g.name.toLowerCase();
      return lowerName.includes(target) || target.includes(lowerName) && lowerName.length >= 6;
    }) ?? null
  );
}

/**
 * Parses Nintendo Switch PFS0 (.nsp) container header bytes cleanly in-browser.
 * Reads only the leading header slice; never loads or decrypts game payload.
 */
export function parseNspHeader(
  buffer: ArrayBuffer,
  filename: string,
  fileSizeBytes: number
): NspLibraryItem {
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  let isValidPfs0 = false;
  let ncaCount = 0;
  let tikCount = 0;
  const entries: NspParsedEntry[] = [];
  let detectedTitleId: string | null = extractTitleIdFromText(filename);

  if (buffer.byteLength >= 16) {
    const magic =
      String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    if (magic === 'PFS0') {
      isValidPfs0 = true;
      const numFiles = view.getUint32(4, true);
      const stringTableSize = view.getUint32(8, true);
      const safeCount = Math.min(numFiles, 256);
      const entriesStart = 16;
      const stringTableStart = entriesStart + safeCount * 24;

      if (stringTableStart + stringTableSize <= buffer.byteLength) {
        const decoder = new TextDecoder('utf-8');
        for (let i = 0; i < safeCount; i++) {
          const entryPos = entriesStart + i * 24;
          const lowOffset = view.getUint32(entryPos, true);
          const highOffset = view.getUint32(entryPos + 4, true);
          const lowSize = view.getUint32(entryPos + 8, true);
          const highSize = view.getUint32(entryPos + 12, true);
          const strOff = view.getUint32(entryPos + 16, true);

          const offset = highOffset * 2 ** 32 + lowOffset;
          const size = highSize * 2 ** 32 + lowSize;

          let end = stringTableStart + strOff;
          while (end < stringTableStart + stringTableSize && bytes[end] !== 0) {
            end++;
          }
          const name = decoder.decode(bytes.subarray(stringTableStart + strOff, end));

          if (name.toLowerCase().endsWith('.nca')) ncaCount++;
          if (name.toLowerCase().endsWith('.tik')) tikCount++;
          if (!detectedTitleId) {
            const fromEntry = extractTitleIdFromText(name);
            if (fromEntry) detectedTitleId = fromEntry;
          }

          if (entries.length < 16) {
            entries.push({ name, offset, size });
          }
        }
      }
    }
  }

  const pkg = detectPackageKind(detectedTitleId);
  const matched = matchSwitchGame(detectedTitleId, filename);
  const cleanName = matched ? matched.name : cleanGameNameFromFilename(filename);

  return {
    id: `nsp-${detectedTitleId ?? filename}-${fileSizeBytes}`,
    filename,
    fileSizeBytes,
    addedAt: new Date().toISOString(),
    isValidPfs0,
    headerFormat: isValidPfs0 ? 'PFS0 (NSP)' : 'Filename Heuristic',
    titleId: detectedTitleId,
    baseTitleId: pkg.baseTitleId,
    packageKind: pkg.kind,
    packageKindLabel: pkg.label,
    detectedName: cleanName,
    detectedEngine: matched ? matched.engine : 'Switch Vulkan / Generic',
    matchedInDatabase: matched !== null,
    ncaCount,
    tikCount,
    entriesPreview: entries,
    recommendedProfile: matched
      ? {
          gpuMaxClkMhz: matched.recommendedMaxClk,
          gpuMinClkMhz: matched.recommendedMinClk,
          tdpLimitWatts: matched.recommendedTdp,
          lrzMode: matched.lrzMode,
          ubwcVersion: matched.ubwcVersion,
          tuDebugFlags: matched.tuDebugFlags,
          fdFeatures: matched.fdFeatures,
          vulkanExtensions: matched.vulkanExtensions,
          needsAstc: matched.needsAstc,
          notes: matched.notes,
        }
      : {
          gpuMaxClkMhz: 980,
          gpuMinClkMhz: 420,
          tdpLimitWatts: 8.6,
          lrzMode: 'full_fast_clear',
          ubwcVersion: 'ubwc_v5',
          tuDebugFlags: ['noconform', 'gmem', 'unaligned_store', 'dynamic', 'hiprio'],
          fdFeatures: [...DEFAULT_TURNIP_CONFIG.fdDevFeatures],
          vulkanExtensions: [
            'VK_EXT_descriptor_buffer',
            'VK_EXT_graphics_pipeline_library',
            'VK_KHR_shader_float16_int8',
            'VK_EXT_robustness2',
            'VK_EXT_depth_clip_enable',
            'VK_KHR_dynamic_rendering',
          ],
          needsAstc: true,
          notes: 'إعداد Turnip A830 عام متوافق مع معظم ألعاب NSP غير المدرجة بالقاعدة.',
        },
  };
}

/**
 * Generates an authentic minimal PFS0 binary buffer for testing / demo previews.
 */
export function buildSyntheticNspHeader(
  files: { name: string; size: number }[]
): ArrayBuffer {
  const encoder = new TextEncoder();
  const strChunks = files.map((f) => {
    const encoded = encoder.encode(f.name);
    const nullTerminated = new Uint8Array(encoded.length + 1);
    nullTerminated.set(encoded, 0);
    return nullTerminated;
  });
  const stringTableSize = strChunks.reduce((s, c) => s + c.length, 0);
  const headerSize = 16 + files.length * 24 + stringTableSize;
  const buf = new ArrayBuffer(headerSize);
  const view = new DataView(buf);
  const bytes = new Uint8Array(buf);

  // Magic "PFS0"
  bytes[0] = 0x50;
  bytes[1] = 0x46;
  bytes[2] = 0x53;
  bytes[3] = 0x30;
  view.setUint32(4, files.length, true);
  view.setUint32(8, stringTableSize, true);
  view.setUint32(12, 0, true);

  let dataOffset = 0;
  let strOffset = 0;
  const strStart = 16 + files.length * 24;

  files.forEach((f, i) => {
    const p = 16 + i * 24;
    view.setUint32(p, dataOffset >>> 0, true);
    view.setUint32(p + 4, Math.floor(dataOffset / 2 ** 32), true);
    view.setUint32(p + 8, f.size >>> 0, true);
    view.setUint32(p + 12, Math.floor(f.size / 2 ** 32), true);
    view.setUint32(p + 16, strOffset, true);
    view.setUint32(p + 20, 0, true);

    bytes.set(strChunks[i], strStart + strOffset);
    strOffset += strChunks[i].length;
    dataOffset += f.size;
  });

  return buf;
}

export function buildDemoNspLibrary(): NspLibraryItem[] {
  const samples = [
    {
      filename: 'The Legend of Zelda Tears of the Kingdom [0100F2C0115B6000][v0].nsp',
      size: 16_985_000_000,
      inner: [
        { name: '0100f2c0115b60000000000000000001.tik', size: 704 },
        { name: '0100f2c0115b60000000000000000001.cert', size: 1792 },
        { name: 'main_program_totk.nca', size: 16_900_000_000 },
        { name: 'control_totk.cnmt.nca', size: 102400 },
      ],
    },
    {
      filename: 'Pokemon Scarlet [0100A3D008C5C000][v0].nsp',
      size: 6_840_000_000,
      inner: [
        { name: '0100a3d008c5c0000000000000000001.tik', size: 704 },
        { name: 'pokemon_scarlet_main.nca', size: 6_800_000_000 },
        { name: 'meta.cnmt.nca', size: 65536 },
      ],
    },
    {
      filename: 'Super Mario Odyssey [0100000000010000][v0].nsp',
      size: 5_920_000_000,
      inner: [
        { name: '01000000000100000000000000000001.tik', size: 704 },
        { name: 'odyssey_program.nca', size: 5_900_000_000 },
      ],
    },
  ];

  return samples.map((s) => {
    const buf = buildSyntheticNspHeader(s.inner);
    return parseNspHeader(buf, s.filename, s.size);
  });
}

/**
 * Merges optimal Turnip A830 settings across EVERY game in the user's NSP library
 * so a single unified Turnip driver recognizes and tunes for all of them.
 */
export function buildUnifiedTurnipProfile(
  base: GpuDriverProfile,
  games: NspLibraryItem[]
): Partial<GpuDriverProfile> {
  if (games.length === 0) return {};

  const maxClk = Math.max(...games.map((g) => g.recommendedProfile.gpuMaxClkMhz));
  const minClk = Math.max(...games.map((g) => g.recommendedProfile.gpuMinClkMhz));
  const tdp = Math.max(...games.map((g) => g.recommendedProfile.tdpLimitWatts));

  const tuFlags = new Set<TuDebugFlag>(['noconform', 'gmem', 'dynamic', 'hiprio']);
  const fdFeatures = new Set<FdDevFeature>(DEFAULT_TURNIP_CONFIG.fdDevFeatures);
  const vkExts = new Set<VulkanExtension>();

  let needsNoLrzFc = false;
  games.forEach((g) => {
    g.recommendedProfile.tuDebugFlags.forEach((f) => tuFlags.add(f));
    g.recommendedProfile.fdFeatures.forEach((f) => fdFeatures.add(f));
    g.recommendedProfile.vulkanExtensions.forEach((e) => vkExts.add(e));
    if (g.recommendedProfile.lrzMode === 'no_fast_clear') needsNoLrzFc = true;
    if (g.recommendedProfile.needsAstc) fdFeatures.add('has_sampler_astc_decode_mode');
  });

  // Never keep destructive flags in unified profile
  tuFlags.delete('sysmem');
  tuFlags.delete('nobin');
  tuFlags.delete('flushall');
  tuFlags.delete('nolrz');

  return {
    name: `Turnip A830 الموحّد (${games.length} ألعاب NSP)`,
    description: `تعريف Turnip موحّد يجمع إعدادات وتوافق ${games.length} ألعاب NSP تم التعرف عليها تلقائياً.`,
    backend: 'turnip_a8xx',
    dxvkStack: 'none',
    renderPath: 'gmem_forced',
    ubwcEnabled: true,
    shaderDiskCache: true,
    asyncShaderCompile: true,
    gpuMaxClkMhz: Math.min(1100, maxClk),
    gpuMinClkMhz: Math.min(600, minClk),
    tdpLimitWatts: Math.min(11.5, Math.round(tdp * 10) / 10),
    thermalCeilingC: 46,
    tuDebugFlags: [...tuFlags],
    vulkanExtensions: [...vkExts],
    turnip: {
      ...DEFAULT_TURNIP_CONFIG,
      mesaBranch: 'turnip_a8xx_exp',
      lrzMode: needsNoLrzFc ? 'no_fast_clear' : 'full_fast_clear',
      ubwcVersion: 'ubwc_v5',
      descriptorMode: 'descriptor_buffer',
      sliceStrategy: 'auto_sliced',
      concurrentBinning: true,
      highPriorityQueue: true,
      compilerThreads: 8,
      shaderCacheMaxGb: 12,
      ir3PreambleOpt: true,
      ir3UboPushOpt: true,
      ir3Fp16Promotion: true,
      ir3BindlessTex: true,
      ir3DebugFlags: [],
      fdDevFeatures: [...fdFeatures],
      mesaPatchNotes: `مُخصّص تلقائياً للتعرّف على: ${games.map((g) => g.detectedName).join('، ')}`,
    },
  };
}

export function generateNspGamesMapJson(games: NspLibraryItem[]): string {
  const payload = {
    schema: 'adrenoforge8e-nsp-game-map/v1',
    generatedAt: new Date().toISOString(),
    targetGpu: 'Qualcomm Adreno 830 (Snapdragon 8 Elite)',
    driverBackend: 'Mesa Turnip (libvulkan_freedreno.so)',
    totalGames: games.length,
    profilesByTitleId: Object.fromEntries(
      games.map((g) => [
        g.titleId ?? g.filename,
        {
          name: g.detectedName,
          engine: g.detectedEngine,
          packageKind: g.packageKind,
          gpuMaxClkMhz: g.recommendedProfile.gpuMaxClkMhz,
          gpuMinClkMhz: g.recommendedProfile.gpuMinClkMhz,
          tdpLimitWatts: g.recommendedProfile.tdpLimitWatts,
          lrzMode: g.recommendedProfile.lrzMode,
          ubwcVersion: g.recommendedProfile.ubwcVersion,
          tuDebug: g.recommendedProfile.tuDebugFlags.join(','),
          fdDevFeatures: g.recommendedProfile.fdFeatures.map((f) => `${f}=1`).join(':'),
          vulkanExtensions: g.recommendedProfile.vulkanExtensions,
        },
      ])
    ),
  };
  return JSON.stringify(payload, null, 2);
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let idx = 0;
  let val = bytes;
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024;
    idx++;
  }
  return `${val.toFixed(idx >= 2 ? 2 : 0)} ${units[idx]}`;
}
