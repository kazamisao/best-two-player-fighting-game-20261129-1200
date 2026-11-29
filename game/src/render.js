// Painting the game: the hall, the fighters, hit sparks, the HUD
// (health bars, names, round pips, timer, banners) and the title screen.
import { FLOOR_Y, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { drawSentinel } from './sentinel.js';
import { drawFox } from './fox.js';
import { drawStage } from './stage.js';
import { drawAlarmMarker } from './alarm.js';
import {
  PHASE_FIGHT, PHASE_INTRO, PHASE_MATCH_END, PHASE_ROUND_END, PHASE_TITLE,
} from './rounds.js';

export const SCREEN_TITLE = PHASE_TITLE;
export const SCREEN_PLAY = PHASE_FIGHT;

/** Create a renderer bound to a canvas. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    /** Paint one frame of the world in its current phase. */
    draw(world) {
      const rounds = world.rounds;
      ctx.save();
      if (world.shake > 0.5) {
        ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
      }
      drawStage(ctx, world.timeSeconds, world.alarm.bellSwing, world.alarm.active);
      drawAlarmMarker(ctx, world.alarm, world.timeSeconds);
      for (const fighter of world.fighters) {
        if (fighter.defId === 'sentinel') drawSentinel(ctx, fighter, world.timeSeconds);
        else drawFox(ctx, fighter, world.timeSeconds);
      }
      drawSparks(ctx, world);
      if (rounds.phase !== PHASE_TITLE) drawHud(ctx, world);
      if (rounds.phase === PHASE_TITLE) drawTitle(ctx, world);
      if (rounds.phase === PHASE_INTRO || rounds.phase === PHASE_FIGHT) {
        // During the fight the FIGHT! banner only flashes briefly at the start.
        if (rounds.phase === PHASE_INTRO || rounds.phaseTime < 0.9) {
          drawBanner(ctx, rounds.banner, rounds.bannerSub, rounds.phase === PHASE_INTRO);
        }
      }
      if (rounds.phase === PHASE_ROUND_END) drawBanner(ctx, rounds.banner, rounds.bannerSub, false);
      if (rounds.phase === PHASE_MATCH_END) {
        drawBanner(ctx, rounds.banner, rounds.bannerSub, false);
        drawMatchFooter(ctx);
      }
      ctx.restore();
    },
  };
}

/** Hit sparks: a bright star burst, red-tinted when the hit was blocked. */
function drawSparks(ctx, world) {
  for (const spark of world.sparks) {
    const t = spark.life / spark.maxLife;
    const radius = 8 + (1 - t) * 26;
    ctx.save();
    ctx.globalAlpha = Math.min(1, t * 1.6);
    ctx.strokeStyle = spark.blocked ? '#ff5a3c' : '#ffe9a8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const angle = (i * Math.PI) / 4 + world.timeSeconds;
      const r = i % 2 === 0 ? radius : radius * 0.45;
      const x = spark.x + Math.cos(angle) * r;
      const y = spark.y + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = spark.blocked ? '#ff8a6b' : '#fff6c9';
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, 6 * t + 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** The HUD: two big health bars, fighter names, round pips and the timer. */
function drawHud(ctx, world) {
  const [p1, p2] = world.fighters;
  const rounds = world.rounds;
  const barW = 480;
  const barH = 26;
  const y = 24;

  drawHealthBar(ctx, 40, y, barW, barH, p1, true);
  drawHealthBar(ctx, VIEW_WIDTH - 40 - barW, y, barW, barH, p2, false);

  // Timer in the middle.
  ctx.fillStyle = '#0c0f16';
  ctx.fillRect(VIEW_WIDTH / 2 - 46, y - 4, 92, 40);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.strokeRect(VIEW_WIDTH / 2 - 46, y - 4, 92, 40);
  ctx.fillStyle = '#f5ecd7';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(Math.ceil(rounds.timeLeft)), VIEW_WIDTH / 2, y + 16);

  // Round pips under each bar, at the inner end so they never touch the names.
  drawRoundPips(ctx, 40 + barW - 44, y + barH + 12, p1.roundsWon, true);
  drawRoundPips(ctx, VIEW_WIDTH - 40 - barW + 44, y + barH + 12, p2.roundsWon, false);

  // Round label under the timer.
  ctx.fillStyle = '#c9a227';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`ROUND ${rounds.roundNumber}`, VIEW_WIDTH / 2, y + barH + 22);
}

