// Keyboard input for two players on one keyboard.
// Held keys are read every frame; attack keys fire once per press (edge-triggered).
import { P1_KEYS, P2_KEYS } from './config.js';

/** The action names a fighter can take in one frame. */
export const ACTION_LEFT = 'left';
export const ACTION_RIGHT = 'right';
export const ACTION_JUMP = 'jump';
export const ACTION_BLOCK = 'block';
export const ACTION_LIGHT = 'light';
export const ACTION_MEDIUM = 'medium';
export const ACTION_SPECIAL = 'special';
export const ACTION_CONFIRM = 'confirm';

/** Fresh input state: which physical keys are down, and which edges fired. */
export function createInput() {
  const state = {
    held: new Set(),
    pressed: new Set(),
    confirmPressed: false,
    anyKeyPressed: false,
  };
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    state.held.add(event.code);
    state.pressed.add(event.code);
    if (event.code === 'Enter' || event.code === 'Space') state.confirmPressed = true;
    state.anyKeyPressed = true;
    // Keep arrows and space from scrolling the page while playing.
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    state.held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    state.held.clear();
  });
  return state;
}

/** Read one player's held/pressed actions from the key map, then clear edges. */
export function readPlayerActions(input, keyMap) {
  const actions = {
    left: input.held.has(keyMap.left),
    right: input.held.has(keyMap.right),
    jump: input.pressed.has(keyMap.jump),
    block: input.held.has(keyMap.block),
    light: input.pressed.has(keyMap.light),
    medium: input.pressed.has(keyMap.medium),
    special: input.pressed.has(keyMap.special),
  };
  return actions;
}

/** Clear the once-per-press edges after a frame has consumed them. */
export function clearPressedEdges(input) {
  input.pressed.clear();
  input.confirmPressed = false;
  input.anyKeyPressed = false;
}

/** The two players' key maps, in player order. */
export const PLAYER_KEY_MAPS = [P1_KEYS, P2_KEYS];
