// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps, and the renderer paints what is there. The game moves between
// title, intro, fight, round end and match end.
// ?shot=cover|block|ko|feint stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
import { STEP, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { createWorld, stepWorld, beginMatch, backToTitle } from './world.js';
import {
  createInput, readPlayerActions, clearPressedEdges, PLAYER_KEY_MAPS,
} from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { resumeAudio } from './audio.js';
import { PHASE_MATCH_END, PHASE_TITLE } from './rounds.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;
const renderer = createRenderer(canvas);

/** Paint a staged scene twice, then signal the screenshot is ready. */
function runShot(name) {
  const world = stageShot(name);
  let painted = 0;
  function paint() {
    renderer.draw(world);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

if (shot) {
  runShot(shot);
} else {
  runGame();
}

/** The live game loop. */
function runGame() {
  const world = createWorld();
  const input = createInput();
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += elapsed;

    const p1Actions = readPlayerActions(input, PLAYER_KEY_MAPS[0]);
    const p2Actions = readPlayerActions(input, PLAYER_KEY_MAPS[1]);
    const confirm = input.confirmPressed;
    if (input.anyKeyPressed) resumeAudio();

    // Title and match-end screens wait for Enter.
    if (confirm && (world.rounds.phase === PHASE_TITLE || world.rounds.phase === PHASE_MATCH_END)) {
      if (world.rounds.phase === PHASE_MATCH_END) backToTitle(world);
      beginMatch(world);
    }

    while (accumulator >= STEP) {
      stepWorld(world, [p1Actions, p2Actions]);
      accumulator -= STEP;
    }
    clearPressedEdges(input);
    renderer.draw(world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
