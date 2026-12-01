[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/nandorp28/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/nandorp28/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Sunpetal Acres — a little gardening game

A complete, original 2D canvas gardening game for the make.fun
"Make the best gardening game" bounty. Plant seeds, water them, watch them
grow through five visible stages, and harvest them for coins — with a
season calendar that doubles the price of one crop every season.

## How to play

- **Plant:** pick a seed with keys 1–4 (or click it in the shop) and click an
  empty bed. Carrots are fast and cheap (2 days, 3c), tomatoes steady
  (3 days, 6c), sunflowers tall (4 days, 10c), pumpkins slow and precious
  (6 days, 15c, sells for 55c).
- **Water:** key 5, the watering can. Watering raises a bed's soil moisture
  by 45%; moisture carries between days and dries out by 30% overnight.
  A watered crop grows a full day; a dry one only creeps along.
- **Harvest:** key 6, the harvest hand. Click a READY crop to sell it at
  once. The season's rewarded crop sells for double.
- **End Day:** click END DAY (or press Space). Crops grow, soil dries, the
  calendar advances, and the season turns every 7 days — Spring rewards
  carrots, Summer tomatoes, Autumn pumpkins, Winter sunflowers.

## What is on screen

- 12 garden beds with crops at several growth stages (seed → sprout →
  growing → mature → ready), each species drawn distinctly at every stage
- A gardener holding the watering can, and the tool following your cursor
- Seed shop + seed counts, harvest basket, coins earned
- A season calendar strip: current day highlighted, days left in the
  season, next season and its bonus crop

## Screenshots

The three screenshots are real renders of the game's own code, seeded with
`?shot=cover` (mid-game Summer garden), `?shot=planting` (Day 1, Spring)
and `?shot=harvest` (Day 19, Autumn harvest).

## Layout

- `main.ts` — the entry program: copies `game/` + `screenshots/` to the
  output dir and writes `dossier.json` with `buildDossier`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `game/index.html` — the page
- `game/src/crops.js` — crop species, growth stages, prices
- `game/src/soil.js` — soil moisture: watering, overnight drying
- `game/src/seasons.js` — the season calendar and season bonuses
- `game/src/inventory.js` — coins, seeds, harvest basket, shop
- `game/src/tools.js` — tool selection: seeds, watering can, hand
- `game/src/render.js` — all canvas drawing
- `game/src/input.js` — mouse + keyboard
- `game/src/game.js` — game state, demo states, the day loop
- `game/src/main.js` — boot

All art is drawn in code on a canvas. No network requests, no sounds
files (tiny WebAudio beeps are generated in code), no cookies, no
service worker, no `eval`.

## Run it

Serve `game/` with any static server and open `index.html`, e.g.
`python3 -m http.server` inside `game/`. To hand in the entry:
`MAKEFUN_OUTPUT_DIR=out node main.ts`.
