// dialogue.js — the gull on the windowsill, and what it has to say.
//
// The gull talks in short sequences: a line at a time, advanced by click or Enter,
// closed by Esc. It remembers what Mara has done — whether she has spoken before,
// whether she carries the key, the lens, the oil — and its hints follow the puzzle
// chain, so it never tells her what she already knows.

import { ITEM_KEY, ITEM_LENS, ITEM_OIL, carries } from './puzzle-state.js';
import { playCaw } from './sounds.js';

/** Pick the gull's next sequence from what Mara has already done. */
function gullLines(state) {
  if (!state.talkedToGull) {
    return [
      { who: 'Gull', text: 'Kraa! You are not the old keeper. Where has he gone, little wick-trimmer?' },
      { who: 'Mara', text: 'Gone, and the lamp with him. His letter says it must burn before dawn.' },
      { who: 'Gull', text: 'Then you had better look sharp. A keeper’s coat keeps more than the rain out — check its pocket.' },
      { who: 'Gull', text: 'And when you have the key, the desk drawer keeps the lens. I have watched this room a hundred storms.' },
    ];
  }
  if (!state.hasKey) {
    return [
      { who: 'Gull', text: 'Still empty-handed? The coat, Mara. The coat by the door. Its pocket.' },
      { who: 'Gull', text: 'The old keeper patted that pocket every night before he climbed the stair.' },
    ];
  }
  if (!state.hasLens) {
    return [
      { who: 'Gull', text: 'A key! Good. Now the desk drawer — the lens sleeps in there, wrapped in oilcloth.' },
      { who: 'Gull', text: 'Mind the stairs after. The lamp room is cold, and the sea is hungry tonight.' },
    ];
  }
  if (!state.hasOil) {
    return [
      { who: 'Gull', text: 'Lens in hand, and still the lamp is dark. A lens without oil is only glass, Mara.' },
      { who: 'Gull', text: 'The shelf by the window. The brass can. Take it, and climb.' },
    ];
  }
  if (!state.lampLit) {
    return [
      { who: 'Gull', text: 'You have everything, little keeper. Lens in the seat, oil in the tank, then the wick.' },
      { who: 'Gull', text: 'Light it before dawn, and I will tell the ships you did it. Kraa!' },
    ];
  }
  return [
    { who: 'Gull', text: 'The lamp burns! Look — the dawn is coming up over the water, pink as a shrimp.' },
    { who: 'Gull', text: 'The old keeper would have been proud, Mara. Now feed me a crumb and call it even.' },
  ];
}

/** Open the gull's next sequence; the first line shows at once. */
export function startGullTalk(state) {
  // Pick the lines before marking the first talk, so the opening sequence
  // is the one a first-time player hears.
  const lines = gullLines(state);
  state.talkedToGull = true;
  state.talk = { lines, index: 0 };
  state.note = 'The gull hops closer, head cocked, and speaks.';
}

/** Move the dialogue one line on; close it when the sequence is done. */
export function advanceTalk(state) {
  if (!state.talk) return;
  if (state.talk.index < state.talk.lines.length - 1) {
    state.talk.index += 1;
    playCaw();
  } else {
    state.talk = null;
    state.note = 'The gull settles back on the sill, watching the storm.';
  }
}

/** Close the dialogue without finishing it. */
export function closeTalk(state) {
  state.talk = null;
}

/** Draw the dialogue box above the inventory strip, with the current line. */
export function drawTalkBox(ctx, state) {
  if (!state.talk) return;
  const line = state.talk.lines[state.talk.index];
  const boxX = 190;
  const boxY = 508;
  const boxW = 900;
  const boxH = 118;
  ctx.save();
  ctx.fillStyle = 'rgba(12, 14, 28, 0.92)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 2;
  ctx.strokeRect(boxX, boxY, boxW, boxH);
  ctx.fillStyle = '#f5c04a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(line.who, boxX + 22, boxY + 28);
  ctx.fillStyle = '#f3e2b3';
  ctx.font = '19px Georgia, serif';
  wrapLine(ctx, line.text, boxX + 22, boxY + 56, boxW - 44, 26);
  ctx.fillStyle = '#9a8a6a';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'right';
  const more = state.talk.index < state.talk.lines.length - 1 ? 'click or Enter for more ▸' : 'click or Enter to close ✕';
  ctx.fillText(more, boxX + boxW - 18, boxY + boxH - 12);
  ctx.restore();
}

/** Wrap one paragraph into the box, line by line, without splitting words. */
function wrapLine(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let row = '';
  let rowY = y;
  for (const word of words) {
    const trial = row === '' ? word : `${row} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && row !== '') {
      ctx.fillText(row, x, rowY);
      row = word;
      rowY += lineHeight;
    } else {
      row = trial;
    }
  }
  if (row !== '') ctx.fillText(row, x, rowY);
}
