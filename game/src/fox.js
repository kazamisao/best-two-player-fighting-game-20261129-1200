// Drawing the Glass Fox: a slim blue glass fox, small and quick,
// with a pointed snout, tall ears, a long tail and a translucent body.
// Drawn entirely in code; no image asset is loaded.
import { drawBlockGuard } from './sentinel.js';

/** Draw the Fox standing at its state position, facing state.facing. */
export function drawFox(ctx, state, timeSeconds) {
  const def = state.def;
  const w = def.width;
  const h = def.height;
  const x = state.x;
  const y = state.y;
  const dir = state.facing;
  const flash = state.hitFlash > 0;
  const body = flash ? '#ffffff' : def.bodyColor;
  const dark = flash ? '#dfe9ff' : def.bodyDark;
  const light = flash ? '#ffffff' : def.bodyLight;

  // Attack pose: the snout lunges and the tail sweeps; a feint hops back.
  let lunge = 0;
  let crouch = 0;
  let hop = 0;
  if (state.attack) {
    const move = state.attack.move;
    const total = move.startup + move.active + move.recovery;
    const progress = state.attack.frame / total;
    if (move.feint) {
      hop = -14 * Math.sin(Math.PI * Math.min(1, progress));
      crouch = 6;
    } else if (state.attack.frame < move.startup) {
      lunge = -8 * (state.attack.frame / move.startup);
      crouch = 8;
    } else if (state.attack.frame < move.startup + move.active) {
      lunge = 22;
    } else {
      lunge = 22 * (1 - (state.attack.frame - move.startup - move.active) / move.recovery);
    }
  }
  if (state.ko) {
    drawFallenFox(ctx, x, y, w, h, body, dark, light, dir);
    return;
  }

  const runBob = state.onGround && Math.abs(state.vx) > 10 ? Math.abs(Math.sin(state.walkPhase)) * 4 : 0;
  const top = y + crouch - runBob + hop;
  ctx.save();
  ctx.translate(x + w / 2, top + h);
  ctx.scale(dir, 1);

  // Tail: a long glass plume sweeping behind, shimmering with the clock.
  const tailWave = Math.sin(timeSeconds * 3 + x * 0.01) * 6;
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-w * 0.30, -h * 0.42);
  ctx.quadraticCurveTo(-w * 1.05, -h * 0.55 + tailWave, -w * 1.15, -h * 0.18 + tailWave);
  ctx.quadraticCurveTo(-w * 0.85, -h * 0.05, -w * 0.28, -h * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.moveTo(-w * 0.95, -h * 0.45 + tailWave);
  ctx.quadraticCurveTo(-w * 1.12, -h * 0.30 + tailWave, -w * 1.05, -h * 0.16 + tailWave);
  ctx.quadraticCurveTo(-w * 0.85, -h * 0.28, -w * 0.72, -h * 0.38);
  ctx.closePath();
  ctx.fill();

  // Back legs, tucked low.
  ctx.fillStyle = dark;
  ctx.fillRect(-w * 0.30, -h * 0.30, w * 0.16, h * 0.30);
  // Front legs, long and thin.
  ctx.fillStyle = body;
  ctx.fillRect(w * 0.02, -h * 0.34, w * 0.12, h * 0.34);
  ctx.fillRect(w * 0.22, -h * 0.34, w * 0.12, h * 0.34);

  // Body: a slim glass wedge, lighter along the back.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-w * 0.42, -h * 0.30);
  ctx.lineTo(w * 0.30, -h * 0.52);
  ctx.lineTo(w * 0.42, -h * 0.30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.moveTo(-w * 0.30, -h * 0.34);
  ctx.lineTo(w * 0.28, -h * 0.50);
  ctx.lineTo(w * 0.34, -h * 0.40);
  ctx.lineTo(-w * 0.20, -h * 0.30);
  ctx.closePath();
  ctx.fill();

  // Head: pointed snout lunging forward, tall ears, bright eye.
  ctx.save();
  ctx.translate(w * 0.30 + lunge, -h * 0.52);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-w * 0.10, -h * 0.10);
  ctx.lineTo(w * 0.52, -h * 0.02);
  ctx.lineTo(-w * 0.06, h * 0.10);
  ctx.closePath();
  ctx.fill();
  // Ears.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-w * 0.16, -h * 0.10);
  ctx.lineTo(-w * 0.08, -h * 0.34);
  ctx.lineTo(w * 0.06, -h * 0.10);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(w * 0.04, -h * 0.10);
  ctx.lineTo(w * 0.16, -h * 0.32);
  ctx.lineTo(w * 0.28, -h * 0.08);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.moveTo(-w * 0.10, -h * 0.12);
  ctx.lineTo(-w * 0.06, -h * 0.26);
  ctx.lineTo(w * 0.02, -h * 0.12);
  ctx.closePath();
  ctx.fill();
  // Eye: a bright slit.
  ctx.fillStyle = flash ? '#ffffff' : '#eaf7ff';
  ctx.beginPath();
  ctx.arc(w * 0.16, -h * 0.03, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // Nose tip.
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(w * 0.50, -h * 0.02, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();

  // The feint decoy: a thin glass outline standing where the Fox was.
  if (state.feintDecoy > 0) {
    const alpha = Math.min(0.45, state.feintDecoy);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = def.bodyLight;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(state.feintX + w / 2, y + h * 0.5, w * 0.7, h * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Block guard: a blue glass shimmer arc in front when blocking.
  if (state.blocking) drawBlockGuard(ctx, x, y, w, h, dir, '#9fd8ff');
}

/** The Fox lying flat after a K.O., tail curled around it. */
function drawFallenFox(ctx, x, y, w, h, body, dark, light, dir) {
  ctx.save();
  ctx.translate(x + w / 2, y + h - 10);
  ctx.scale(dir, 1);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -12, w * 0.85, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.ellipse(w * 0.55, -14, 14, 8, 0.4, 0, Math.PI * 2);
  ctx.fill();
  // Ear poking up from the heap.
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(w * 0.55, -20);
  ctx.lineTo(w * 0.62, -38);
  ctx.lineTo(w * 0.72, -20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
