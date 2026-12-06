// keeper.js — Mara herself: how she looks, and how she walks.
//
// Mara is a young keeper's apprentice in a hooded oilskin cloak, drawn in code and
// readable by silhouette: a dark cloak, a pale face in the hood, a brass lantern
// swinging at her side. She walks where the player clicks, one small step at a time,
// and stops at the foot of whatever she was sent to.

import { playStep } from './sounds.js';

const WALK_SPEED = 260; // canvas pixels per second
const MARA_HEIGHT = 118;

/** Move Mara toward her target; returns true while she is still walking. */
export function updateMara(state, dt) {
  const mara = state.mara;
  if (!mara.walking) return false;
  const gap = mara.targetX - mara.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(gap) <= step) {
    mara.x = mara.targetX;
    mara.walking = false;
    mara.bob = 0;
    return false;
  }
  mara.facing = gap > 0 ? 1 : -1;
  mara.x += Math.sign(gap) * step;
  mara.bob += dt * 11;
  // A soft footstep each time her bob crosses a half-step.
  const phase = Math.floor(mara.bob / Math.PI);
  if (phase !== mara.lastStepPhase) {
    mara.lastStepPhase = phase;
    playStep(phase % 2 === 0);
  }
  return true;
}

/** Send Mara walking to a floor position; `then` runs when she arrives. */
export function sendMara(state, x, then) {
  const mara = state.mara;
  mara.targetX = Math.max(90, Math.min(1190, x));
  mara.walking = Math.abs(mara.targetX - mara.x) > 4;
  state.errand = mara.walking ? then : null;
  if (!mara.walking && then) then();
}

/** Draw Mara standing on the floor at `floorY`, mid-stride when she walks. */
export function drawMara(ctx, state, t, floorY) {
  const mara = state.mara;
  const bobLift = mara.walking ? Math.abs(Math.sin(mara.bob)) * 5 : Math.sin(t * 1.4) * 1.5;
  const x = mara.x;
  const top = floorY - MARA_HEIGHT + bobLift;
  const sway = mara.walking ? Math.sin(mara.bob) * 4 : 0;

  ctx.save();
  ctx.translate(x, top);
  // Soft shadow on the floorboards.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, MARA_HEIGHT - bobLift, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak: a dark oilskin bell, wide at the hem, narrow at the shoulders.
  ctx.fillStyle = '#2c3a4e';
  ctx.beginPath();
  ctx.moveTo(-14, 34);
  ctx.quadraticCurveTo(-30 + sway, 78, -26, MARA_HEIGHT - 6);
  ctx.lineTo(26, MARA_HEIGHT - 6);
  ctx.quadraticCurveTo(30 + sway, 78, 14, 34);
  ctx.closePath();
  ctx.fill();
  // Cloak trim and belt.
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-26, MARA_HEIGHT - 10);
  ctx.lineTo(26, MARA_HEIGHT - 10);
  ctx.stroke();
  ctx.fillStyle = '#c9a24a';
  ctx.fillRect(-14, 74, 28, 5);
  // Hood, with a pale face inside it.
  ctx.fillStyle = '#24303f';
  ctx.beginPath();
  ctx.arc(0, 18, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8cfae';
  ctx.beginPath();
  ctx.arc(mara.facing * 4, 20, 11, 0, Math.PI * 2);
  ctx.fill();
  // Two eyes, looking the way she faces.
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(mara.facing * 4 - 4, 19, 1.8, 0, Math.PI * 2);
  ctx.arc(mara.facing * 4 + 5, 19, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Her brass lantern, swinging gently at her side.
  const swing = Math.sin(t * 1.8) * 0.12 + (mara.walking ? Math.sin(mara.bob) * 0.2 : 0);
  ctx.save();
  ctx.translate(24, 66);
  ctx.rotate(swing);
  ctx.strokeStyle = '#8a6a1e';
  ctx.lineWidth = 2;
  ctx.strokeRect(-6, 0, 12, 18);
  ctx.fillStyle = 'rgba(245, 192, 74, 0.9)';
  ctx.fillRect(-4, 3, 8, 12);
  ctx.restore();
  ctx.restore();
}
