// Round flow: title, round intro, fight, K.O., round end, match winner.
// The world owns the fighters; this module owns the phase clock and the
// banners the renderer reads.
import { ROUND_TIME_SECONDS, ROUNDS_TO_WIN } from './config.js';

export const PHASE_TITLE = 'title';
export const PHASE_INTRO = 'intro';
export const PHASE_FIGHT = 'fight';
export const PHASE_ROUND_END = 'roundEnd';
export const PHASE_MATCH_END = 'matchEnd';

/** Seconds each banner phase lasts before the next phase begins. */
export const INTRO_SECONDS = 1.6;
export const ROUND_END_SECONDS = 2.2;
export const KO_FREEZE_SECONDS = 1.1;

/** Fresh round state for a new match. */
export function createRounds() {
  return {
    phase: PHASE_TITLE,
    phaseTime: 0,
    roundNumber: 1,
    timeLeft: ROUND_TIME_SECONDS,
    banner: '',
    bannerSub: '',
    winnerIndex: -1,
    koShown: false,
  };
}

/** Start the match: round 1 intro. */
export function startMatch(rounds) {
  rounds.phase = PHASE_INTRO;
  rounds.phaseTime = 0;
  rounds.roundNumber = 1;
  rounds.timeLeft = ROUND_TIME_SECONDS;
  rounds.banner = 'ROUND 1';
  rounds.bannerSub = 'Museum After Hours';
  rounds.winnerIndex = -1;
  rounds.koShown = false;
}

/** Begin the next round after a round was won. */
export function startNextRound(rounds) {
  rounds.phase = PHASE_INTRO;
  rounds.phaseTime = 0;
  rounds.roundNumber += 1;
  rounds.timeLeft = ROUND_TIME_SECONDS;
  rounds.banner = `ROUND ${rounds.roundNumber}`;
  rounds.bannerSub = 'FIGHT!';
  rounds.koShown = false;
}

/**
 * Advance the phase clock. Returns 'fight' when the intro ends and the round
 * should start, 'next' when a round-end banner has run its course, and
 * '' otherwise. The world calls this every step.
 */
export function updateRounds(rounds, dt) {
  rounds.phaseTime += dt;
  if (rounds.phase === PHASE_INTRO && rounds.phaseTime >= INTRO_SECONDS) {
    rounds.phase = PHASE_FIGHT;
    rounds.phaseTime = 0;
    rounds.banner = 'FIGHT!';
    rounds.bannerSub = '';
    return 'fight';
  }
  if (rounds.phase === PHASE_ROUND_END && rounds.phaseTime >= ROUND_END_SECONDS) {
    return 'next';
  }
  return '';
}

/** The round is over by K.O.: show the banner and freeze the loser. */
export function declareKo(rounds, winnerIndex) {
  rounds.phase = PHASE_ROUND_END;
  rounds.phaseTime = 0;
  rounds.banner = 'K.O.';
  rounds.bannerSub = winnerIndex === 0 ? 'Bronze Sentinel takes the round' : 'Glass Fox takes the round';
  rounds.winnerIndex = winnerIndex;
  rounds.koShown = true;
}

/** The round is over on time: the healthier fighter takes it. */
export function declareTimeUp(rounds, winnerIndex) {
  rounds.phase = PHASE_ROUND_END;
  rounds.phaseTime = 0;
  rounds.banner = 'TIME UP';
  rounds.bannerSub = winnerIndex === 0 ? 'Bronze Sentinel takes the round' : 'Glass Fox takes the round';
  rounds.winnerIndex = winnerIndex;
}

/** The match is over: one fighter has taken the required rounds. */
export function declareMatchWinner(rounds, winnerIndex) {
  rounds.phase = PHASE_MATCH_END;
  rounds.phaseTime = 0;
  rounds.banner = 'WINNER';
  rounds.bannerSub = winnerIndex === 0 ? 'BRONZE SENTINEL' : 'GLASS FOX';
  rounds.winnerIndex = winnerIndex;
}

/** True when the match winner has been decided by rounds won. */
export function matchWinnerIndex(fighters) {
  for (let i = 0; i < fighters.length; i += 1) {
    if (fighters[i].roundsWon >= ROUNDS_TO_WIN) return i;
  }
  return -1;
}
