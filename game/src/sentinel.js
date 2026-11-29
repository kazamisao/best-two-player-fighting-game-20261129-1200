// Drawing the Bronze Sentinel: a massive bronze statue, wide and tall,
// with a plinth-like torso, heavy slab arms and a helm crest.
// Drawn entirely in code; no image asset is loaded.
import { FLOOR_Y } from './config.js';

/** Draw the Sentinel standing at its state position, facing state.facing. */
export function drawSentinel(ctx, state, timeSeconds) {
  const def = state.def;
  const w = def.width;
  const h = def.height;
  const x = state.x;
  const y = state.y;
  const dir = state.facing;
  const flash = state.hitFlash > 0;
  const body = flash ? '#ffffff' : def.bodyColor;
  const dark = flash ? '#e8e8e8' : def.bodyDark;
  const light = flash ? '#ffffff' : def.bodyLight;

  // Attack pose: the arm swings out in proportion to the move's progress.
  let armSwing = 0;
  let crouch = 0;
  let lean = 0;
  if (state.attack) {
    const move = state.attack.move;
    const total = move.startup + move.active + move.recovery;
    const progress = state.attack.frame / total;
    if (state.attack.frame < move.startup) {
      armSwing = -0.9 * (state.attack.frame / move.startup);
      lean = -0.08;
    } else if (state.attack.frame < move.startup + move.active) {
      armSwing = 1.0;
      lean = 0.12;
    } else {
      armSwing = 1.0 - 0.8 * ((state.attack.frame - move.startup - move.active) / move.recovery);
      lean = 0.05;
    }
    if (state.attack.key === 'special') crouch = 26;
  }
  if (state.ko) {
    drawFallenSentinel(ctx, x, y, w, h, body, dark, light, dir);
    return;
  }

  const walkBob = state.onGround && Math.abs(state.vx) > 10 ? Math.sin(state.walkPhase) * 3 : 0;
  const top = y + crouch - walkBob;
  ctx.save();
  ctx.translate(x + w / 2, top + h);
  ctx.scale(dir, 1);
  ctx.rotate(lean);

  // Plinth base the statue stands on.
  ctx.fillStyle = dark;
  ctx.fillRect(-w * 0.52, -14, w * 1.04, 14);
  ctx.fillStyle = light;
  ctx.fillRect(-w * 0.52, -14, w * 1.04, 4);

  // Legs: two thick bronze columns.
  ctx.fillStyle = body;
  ctx.fillRect(-w * 0.38, -86, w * 0.26, 74);
  ctx.fillRect(w * 0.12, -86, w * 0.26, 74);
  ctx.fillStyle = dark;
  ctx.fillRect(-w * 0.38, -86, w * 0.26, 8);
  ctx.fillRect(w * 0.12, -86, w * 0.26, 8);

  // Torso: broad slab chest with a belt line and rivets.
  ctx.fillStyle = body;
  ctx.fillRect(-w * 0.48, -168, w * 0.96, 86);
  ctx.fillStyle = light;
  ctx.fillRect(-w * 0.48, -168, w * 0.96, 10);
  ctx.fillStyle = dark;
  ctx.fillRect(-w * 0.48, -96, w * 0.96, 10);
  ctx.fillStyle = def.accent;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.arc(i * w * 0.28, -128, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head: helm with a crest and glowing slit eyes.
  ctx.fillStyle = body;
  ctx.fillRect(-w * 0.30, -206, w * 0.60, 42);
  ctx.fillStyle = light;
  ctx.fillRect(-w * 0.30, -206, w * 0.60, 8);
  // Crest ridge.
  ctx.fillStyle = def.accent;
  ctx.beginPath();
  ctx.moveTo(-w * 0.22, -206);
  ctx.lineTo(0, -224);
  ctx.lineTo(w * 0.22, -206);
  ctx.closePath();
  ctx.fill();
  // Eye slit.
  ctx.fillStyle = flash ? '#ffffff' : '#ffe9a8';
  ctx.fillRect(w * 0.02, -192, w * 0.24, 5);

  // Back arm, tucked.
  ctx.fillStyle = dark;
  ctx.fillRect(-w * 0.62, -158, w * 0.18, 76);

  // Front arm: a heavy slab fist that swings with the attack.
  ctx.save();
  ctx.translate(w * 0.34, -150);
  ctx.rotate(armSwing * 0.9);
  ctx.fillStyle = body;
  ctx.fillRect(-4, -8, w * 0.62, 22);
  ctx.fillStyle = light;
  ctx.fillRect(w * 0.62 - 26, -12, 26, 30);
  ctx.fillStyle = dark;
  ctx.fillRect(w * 0.62 - 26, 14, 26, 4);
  ctx.restore();

  ctx.restore();

  // Block guard: a bronze shimmer arc in front when blocking.
  if (state.blocking) drawBlockGuard(ctx, x, y, w, h, dir, '#ffd27a');
}

/** The Sentinel lying flat after a K.O., helm crest still catching the light. */
function drawFallenSentinel(ctx, x, y, w, h, body, dark, light, dir) {
  ctx.save();
  ctx.translate(x + w / 2, FLOOR_Y - 16);
  ctx.scale(dir, 1);
  ctx.fillStyle = dark;
  ctx.fillRect(-h * 0.55, -18, h * 1.05, 18);
  ctx.fillStyle = body;
  ctx.fillRect(-h * 0.5, -52, h * 0.95, 36);
  ctx.fillStyle = light;
  ctx.fillRect(-h * 0.5, -52, h * 0.95, 8);
  // Helm at the far end, crest up.
  ctx.fillStyle = body;
  ctx.fillRect(h * 0.42, -58, 44, 34);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(h * 0.42 + 8, -48, 22, 5);
  ctx.restore();
}

/** Shared block-guard arc; also used by the Fox's draw file. */
export function drawBlockGuard(ctx, x, y, w, h, dir, color) {
  ctx.save();
  ctx.globalAlpha = 0.4;
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath();
  const cx = dir === 1 ? x + w + 10 : x - 10;
  ctx.arc(cx, y + h * 0.45, h * 0.32, -Math.PI / 2.4, Math.PI / 2.4);
  ctx.stroke();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, y + h * 0.45, h * 0.32, -Math.PI / 2.4, Math.PI / 2.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
