// The fight itself: movement, jumping, blocking, attacks, hit detection,
// hitstop, knockback, damage, K.O. and round transitions.
// One fixed step advances the world by STEP seconds; the renderer only reads.
import {
  ARENA_LEFT, ARENA_RIGHT, FLOOR_Y, GRAVITY, STEP,
} from './config.js';
import { createFighterState, FEINT_DECOY_SECONDS, FEINT_RETREAT_SPEED } from './fighters.js';
import { createAlarm, ringAlarm, updateAlarm } from './alarm.js';
import {
  createRounds, declareKo, declareMatchWinner, declareTimeUp,
  matchWinnerIndex, PHASE_FIGHT, PHASE_INTRO, PHASE_MATCH_END,
  PHASE_ROUND_END, PHASE_TITLE, startMatch, startNextRound, updateRounds,
} from './rounds.js';
import { playBell, playBlock, playFeint, playHit, playKo, playRoundStart } from './audio.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_BLOCKED = 2;
export const EVENT_KO = 4;

/** Fresh world: two fighters facing each other in the hall. */
export function createWorld() {
  return {
    fighters: [
      createFighterState('sentinel', 360, 1),
      createFighterState('fox', 846, -1),
    ],
    alarm: createAlarm(),
    rounds: createRounds(),
    hitstop: 0,
    sparks: [],
    timeSeconds: 0,
    shake: 0,
  };
}

/** Put both fighters back at their marks with full health for a new round. */
export function resetFightersForRound(world) {
  const [a, b] = world.fighters;
  const freshA = createFighterState('sentinel', 360, 1);
  const freshB = createFighterState('fox', 846, -1);
  freshA.roundsWon = a.roundsWon;
  freshB.roundsWon = b.roundsWon;
  world.fighters[0] = freshA;
  world.fighters[1] = freshB;
  world.hitstop = 0;
  world.sparks = [];
}

/** The attack hitbox of a fighter mid-swing, in world coordinates. */
export function attackHitbox(fighter) {
  if (!fighter.attack) return null;
  const move = fighter.attack.move;
  if (move.feint) return null;
  const frame = fighter.attack.frame;
  if (frame < move.startup || frame >= move.startup + move.active) return null;
  const reach = fighter.facing === 1
    ? { x: fighter.x + fighter.def.width / 2, w: move.range }
    : { x: fighter.x + fighter.def.width / 2 - move.range, w: move.range };
  return {
    x: reach.x,
    y: fighter.y + fighter.def.height - move.height - 10,
    w: reach.w,
    h: move.height,
  };
}

/** Do two axis-aligned boxes overlap? */
function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

/** The body box of a fighter. */
function bodyBox(fighter) {
  return { x: fighter.x, y: fighter.y, w: fighter.def.width, h: fighter.def.height };
}

/** Start an attack if the fighter is free to act. */
function tryAttack(fighter, key) {
  if (fighter.attack || fighter.hitstun > 0 || fighter.ko) return;
  const move = fighter.def.moves[key];
  if (!move) return;
  fighter.attack = { key, move, frame: 0 };
  fighter.attackHasHit = false;
  fighter.blocking = false;
  if (move.feint) {
    fighter.feintDecoy = FEINT_DECOY_SECONDS;
    fighter.feintX = fighter.x;
    playFeint();
  }
  if (move.ringsAlarm) {
    // The bell is struck when the heavy swing starts.
    fighter.pendingAlarm = true;
  }
}

/** Advance one fighter's attack clock; returns the move that just ended, if any. */
function advanceAttack(fighter) {
  if (!fighter.attack) return null;
  fighter.attack.frame += 1;
  const move = fighter.attack.move;
  const total = move.startup + move.active + move.recovery;
  if (fighter.attack.frame >= total) {
    const ended = fighter.attack;
    fighter.attack = null;
    return ended;
  }
  return null;
}

