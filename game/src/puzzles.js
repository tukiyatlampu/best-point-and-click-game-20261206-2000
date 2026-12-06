// puzzles.js — the story's rules: what using a thing on a place actually does.
// Pure logic over state.js, no DOM and no canvas, so tests/logic.test.mjs can
// play the whole night headlessly. Every refusal teaches; nothing is consumed
// by a wrong guess, and no essential object can ever be lost.

import { ITEMS, SCORE, hotspotById } from './config.js';
import { endingFor, give, has, learn, say, solve, take } from './state.js';

const ev = (s, who, text, extra = {}) => { say(s, who, text); return { sound: 'click', ...extra }; };
const wren = (s, text, extra) => ev(s, 'Wren', text, extra);

export function examine(s, id) {
  const f = s.flags;
  const first = !s.examined.includes(id);
  if (first) { s.examined.push(id); s.score += SCORE.examine; }
  const lines = {
    cabinet: f.cabinetOpen ? 'Open. The cloth and oil can were exactly where keepers have left them for forty years.'
      : 'Locked. Brass lock, brass keyhole, and I am holding a brass key. The night is not subtle.',
    lantern: f.lampLit ? 'Burning steady and gold. Somewhere out there, a watchkeeper just stood up.'
      : !f.lensClean ? 'The great lens is black with soot. Even lit, this would shine like a coal.'
      : f.oilPoured ? 'Clean lens, oil in the reservoir. One spark and Brinewharf has its light back.'
      : 'Clean lens, empty reservoir. It needs oil from the boathouse barrel.',
    note: '"Soot on the lens, oil in the boathouse barrel, striker with Tam. In that order, Wren. And mind the bell: wait until the harbour finishes answering. — M."',
    window: 'The harbour at night: masts, moonlight, and one boat still out there listening for the bell.',
    clockface: f.clockWound ? 'Ticking like a heartbeat. The harbour knows what time it is again.'
      : 'Stopped at 11:47, the minute the tide turned. The winding square is empty \u2014 it wants its crank.',
    nest: f.clapperTaken ? 'An empty nest and one offended feather. The gull will forgive us by spring.'
      : f.gullGone ? 'The gull is gone and something brass glints under the twigs. That is no egg.'
      : 'A gull is sitting on the nest like it owns the loft. Under her, barely visible: something brass.',
    gears: 'Gears the size of dinner plates, oiled and patient. Everything here waits for the crank.',
    nets: f.specsTaken ? 'Nets, tar, and the warm dent where a cat used to be.'
      : f.catMoved ? 'There \u2014 a glint of round glass among the twine. Tam\u2019s spectacles.'
      : 'A mountain of nets. Something small and round glints underneath, and something furry sleeps on top.',
    cat: f.catMoved ? 'Biscuit, sardine-drunk and content, washing a paw like royalty.'
      : 'Biscuit. Asleep on the nets, one ear rotating like a harbour radar. She moves for sardines. Only sardines.',
    barrels: 'Tar barrels. They smell of boats and bad decisions.',
    tam: 'Old Tam: forty years mending nets, one eye on the tide, both ears on everybody\u2019s business.',
    fishstall: f.sardineTaken ? 'The stall is shut, but the harbour cats know. They always know.'
      : 'Silver sardines on ice, left out for the night cats. One would not be missed. Probably.',
    plumbowl: f.plumsTaken ? 'An empty bowl and a small sign: "For Tam, when he pretends not to want them."'
      : 'Dried plums under a cloth, with a sign: "For Tam, when he pretends not to want them."',
    notice: '"When the lantern burns, the watchkeeper raises the tide gate. No light, no crossing."',
    gate: f.gateOpen ? 'Raised. The watchkeeper saw the lantern and did his part of the old bargain.'
      : 'The tide gate is down and the watchkeeper is asleep across the water. He wakes for one thing: the lantern, burning.',
    barrel: 'Lamp oil, deep and golden. The barrel has no funnel, and the can has a narrow mouth. Waxed paper rolls, though\u2026',
    boat: 'The "Second Breakfast", asleep on her blocks, dreaming of weather.',
    ropes: 'Rope coils, each labelled in Tam\u2019s hand. He labels everything except his own spectacles, apparently.',
    bell: f.clapperFitted ? 'The drowned bell, whole again, hanging over black water. She is ready to be called home.'
      : 'The drowned bell. Beautiful, green with age, and silent \u2014 her clapper is missing.',
    rope: f.clapperFitted ? 'The bell rope, worn smooth. Call twice. Wait for their answer. Ring once for home.'
      : 'The bell rope. Pulling it now would only swing a silent bell.',
    pool: 'A tide pool holding the moon, two crabs, and my reflection, looking more confident than I feel.',
  };
  const h = hotspotById(id);
  if (id === 'note') { f.noteRead = true; learn(s, 'note'); }
  if (id === 'notice') { f.noticeRead = true; learn(s, 'notice'); }
  if (id === 'chart') learn(s, 'chart');
  return wren(s, lines[id] || `The ${h ? h.name : 'thing'} keeps its secrets.`, { sound: 'examine' });
}

