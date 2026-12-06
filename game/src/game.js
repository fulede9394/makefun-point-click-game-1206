// game.js — bootstrap, input and the main loop.
//
// This is the front door: it sizes the canvas, owns the mouse and keyboard, walks
// Mara to whatever the player clicks and then lets the hotspot answer, and asks the
// painter for one fresh frame every animation tick. A ?shot= query stages one of
// the screenshot scenes before the first frame is drawn.

import { freshState, resetNight } from './puzzle-state.js';
import { paintFrame, CANVAS_W, CANVAS_H } from './scene-painter.js';
import { updateMara, sendMara } from './keeper.js';
import { hotspotAt, focusedSpot, cycleFocus } from './hotspots.js';
import { advanceTalk, closeTalk } from './dialogue.js';
import { stageShot } from './shots.js';
import { unlockAudio, playClick } from './sounds.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const state = freshState();
let lastTime = 0;
let lastNote = '';

/** Translate a mouse event into canvas pixels, whatever the page scale is. */
function eventPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

/** Tell a screen reader what just changed, without showing anything extra. */
function announce() {
  if (state.note !== lastNote) {
    lastNote = state.note;
    statusLine.textContent = state.note;
  }
}

/** Mara walks to the foot of a hotspot, then the hotspot answers. */
function walkToSpot(spot) {
  const footX = spot.x + spot.w / 2;
  sendMara(state, footX, () => spot.use());
  state.note = `Mara walks to the ${spot.label.toLowerCase()}…`;
}

/** A click: dialogue first, then the win screen, then a hotspot, then plain floor. */
function onClick(event) {
  unlockAudio();
  if (state.won && state.scene === 'lamp') {
    resetNight(state);
    lastNote = '';
    return;
  }
  const point = eventPoint(event);
  if (state.talk) {
    advanceTalk(state);
    announce();
    return;
  }
  const spot = hotspotAt(state, point.x, point.y);
  if (spot) {
    if (!spot.usable()) {
      state.note = `${spot.label} — ${spot.hint}`;
      announce();
      return;
    }
    playClick();
    walkToSpot(spot);
    announce();
    return;
  }
  // Plain floor: just walk there.
  sendMara(state, point.x, null);
  state.errand = null;
}

/** A mouse move: light up the hotspot under the cursor and set the hand cursor. */
function onMove(event) {
  const point = eventPoint(event);
  const spot = hotspotAt(state, point.x, point.y);
  state.hovered = spot ? spot.id : null;
  canvas.style.cursor = spot ? 'pointer' : 'default';
  if (spot) state.note = `${spot.label} — ${spot.hint}`;
  announce();
}

/** The keyboard: Tab cycles hotspots, Enter uses, Esc closes dialogue. */
function onKey(event) {
  unlockAudio();
  if (event.key === 'Tab') {
    event.preventDefault();
    cycleFocus(state);
    announce();
    return;
  }
  if (event.key === 'Escape') {
    if (state.talk) {
      closeTalk(state);
      state.note = 'The gull settles back on the sill, watching the storm.';
      announce();
    }
    return;
  }
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (state.talk) {
      advanceTalk(state);
      announce();
      return;
    }
    const spot = focusedSpot(state);
    if (spot && spot.usable()) {
      playClick();
      walkToSpot(spot);
      announce();
    }
  }
}

/** One animation tick: walk Mara, run her errand on arrival, paint the frame. */
function tick(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  const wasWalking = state.mara.walking;
  updateMara(state, dt);
  if (wasWalking && !state.mara.walking && state.errand) {
    const errand = state.errand;
    state.errand = null;
    errand();
  }
  paintFrame(ctx, state, now / 1000);
  announce();
  // A handle on the live state for play-testing in the browser console; the game
// itself never reads it.
window.__keeperState = state;

requestAnimationFrame(tick);
}

canvas.addEventListener('click', onClick);
canvas.addEventListener('mousemove', onMove);
window.addEventListener('keydown', onKey);

// A screenshot scene, when the page was opened with ?shot=cover (or dialogue, or
// lamp-room): the same query always stages the same frame.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) stageShot(state, shot);

requestAnimationFrame(tick);
