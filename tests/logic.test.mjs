// logic.test.mjs — plays the whole night headlessly through puzzles.js.
// Run: node tests/logic.test.mjs   (zero dependencies, Node 22+)
import assert from 'node:assert/strict';
import { newGame, objective, serialize, deserialize, has } from '../game/src/state.js';
import { useHotspot, examine, combineItems, harbourAnswers } from '../game/src/puzzles.js';
import { startTam, chooseTam } from '../game/src/dialogue.js';
import { takeHint } from '../game/src/journal.js';
import { HOTSPOTS, ROOMS, ITEMS } from '../game/src/config.js';

let passed = 0;
const check = (name, fn) => { fn(); passed += 1; console.log(`ok ${passed} - ${name}`); };
const use = (s, id, item = null) => useHotspot(s, id, item);

check('world shape: 6 rooms, 11 items, every hotspot in a real room', () => {
  assert.equal(Object.keys(ROOMS).length, 6);
  assert.equal(Object.keys(ITEMS).length, 11);
  for (const h of HOTSPOTS) assert.ok(ROOMS[h.room], h.id);
  assert.equal(HOTSPOTS.filter((h) => h.moth).length, 5);
  for (const room of Object.keys(ROOMS)) {
    assert.ok(HOTSPOTS.filter((h) => h.room === room && !h.moth).length >= 3, room);
  }
});

check('opening frame: chart + key in hand, cabinet is the objective', () => {
  const s = newGame();
  assert.deepEqual(s.inventory, ['chart', 'key']);
  assert.equal(s.selected, 'key');
  assert.match(objective(s), /cabinet/);
});

check('wrong uses teach and consume nothing', () => {
  const s = newGame();
  use(s, 'cabinet', 'chart');
  assert.equal(s.flags.cabinetOpen, false);
  assert.deepEqual(s.inventory, ['chart', 'key']);
  use(s, 'lantern', 'key');
  assert.equal(s.flags.lensClean, false);
  combineItems(s, 'chart', 'key');
  assert.deepEqual(s.inventory, ['chart', 'key']);
  const gate = use(s, 'gate');
  assert.equal(gate.exit, undefined, 'gate stays shut before the lantern burns');
});

check('kind playthrough: all 9 puzzles, ritual, best ending', () => {
  const s = newGame();
  use(s, 'cabinet', 'key');
  use(s, 'cabinet');
  assert.ok(has(s, 'cloth') && has(s, 'oilcan'));
  use(s, 'lantern', 'cloth');
  assert.equal(s.flags.lensClean, true);
  // Tam: kind greeting, promise, plums later
  let node = startTam(s);
  node = chooseTam(s, 'greet-kind');
  assert.equal(s.trust, 1);
  node = chooseTam(s, 'ask-specs');
  assert.equal(s.flags.specsPromised, true);
  node = chooseTam(s, 'ask-cat');
  assert.equal(chooseTam(s, 'leave'), null);
  // sardine -> cat -> spectacles
  use(s, 'fishstall');
  use(s, 'nets');
  assert.equal(s.flags.specsTaken, false, 'cat blocks the nets');
  use(s, 'cat', 'sardine');
  use(s, 'nets');
  assert.ok(has(s, 'spectacles'));
  use(s, 'plumbowl');
  node = startTam(s);
  node = chooseTam(s, 'give-plums');
  assert.equal(s.trust, 3);
  node = chooseTam(s, 'ask-bell');
  assert.equal(s.flags.ritualTaught, true);
  node = startTam(s);
  node = chooseTam(s, 'give-specs');
  assert.ok(has(s, 'crank') && has(s, 'striker'));
  assert.equal(s.trust, 4);
  // clock -> gull -> clapper
  use(s, 'nest');
  assert.equal(s.flags.clapperTaken, false, 'gull guards the nest');
  use(s, 'clockface', 'crank');
  use(s, 'nest');
  assert.ok(has(s, 'clapper'));
  // oil via waxed-chart funnel, chart survives
  use(s, 'barrel', 'oilcan');
  assert.ok(has(s, 'oilfull') && has(s, 'chart'));
  use(s, 'lantern', 'striker');
  assert.equal(s.flags.lampLit, false, 'no spark before oil');
  use(s, 'lantern', 'oilfull');
  use(s, 'lantern', 'striker');
  assert.equal(s.flags.lampLit, true);
  assert.equal(s.flags.gateOpen, true);
  assert.equal(use(s, 'gate').exit, 'bell');
  // bell: fit, rush once (resets), then do it properly
  use(s, 'rope');
  assert.equal(s.finished, false);
  use(s, 'bell', 'clapper');
  use(s, 'rope'); use(s, 'rope');
  assert.equal(s.flags.bellCalls, 2);
  use(s, 'rope');
  assert.equal(s.flags.bellCalls, 0, 'ringing over the echo resets the calls');
  assert.equal(s.finished, false);
  use(s, 'rope'); use(s, 'rope');
  assert.equal(harbourAnswers(s), true);
  const end = use(s, 'rope');
  assert.equal(end.finished, true);
  assert.equal(s.solved.length, 9);
  assert.ok(s.score >= 9 * 100 + 150 + 50, `score ${s.score}`);
  assert.equal(s.ending, 'The Bell Answers'); // trust 4 but no moths collected
});