export function examineItem(s, item) {
  if (item === 'chart') learn(s, 'chart');
  return wren(s, ITEMS[item].desc, { sound: 'examine' });
}

// Using one inventory item on another: only the chart-and-can idea is real,
// and even that happens at the barrel. Everything else answers in character.
export function combineItems(s, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'chart+oilcan') return wren(s, 'Roll the waxed chart into a funnel\u2026 at the barrel. Here I would just pour oil on the floor.');
  if (pair === 'cloth+oilcan' || pair === 'cloth+oilfull') return wren(s, 'The cloth has suffered enough for one night.');
  if (pair === 'key+striker') return wren(s, 'Brass on flint. A tiny spark, a large lack of purpose.');
  return wren(s, `The ${ITEMS[a].name} and the ${ITEMS[b].name} regard each other politely and do nothing.`);
}

export function useHotspot(s, id, item = null) {
  const f = s.flags;
  const h = hotspotById(id);
  if (!h) return wren(s, 'Nothing there but night air.');
  s.steps += 1;

  if (h.moth) {
    if (s.moths.includes(id)) return wren(s, 'That moth is already in my pocket, being brass at me.');
    s.moths.push(id);
    s.score += SCORE.moth;
    learn(s, 'moths');
    return wren(s, `A brass moth, hidden where only a keeper would look. ${s.moths.length} of 5. (+${SCORE.moth})`,
      { sound: 'moth', toast: `Brass moth ${s.moths.length}/5  ·  +${SCORE.moth}` });
  }

  switch (id) {
    case 'cabinet': {
      if (!f.cabinetOpen) {
        if (item !== 'key') return wren(s, 'Locked. The brass key in my pocket is feeling very relevant.');
        f.cabinetOpen = true;
        solve(s, 'cabinet', SCORE.puzzle);
        return wren(s, 'The lock turns like it was waiting. Inside: a lens cloth and the oil can, exactly where Mother said.',
          { sound: 'unlock', toast: `Puzzle solved  ·  +${SCORE.puzzle}` });
      }
      if (!f.clothTaken || !f.canTaken) {
        f.clothTaken = true; f.canTaken = true;
        give(s, 'cloth'); give(s, 'oilcan');
        s.selected = 'cloth';
        return wren(s, 'Taken: the lens cloth and the empty oil can. Soot first, oil second, spark third.',
          { sound: 'take', toast: 'Took lens cloth + empty oil can' });
      }
      return wren(s, 'Empty now, except for forty years of keeper fingerprints.');
    }
    case 'lantern': {
      if (item === 'cloth') {
        if (f.lensClean) return wren(s, 'Already clean enough to read the tide by.');
        f.lensClean = true;
        solve(s, 'lens', SCORE.puzzle);
        return wren(s, 'Soot comes away in black ribbons. Underneath, the lens is clear as harbour glass.',
          { sound: 'clean', toast: `Puzzle solved  ·  +${SCORE.puzzle}` });
      }
      if (item === 'oilfull') {
        if (!f.lensClean) return wren(s, 'Oil first and soot forever. Clean the lens before I feed it.');
        if (f.oilPoured) return wren(s, 'The reservoir is full. More oil would just be showing off.');
        take(s, 'oilfull'); give(s, 'oilcan');
        f.oilPoured = true;
        s.selected = has(s, 'striker') ? 'striker' : null;
        return wren(s, 'Oil poured, not a drop spilled. Now it wants a spark \u2014 Tam\u2019s striker, if I had it.',
          { sound: 'pour', toast: 'Lantern reservoir full' });
      }
      if (item === 'oilcan') return wren(s, 'An empty can pours nothing but optimism. Fill it at the boathouse barrel.');
      if (item === 'striker') {
        if (f.lampLit) return wren(s, 'Already burning. Striking it again would be applause, not help.');
        if (!f.lensClean) return wren(s, 'Light behind soot helps nobody. Clean the lens first.');
        if (!f.oilPoured) return wren(s, 'A spark with no oil is just a brief opinion. Pour the oil first.');
        f.lampLit = true; f.gateOpen = true;
        solve(s, 'lamp', SCORE.puzzle);
        learn(s, 'notice');
        return wren(s, 'It catches. Gold light rolls across the harbour \u2014 and far off, the watchkeeper raises the tide gate.',
          { sound: 'lamp', toast: `Lantern lit  ·  tide gate raised  ·  +${SCORE.puzzle}` });
      }
      return examine(s, 'lantern');
    }
    case 'note': case 'window': case 'gears': case 'barrels': case 'boat':
    case 'ropes': case 'pool': case 'notice':
      return examine(s, id);
    case 'clockface': {
      if (item === 'crank') {
        if (f.clockWound) return wren(s, 'Wound and ticking. Winding more would bully the gears.');
        f.clockWound = true; f.gullGone = true;
        solve(s, 'clock', SCORE.puzzle);
        learn(s, 'clapper');
        return wren(s, 'The crank turns, the gears remember, and the chime rolls out \u2014 straight through one very surprised gull.',
          { sound: 'chime', toast: `Clock wound  ·  gull evicted  ·  +${SCORE.puzzle}` });
      }
      if (!f.clockWound) return wren(s, 'Stopped at 11:47. It wants its crank, and Tam has the crank.');
      return examine(s, 'clockface');
    }
    case 'nest': {
      if (f.clapperTaken) return examine(s, 'nest');
      if (!f.gullGone) return wren(s, 'The gull stares at me like I owe her rent. I need her gone \u2014 a loud chime would do it.');
      f.clapperTaken = true;
      give(s, 'clapper');
      solve(s, 'clapper', SCORE.puzzle);
      return wren(s, 'Under the twigs: the spare bell clapper, stored here since before the gulls. Sorry, madam.',
        { sound: 'take', toast: `Took bell clapper  ·  +${SCORE.puzzle}` });
    }
    case 'cat': {
      if (item === 'sardine') {
        if (f.catMoved) return wren(s, 'Biscuit is already in sardine heaven. A second would be bribery.');
        take(s, 'sardine');
        f.catMoved = true;
        return wren(s, 'One silver sardine, presented with ceremony. Biscuit relocates like a small furry tide.',
          { sound: 'cat', toast: 'Biscuit moved  ·  nets unguarded' });
      }
      return examine(s, 'cat');
    }
    case 'nets': {
      if (f.specsTaken) return examine(s, 'nets');
      if (!f.catMoved) return wren(s, 'I reach for the glint and Biscuit opens one eye. That eye says: sardine, or else.');
      f.specsTaken = true;
      give(s, 'spectacles');
      solve(s, 'spectacles', SCORE.puzzle);
      s.selected = 'spectacles';
      return wren(s, 'Tam\u2019s spectacles, twine-mended and clean. Back to Tide Market with them.',
        { sound: 'take', toast: `Took Tam\u2019s spectacles  ·  +${SCORE.puzzle}` });
    }
    case 'tam': {
      if (item === 'spectacles' || item === 'plums') return { sound: 'click', dialogue: 'tam' };
      if (item) return wren(s, `Tam looks at the ${ITEMS[item].name}. "That\u2019s not spectacles, Wren."`);
      return { sound: 'click', dialogue: 'tam' };
    }
    case 'fishstall': {
      if (f.sardineTaken) return examine(s, 'fishstall');
      f.sardineTaken = true;
      give(s, 'sardine');
      s.selected = 'sardine';
      learn(s, 'cat');
      return wren(s, 'One silver sardine, borrowed from the night cats. Biscuit is about to make a decision.',
        { sound: 'take', toast: 'Took silver sardine' });
    }
    case 'plumbowl': {
      if (f.plumsTaken) return examine(s, 'plumbowl');
      f.plumsTaken = true;
      give(s, 'plums');
      return wren(s, 'Dried plums, for Tam, when he pretends not to want them. The sign knows him well.',
        { sound: 'take', toast: 'Took dried plums' });
    }
    case 'gate': {
      if (!f.gateOpen) return wren(s, 'The tide gate is down. The watchkeeper wakes when the lantern burns \u2014 that is the old bargain.');
      return { sound: 'gate', exit: 'bell', enterX: 220 };
    }
    case 'barrel': {
      if (item === 'oilcan') {
        take(s, 'oilcan'); give(s, 'oilfull');
        s.selected = 'oilfull';
        solve(s, 'oil', SCORE.puzzle);
        learn(s, 'chart');
        return wren(s, 'I roll the waxed tide chart into a funnel, exactly as the old keeper wrote. It pours true. Full can, clean chart.',
          { sound: 'pour', toast: `Oil can full  ·  chart unharmed  ·  +${SCORE.puzzle}` });
      }
      if (item === 'oilfull') return wren(s, 'Already full. The barrel and I have done our work.');
      if (item === 'chart') return wren(s, 'The chart rolls into a perfect funnel. Now I need the empty can under it.');
      return examine(s, 'barrel');
    }
    case 'bell': {
      if (item === 'clapper') {
        if (f.clapperFitted) return wren(s, 'Already fitted. She hangs whole and waiting.');
        take(s, 'clapper');
        f.clapperFitted = true;
        return wren(s, 'The clapper seats with a deep, satisfied clunk. The drowned bell is whole again.',
          { sound: 'clunk', toast: 'Clapper fitted  ·  now call her home' });
      }
      return examine(s, 'bell');
    }
    case 'rope':
      return pullRope(s);
    default:
      if (h.exit) return { sound: 'steps', exit: h.exit, enterX: h.enterX };
      return examine(s, id);
  }
}

