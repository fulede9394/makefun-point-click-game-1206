// inventory.js — the strip along the bottom that holds what Mara carries.
//
// Three slots, left to right, in the order things were picked up: the brass key,
// the lamp lens, the oil can. Each object is drawn in code — a key, a lens, a can —
// and a small tick appears on anything already fitted or poured, so the player can
// see at a glance what is done and what is still to do.

import { ITEM_KEY, ITEM_LENS, ITEM_OIL, ITEM_NAMES } from './puzzle-state.js';
import { drawOilCan } from './scene-painter.js';

const SLOT_W = 96;
const SLOT_H = 74;
const SLOT_GAP = 14;

/** Draw the pack strip: a labelled row of slots at the bottom of the screen. */
export function drawPack(ctx, state, stripY) {
  const stripH = 94;
  ctx.save();
  ctx.fillStyle = '#171225';
  ctx.fillRect(0, stripY, 1280, stripH);
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(0, stripY, 1280, 2);
  ctx.fillStyle = '#c9a24a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('MARA’S PACK', 24, stripY + 26);
  ctx.fillStyle = '#9a8a6a';
  ctx.font = '13px Georgia, serif';
  ctx.fillText('Click a hotspot to use it. Tab cycles hotspots, Enter uses, Esc closes talk.', 24, stripY + 48);
  ctx.fillStyle = '#9a8a6a';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('The Lighthouse Keeper’s Last Letter', 1256, stripY + 26);

  const items = [ITEM_KEY, ITEM_LENS, ITEM_OIL];
  items.forEach((item, i) => {
    const x = 560 + i * (SLOT_W + SLOT_GAP);
    const y = stripY + 10;
    ctx.fillStyle = '#241f33';
    ctx.fillRect(x, y, SLOT_W, SLOT_H);
    ctx.strokeStyle = '#4a4258';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, SLOT_W, SLOT_H);
    if (!state.pack.includes(item)) {
      ctx.fillStyle = '#5a5470';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('— empty —', x + SLOT_W / 2, y + SLOT_H / 2 + 4);
      return;
    }
    drawItemIcon(ctx, item, x + SLOT_W / 2, y + 14);
    ctx.fillStyle = '#f3e2b3';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEM_NAMES[item], x + SLOT_W / 2, y + SLOT_H - 8);
    // A tick when the thing has already done its job.
    const done = (item === ITEM_KEY && state.drawerOpen)
      || (item === ITEM_LENS && state.lensFitted)
      || (item === ITEM_OIL && state.oilPoured);
    if (done) {
      ctx.fillStyle = '#7ac74a';
      ctx.beginPath();
      ctx.arc(x + SLOT_W - 12, y + 12, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#171225';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x + SLOT_W - 17, y + 12);
      ctx.lineTo(x + SLOT_W - 13, y + 16);
      ctx.lineTo(x + SLOT_W - 7, y + 7);
      ctx.stroke();
    }
  });
  ctx.restore();
}

/** One small drawn icon per item, centred on (cx, top). */
function drawItemIcon(ctx, item, cx, top) {
  ctx.save();
  ctx.translate(cx, top);
  if (item === ITEM_KEY) {
    ctx.strokeStyle = '#e8b64a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 8, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1, 8);
    ctx.lineTo(26, 8);
    ctx.moveTo(20, 8);
    ctx.lineTo(20, 16);
    ctx.moveTo(26, 8);
    ctx.lineTo(26, 15);
    ctx.stroke();
  } else if (item === ITEM_LENS) {
    ctx.fillStyle = 'rgba(180, 220, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(0, 12, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8c85a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 12, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-8, 4);
    ctx.lineTo(2, 14);
    ctx.stroke();
  } else if (item === ITEM_OIL) {
    drawOilCan(ctx, -17, -2);
  }
  ctx.restore();
}
