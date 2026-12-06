# The Lighthouse Keeper's Last Letter

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/fulede9394/makefun-point-click-game-1206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/fulede9394/makefun-point-click-game-1206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure for the make.fun bounty
[best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
One stormy night in a lighthouse keeper's cottage on a cliff: the old keeper has
vanished, and his last letter says the lamp must burn before dawn or the ships will
wreck. You are Mara, the young apprentice. Talk to the gull on the windowsill, find
the brass key in the coat pocket, unlock the desk drawer for the lamp lens, take
the oil can from the shelf, climb to the lamp room, fit the lens, pour the oil and
light the lamp — then watch dawn break over the sea.

## How to play

- **Mouse:** click a hotspot to walk Mara there and use it; hover to see its label.
  Hotspots: the gull, the keeper's coat, the desk drawer, the shelf, and the stairs.
- **Keyboard:** Tab cycles hotspots, Enter uses the focused one, Esc closes dialogue.
- **Dialogue:** the gull remembers what you have done and hints at the next step.
- **Sounds:** all synthesised with WebAudio — no audio files, no network.

## How to run it

Serve `game/` with any static server and open `index.html` in a desktop browser:

```sh
cd game
python3 -m http.server 8080
# open http://localhost:8080/
```

No build step, no network requests: every script, style and sound is a local file
or synthesised in code. All art is drawn on canvas in code.

## Screenshots

The three screenshots in `screenshots/` are real renders of the game in a desktop
browser, staged with deterministic query params: `?shot=cover`,
`?shot=dialogue` and `?shot=lamp-room`.
