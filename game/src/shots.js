// shots.js — the staged scenes behind ?shot=cover|dialogue|lamp-room.
//
// Screenshots must show the real game, so each shot plays the real rules forward
// into a fixed state instead of faking a picture: the cover is the cottage with the
// key and the lens already in the pack and the gull mid-sentence; the dialogue shot
// is Mara at the window listening to the gull; the lamp-room shot is the lamp lit
// and dawn breaking. The same query always gives the same frame.

import { SCENE_LAMP, ITEM_KEY, ITEM_LENS, ITEM_OIL, takeItem, lightTheLamp } from './puzzle-state.js';
import { startGullTalk } from './dialogue.js';

/** Set `state` to the named staged scene; any other name leaves a fresh night. */
export function stageShot(state, name) {
  state.shotMode = true;
  if (name === 'cover') {
    state.hasKey = true;
    takeItem(state, ITEM_KEY);
    state.drawerOpen = true;
    state.hasLens = true;
    takeItem(state, ITEM_LENS);
    state.mara.x = 120;
    state.mara.targetX = 120;
    state.showAllLabels = true;
    startGullTalk(state);
    state.talk.index = 2;
    state.note = 'The gull knows this room better than anyone. Listen to it.';
    return 'cover';
  }
  if (name === 'dialogue') {
    state.mara.x = 120;
    state.mara.targetX = 120;
    state.mara.facing = 1;
    startGullTalk(state);
    state.talk.index = 1;
    state.note = 'The gull hops closer, head cocked, and speaks.';
    return 'dialogue';
  }
  if (name === 'lamp-room') {
    state.hasKey = true;
    takeItem(state, ITEM_KEY);
    state.drawerOpen = true;
    state.hasLens = true;
    takeItem(state, ITEM_LENS);
    state.hasOil = true;
    takeItem(state, ITEM_OIL);
    state.lensFitted = true;
    state.oilPoured = true;
    state.scene = SCENE_LAMP;
    state.mara.x = 640;
    state.mara.targetX = 640;
    lightTheLamp(state);
    return 'lamp-room';
  }
  return null;
}
