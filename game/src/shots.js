// Staged screenshot scenes (?shot=cover|block|ko|feint).
// Each scene sets the real world state directly — positions, health, an attack
// in progress, the alarm — then the renderer paints exactly one frame of it,
// so every screenshot is a genuine render of the game's own code.
import { STEP } from './config.js';
import { createWorld, stepWorld } from './world.js';
import {
  PHASE_FIGHT, PHASE_MATCH_END, PHASE_ROUND_END,
} from './rounds.js';

/** Put a fighter into a named attack at a given frame of its swing. */
function poseAttack(fighter, key, frame) {
  fighter.attack = { key, move: fighter.def.moves[key], frame };
  fighter.attackHasHit = false;
}

/** The cover: round 2, both fighters mid-swing, the alarm ringing, health low. */
function stageCover(world) {
  const [p1, p2] = world.fighters;
  p1.roundsWon = 1;
  p2.roundsWon = 0;
  p1.health = 62;
  p2.health = 71;
  p1.x = 430;
  p2.x = 760;
  p1.facing = 1;
  p2.facing = -1;
  poseAttack(p1, 'medium', 24); // Pedestal Slam, just gone live
  poseAttack(p2, 'medium', 11); // Shard Lunge, mid-flight
  world.alarm.active = true;
  world.alarm.secondsLeft = 1.0;
  world.alarm.x = p1.x + p1.def.width / 2;
  world.alarm.y = p1.y;
  world.alarm.bellSwing = 0.15;
  world.alarm.bellVelocity = 1;
  world.sparks.push({ x: 620, y: 470, life: 0.2, maxLife: 0.22, blocked: false });
  world.rounds.phase = PHASE_FIGHT;
  world.rounds.phaseTime = 5;
  world.rounds.roundNumber = 2;
  world.rounds.timeLeft = 41;
  world.rounds.banner = '';
}

/** The block: the Fox's lunge meets the Sentinel's guard, sparks flying. */
function stageBlock(world) {
  const [p1, p2] = world.fighters;
  p1.health = 84;
  p2.health = 66;
  p1.x = 460;
  p2.x = 700;
  p1.facing = 1;
  p2.facing = -1;
  p1.blocking = true;
  p1.blockFlash = 8;
  poseAttack(p2, 'medium', 10);
  world.sparks.push({ x: 640, y: 460, life: 0.2, maxLife: 0.22, blocked: true });
  world.rounds.phase = PHASE_FIGHT;
  world.rounds.phaseTime = 5;
  world.rounds.roundNumber = 1;
  world.rounds.timeLeft = 52;
  world.rounds.banner = '';
}

/** The K.O.: the Sentinel is down, the Fox stands over the round, K.O. banner up. */
function stageKo(world) {
  const [p1, p2] = world.fighters;
  p1.health = 0;
  p1.ko = true;
  p2.health = 38;
  p2.roundsWon = 1;
  p1.x = 500;
  p2.x = 700;
  p1.facing = 1;
  p2.facing = -1;
  poseAttack(p2, 'light', 7);
  world.rounds.phase = PHASE_ROUND_END;
  world.rounds.phaseTime = 0.4;
  world.rounds.roundNumber = 2;
  world.rounds.timeLeft = 23;
  world.rounds.banner = 'K.O.';
  world.rounds.bannerSub = 'Glass Fox takes the round';
  world.rounds.winnerIndex = 1;
}

/** The feint: the Fox hops back leaving a glass shimmer, the Sentinel's slam whiffs. */
function stageFeint(world) {
  const [p1, p2] = world.fighters;
  p1.health = 77;
  p2.health = 80;
  p1.x = 560;
  p2.x = 760;
  p1.facing = 1;
  p2.facing = -1;
  poseAttack(p1, 'medium', 26); // Slam recovering, arm out, hitting nothing
  poseAttack(p2, 'special', 8); // Mirror Feint mid-hop
  p2.feintDecoy = 0.5;
  p2.feintX = 668;
  world.rounds.phase = PHASE_FIGHT;
  world.rounds.phaseTime = 5;
  world.rounds.roundNumber = 3;
  world.rounds.timeLeft = 35;
  world.rounds.banner = '';
}

/**
 * Stage the named scene on a fresh world and return the world ready to paint.
 * Unknown names fall back to the cover.
 */
export function stageShot(name) {
  const world = createWorld();
  world.timeSeconds = 2.5;
  if (name === 'block') stageBlock(world);
  else if (name === 'ko') stageKo(world);
  else if (name === 'feint') stageFeint(world);
  else stageCover(world);
  return world;
}
