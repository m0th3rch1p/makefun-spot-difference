// Shared layout, palettes and room metadata for Mochi's Midnight Museum.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const HEADER_H = 84;
export const PANEL_W = 560;
export const PANEL_H = 600;
export const PANEL_Y = 96;
export const PANEL_X_A = 48;
export const PANEL_X_B = 672;
export const FOOTER_Y = 696;

export const ROOM_TIME_SEC = 90;
export const FIND_BONUS_SEC = 4;
export const WRONG_PENALTY_SEC = 3;
export const HINT_COST_SEC = 8;
export const HINTS_PER_ROOM = 3;
export const HINT_COOLDOWN_SEC = 5;
export const HINT_SHOW_SEC = 2;
export const COMBO_WINDOW_SEC = 6;
export const COMBO_MAX = 3;

export const HINT_BUTTON_RECT = { x: 964, y: 710, width: 268, height: 52 };
export const COUNTER_PILL_RECT = { x: 48, y: 710, width: 372, height: 52 };
export const PIPS_CENTER = { x: 700, y: 736 };

export const PAGE_BG = '#221533';
export const PAGE_BG_DEEP = '#150b24';
export const BRASS = '#c9a45c';
export const BRASS_LIGHT = '#e8c87e';
export const CREAM = '#fdf3d8';
export const INK = '#241a2e';

export const ROOMS = [
  {
    id: 'greenhouse',
    number: 1,
    label: 'ROOM 1 · THE MOONLIT GREENHOUSE',
    shortName: 'The Moonlit Greenhouse',
    subtitle: 'deep teal, sage, terracotta and lantern amber',
  },
  {
    id: 'market',
    number: 2,
    label: 'ROOM 2 · THE NIGHT MARKET',
    shortName: 'The Night Market',
    subtitle: 'indigo, plum, marigold, coral and mint',
  },
  {
    id: 'observatory',
    number: 3,
    label: 'ROOM 3 · THE CLOCKWORK OBSERVATORY',
    shortName: 'The Clockwork Observatory',
    subtitle: 'midnight blue, brass, paper, teal and deep red',
  },
];

export function formatClock(totalSeconds) {
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function starsForTimeLeft(timeLeft) {
  if (timeLeft >= 45) return 3;
  if (timeLeft >= 20) return 2;
  return 1;
}

// Room-clear stars count both the clock and the best find-streak combo.
export function starsForRoom(timeLeft, bestCombo = 1) {
  const fromTime = starsForTimeLeft(timeLeft);
  const fromCombo = bestCombo >= 3 ? 3 : bestCombo >= 2 ? 2 : 1;
  return Math.max(fromTime, fromCombo);
}
