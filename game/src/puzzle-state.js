// puzzle-state.js — the one place that knows where the story stands.
//
// A fresh state is a cottage at night: the old keeper gone, the lamp dark, Mara the
// apprentice alone with a gull on the windowsill and a letter that says the lamp must
// burn before dawn. Everything the player can do reads and writes this object; the
// painter, the hotspots and the dialogue only ever look at it, never at each other.

export const SCENE_COTTAGE = 'cottage';
export const SCENE_LAMP = 'lamp';

export const ITEM_KEY = 'key';
export const ITEM_LENS = 'lens';
export const ITEM_OIL = 'oil';

export const ITEM_NAMES = {
  [ITEM_KEY]: 'Brass key',
  [ITEM_LENS]: 'Lamp lens',
  [ITEM_OIL]: 'Oil can',
};

/** A brand-new night: nothing found, nothing fitted, the lamp still dark. */
export function freshState() {
  return {
    scene: SCENE_COTTAGE,
    // Story flags, in the order the puzzle chain turns them on.
    talkedToGull: false,
    hasKey: false,
    drawerOpen: false,
    hasLens: false,
    hasOil: false,
    lensFitted: false,
    oilPoured: false,
    lampLit: false,
    won: false,
    // Mara's place on the floor, in canvas pixels. She starts by the door.
    mara: { x: 220, y: 640, targetX: 220, walking: false, facing: 1, bob: 0 },
    // What the player is carrying, in the order it was picked up.
    pack: [],
    // The dialogue box on screen, or null when nobody is talking.
    talk: null,
    // One line of narration shown under the scene, or '' when quiet.
    note: 'The storm is rising. The lamp must burn before dawn.',
    // Hotspot the mouse is over, or the one Tab has focused; null when neither.
    hovered: null,
    focused: null,
    // The next thing Mara will do once she has walked to it, or null.
    errand: null,
    // Screenshot staging: when true, every hotspot shows its label and glow.
    showAllLabels: false,
    // True when a ?shot= scene was staged: the win banner stays off so the
    // lamp room itself is what the screenshot shows.
    shotMode: false,
    // Which lamp-room step the gull has last hinted at, so it never repeats itself.
    gullHint: 0,
  };
}

/** Put an item in Mara's pack (once only) and say so in the narration line. */
export function takeItem(state, item) {
  if (state.pack.includes(item)) return false;
  state.pack.push(item);
  state.note = `Picked up: ${ITEM_NAMES[item]}.`;
  return true;
}

/** True when Mara is carrying the named item. */
export function carries(state, item) {
  return state.pack.includes(item);
}

/** The puzzle is solved when the lens is fitted, the oil poured and the wick lit. */
export function lampReady(state) {
  return state.lensFitted && state.oilPoured;
}

/** Light the lamp: the win state, dawn breaking over the sea. */
export function lightTheLamp(state) {
  state.lampLit = true;
  state.won = true;
  state.note = 'The lamp is lit. Dawn breaks over the sea — the ships are safe.';
}

/** Start over from a fresh night, keeping nothing. */
export function resetNight(state) {
  const fresh = freshState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}
