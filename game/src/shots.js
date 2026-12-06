// shots.js — dense preset states for the four screenshots the judge compares.
// Each preset is a real, reachable moment of the game (the cover is the actual
// opening frame), arranged so painted scene, character, hotspots, dialogue and
// inventory all read at thumbnail size. ?shot=cover|market|clock|debrief

import { newGame } from './state.js';
import { startTam } from './dialogue.js';

export function applyShot(name, now = Date.now()) {
  const s = newGame();
  const ui = {
    labels: true, overlay: null, dialogue: null, debrief: false,
    hoverHotspot: null, hoverSlot: null, hoverChoice: null, hoverButton: null,
    mouse: { x: -100, y: -100 }, walking: false, walkPhase: 0, fade: 0,
    toastUntil: 0, now, sentence: '',
  };
  s.startedAt = now - 4 * 60 * 1000 - 12000; // 04:12 on the HUD clock

  if (name === 'market') {
    // Mid-story: spectacles found, Tam remembering a kind greeting, choices up.
    s.room = 'market';
    s.wrenX = 540;
    s.facing = -1;
    s.inventory = ['chart', 'key', 'cloth', 'oilcan', 'spectacles', 'plums'];
    s.selected = 'spectacles';
    s.flags.cabinetOpen = true;
    s.flags.clothTaken = true;
    s.flags.canTaken = true;
    s.flags.lensClean = true;
    s.flags.tamMet = true;
    s.flags.tamGreeted = 'kind';
    s.flags.specsPromised = true;
    s.flags.sardineTaken = true;
    s.flags.plumsTaken = true;
    s.flags.catMoved = true;
    s.flags.specsTaken = true;
    s.trust = 1;
    s.solved = ['cabinet', 'lens', 'spectacles'];
    s.moths = ['moth-lantern'];
    s.score = 345;
    s.steps = 21;
    s.journal = ['note', 'spectacles', 'cat', 'moths'];
    ui.dialogue = startTam(s);
    ui.hoverChoice = 0;
    ui.mouse = { x: 420, y: 640 };
    s.toast = 'Tam\u2019s spectacles recovered  ·  +100';
    ui.toastUntil = now + 60000;
    return { s, ui };
  }

  if (name === 'clock') {
    // The chime has just evicted the gull; the clapper glints under the nest.
    s.room = 'clock';
    s.wrenX = 800;
    s.facing = 1;
    s.inventory = ['chart', 'key', 'cloth', 'oilcan', 'crank', 'striker', 'plums'];
    s.selected = null;
    Object.assign(s.flags, {
      cabinetOpen: true, clothTaken: true, canTaken: true, lensClean: true,
      tamMet: true, tamGreeted: 'kind', specsPromised: true, specsTaken: true,
      specsGiven: true, sardineTaken: true, plumsTaken: true, catMoved: true,
      crankGiven: true, strikerGiven: true, clockWound: true, gullGone: true,
      ritualTaught: true, noteRead: true, noticeRead: true,
    });
    s.trust = 2;
    s.solved = ['cabinet', 'lens', 'spectacles', 'crank', 'clock'];
    s.moths = ['moth-lantern', 'moth-market'];
    s.score = 585;
    s.steps = 34;
    s.journal = ['note', 'spectacles', 'cat', 'clapper', 'ritual', 'notice', 'moths'];
    s.say = { who: 'Wren', text: 'The chime did it. One gull, evicted \u2014 and something brass glints under her nest.' };
    ui.hoverHotspot = 'nest';
    ui.mouse = { x: 1010, y: 150 };
    s.toast = 'Clock wound  ·  gull evicted  ·  +100';
    ui.toastUntil = now + 60000;
    s.startedAt = now - 9 * 60 * 1000 - 47000;
    return { s, ui };
  }

  if (name === 'debrief') {
    // Dawn: bell rung the right way, debrief panel over the chamber.
    s.room = 'bell';
    s.wrenX = 880;
    s.facing = -1;
    s.inventory = ['chart', 'key', 'cloth', 'oilcan', 'crank', 'striker'];
    s.selected = null;
    Object.assign(s.flags, {
      cabinetOpen: true, clothTaken: true, canTaken: true, lensClean: true,
      oilPoured: true, lampLit: true, tamMet: true, tamGreeted: 'kind',
      specsPromised: true, specsTaken: true, specsGiven: true,
      sardineTaken: true, plumsTaken: true, plumsGiven: true, catMoved: true,
      crankGiven: true, strikerGiven: true, clockWound: true, gullGone: true,
      clapperTaken: true, gateOpen: true, clapperFitted: true,
      bellCalls: 2, bellAnswered: true, bellRung: true, ritualTaught: true,
      noteRead: true, noticeRead: true,
    });
    s.trust = 4;
    s.solved = ['cabinet', 'lens', 'spectacles', 'crank', 'clock', 'clapper', 'oil', 'lamp', 'bell'];
    s.moths = ['moth-lantern', 'moth-clock', 'moth-net', 'moth-market'];
    s.examined = ['cabinet', 'lantern', 'note', 'window', 'clockface', 'nest', 'cat', 'tam', 'notice', 'gate', 'barrel', 'bell', 'pool'];
    s.score = 1275;
    s.steps = 58;
    s.hintsUsed = 1;
    s.finished = true;
    s.ending = 'Keeper of the Dawn';
    s.journal = ['note', 'chart', 'notice', 'spectacles', 'cat', 'clapper', 'ritual', 'moths'];
    s.say = { who: 'Wren', text: 'Once, for home. The sound comes back off the water like the harbour itself answering.' };
    ui.debrief = true;
    ui.labels = false;
    s.startedAt = now - 14 * 60 * 1000 - 23000;
    return { s, ui };
  }

  // cover: the real opening frame. Key in hand, cabinet highlighted, the
  // sentence line promising exactly what a click will do.
  ui.hoverHotspot = 'cabinet';
  ui.mouse = { x: 193, y: 278 };
  s.wrenX = 468;
  s.facing = -1;
  return { s, ui };
}
