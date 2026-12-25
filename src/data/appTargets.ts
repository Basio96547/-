import type { TunableConfig } from '../types/api';

export interface AppTarget {
  id: string;
  title: string;
  desc: string;
  /**
   * Settings the profile needs. They mirror af_config_apply_app_profile() in C,
   * which the saved settings would otherwise override.
   */
  settings: (current: TunableConfig) => Partial<TunableConfig>;
}

export const APP_TARGETS: AppTarget[] = [
  {
    id: 'org.eden.emulator',
    title: 'Eden / Yuzu / Sudachi',
    desc: 'ASTC + unaligned_store + 60Hz',
    settings: (c) => ({
      dxvk: false,
      render_res: '1080x2340',
      refresh_hz: 60,
      max_clk: Math.max(980, c.max_clk),
      tdp: 8.5,
    }),
  },
  {
    id: 'com.winlator.cmod',
    title: 'Winlator / Box64 / GameHub',
    desc: 'forcecbuf + GPL + Robustness2',
    settings: (c) => ({
      dxvk: true,
      render_res: '1080x2340',
      refresh_hz: 60,
      max_clk: c.cooling === 'passive' ? 980 : 1050,
      tdp: 8.5,
    }),
  },
  {
    id: 'org.ppsspp.ppsspp',
    title: 'Dolphin / PPSSPP / NetherSX2',
    desc: '820MHz + 6.0W + 120Hz',
    settings: () => ({ dxvk: false, refresh_hz: 120, max_clk: 820, tdp: 6 }),
  },
  {
    id: 'generic',
    title: 'ملف عام متوازن',
    desc: 'ضبط قياسي لجميع الألعاب',
    settings: () => ({
      dxvk: true,
      render_res: '1080x2340',
      refresh_hz: 120,
      max_clk: 960,
      tdp: 8.5,
    }),
  },
];