/** One health bar with the fighter's name above it. */
function drawHealthBar(ctx, x, y, w, h, fighter, leftAligned) {
  ctx.fillStyle = 'rgba(12, 15, 22, 0.85)';
  ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  ctx.fillStyle = '#3a1512';
  ctx.fillRect(x, y, w, h);
  const frac = Math.max(0, fighter.health / fighter.def.health);
  const fillW = Math.floor(w * frac);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  if (fighter.defId === 'sentinel') {
    grad.addColorStop(0, '#e0a558');
    grad.addColorStop(1, '#b07a3a');
  } else {
    grad.addColorStop(0, '#9fd8ff');
    grad.addColorStop(1, '#3fa7e8');
  }
  if (leftAligned) ctx.fillStyle = grad;
  else ctx.fillStyle = grad;
  if (fillW > 0) {
    if (leftAligned) ctx.fillRect(x, y, fillW, h);
    else ctx.fillRect(x + w - fillW, y, fillW, h);
  }
  // Damage ghost: the pale trail left behind as health falls.
  ctx.fillStyle = 'rgba(245, 236, 215, 0.35)';
  if (leftAligned) ctx.fillRect(x + fillW, y, w - fillW, h);
  else ctx.fillRect(x, y, w - fillW, h);
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#f5ecd7';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = leftAligned ? 'left' : 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(fighter.def.name, leftAligned ? x : x + w, y + h + 24);
  ctx.fillStyle = '#c9a227';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(`${fighter.health} HP`, leftAligned ? x : x + w, y - 8);
}

/** Two round pips: filled gold for each round won. */
function drawRoundPips(ctx, x, y, won, leftAligned) {
  for (let i = 0; i < 2; i += 1) {
    const px = leftAligned ? x + i * 26 : x - i * 26 - 18;
    ctx.beginPath();
    ctx.arc(px + 9, y + 9, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < won ? '#c9a227' : 'rgba(245, 236, 215, 0.25)';
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

/** A big centre banner: ROUND 1, FIGHT!, K.O., TIME UP, WINNER. */
function drawBanner(ctx, text, sub, isIntro) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(12, 15, 22, 0.55)';
  ctx.fillRect(0, 250, VIEW_WIDTH, 110);
  ctx.fillStyle = isIntro ? '#f5ecd7' : '#ff5a3c';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 12;
  ctx.fillText(text, VIEW_WIDTH / 2, 300);
  ctx.shadowBlur = 0;
  if (sub) {
    ctx.fillStyle = '#c9a227';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText(sub, VIEW_WIDTH / 2, 340);
  }
  ctx.restore();
}

/** The title screen: name, premise, controls and the start prompt. */
function drawTitle(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 15, 22, 0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c9a227';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('THE GALLERY IS CLOSED. THE FIGHT IS NOT.', VIEW_WIDTH / 2, 150);
  ctx.fillStyle = '#f5ecd7';
  ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText('MUSEUM', VIEW_WIDTH / 2, 235);
  ctx.fillText('AFTER HOURS', VIEW_WIDTH / 2, 310);
  ctx.fillStyle = '#9fd8ff';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Bronze Sentinel  vs  Glass Fox — best of three rounds', VIEW_WIDTH / 2, 360);
  ctx.fillStyle = '#f5ecd7';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('P1 — A/D move · W jump · S block · F jab · G slam · H sweep', VIEW_WIDTH / 2, 420);
  ctx.fillText('P2 — ←/→ move · ↑ jump · ↓ block · , nick · . lunge · / feint', VIEW_WIDTH / 2, 448);
  ctx.fillStyle = '#ff8a6b';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Heavy swings ring the alarm bell — the red mark gives you away.', VIEW_WIDTH / 2, 486);
  const blink = 0.55 + 0.45 * Math.sin(world.timeSeconds * 4);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('PRESS ENTER TO FIGHT', VIEW_WIDTH / 2, 560);
  ctx.restore();
}

/** Footer under the WINNER banner: how to play again. */
function drawMatchFooter(ctx) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5ecd7';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Press ENTER for a rematch', VIEW_WIDTH / 2, 420);
  ctx.restore();
}
