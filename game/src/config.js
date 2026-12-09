// Table dimensions and shared constants for the harbour table.
export const W = 900;
export const H = 1400;
export const HUD_H = 54;
export const APRON_Y = 1330;
export const BALL_R = 11;
export const GRAVITY = 1500;
export const MAX_SPEED = 1900;
export const FLIPPER_LEN = 105;
export const FLIPPER_LEFT = { x: 330, y: 1250 };
export const FLIPPER_RIGHT = { x: 570, y: 1250 };
export const DRAIN_Y = 1360;
export const PLUNGE_X0 = 816;
export const PLUNGE_X1 = 876;
export const TIDE_MAX = 5;
export const BALLS_PER_GAME = 3;
export const DOCKS = ['FISH MARKET', 'ROPEWALK', 'DRY DOCK', 'LIGHTHOUSE', 'CUSTOM HOUSE'];
export const HARBOR_LETTERS = ['H', 'A', 'R', 'B', 'O', 'R'];
export const SKILL_TIERS = [
  { min: 0.3, max: 0.45, label: 'LOW TIDE', points: 5000 },
  { min: 0.45, max: 0.6, label: 'FAIR WIND', points: 15000 },
  { min: 0.6, max: 0.78, label: 'LANTERN LIT', points: 50000 },
  { min: 0.78, max: 1.01, label: 'FULL SAIL', points: 25000 },
];