check('rude playthrough still finishes: trust never blocks the story', () => {
  const s = newGame();
  use(s, 'cabinet', 'key'); use(s, 'cabinet'); use(s, 'lantern', 'cloth');
  startTam(s);
  chooseTam(s, 'greet-rude');
  assert.equal(s.trust, -1);
  chooseTam(s, 'ask-specs');
  use(s, 'fishstall'); use(s, 'cat', 'sardine'); use(s, 'nets');
  startTam(s);
  const node = chooseTam(s, 'give-specs');
  assert.match(node.text, /tax bill/, 'Tam remembers the rude greeting');
  assert.ok(has(s, 'crank') && has(s, 'striker'), 'bargain honoured anyway');
  chooseTam(s, 'ask-bell');
  use(s, 'clockface', 'crank'); use(s, 'nest');
  use(s, 'barrel', 'oilcan'); use(s, 'lantern', 'oilfull'); use(s, 'lantern', 'striker');
  use(s, 'bell', 'clapper');
  use(s, 'rope'); use(s, 'rope'); harbourAnswers(s); use(s, 'rope');
  assert.equal(s.finished, true);
  assert.equal(s.ending, 'One Ring for Home');
});

check('bell refuses the untaught: ritual must be learned from Tam', () => {
  const s = newGame();
  s.flags.clapperFitted = true;
  use(s, 'rope');
  assert.equal(s.flags.bellCalls, 0);
  assert.match(s.say.text, /Tam/);
});

check('moths, examine points, hints cost score and escalate', () => {
  const s = newGame();
  use(s, 'moth-lantern');
  use(s, 'moth-lantern');
  assert.equal(s.moths.length, 1, 'a moth counts once');
  const before = s.score;
  examine(s, 'window');
  examine(s, 'window');
  assert.equal(s.score, before + 5, 'first look +5, second look free');
  const h1 = takeHint(s);
  const h2 = takeHint(s);
  assert.notEqual(h1, h2);
  assert.equal(s.hintsUsed, 2);
});

check('save round-trips and rejects garbage', () => {
  const s = newGame();
  use(s, 'cabinet', 'key');
  const restored = deserialize(serialize(s));
  assert.equal(restored.flags.cabinetOpen, true);
  assert.deepEqual(restored.inventory, s.inventory);
  assert.equal(deserialize('not json'), null);
  assert.equal(deserialize('{"x":1}'), null);
});

check('objective always names the next story beat', () => {
  const s = newGame();
  const seen = new Set();
  const step = (fn) => { fn(); seen.add(objective(s)); };
  seen.add(objective(s));
  step(() => { use(s, 'cabinet', 'key'); use(s, 'cabinet'); });
  step(() => use(s, 'lantern', 'cloth'));
  step(() => { use(s, 'fishstall'); use(s, 'cat', 'sardine'); use(s, 'nets'); });
  step(() => { startTam(s); chooseTam(s, 'greet-kind'); chooseTam(s, 'ask-specs'); });
  assert.ok(seen.size >= 4, [...seen].join(' | '));
});

console.log(`\n${passed}/9 logic tests passed`);
