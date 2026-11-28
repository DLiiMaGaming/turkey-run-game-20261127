[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/DLiiMaGaming/turkey-run-game-20261127/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/DLiiMaGaming/turkey-run-game-20261127/reward.svg)](https://make.fun/c/turkey-run-game-01)

# Gobble Dash — The Great Thanksgiving Escape

A complete, original 2D turkey escape game built for
[make.fun's "Make the best turkey escape game" bounty](https://make.fun/c/turkey-run-game-01)
($250 prize pool, 20 paid places).

You are **Giblet, the turkey**. Tonight you are dinner. Outrun **Farmer Bram**
across 900 metres — farmyard, barn, kitchen — and reach the woods before he
catches you with the carving knife.

## How to play

Open `game/index.html` in a desktop browser (no build step, no network —
every file the game loads lives under `game/`), or serve it with:

```sh
node serve.ts   # http://localhost:8080
```

| Key | Action |
| --- | --- |
| `Space` / `↑` | Jump |
| `↓` | Duck, slide, and hide in the hay |
| `Shift` | Sprint (drains stamina) |
| `P` | Pause |
| `M` | Mute |
| `R` | Run again after an ending |

## What's new in v2

- **Near-miss bonus** — jump a fence clean, slide under a beam, or let a
  carving knife shave past, and the game pays `CLOSE! +25` with a floating
  popup and a two-note blip. Dodging well is now worth points, not just
  survival.
- **Stage banners** — crossing into the barn or the kitchen flashes a big
  banner with that stage's warning, so the run's rising danger reads at a
  glance.
- **Best run on the title** — after a run, the title shows your best
  distance and score: the reason to run again.
- **Richer scenery** — autumn trees march past the farmyard, leaves drift
  over the title and the farmyard, and the kitchen has a leaf garland, a
  shelf with the pumpkin pie, and a proper oven: stovetop burners, a pie
  cooling on top, and fire glowing behind its door window.
- **Clearer feedback** — pickups pop their points where they were grabbed,
  and a hurt turkey shakes the screen for a beat.
- **A farmer who tires** — a chase cannot run forever: after a few seconds
  Farmer Bram is winded, bent over panting, and the turkey that kept
  running gets its breather (sooner in the kitchen, where he runs
  hardest). After he gives up a chase or a search he needs a few seconds
  before he can spot the turkey again, so one chase cannot roll straight
  into the next from closer and closer. And the run's first hay bale
  always arrives before the first chase, so hiding is learned before it
  is needed.
- **Cleaner structure** — scenery moved out of `render.js` into
  `src/scenery.js`, and all the juice (popups, shake, leaves) lives in
  `src/effects.js`, one job per file.

## What's in the game

- **A farmer with a brain** — Farmer Bram patrols, spots you in his vision
  cone, gives chase, throws carving knives, and searches the last place he
  saw you when you vanish into the hay. Hide, break line of sight, or
  out-sprint him.
- **Three stages that get harder** — the farmyard (fences, traps, rolling
  pins), the barn (low beams to slide under, hay to hide in), the kitchen
  (the oven's flame jets, the carving knife's home turf).
- **Hazards and treats** — mousetraps, fences, oven flames, thrown knives;
  corn, pumpkin pie, gravy and a rare golden feather, with a combo bonus.
- **Full game shell** — title screen, HUD (score, distance to freedom,
  lives, stamina, spotted meter), caught and escaped end screens with
  restart, pause, and synthesized WebAudio sound (gobbles included).
- **Original art and sound** — every sprite is drawn in canvas code and
  every sound is synthesized live; no copied assets.

## Layout

- `main.ts` — the entry program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` (Node 22, standard library only).
- `game/` — the playable game as static files (`index.html` + `src/`).
- `game/src/` — one file per job: `config`, `input`, `audio`, `turkey`,
  `farmer`, `world`, `render`, `scenery`, `effects`, `main`.
- `screenshots/` — real renders of the game taken while playtesting.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
