// Shared constants for Museum After Hours: canvas size, floor, timing and keys.
// Nothing here knows about a fighter's moves; those live in fighters.js.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const FLOOR_Y = 600;
export const STEP = 1 / 60;
export const ROUND_TIME_SECONDS = 60;
export const ROUNDS_TO_WIN = 2;

/** Pixels a fighter may stand from the left/right edge of the hall. */
export const ARENA_LEFT = 60;
export const ARENA_RIGHT = VIEW_WIDTH - 60;

/** Gravity applied to airborne fighters, in px per second squared. */
export const GRAVITY = 2400;
/** Upward speed given to a jump, in px per second. */
export const JUMP_SPEED = 980;

/** Colours of the museum hall at night. */
export const HALL = {
  wallTop: '#1c2438',
  wallBottom: '#12161f',
  floorTop: '#3a2f26',
  floorBottom: '#241c15',
  floorLine: '#57432e',
  vitrineGlass: 'rgba(150, 200, 235, 0.10)',
  vitrineEdge: '#8a6f4d',
  banner: '#7a1f24',
  bannerGold: '#c9a227',
  bellGold: '#d9a441',
  alarmRed: '#ff2e2e',
};

/** Player 1 keys: A/D move, W jump, S block, F/G/H attacks. */
export const P1_KEYS = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'KeyW',
  block: 'KeyS',
  light: 'KeyF',
  medium: 'KeyG',
  special: 'KeyH',
};

/** Player 2 keys: arrows move/jump/block, comma/period/slash attacks. */
export const P2_KEYS = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  block: 'ArrowDown',
  light: 'Comma',
  medium: 'Period',
  special: 'Slash',
};
