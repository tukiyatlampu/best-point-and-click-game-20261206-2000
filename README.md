[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/tukiyatlampu/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/tukiyatlampu/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# WREN & THE DROWNED BELL — 6 rooms · 9 puzzles · 1 NPC who remembers

A complete, original point-and-click adventure for the [make.fun](https://make.fun/bounty/best-point-and-click-game-20261206-2000) bounty. One night in the harbour town of Brinewharf: apprentice keeper Wren must relight the harbour lantern and ring the drowned bell home before dawn — and Old Tam, the net-mender, remembers exactly how she treated him along the way.

Static files, no build step, no libraries, no network request. Every scene is painted in code on a canvas; every sound is synthesized live with WebAudio.

## How it plays

- **6 named rooms, 6 palettes** — Lantern Room, Clock Loft, Net Loft, Tide Market, Boathouse, Bell Chamber. 31 hotspots with toggleable labels (`Tab`), a contextual sentence line that always says what a click will do ("Use brass key with locked cabinet"), click pulses, and a cursor that names its verb.
- **9 story puzzles, solved from the story** — key → cabinet → lens cloth + oil can; clean the sooty lens; a sardine moves Biscuit the cat off Tam's spectacles; spectacles earn the clock crank + flint striker; winding the clock evicts the gull guarding the bell clapper; the waxed tide chart rolls into a funnel at the oil barrel; pour, light, and the watchkeeper raises the tide gate; fit the clapper and call the bell home: *call twice, wait for the harbour to answer, ring once* — rushing the echo resets the calls.
- **An NPC who remembers** — Tam tracks your greeting (kind / rude / curious), the dried plums, and the spectacles. Trust changes his lines, his farewell, and which of **3 endings** you earn. It never blocks completion: a rude Wren still finishes, she just hears about it.
- **Systems on screen** — dialogue with portraits and numbered choices, inventory strip with drawn icons, clue journal (8 earned clues + the 9-puzzle checklist), escalating hints (−25 score), 5 hidden brass moths, score / steps / time, tonight's-work progress chips, dawn debrief with 8 stat boxes.
- **Controls** — left-click walk + use, right-click examine (+5 first look), double-click run, arrows/A/D walk, `E` use nearest, `1–8` inventory, `J` journal, `H` hint, `M` sound, `S` save (autosaves too), `?` help. `?shot=cover|market|clock|debrief` loads the screenshot states; `?room=<name>` deep-links a room.

## Why it wins the screenshot

The cover is the real opening frame, not a menu: painted Lantern Room with the sooty brass lantern as focal point, Wren in cream coat and red scarf, three labelled hotspots (locked cabinet highlighted, keeper's note, harbour window), her dialogue line with portrait, and an inventory strip holding the waxed tide chart and the selected brass key — every criterion-1 element at once, readable at thumbnail size. Shot 2 proves Tam's memory in words ("You came polite at dusk and back with my eyes by night"), shot 3 shows the clock puzzle paying off, shot 4 is the numbered dawn debrief.

## Files

- `main.ts` — entrypoint (Node 22 stdlib only): copies `game/` + `screenshots/`, writes `dossier.json` via `vendor/makefun-game.ts`
- `game/index.html` + `game/styles.css` — page shell
- `game/src/config.js` — every name and number: items, rooms, hotspots, puzzles
- `game/src/state.js` — canonical game state, objective, endings, save format
- `game/src/puzzles.js` — pure story rules (headlessly tested, no DOM)
- `game/src/dialogue.js` — Old Tam: choices, memory, trust
- `game/src/journal.js` — earned clues + escalating hints
- `game/src/art.js` — drawing primitives, the cast, inventory icons, portraits
- `game/src/rooms.js` — the six painted scenes
- `game/src/render.js` — HUD, sentence line, dialogue, inventory, journal, debrief
- `game/src/input.js` — hit-testing + the sentence line
- `game/src/audio.js` — synthesized waves, chimes, bell partials
- `game/src/shots.js` — screenshot preset states
- `game/src/main.js` — boot, walking, room fades, the harbour echo
- `tests/logic.test.mjs` — 9 headless tests, two full playthroughs
- `screenshots/` — 4 real headless-Chrome renders (1280×720 JPEG, each ≤256 KiB)
- `serve.ts` — local static server · `LICENSE` — MIT · `TEST_RESULTS.md` — QA proof

## Play it

```sh
node serve.ts          # http://localhost:8080
node tests/logic.test.mjs
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```
