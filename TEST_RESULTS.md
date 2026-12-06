# TEST_RESULTS — WREN & THE DROWNED BELL

Real runs on this machine, 2026-12-07 (WIB). Zero errors everywhere.

## Headless logic tests — `node tests/logic.test.mjs`

```
ok 1 - world shape: 6 rooms, 11 items, every hotspot in a real room
ok 2 - opening frame: chart + key in hand, cabinet is the objective
ok 3 - wrong uses teach and consume nothing
ok 4 - kind playthrough: all 9 puzzles, ritual, best ending
ok 5 - rude playthrough still finishes: trust never blocks the story
ok 6 - bell refuses the untaught: ritual must be learned from Tam
ok 7 - moths, examine points, hints cost score and escalate
ok 8 - save round-trips and rejects garbage
ok 9 - objective always names the next story beat

9/9 logic tests passed
```

The two playthroughs drive the real `puzzles.js` + `dialogue.js` end to end:
cabinet → lens → sardine/cat/spectacles → crank+striker → clock/gull/clapper →
chart-funnel oil → pour/light/gate → clapper → bell ritual (including one
rushed ring that resets the calls) → ending. The rude path proves trust never
softlocks the story; wrong uses consume nothing.

## Static serve — `PORT=18099 node serve.ts`

- `GET /` → 200, 720 B (game/index.html)
- `GET /src/main.js` → 200
- `grep -rInE "https?://|fetch\(|XMLHttpRequest" game/` → no matches (no network request possible)

## Syntax — every module parses

`node --check` clean on all 12 files in `game/src/`.

## Entrypoint / dossier — `MAKEFUN_OUTPUT_DIR=<dir> node main.ts`

- exit 0; writes `game/`, `screenshots/`, `dossier.json` (901,659 bytes, under the 1.5 MiB cap)
- run twice into two directories: `diff -r` identical (deterministic, as the grader requires)
- `game/` is 172 KiB, 14 files (caps: 993 entries / 48 MiB); `game/index.html` 720 B (cap 1 MiB)

## Screenshots — real headless-Chrome renders, 1280×720 JPEG

Taken with chrome-headless-shell against the local server (`?shot=cover|market|clock|debrief`),
converted PNG→JPEG q86. Each under the 256 KiB cap; long side 1280, short side 720.

| file | bytes | shows |
|---|---|---|
| `1-cover.jpg` | 131,772 | Lantern Room opening: sooty lantern, highlighted locked cabinet, keeper's note, harbour window, Wren, dialogue line, inventory chart + selected brass key, sentence "Use brass key with locked cabinet" |
| `2-tam-remembers.jpg` | 150,587 | Tide Market dialogue: Tam's memory line, trust +1, 4 choices, 6-item inventory, toast |
| `3-clock-loft.jpg` | 144,242 | Clock wound, gull evicted, clapper glinting under the nest, 7-item inventory |
| `4-dawn-debrief.jpg` | 141,672 | Bell Chamber at dawn + debrief: Keeper of the Dawn, 8 stat boxes, 9/9 work chips |

All four were visually inspected; layout defects found in round 1 (buttons cut
off at the panel bottom, 4th dialogue choice clipped, debrief covering the
bell, farewell text overflow) were fixed and re-rendered.

## Package checks

- `.makefun/owner.json` — exactly 58 bytes: `{"wallet": "G9dDsodYieJBpsE5wBZS2drwBBRrRCF6ait6z7fhdod"}` + newline
- `vendor/makefun-game.ts` — byte-identical to the kit starter (md5 `2da03e097f2d64ae65e3d1c3586e652a`)
- `LICENSE` — MIT (kit starter, OSI-approved)
- README carries the three live make.fun badges (competition / rank / reward)
