import type { CarColor, Gear } from './types';

export const RALLY_STAGE_COUNT = 3;
export const MAX_PLAYERS = 6;
export const MIN_PLAYERS = 1;
export const RETIRE_PENALTY_SECONDS = 60;

export const GEAR_LIST: Gear[] = [1, 2, 3, 4, 5, 6];

export const GEAR_TIMES: Record<Gear, number> = {
  1: 50,
  2: 40,
  3: 30,
  4: 20,
  5: 15,
  6: 10,
};

/** LCD digit colors matching the physical Rallyman: DIRT Time cards (rulebook p. 3) */
export const GEAR_COLORS: Record<Gear, { lcd: string; glow: string; bg: string; label: string }> = {
  1: { lcd: '#57c242', glow: 'rgba(87, 194, 66, 0.35)', bg: '#1e271c', label: '00:50' },
  2: { lcd: '#a9d036', glow: 'rgba(169, 208, 54, 0.35)', bg: '#25291a', label: '00:40' },
  3: { lcd: '#f4c824', glow: 'rgba(244, 200, 36, 0.35)', bg: '#2a2617', label: '00:30' },
  4: { lcd: '#f3911e', glow: 'rgba(243, 145, 30, 0.35)', bg: '#2b2016', label: '00:20' },
  5: { lcd: '#e85d22', glow: 'rgba(232, 93, 34, 0.35)', bg: '#2b1b16', label: '00:15' },
  6: { lcd: '#e02f22', glow: 'rgba(224, 47, 34, 0.40)', bg: '#2b1817', label: '00:10' },
};

export interface CarColorMeta {
  id: CarColor;
  hex: string;
  darkHex: string;
  lightBg: string;
  borderHex: string;
  textOnColor: string;
}

/** Colors matching the 6 miniature rally cars on rulebook p. 3 */
export const CAR_COLORS: CarColorMeta[] = [
  {
    id: 'red',
    hex: '#d93226',
    darkHex: '#a32017',
    lightBg: '#fcebe9',
    borderHex: '#e7a49f',
    textOnColor: '#ffffff',
  },
  {
    id: 'yellow',
    hex: '#ebc017',
    darkHex: '#b38d00',
    lightBg: '#fdf8df',
    borderHex: '#e8d06b',
    textOnColor: '#232014',
  },
  {
    id: 'blue',
    hex: '#3b73b9',
    darkHex: '#274f82',
    lightBg: '#e8f0f9',
    borderHex: '#9cbbe0',
    textOnColor: '#ffffff',
  },
  {
    id: 'green',
    hex: '#459b38',
    darkHex: '#2d6e23',
    lightBg: '#e9f5e6',
    borderHex: '#97cb8e',
    textOnColor: '#ffffff',
  },
  {
    id: 'orange',
    hex: '#ea7c1e',
    darkHex: '#b5590c',
    lightBg: '#fdf0e4',
    borderHex: '#efb886',
    textOnColor: '#ffffff',
  },
  {
    id: 'purple',
    hex: '#8448a8',
    darkHex: '#5e2e7c',
    lightBg: '#f2ebf7',
    borderHex: '#c5a0db',
    textOnColor: '#ffffff',
  },
];

export const CAR_COLOR_MAP: Record<CarColor, CarColorMeta> = Object.fromEntries(
  CAR_COLORS.map((c) => [c.id, c])
) as Record<CarColor, CarColorMeta>;

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatGap(gapSeconds: number): string {
  const safe = Math.max(0, Math.round(gapSeconds));
  if (safe === 0) return '—';
  return `+${formatTime(safe)}`;
}

export function createEmptyTokens() {
  return { minus1: 0, minus3: 0, minus5: 0, manual: 0 };
}
