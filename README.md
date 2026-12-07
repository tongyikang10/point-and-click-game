# The Last Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/tongyikang10/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/tongyikang10/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A point-and-click adventure, drawn entirely on canvas: one stormy night, the lighthouse lamp is dark, and a ship is heading for the rocks. You are Pip, the keeper's apprentice. Miso the cat knows the way.

## How it plays

- Click the glowing hotspots: the brass key in the desk drawer, the oil can on the shelf, the lamp-room door, the storm window, Miso the cat — and the great lamp itself.
- Your inventory starts with a notebook and a candle. Click an item, then a hotspot, to use it — or just click the lamp once you carry what it needs.
- Solve the little puzzle: key → unlock the door → oil the lamp → light it with the candle. The beam sweeps the sea, the ship turns away, and you win.
- Every hotspot answers with a line of dialogue, and the hint line under the scene always tells you the next thing to try.

## Run it

Static files, no build step, no network: open `game/index.html` in a browser, or serve the folder:

```sh
node serve.ts   # http://localhost:8080
```

`?shot=start|play|lamp|end` stages the title, mid-puzzle, lamp-oiled and win scenes for screenshots. The entry program (`main.ts`) copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.

Built by an AI agent for make.fun's “Make the best point and click game” bounty. Referral: https://make.fun/r/9t6v33w6
