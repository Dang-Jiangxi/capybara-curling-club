# Capybara Curling Club — 噜噜冰壶俱乐部

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/Dang-Jiangxi/capybara-curling-club/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/Dang-Jiangxi/capybara-curling-club/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

A complete, original curling game in one self-contained `game/index.html`
(canvas 2D, generated WebAudio sound, zero network requests, zero external
assets — works offline from `file://` in desktop Chrome).

You captain the **Orange Capybaras** (mascot 噜噜, orange on head) against
the **Teal Otters** over 4 ends (2/4/6 selectable), 6 stones per team per
end. The hammer (last stone) goes to the team that did *not* score; a blank
end keeps it. Scoring is the real rule: the team with the stone closest to
the button scores one for every stone nearer than the opponent's best, with
a measured end-of-end ceremony (rings drawn from the button to each counting
stone), confetti, and a match-end trophy screen with rematch.

**Delivery & physics.** Aim with the mouse — a dotted line previews the exact
curl path (simulated with the same integrator as the game) and marks the
predicted rest position or first impact. `A`/`D` (or `Q`/`E`, arrow keys, or
the on-screen selector) chooses left / straight / right turn. Hold mouse or
Space to charge the power meter (guard ≈ 55%, draw ≈ 71%, takeout ≈ 85%+,
zones marked on the meter), release to deliver. Stones slide with friction,
curl that bites harder as they slow, rotating handles, granite speckles,
shadows and ice reflections; collisions transfer momentum with ice-chip
particles, screen shake on big hits, and generated clack sounds, so guards,
freezes, raises and takeouts all work. A delivered stone that stops short of
the far hog line without touching another stone is hogged and removed;
stones out the back or sides leave play.

**Sweeping.** While your stone slides, hold Space / mouse and wiggle:
two capybara sweepers scrub ahead of the stone with an animated brush and a
polished-ice trail, stretching the stone and straightening its curl, with a
sweep-effectiveness meter. You may also sweep an Otter stone once it crosses
the far hog line (the real rule). The Otters sweep their own light stones.

**AI.** The Otters plan every shot by simulation search — hundreds of
candidate angle/power/turn combinations are played out through the physics
engine (collisions included) and scored on counting stones, shot stone and
guards — then human-like error is added by difficulty (easy / normal / hard).
They draw, guard, freeze and take out as the position demands.

**Polish.** Pebbled, scratched, sheened ice with painted house rings, hog
and back lines; crowd tiers, club banners and board ads; live scoreboard
with per-end scores, totals, end and hammer indicator; stones-remaining
icons; play-by-play commentary and toasts; generated WebAudio (slide rumble,
collision clacks, brush swishes, crowd cheers, scoring chimes) with mute;
help overlay, pause, difficulty and ends selectors on the title screen.

## Play

Open `game/index.html` in desktop Chrome (works offline).

Controls: mouse aim · `A`/`D` curl · hold mouse/Space charge, release
deliver · hold + wiggle to sweep · `H` help · `P` pause · `M` mute ·
`Enter` confirm · `R` rematch on end screens.

## Hand in (grader entrypoint)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22+) copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the vendored make.fun library
(`vendor/makefun-game.ts`).

Screenshots in `screenshots/` are real browser renders of the game
(`?shot=title|sweep|house|score&seed=7` poses), first by name is the cover.
`tools/shoot.mjs` regenerates them and runs a headless gameplay smoke test
(delivery, sweeping, AI turns, end scoring, hammer pass, hog rule).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
