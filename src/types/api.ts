export type ConsoleSection = 'device' | 'apps' | 'api' | 'export';

export interface TunableConfig {
  backend: 'turnip' | 'qualcomm' | 'zink';
  cooling: 'passive' | 'fan' | 'tec';
  max_clk: number;
  min_clk: number;
  tdp: number;
  physics_mask: '0xFF' | '0x3F' | '0xC0';
  physics_threads: number;
  cache_gb: number;
  zram_safe: boolean;
  render_res: '1440x3120' | '1080x2340' | '720x1560';
  refresh_hz: number;
  hdr: boolean;
  audio_ll: boolean;
  hw_video: boolean;
  npu: boolean;
  dxvk: boolean;
  app: string;
}

export interface CorePlanItem {
  id: number;
  minMhz: number;
  maxMhz: number;
  loadPct: number;
  role: string;
}

export interface SlicePlanItem {
  id: number;
  gmemMb: number;
  loadPct: number;
}

export interface PlanResponse {
  ok: boolean;
  confText: string;
  activeCpuCores: number;
  cpuSharePct: number;
  gpuSharePct: number;
  npuSharePct: number;
  cores: CorePlanItem[];
  slices: SlicePlanItem[];
  fixes: string[];
  detectedApp: string | null;
  matchedProfile: string | null;
  env: Record<string, string>;
  deviceFields: Record<string, string>;
  raw: string;
}

export interface FieldsResponse {
  ok: boolean;
  fields: Record<string, string>;
  raw: string;
}

export interface ArtifactItem {
  name: string;
  sizeBytes: number;
  updatedAt: string;
  description: string;
  downloadUrl: string;
}

export interface ArtifactsResponse {
  ok: boolean;
  target: string;
  items: ArtifactItem[];
}

export const DEFAULT_TUNABLE_CONFIG: TunableConfig = {
  backend: 'turnip',
  cooling: 'passive',
  max_clk: 960,
  min_clk: 320,
  tdp: 8.5,
  physics_mask: '0xFF',
  physics_threads: 8,
  cache_gb: 4,
  zram_safe: true,
  render_res: '1080x2340',
  refresh_hz: 120,
  hdr: true,
  audio_ll: true,
  hw_video: true,
  npu: true,
  dxvk: true,
  app: 'generic',
};

export function triggerTextDownload(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function triggerBytesDownload(filename: string, bytes: Uint8Array, mime = 'application/zip') {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