// The ritual Tam teaches: call twice, WAIT for the harbour to answer, ring once.
// main.js sets flags.bellAnswered when the echo returns; pulling early resets
// the calls but never punishes beyond Wren knowing better.
export function pullRope(s) {
  const f = s.flags;
  if (s.finished) return wren(s, 'She has answered. Let the dawn do the rest.');
  if (!f.clapperFitted) return wren(s, 'I pull, and the bell swings in silence. No clapper, no voice. She needs hers back.');
  if (!f.ritualTaught) {
    f.bellCalls = 0;
    return wren(s, 'I could just ring her\u2026 but Tam would know. Tam always knows. Ask him how it is done.');
  }
  if (f.bellCalls < 2) {
    f.bellCalls += 1;
    if (f.bellCalls === 2) {
      return wren(s, 'Second call rolls over the water. Now \u2014 wait for their answer.',
        { sound: 'bell', awaitEcho: true, toast: 'Called twice  ·  waiting for the answer\u2026' });
    }
    return wren(s, 'First call: deep, green, enormous. Once more, then patience.', { sound: 'bell' });
  }
  if (!f.bellAnswered) {
    f.bellCalls = 0;
    return wren(s, 'Too soon \u2014 I rang over the echo and she went quiet. Call twice. Wait. Then once.',
      { sound: 'bell-dull', toast: 'Rushed it  ·  the calls reset' });
  }
  f.bellRung = true;
  s.finished = true;
  s.ending = endingFor(s);
  solve(s, 'bell', SCORE.puzzle);
  s.score += SCORE.ritual;
  return wren(s, 'Once, for home. The sound comes back off the water like the harbour itself answering.',
    { sound: 'bell-final', toast: `The bell answers  ·  +${SCORE.puzzle + SCORE.ritual}`, finished: true });
}

export function harbourAnswers(s) {
  if (s.flags.bellCalls === 2 && !s.finished) {
    s.flags.bellAnswered = true;
    say(s, 'The harbour', 'Far off, faint and true: an answering echo. Now. Once, for home.');
    return true;
  }
  return false;
}