/** Apply a landed hit to the victim: damage, block, knockback, sparks, hitstop. */
function landHit(world, attacker, victim, move) {
  const blocked = victim.blocking && victim.onGround && victim.facing !== attacker.facing;
  const damage = blocked ? move.chip : move.damage;
  victim.health = Math.max(0, victim.health - damage);
  victim.hitFlash = 6;
  victim.blockFlash = blocked ? 8 : 0;
  const dir = attacker.facing;
  victim.vx = dir * move.knockback * (blocked ? 0.4 : 1);
  if (!blocked) victim.hitstun = move.damage >= 14 ? 16 : 10;
  else victim.hitstun = 5;
  world.hitstop = move.hitstop;
  world.shake = move.damage >= 14 ? 7 : 3;
  const sparkX = attacker.facing === 1
    ? victim.x + 6 : victim.x + victim.def.width - 6;
  world.sparks.push({
    x: sparkX,
    y: victim.y + victim.def.height * 0.45,
    life: 0.22,
    maxLife: 0.22,
    blocked,
  });
  if (blocked) playBlock();
  else playHit(move.damage >= 14);
  return blocked ? EVENT_BLOCKED : EVENT_HIT;
}

/** Step one fighter: input, gravity, floor, facing, attack clock. */
function stepFighter(world, fighter, foe, actions) {
  if (fighter.ko) return;
  fighter.hitFlash = Math.max(0, fighter.hitFlash - 1);
  fighter.blockFlash = Math.max(0, fighter.blockFlash - 1);
  fighter.feintDecoy = Math.max(0, fighter.feintDecoy - STEP);
  if (fighter.hitstun > 0) {
    fighter.hitstun -= 1;
    fighter.attack = null;
    fighter.pendingAlarm = false;
  }

  // Face the foe whenever free.
  if (!fighter.attack && fighter.hitstun === 0) {
    fighter.facing = foe.x + foe.def.width / 2 >= fighter.x + fighter.def.width / 2 ? 1 : -1;
  }

  // Blocking: hold the key on the ground while free.
  fighter.blocking = Boolean(actions.block && fighter.onGround && !fighter.attack && fighter.hitstun === 0);

  // Attacks fire on press.
  if (actions.light) tryAttack(fighter, 'light');
  else if (actions.medium) tryAttack(fighter, 'medium');
  else if (actions.special) tryAttack(fighter, 'special');

  // Movement: none while attacking, in hitstun or blocking.
  let moveSpeed = 0;
  if (!fighter.attack && fighter.hitstun === 0 && !fighter.blocking) {
    if (actions.left) moveSpeed -= fighter.def.walkSpeed;
    if (actions.right) moveSpeed += fighter.def.walkSpeed;
  }
  // A feint hops the Fox backwards; a lunge carries a medium forward.
  if (fighter.attack) {
    const move = fighter.attack.move;
    if (move.feint) moveSpeed = -fighter.facing * FEINT_RETREAT_SPEED;
    else if (move.lunge) moveSpeed = fighter.facing * move.lunge;
  }
  fighter.vx = moveSpeed;
  if (Math.abs(moveSpeed) > 10) fighter.walkPhase += STEP * 10;

  // Jump.
  if (actions.jump && fighter.onGround && !fighter.attack && fighter.hitstun === 0 && !fighter.blocking) {
    fighter.vy = -fighter.def.jumpSpeed;
    fighter.onGround = false;
  }

  // Gravity and floor.
  fighter.vy += GRAVITY * STEP;
  fighter.x += fighter.vx * STEP;
  fighter.y += fighter.vy * STEP;
  if (fighter.y + fighter.def.height >= FLOOR_Y) {
    fighter.y = FLOOR_Y - fighter.def.height;
    fighter.vy = 0;
    fighter.onGround = true;
  }
  fighter.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT - fighter.def.width, fighter.x));

  // Ring the bell once, at the first active frame of a heavy swing.
  if (fighter.pendingAlarm && fighter.attack
    && fighter.attack.frame >= fighter.attack.move.startup) {
    fighter.pendingAlarm = false;
    ringAlarm(world.alarm, fighter.x + fighter.def.width / 2, fighter.y);
    playBell();
  }
  advanceAttack(fighter);
}

