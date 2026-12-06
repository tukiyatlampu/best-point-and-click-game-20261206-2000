// state.js — the one canonical shape of a night in Brinewharf.
// Everything the game remembers lives here: flags, inventory, Tam's trust,
// the journal, the score. puzzles.js mutates it, render.js only reads it.

export function newGame() {
  return {
    room: 'lantern',
    wrenX: 468,            // scene x; Wren starts between note and lantern, key in hand
    facing: 1,
    inventory: ['chart', 'key'],
    selected: 'key',       // the cover sentence: "Use brass key with locked cabinet"
    flags: {
      cabinetOpen: false, clothTaken: false, canTaken: false,
      lensClean: false, oilPoured: false, lampLit: false,
      tamMet: false, tamGreeted: '',      // 'kind' | 'rude' | 'curious' — Tam remembers
      specsPromised: false, specsTaken: false, specsGiven: false,
      sardineTaken: false, plumsTaken: false, plumsGiven: false,
      catMoved: false, crankGiven: false, strikerGiven: false,
      clockWound: false, gullGone: false, clapperTaken: false,
      gateOpen: false, clapperFitted: false,
      bellCalls: 0, bellAnswered: false, bellRung: false,
      ritualTaught: false, noteRead: false, noticeRead: false,
    },
    trust: 0,              // Tam's memory of Wren, -2..+5; never blocks the story
    solved: [],            // puzzle ids, in solve order
    moths: [],             // brass moth hotspot ids collected (5 hidden)
    examined: [],          // hotspot ids examined once for +5
    journal: [],           // clue ids, in discovery order (journal.js owns the text)
    score: 0,
    steps: 0,              // meaningful actions taken
    hintsUsed: 0,
    startedAt: 0,          // ms epoch, set by main.js; presets pin it for screenshots
    finished: false,
    ending: '',
    say: { who: 'Wren', text: 'Relight the lantern. Ring the bell. Bring them home.' },
    toast: '',             // small journal/score announcement, fades in render
  };
}

export const has = (s, item) => s.inventory.includes(item);

export function give(s, item) {
  if (!has(s, item)) s.inventory.push(item);
}

export function take(s, item) {
  s.inventory = s.inventory.filter((i) => i !== item);
  if (s.selected === item) s.selected = null;
}

export function solve(s, puzzleId, points) {
  if (s.solved.includes(puzzleId)) return false;
  s.solved.push(puzzleId);
  s.score += points;
  return true;
}

export function learn(s, clueId) {
  if (s.journal.includes(clueId)) return false;
  s.journal.push(clueId);
  return true;
}

export function say(s, who, text) {
  s.say = { who, text };
}

// The current objective, derived from flags alone so HUD, journal and hints agree.
export function objective(s) {
  const f = s.flags;
  if (s.finished) return 'The bell has answered. Dawn is coming home.';
  if (!f.cabinetOpen) return 'Open the keeper\u2019s cabinet';
  if (!f.lensClean) return 'Clean the sooty lantern lens';
  if (!f.specsGiven && !f.crankGiven) return f.specsTaken ? 'Take the spectacles back to Old Tam' : 'Find Tam\u2019s spectacles (Net Loft)';
  if (!f.clockWound) return 'Wind the harbour clock (Clock Loft)';
  if (!f.clapperTaken) return 'Recover the clapper beneath the gull\u2019s nest';
  if (!has(s, 'oilfull') && !f.oilPoured) return 'Fill the oil can (Boathouse barrel)';
  if (!f.lampLit) return 'Pour the oil and light the lantern';
  if (!f.clapperFitted) return 'Cross the tide gate and fit the clapper';
  return f.ritualTaught ? 'Call twice. Wait for the answer. Ring once for home.' : 'Ask Tam how the bell is called home';
}

export function endingFor(s) {
  if (s.trust >= 3 && s.moths.length >= 3) return 'Keeper of the Dawn';
  if (s.trust >= 1) return 'The Bell Answers';
  return 'One Ring for Home';
}

export function serialize(s) {
  const { say: _say, toast: _toast, ...keep } = s;
  return JSON.stringify(keep);
}

export function deserialize(json) {
  const s = newGame();
  try {
    const data = JSON.parse(json);
    if (!data || typeof data !== 'object' || !data.flags) return null;
    Object.assign(s, data);
    s.flags = { ...newGame().flags, ...data.flags };
    if (!Array.isArray(s.inventory) || !s.inventory.length) s.inventory = ['chart', 'key'];
    return s;
  } catch {
    return null;
  }
}
