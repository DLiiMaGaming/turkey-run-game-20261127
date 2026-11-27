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
  `farmer`, `world`, `render`, `main`.
- `screenshots/` — real renders of the game taken while playtesting.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
