// The museum alarm: when a heavy move lands or is swung, the great bell rings
// and a small red marker hangs over the attacker for a moment, so the bell is
// information both players can read, not a random effect.
import { HALL } from './config.js';

/** Seconds the red marker stays visible after a ring. */
export const ALARM_MARK_SECONDS = 1.2;

/** Fresh alarm state. */
export function createAlarm() {
  return {
    active: false,
    secondsLeft: 0,
    x: 0,
    y: 0,
    bellSwing: 0,
    bellVelocity: 0,
  };
}

/** Ring the bell above the attacker at (x, y). */
export function ringAlarm(alarm, x, y) {
  alarm.active = true;
  alarm.secondsLeft = ALARM_MARK_SECONDS;
  alarm.x = x;
  alarm.y = y;
  alarm.bellVelocity = 6;
}

/** Advance the alarm clock; the bell swings and settles on its own. */
export function updateAlarm(alarm, dt) {
  if (alarm.active) {
    alarm.secondsLeft -= dt;
    if (alarm.secondsLeft <= 0) alarm.active = false;
  }
  // Damped pendulum for the bell.
  const accel = -28 * alarm.bellSwing - 1.6 * alarm.bellVelocity;
  alarm.bellVelocity += accel * dt;
  alarm.bellSwing += alarm.bellVelocity * dt;
}

/** Draw the red marker over the attacker while the alarm is live. */
export function drawAlarmMarker(ctx, alarm, timeSeconds) {
  if (!alarm.active) return;
  const pulse = 0.6 + 0.4 * Math.sin(timeSeconds * 14);
  const x = alarm.x;
  const y = alarm.y - 18 + Math.sin(timeSeconds * 6) * 3;
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = HALL.alarmRed;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - 11, y - 16);
  ctx.lineTo(x + 11, y - 16);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = pulse * 0.7;
  ctx.strokeStyle = HALL.alarmRed;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y - 8, 20 + Math.sin(timeSeconds * 10) * 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
