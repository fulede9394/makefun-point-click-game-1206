// sounds.js — every sound in the game is synthesised here with WebAudio.
// No audio files, no network: a handful of small oscillators and filtered noise,
// each one a short gesture (a caw, a jingle, a pour, a chime). Silence is the
// default until the player first clicks, because browsers gate audio on a gesture.

let context = null;

/** The shared AudioContext, made lazily on first use; null when audio is unavailable. */
function audio() {
  if (context) return context;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  } catch {
    return null;
  }
  return context;
}

/** A single tone that slides from one pitch to another over `seconds`. */
function tone(freqFrom, freqTo, seconds, kind, loudness, when = 0) {
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = kind;
  osc.frequency.setValueAtTime(freqFrom, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), start + seconds);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(loudness, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

/** A burst of filtered noise, for rain-like pours and the lamp's whoosh. */
function hush(seconds, cutoff, loudness, when = 0) {
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(loudness, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(start);
}

/** Resume the context after a user gesture, so the first click can make sound. */
export function unlockAudio() {
  const ctx = audio();
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
}

/** A soft click for a hotspot press. */
export function playClick() {
  tone(620, 440, 0.07, 'triangle', 0.08);
}

/** The gull's two-note caw, low then lower. */
export function playCaw() {
  tone(880, 520, 0.16, 'sawtooth', 0.06);
  tone(760, 420, 0.2, 'sawtooth', 0.05, 0.14);
}

/** A brass key picked up: three bright metallic pings. */
export function playJingle() {
  tone(1320, 1320, 0.09, 'sine', 0.07);
  tone(1760, 1760, 0.09, 'sine', 0.06, 0.08);
  tone(2093, 2093, 0.14, 'sine', 0.05, 0.16);
}

/** The desk drawer sliding open on its runners. */
export function playDrawer() {
  hush(0.35, 900, 0.08);
  tone(180, 120, 0.3, 'triangle', 0.05);
}

/** Oil glugging into the reservoir. */
export function playPour() {
  tone(300, 140, 0.5, 'sine', 0.07);
  hush(0.45, 500, 0.05, 0.05);
}

/** The lamp catching: a soft whoosh, then a warm hum. */
export function playWhoosh() {
  hush(0.7, 2400, 0.12);
  tone(220, 440, 0.8, 'sine', 0.04, 0.3);
}

/** Dawn breaking: a slow rising chime, three notes up the scale. */
export function playChime() {
  tone(523, 523, 0.5, 'sine', 0.07);
  tone(659, 659, 0.5, 'sine', 0.07, 0.35);
  tone(784, 784, 0.9, 'sine', 0.08, 0.7);
}

/** A quiet footstep as Mara walks, alternating left and right. */
export function playStep(left) {
  tone(left ? 140 : 120, 90, 0.06, 'triangle', 0.03);
}