/** Keep the fighters from standing inside each other. */
function separateFighters(a, b) {
  const overlap = Math.min(a.x + a.def.width, b.x + b.def.width)
    - Math.max(a.x, b.x);
  if (overlap <= 0) return;
  const push = overlap / 2 + 1;
  if (a.x < b.x) {
    a.x = Math.max(ARENA_LEFT, a.x - push);
    b.x = Math.min(ARENA_RIGHT - b.def.width, b.x + push);
  } else {
    b.x = Math.max(ARENA_LEFT, b.x - push);
    a.x = Math.min(ARENA_RIGHT - a.def.width, a.x + push);
  }
}

/**
 * Advance the world one fixed step. `actions` is [p1Actions, p2Actions].
 * Returns an event bitmask (EVENT_HIT, EVENT_BLOCKED, EVENT_KO).
 */
export function stepWorld(world, actions) {
  world.timeSeconds += STEP;
  updateAlarm(world.alarm, STEP);
  for (const spark of world.sparks) spark.life -= STEP;
  world.sparks = world.sparks.filter((s) => s.life > 0);
  world.shake = Math.max(0, world.shake - STEP * 30);

  const rounds = world.rounds;
  if (rounds.phase === PHASE_TITLE) return EVENT_NONE;

  // Hitstop freezes the fighters but not the clock.
  if (world.hitstop > 0) {
    world.hitstop -= 1;
    return EVENT_NONE;
  }

  const phaseEvent = updateRounds(rounds, STEP);
  if (phaseEvent === 'fight') playRoundStart();
  if (phaseEvent === 'next') {
    const winner = matchWinnerIndex(world.fighters);
    if (winner >= 0) {
      declareMatchWinner(rounds, winner);
    } else {
      resetFightersForRound(world);
      startNextRound(rounds);
    }
    return EVENT_NONE;
  }
  if (rounds.phase !== PHASE_FIGHT) return EVENT_NONE;

  // Round timer.
  rounds.timeLeft -= STEP;
  if (rounds.timeLeft <= 0) {
    rounds.timeLeft = 0;
    const [a, b] = world.fighters;
    const winner = a.health === b.health ? 0 : (a.health > b.health ? 0 : 1);
    world.fighters[winner].roundsWon += 1;
    declareTimeUp(rounds, winner);
    return EVENT_NONE;
  }

  const [p1, p2] = world.fighters;
  stepFighter(world, p1, p2, actions[0]);
  stepFighter(world, p2, p1, actions[1]);
  separateFighters(p1, p2);

  // Hit detection: each attacker's live hitbox against the foe's body.
  let events = EVENT_NONE;
  for (const [attacker, victim] of [[p1, p2], [p2, p1]]) {
    const box = attackHitbox(attacker);
    if (!box || attacker.attackHasHit) continue;
    if (boxesOverlap(box, bodyBox(victim))) {
      attacker.attackHasHit = true;
      events |= landHit(world, attacker, victim, attacker.attack.move);
      if (victim.health <= 0) {
        victim.ko = true;
        victim.health = 0;
        const winnerIndex = attacker === p1 ? 0 : 1;
        world.fighters[winnerIndex].roundsWon += 1;
        declareKo(rounds, winnerIndex);
        playKo();
        events |= EVENT_KO;
      }
    }
  }
  return events;
}

/** Start a match from the title screen. */
export function beginMatch(world) {
  world.fighters[0].roundsWon = 0;
  world.fighters[1].roundsWon = 0;
  resetFightersForRound(world);
  startMatch(world.rounds);
}

/** Back to the title screen after a match ends. */
export function backToTitle(world) {
  world.rounds.phase = PHASE_TITLE;
  world.rounds.phaseTime = 0;
  resetFightersForRound(world);
  world.fighters[0].roundsWon = 0;
  world.fighters[1].roundsWon = 0;
}
