// scene-painter.js — paints the whole picture, one room at a time.
//
// Everything is drawn in code on the canvas: the warm cottage interior with its
// window on the storm sea, and the lamp room above with its great lamp. No images,
// no files: every wall, wave and floorboard is a shape with a colour. The painter
// draws the room first, then Mara (via keeper.js), then the hotspot glows, then the
// inventory strip and the dialogue box on top.

import { SCENE_LAMP, ITEM_KEY, ITEM_LENS, ITEM_OIL } from './puzzle-state.js';
import { drawMara } from './keeper.js';
import { drawHotspotGlows } from './hotspots.js';
import { drawPack } from './inventory.js';
import { drawTalkBox } from './dialogue.js';

export const CANVAS_W = 1280;
export const CANVAS_H = 800;
const FLOOR_Y = 640;
const STRIP_Y = 706;

/** Warm lamplight that breathes slowly with time `t` (seconds). */
function lampGlow(ctx, t, x, y, radius, alpha) {
  const pulse = 0.82 + 0.18 * Math.sin(t * 1.7);
  const glow = ctx.createRadialGradient(x, y, 8, x, y, radius);
  glow.addColorStop(0, `rgba(255, 196, 110, ${alpha * pulse})`);
  glow.addColorStop(0.5, `rgba(255, 170, 80, ${alpha * 0.45 * pulse})`);
  glow.addColorStop(1, 'rgba(255, 160, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/** A few rain streaks slanting past the window, seeded by time so they fall steadily. */
function drawRain(ctx, t, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(180, 205, 235, 0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i += 1) {
    const seed = i * 47.3;
    const rx = x + ((seed * 13.7 + t * 40) % (w + 40)) - 20;
    const ry = y + ((seed * 7.1 + t * 260) % (h + 60)) - 30;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 8, ry + 26);
    ctx.stroke();
  }
  ctx.restore();
}

/** The storm sea beyond the window: dark rolling waves under a bruised sky. */
function drawStormSea(ctx, t, x, y, w, h) {
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#1c2438');
  sky.addColorStop(0.55, '#2c3a55');
  sky.addColorStop(1, '#101623');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // A far lighthouse beam sweeping, slow and faint.
  const beamAngle = Math.sin(t * 0.25) * 0.35;
  ctx.save();
  ctx.translate(x + w * 0.5, y + h * 0.62);
  ctx.rotate(beamAngle);
  ctx.fillStyle = 'rgba(255, 240, 180, 0.10)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-w * 0.55, -26);
  ctx.lineTo(-w * 0.55, 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Rolling waves, three bands, each a row of humps.
  for (let band = 0; band < 3; band += 1) {
    const wy = y + h * (0.62 + band * 0.13);
    ctx.fillStyle = band === 0 ? '#22344f' : band === 1 ? '#1a2a44' : '#141f33';
    ctx.beginPath();
    ctx.moveTo(x, wy + 12);
    for (let wx = x; wx <= x + w; wx += 16) {
      ctx.quadraticCurveTo(wx + 8, wy - 8 - band * 2 + Math.sin(t * 1.4 + wx * 0.02 + band) * 3, wx + 16, wy + 12);
    }
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  }
  drawRain(ctx, t, x, y, w, h);
}

/** The cottage: wooden walls, a fireplace, a desk, a coat, a shelf, a window on the storm. */
function drawCottage(ctx, state, t) {
  // Walls and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#5a3d26');
  wall.addColorStop(1, '#4a2f1d');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_W, FLOOR_Y);
  ctx.fillStyle = '#3a2415';
  for (let bx = 0; bx < CANVAS_W; bx += 128) ctx.fillRect(bx, 0, 3, FLOOR_Y);
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  floor.addColorStop(0, '#6b4a2c');
  floor.addColorStop(1, '#4e3319');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let fy = FLOOR_Y + 22; fy < CANVAS_H; fy += 26) ctx.fillRect(0, fy, CANVAS_W, 2);
  // Rug under the desk.
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.ellipse(620, 668, 260, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8b25e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(620, 668, 236, 20, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Fireplace, left, with a low fire and its glow.
  ctx.fillStyle = '#2e2a28';
  ctx.fillRect(60, 380, 190, 260);
  ctx.fillStyle = '#4a4440';
  ctx.fillRect(74, 396, 162, 110);
  ctx.fillStyle = '#1a0f08';
  ctx.fillRect(96, 420, 118, 86);
  const flame = 26 + Math.sin(t * 6) * 6;
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.moveTo(130, 500);
  ctx.quadraticCurveTo(120, 470, 138, 452);
  ctx.quadraticCurveTo(150, 470, 168, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5c04a';
  ctx.beginPath();
  ctx.moveTo(140, 500);
  ctx.quadraticCurveTo(138, 482, 148, 470);
  ctx.quadraticCurveTo(158, 484, 158, 500);
  ctx.closePath();
  ctx.fill();
  lampGlow(ctx, t, 155, 460, 260, 0.35);

  // Window on the storm, right, with the gull on its sill.
  ctx.fillStyle = '#2c1f12';
  ctx.fillRect(856, 96, 268, 268);
  drawStormSea(ctx, t, 872, 112, 236, 236);
  ctx.strokeStyle = '#2c1f12';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(990, 112);
  ctx.lineTo(990, 348);
  ctx.moveTo(872, 230);
  ctx.lineTo(1108, 230);
  ctx.stroke();
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(848, 348, 284, 18);
  drawGull(ctx, state, t, 990, 336);

  // Coat hanging by the door, its pocket holding the brass key.
  ctx.strokeStyle = '#241708';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(300, 190);
  ctx.lineTo(300, 250);
  ctx.stroke();
  ctx.fillStyle = '#274b63';
  ctx.beginPath();
  ctx.moveTo(300, 250);
  ctx.lineTo(238, 280);
  ctx.lineTo(226, 470);
  ctx.lineTo(374, 470);
  ctx.lineTo(362, 280);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d3a4d';
  ctx.beginPath();
  ctx.moveTo(300, 250);
  ctx.lineTo(300, 470);
  ctx.lineWidth = 4;
  ctx.stroke();
  // Pocket, with a glint of brass when the key is still inside.
  ctx.fillStyle = '#1d3a4d';
  ctx.fillRect(316, 380, 44, 52);
  if (!state.hasKey) {
    ctx.fillStyle = '#e8b64a';
    ctx.beginPath();
    ctx.arc(338, 392, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // The keeper's desk, centre, its drawer shut until the key turns.
  ctx.fillStyle = '#3d2716';
  ctx.fillRect(470, 480, 300, 22);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(486, 502, 20, 120);
  ctx.fillRect(734, 502, 20, 120);
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(540, 502, 160, 110);
  ctx.strokeStyle = '#2c1c0e';
  ctx.lineWidth = 3;
  ctx.strokeRect(540, 502, 160, 110);
  if (state.drawerOpen) {
    ctx.fillStyle = '#6b4526';
    ctx.fillRect(556, 512, 128, 34);
    ctx.fillStyle = '#2c1c0e';
    ctx.fillRect(556, 512, 128, 6);
  } else {
    ctx.fillStyle = '#c9a24a';
    ctx.beginPath();
    ctx.arc(620, 557, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // The letter, the inkwell and a candle on the desk.
  ctx.fillStyle = '#efe3c2';
  ctx.save();
  ctx.translate(510, 470);
  ctx.rotate(-0.12);
  ctx.fillRect(0, 0, 62, 34);
  ctx.restore();
  ctx.fillStyle = '#1c1c28';
  ctx.beginPath();
  ctx.arc(716, 468, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(664, 442, 10, 30);
  ctx.fillStyle = '#f5c04a';
  ctx.beginPath();
  ctx.arc(669, 438, 6, 0, Math.PI * 2);
  ctx.fill();
  lampGlow(ctx, t, 669, 440, 150, 0.4);

  // Shelf, right, jars and the oil can.
  ctx.fillStyle = '#3d2716';
  ctx.fillRect(1120, 330, 140, 14);
  ctx.fillStyle = '#5a7a8a';
  ctx.fillRect(1136, 296, 26, 34);
  ctx.fillStyle = '#8a6a4a';
  ctx.fillRect(1172, 292, 26, 38);
  if (!state.hasOil) drawOilCan(ctx, 1216, 300);
  // Stairs door, far left, up to the lamp room.
  ctx.fillStyle = '#2c1c0e';
  ctx.fillRect(24, 420, 120, 220);
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(36, 432, 96, 208);
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(120, 540, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('UP TO THE LAMP', 84, 404);
}

/** The gull on the windowsill: white body, grey wings, a yellow beak, watching Mara. */
function drawGull(ctx, state, t, x, y) {
  const hop = Math.sin(t * 2.2) * 2;
  ctx.save();
  ctx.translate(x, y + hop);
  ctx.fillStyle = '#e8e8e0';
  ctx.beginPath();
  ctx.ellipse(0, -14, 26, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8c8c0';
  ctx.beginPath();
  ctx.ellipse(-8, -22, 24, 9, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e0';
  ctx.beginPath();
  ctx.arc(22, -26, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(30, -28);
  ctx.lineTo(44, -24);
  ctx.lineTo(30, -21);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(25, -29, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, 2);
  ctx.lineTo(-4, 10);
  ctx.moveTo(6, 2);
  ctx.lineTo(6, 10);
  ctx.stroke();
  ctx.restore();
}

/** A small brass oil can, as it sits on the shelf and as it rides in the pack. */
export function drawOilCan(ctx, x, y) {
  ctx.fillStyle = '#b08a2e';
  ctx.beginPath();
  ctx.moveTo(x, y + 30);
  ctx.lineTo(x, y + 12);
  ctx.quadraticCurveTo(x, y, x + 12, y);
  ctx.lineTo(x + 22, y);
  ctx.quadraticCurveTo(x + 34, y, x + 34, y + 12);
  ctx.lineTo(x + 34, y + 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6a1e';
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 8);
  ctx.lineTo(x + 46, y - 6);
  ctx.lineTo(x + 50, y - 2);
  ctx.lineTo(x + 38, y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8b25e';
  ctx.fillRect(x + 12, y - 6, 10, 8);
}

/** The lamp room: iron stairs, the great lamp in its glass house, the sea beyond. */
function drawLampRoom(ctx, state, t) {
  // Round tower walls and the glass panes looking out to sea.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#3a3f52');
  wall.addColorStop(1, '#2a2e3e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_W, FLOOR_Y);
  ctx.fillStyle = '#232634';
  for (let bx = 0; bx < CANVAS_W; bx += 160) ctx.fillRect(bx, 0, 4, FLOOR_Y);
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_H);
  floor.addColorStop(0, '#4a4a55');
  floor.addColorStop(1, '#33333d');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, CANVAS_W, CANVAS_H - FLOOR_Y);
  // Dawn breaking, or the storm still holding, beyond the glass.
  if (state.won) {
    const dawn = ctx.createLinearGradient(0, 90, 0, 420);
    dawn.addColorStop(0, '#f5c04a');
    dawn.addColorStop(0.5, '#e8865a');
    dawn.addColorStop(1, '#7a5a8a');
    ctx.fillStyle = dawn;
    ctx.fillRect(120, 90, 1040, 330);
    ctx.fillStyle = '#fff2c0';
    ctx.beginPath();
    ctx.arc(640, 380, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d88a3a';
    ctx.fillRect(120, 380, 1040, 40);
  } else {
    drawStormSea(ctx, t, 120, 90, 1040, 330);
  }
  ctx.strokeStyle = '#1c1e28';
  ctx.lineWidth = 12;
  ctx.strokeRect(120, 90, 1040, 330);
  ctx.beginPath();
  ctx.moveTo(640, 90);
  ctx.lineTo(640, 420);
  ctx.moveTo(380, 90);
  ctx.lineTo(380, 420);
  ctx.moveTo(900, 90);
  ctx.lineTo(900, 420);
  ctx.stroke();
  // The great lamp: brass base, glass house, the lens and the wick.
  ctx.fillStyle = '#2e2a28';
  ctx.fillRect(560, 560, 160, 80);
  ctx.fillStyle = '#b08a2e';
  ctx.fillRect(580, 520, 120, 44);
  ctx.fillStyle = 'rgba(200, 220, 240, 0.22)';
  ctx.fillRect(584, 380, 112, 140);
  ctx.strokeStyle = '#8a6a1e';
  ctx.lineWidth = 5;
  ctx.strokeRect(584, 380, 112, 140);
  if (state.lensFitted) {
    ctx.fillStyle = 'rgba(255, 244, 200, 0.55)';
    ctx.beginPath();
    ctx.arc(640, 450, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8c85a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, 450, 42, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(232, 200, 90, 0.8)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, 450, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // The flame, once lit, with a glow that fills the room — and a warm beam
  // that sweeps slowly out across the dawn sea, the way a real lamp would.
  if (state.lampLit) {
    lampGlow(ctx, t, 640, 450, 420, 0.85);
    ctx.fillStyle = '#f5c04a';
    ctx.beginPath();
    ctx.moveTo(640, 478);
    ctx.quadraticCurveTo(620, 448, 640, 420);
    ctx.quadraticCurveTo(660, 448, 640, 478);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff2c0';
    ctx.beginPath();
    ctx.moveTo(640, 478);
    ctx.quadraticCurveTo(632, 460, 640, 444);
    ctx.quadraticCurveTo(648, 460, 640, 478);
    ctx.closePath();
    ctx.fill();
    const sweep = Math.sin(t * 0.4) * 0.22;
    ctx.save();
    ctx.translate(640, 450);
    ctx.rotate(sweep);
    ctx.fillStyle = 'rgba(255, 236, 170, 0.13)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-560, -34);
    ctx.lineTo(-560, 34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(634, 470, 12, 26);
  }
  // Oil reservoir beside the lamp.
  ctx.fillStyle = '#6a5a2e';
  ctx.fillRect(780, 540, 90, 60);
  ctx.fillStyle = state.oilPoured ? '#3a2e12' : '#8a7a3e';
  ctx.fillRect(788, 548, 74, 18);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 825, 596);
  // Stairs back down, far left.
  ctx.fillStyle = '#1c1e28';
  ctx.fillRect(24, 420, 120, 220);
  ctx.fillStyle = '#3a3f52';
  ctx.fillRect(36, 432, 96, 208);
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(120, 540, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('DOWN TO THE COTTAGE', 90, 404);
  // The win banner, once the lamp burns — held back in a staged screenshot
  // so the lamp room itself is what the frame shows.
  if (state.won && !state.shotMode) {
    ctx.fillStyle = 'rgba(10, 10, 20, 0.55)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#f5e6b8';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LAMP IS LIT', 640, 330);
    ctx.font = '26px Georgia, serif';
    ctx.fillText('Dawn breaks over the sea. The ships are safe.', 640, 380);
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Click anywhere to begin a new night.', 640, 430);
  }
}

/** The narration line under the scene, above the inventory strip. */
function drawNote(ctx, state) {
  ctx.fillStyle = 'rgba(10, 12, 24, 0.72)';
  ctx.fillRect(0, STRIP_Y - 34, CANVAS_W, 30);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.note, 640, STRIP_Y - 13);
}

/** Paint one frame: room, Mara, hotspot glows, note, pack, dialogue. */
export function paintFrame(ctx, state, t) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (state.scene === SCENE_LAMP) drawLampRoom(ctx, state, t);
  else drawCottage(ctx, state, t);
  drawMara(ctx, state, t, FLOOR_Y);
  drawHotspotGlows(ctx, state, t);
  drawNote(ctx, state);
  drawPack(ctx, state, STRIP_Y);
  drawTalkBox(ctx, state);
}
