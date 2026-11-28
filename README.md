[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/nimonandang15/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/nimonandang15/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — a bedtime puzzle that dims you to sleep

Built for the make.fun bounty: https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95

A complete, original, playable web app for the make.fun bounty
**“Lullock: the bedtime puzzle that dims you to sleep”**
(https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95).
No install, no network: serve `game/` with any static server and open
`index.html` in desktop Chrome.

## How a session goes

One slow rotating puzzle. Eight dream petals turn on a ring around a sleeping
crescent moon; drag slowly (or use ← →) until each petal's star settles on
its faint constellation point. Every star that settles dims the scene a
little and quiets the soft pad underneath it. When all eight are home, the
session closes on a short breathing cue — three slow breaths in and out —
and then wishes you sleep well. No score, no timer, no fail state, no fast
action: the whole point is a calm wind down.

## Play

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Drag with mouse or touch, or hold ← / →. Press R (or click) after the
session closes to dream again. Sound starts on your first touch; it is a
synthesized pad and chime (Web Audio API, no sound files).

## Layout

- `game/index.html` — the page: canvas, status line, module entry
- `game/src/config.js` — palette and pacing (everything slow, on purpose)
- `game/src/puzzle.js` — ring, petals, settling, dimming, breathing cue
- `game/src/render.js` — night sky, sleeping moon, ring, breathing circle
- `game/src/audio.js` — synthesized pad + settle chime
- `game/src/input.js` — drag + arrow keys
- `game/src/shots.js` — `?shot=start|dimmed|breathing` presets for screenshots
- `game/src/main.js` — frame loop and wiring
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library
- `screenshots/` — three real renders of the app (start, dimmed, breathing)

## License

MIT — see `LICENSE`.
