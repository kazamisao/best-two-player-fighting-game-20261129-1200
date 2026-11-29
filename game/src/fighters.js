// The two fighters of Museum After Hours and their move tables.
// Sentinel is a massive bronze statue: slow, long reach, heavy damage, big recovery.
// Fox is a slim blue glass fox: fast, short reach, low damage, with a feint.
// Every number here is a real combat value the world reads; nothing is decoration.
import { FLOOR_Y } from './config.js';

/**
 * One attack: frames are counted in 1/60 s steps.
 * startup: frames before the hitbox is live. active: frames the hitbox is live.
 * recovery: frames after the hitbox ends before the fighter can act again.
 * range: how far in front of the fighter's centre the hitbox reaches.
 * damage: health lost on a clean hit. chip: health lost through a block.
 * knockback: px/s shove given to the victim. hitstop: frozen frames on a clean hit.
 * ringsAlarm: whether the swing strikes the museum bell and marks the attacker.
 * lunge: px/s forward drift while the move is active (Fox's lunge, Sentinel's slam step).
 */
export const SENTINEL_MOVES = {
  light: {
    name: 'Bronze Jab', startup: 10, active: 4, recovery: 16,
    range: 118, height: 90, damage: 6, chip: 1, knockback: 160, hitstop: 4,
    ringsAlarm: false, lunge: 0,
  },
  medium: {
    name: 'Pedestal Slam', startup: 22, active: 5, recovery: 32,
    range: 150, height: 110, damage: 14, chip: 2, knockback: 420, hitstop: 7,
    ringsAlarm: true, lunge: 60,
  },
  special: {
    name: 'Bronze Sweep', startup: 16, active: 6, recovery: 26,
    range: 132, height: 46, damage: 9, chip: 1, knockback: 300, hitstop: 5,
    ringsAlarm: false, lunge: 40,
  },
};

export const FOX_MOVES = {
  light: {
    name: 'Glass Nicks', startup: 5, active: 3, recovery: 8,
    range: 72, height: 70, damage: 4, chip: 1, knockback: 90, hitstop: 3,
    ringsAlarm: false, lunge: 0,
  },
  medium: {
    name: 'Shard Lunge', startup: 9, active: 4, recovery: 13,
    range: 104, height: 80, damage: 7, chip: 1, knockback: 220, hitstop: 4,
    ringsAlarm: true, lunge: 340,
  },
  special: {
    name: 'Mirror Feint', startup: 4, active: 10, recovery: 10,
    range: 0, height: 0, damage: 0, chip: 0, knockback: 0, hitstop: 0,
    ringsAlarm: false, lunge: 0, feint: true,
  },
};

/** A feint leaves a glass shimmer behind for this long, in seconds. */
export const FEINT_DECOY_SECONDS = 0.55;
/** While a feint is active the Fox hops back this fast, in px/s. */
export const FEINT_RETREAT_SPEED = 320;

export const FIGHTER_DEFS = {
  sentinel: {
    id: 'sentinel',
    name: 'BRONZE SENTINEL',
    shortName: 'Sentinel',
    width: 118,
    height: 208,
    walkSpeed: 150,
    jumpSpeed: 880,
    health: 100,
    moves: SENTINEL_MOVES,
    bodyColor: '#b07a3a',
    bodyDark: '#7c5220',
    bodyLight: '#e0a558',
    accent: '#ffd27a',
  },
  fox: {
    id: 'fox',
    name: 'GLASS FOX',
    shortName: 'Fox',
    width: 74,
    height: 132,
    walkSpeed: 330,
    jumpSpeed: 1050,
    health: 100,
    moves: FOX_MOVES,
    bodyColor: '#3fa7e8',
    bodyDark: '#1d6fb8',
    bodyLight: '#9fd8ff',
    accent: '#bfe9ff',
  },
};

/** Fresh runtime state for one fighter; the world owns these objects. */
export function createFighterState(defId, x, facing) {
  const def = FIGHTER_DEFS[defId];
  return {
    defId,
    def,
    x,
    y: FLOOR_Y - def.height,
    vx: 0,
    vy: 0,
    facing, // 1 faces right, -1 faces left
    onGround: true,
    health: def.health,
    blocking: false,
    blockFlash: 0,
    attack: null, // { key, move, frame } while a move is running
    attackHasHit: false,
    hitstun: 0,
    hitFlash: 0,
    ko: false,
    feintDecoy: 0, // seconds of shimmer left behind by a feint
    feintX: 0, // x where the feint decoy stands
    roundsWon: 0,
    walkPhase: 0,
  };
}
