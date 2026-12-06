// hotspots.js — the things in each room Mara can use.
//
// A hotspot is a labelled patch of the scene: the gull, the coat, the desk, the
// shelf, the stairs — and, upstairs, the lens seat, the oil tank and the wick. Each
// one knows its room, its rectangle, when it is usable, and what happens when Mara
// reaches it. Hovering one lights it up and turns the cursor into a hand; Tab
// cycles through the usable ones in the room the player is standing in.

import { SCENE_COTTAGE, SCENE_LAMP, ITEM_KEY, ITEM_LENS, ITEM_OIL, takeItem, carries, lampReady, lightTheLamp } from './puzzle-state.js';
import { startGullTalk } from './dialogue.js';
import { playClick, playCaw, playJingle, playDrawer, playPour, playWhoosh, playChime } from './sounds.js';

/** The usable things, per room, in the order Tab cycles them. */
export function hotspotsFor(state) {
  if (state.scene === SCENE_LAMP) {
    return [
      {
        id: 'lens-seat', label: 'Lens seat', x: 584, y: 380, w: 112, h: 75,
        hint: state.lensFitted ? 'The lens sits true in its seat.' : 'The lens seat waits for its glass.',
        usable: () => !state.lensFitted,
        use() {
          if (!carries(state, ITEM_LENS)) {
            state.note = 'The lens seat is empty. The lamp lens is still downstairs, in the desk drawer.';
            return;
          }
          state.lensFitted = true;
          playClick();
          state.note = 'The lens slides into its seat with a soft click. Now it needs oil.';
        },
      },
      {
        id: 'oil-tank', label: 'Oil tank', x: 780, y: 520, w: 100, h: 90,
        hint: state.oilPoured ? 'The tank is full and waiting.' : 'The oil tank, dry as bone.',
        usable: () => !state.oilPoured,
        use() {
          if (!carries(state, ITEM_OIL)) {
            state.note = 'The oil tank is dry. The oil can is on the shelf downstairs.';
            return;
          }
          state.oilPoured = true;
          playPour();
          state.note = 'Oil glugs into the tank. One thing left: light the wick.';
        },
      },
      {
        id: 'wick', label: 'Lamp wick', x: 600, y: 455, w: 80, h: 65,
        hint: state.lampLit ? 'The lamp burns bright.' : 'The wick, cold and dark.',
        usable: () => !state.lampLit,
        use() {
          if (!lampReady(state)) {
            state.note = state.lensFitted
              ? 'The wick will not catch without oil in the tank.'
              : 'The wick will not catch without the lens fitted and oil in the tank.';
            return;
          }
          playWhoosh();
          lightTheLamp(state);
          playChime();
        },
      },
      {
        id: 'stairs-down', label: 'Stairs down', x: 24, y: 420, w: 120, h: 220,
        hint: 'Back down to the cottage.',
        usable: () => true,
        use() {
          playClick();
          state.scene = SCENE_COTTAGE;
          state.mara.x = 120;
          state.mara.targetX = 120;
          state.note = 'Back in the cottage. The storm rattles the window.';
        },
      },
    ];
  }
  return [
    {
      id: 'gull', label: 'Gull on the sill', x: 872, y: 240, w: 236, h: 120,
      hint: 'A gull, watching you with one bright eye.',
      usable: () => true,
      use() {
        playCaw();
        startGullTalk(state);
      },
    },
    {
      id: 'coat', label: "Keeper's coat", x: 226, y: 250, w: 148, h: 220,
      hint: state.hasKey ? 'The old coat, its pocket now empty.' : 'The old keeper’s coat, heavy with rain.',
      usable: () => !state.hasKey,
      use() {
        state.hasKey = true;
        takeItem(state, ITEM_KEY);
        playJingle();
        state.note = 'In the coat pocket: a brass key, still warm from the keeper’s hand.';
      },
    },
    {
      id: 'desk', label: 'Desk drawer', x: 540, y: 480, w: 160, h: 140,
      hint: state.drawerOpen ? 'The drawer stands open.' : 'The keeper’s desk drawer, locked tight.',
      usable: () => !state.drawerOpen,
      use() {
        if (!state.hasKey) {
          state.note = 'Locked. The keyhole is brass, and small — a pocket key would turn it.';
          return;
        }
        state.drawerOpen = true;
        state.hasLens = true;
        takeItem(state, ITEM_LENS);
        playDrawer();
        state.note = 'The key turns. Inside the drawer, wrapped in oilcloth: the lamp lens.';
      },
    },
    {
      id: 'shelf', label: 'Shelf', x: 1120, y: 280, w: 140, h: 70,
      hint: state.hasOil ? 'The shelf, jars only.' : 'Jars, and a brass oil can.',
      usable: () => !state.hasOil,
      use() {
        state.hasOil = true;
        takeItem(state, ITEM_OIL);
        playJingle();
        state.note = 'The oil can is full. Heavy, but it will carry up the stairs.';
      },
    },
    {
      id: 'stairs-up', label: 'Stairs up', x: 24, y: 420, w: 120, h: 220,
      hint: 'Up the winding stair, to the lamp room.',
      usable: () => true,
      use() {
        playClick();
        state.scene = SCENE_LAMP;
        state.mara.x = 120;
        state.mara.targetX = 120;
        state.note = state.lampLit
          ? 'The lamp room, warm with light.'
          : 'The lamp room. The great lamp stands dark in its glass house.';
      },
    },
  ];
}

/** The hotspot under a canvas point, or null. */
export function hotspotAt(state, x, y) {
  for (const spot of hotspotsFor(state)) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

/** The usable hotspot a keyboard player has focused, or null. */
export function focusedSpot(state) {
  if (!state.focused) return null;
  return hotspotsFor(state).find((spot) => spot.id === state.focused) ?? null;
}

/** Move the keyboard focus to the next usable hotspot in this room, wrapping around. */
export function cycleFocus(state) {
  const usable = hotspotsFor(state).filter((spot) => spot.usable());
  if (usable.length === 0) return;
  const current = usable.findIndex((spot) => spot.id === state.focused);
  const next = usable[(current + 1) % usable.length];
  state.focused = next.id;
  state.hovered = next.id;
  state.note = `${next.label} — ${next.hint}`;
}

/** Draw the glow and label for every hotspot the player should be able to see. */
export function drawHotspotGlows(ctx, state, t) {
  const lit = state.showAllLabels
    ? hotspotsFor(state)
    : hotspotsFor(state).filter((spot) => spot.id === state.hovered || spot.id === state.focused);
  for (const spot of lit) {
    const pulse = 0.55 + 0.25 * Math.sin(t * 3);
    ctx.save();
    ctx.strokeStyle = `rgba(245, 192, 74, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(10, 12, 24, 0.78)';
    ctx.font = 'bold 15px Georgia, serif';
    const labelWidth = ctx.measureText(spot.label).width + 18;
    const lx = Math.max(8, Math.min(1280 - labelWidth - 8, spot.x + spot.w / 2 - labelWidth / 2));
    // The stairs carry a painted caption above their doors, so their labels go
    // below the doorway instead of on top of the caption.
    const below = spot.id === 'stairs-up' || spot.id === 'stairs-down';
    const ly = below ? spot.y + spot.h + 8 : spot.y - 30;
    ctx.fillRect(lx, ly, labelWidth, 24);
    ctx.fillStyle = '#f5e6b8';
    ctx.textAlign = 'center';
    ctx.fillText(spot.label, lx + labelWidth / 2, ly + 17);
    ctx.restore();
  }
}
