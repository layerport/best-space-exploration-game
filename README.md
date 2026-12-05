# Aurelia Expedition — a space exploration game

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/layerport/best-space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/layerport/best-space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

Fly the survey vessel **SS Kestrel-9** through the Aurelia system, scan planets to
learn what each world holds, and dock slowly to collect its resources. Chart all
seven worlds before the 15-minute mission window closes — the far worlds pay the
most, but the flight there costs the most fuel.

## How to play

- **W / ↑** thrust · **A / D** or **← / →** steer · **S** reverse
- **E** or click to scan (a scan costs 2 fuel and reveals what a planet holds)
- Dock slowly with a planet to collect it; dock at **Port Meridian** (the gold
  ring station) to refuel
- **R** restart the expedition

Fuel burns on every thrust, so every route is a decision. Scan first, then fly.

## How to run

No build step, no network. Serve the `game/` folder with any static server and
open `game/index.html` in desktop Chrome:

```sh
python3 -m http.server --directory game 8000
```

Or hand the game in with the make.fun program:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots of the game itself are in `screenshots/` — the first by name is the
cover. They were rendered from the game's own code in a headless browser
(`?shot=explore`, `?shot=scan`, `?shot=discovery`), never edited.

## License

MIT — see [LICENSE](LICENSE).
