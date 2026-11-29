// The museum hall at night: the stage behind the fighters.
// Vitrines, statues, banners and the great bell stay behind the fighters and
// never cover them; the floor line marks where the fighters stand.
import { FLOOR_Y, HALL, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

/** Draw the hall. `bellSwing` is the bell's current swing angle in radians. */
export function drawStage(ctx, timeSeconds, bellSwing, alarmActive) {
  // Wall: deep blue night gradient.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, HALL.wallTop);
  wall.addColorStop(1, HALL.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_WIDTH, FLOOR_Y);

  // Tall arched windows with moonlight.
  for (let i = 0; i < 3; i += 1) {
    const wx = 150 + i * 490;
    ctx.fillStyle = '#2a3550';
    ctx.beginPath();
    ctx.moveTo(wx, 120);
    ctx.lineTo(wx + 110, 120);
    ctx.lineTo(wx + 110, 330);
    ctx.lineTo(wx, 330);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(190, 215, 255, 0.16)';
    ctx.beginPath();
    ctx.moveTo(wx + 8, 128);
    ctx.lineTo(wx + 102, 128);
    ctx.lineTo(wx + 102, 322);
    ctx.lineTo(wx + 8, 322);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#0c0f16';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(wx + 55, 120);
    ctx.lineTo(wx + 55, 330);
    ctx.moveTo(wx, 225);
    ctx.lineTo(wx + 110, 225);
    ctx.stroke();
    // Moon in the middle window.
    if (i === 1) {
      ctx.fillStyle = 'rgba(235, 240, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(wx + 78, 168, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Red banners between the windows.
  for (const bx of [330, 830]) {
    ctx.fillStyle = HALL.banner;
    ctx.fillRect(bx, 60, 64, 210);
    ctx.fillStyle = HALL.bannerGold;
    ctx.fillRect(bx, 60, 64, 6);
    ctx.fillRect(bx, 264, 64, 6);
    ctx.fillStyle = HALL.bannerGold;
    ctx.beginPath();
    ctx.arc(bx + 32, 150, 20, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx + 32, 150, 10, 0, Math.PI * 2);
    ctx.stroke();
  }

  // The great bell hangs high in the centre, above the fighters' heads.
  const bellX = VIEW_WIDTH / 2;
  const bellY = 96;
  ctx.strokeStyle = '#0c0f16';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(bellX, 30);
  ctx.lineTo(bellX, bellY - 18);
  ctx.stroke();
  ctx.save();
  ctx.translate(bellX, bellY - 18);
  ctx.rotate(bellSwing);
  ctx.fillStyle = HALL.bellGold;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(26, 0);
  ctx.lineTo(34, 52);
  ctx.quadraticCurveTo(0, 64, -34, 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.beginPath();
  ctx.arc(0, 60, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // While the alarm rings, a red pulse circles the bell; the bell itself stays gold.
  if (alarmActive) {
    ctx.save();
    ctx.globalAlpha = 0.55 + 0.35 * Math.sin(timeSeconds * 10);
    ctx.strokeStyle = HALL.alarmRed;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(bellX, bellY + 26, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Display vitrines along the back wall, low and out of the fighters' way.
  for (const vx of [90, 1060]) {
    ctx.fillStyle = '#241a10';
    ctx.fillRect(vx, 430, 130, 130);
    ctx.fillStyle = HALL.vitrineEdge;
    ctx.fillRect(vx - 6, 424, 142, 8);
    ctx.fillStyle = HALL.vitrineGlass;
    ctx.fillRect(vx + 6, 432, 118, 112);
    // A small relic inside each vitrine.
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.arc(vx + 65, 500, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a1f24';
    ctx.beginPath();
    ctx.arc(vx + 65, 500, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // A quiet marble statue at the far left, facing away from the fight.
  ctx.fillStyle = '#5d6470';
  ctx.fillRect(300, 470, 26, 90);
  ctx.beginPath();
  ctx.arc(313, 452, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a505c';
  ctx.fillRect(296, 556, 34, 8);

  // Floor: warm wood boards with a centre carpet runner.
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW_HEIGHT);
  floor.addColorStop(0, HALL.floorTop);
  floor.addColorStop(1, HALL.floorBottom);
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_Y);
  ctx.fillStyle = '#6b1d22';
  ctx.fillRect(240, FLOOR_Y + 34, VIEW_WIDTH - 480, 66);
  ctx.fillStyle = HALL.bannerGold;
  ctx.fillRect(240, FLOOR_Y + 34, VIEW_WIDTH - 480, 4);
  ctx.fillRect(240, FLOOR_Y + 96, VIEW_WIDTH - 480, 4);
  ctx.strokeStyle = HALL.floorLine;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(VIEW_WIDTH, FLOOR_Y);
  ctx.stroke();
}
