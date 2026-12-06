// dialogue.js — Old Tam, the NPC who remembers.
// Tam keeps score of how Wren treats him: her first greeting, the plums, the
// spectacles. Trust changes his lines, his clues and the ending — never whether
// the story can be finished. He always honours a bargain.

import { SCORE } from './config.js';
import { give, has, learn, solve, take } from './state.js';

const node = (text, choices, who = 'Old Tam') => ({ who, text, choices });
const leave = { id: 'leave', label: '"I\u2019ll be back, Tam."' };

export function startTam(s) {
  const f = s.flags;
  if (!f.tamMet) {
    return node('Mind the nets, keeper\u2019s girl. You\u2019ve the look of a night gone sideways.', [
      { id: 'greet-kind', label: '"Evening, Tam. Sorry to disturb your mending."' },
      { id: 'greet-rude', label: '"I need the clock crank. Now, please."' },
      { id: 'greet-curious', label: '"Why does the drowned bell matter so much?"' },
    ]);
  }
  return hub(s);
}

function hub(s) {
  const f = s.flags;
  const choices = [];
  if (has(s, 'spectacles')) choices.push({ id: 'give-specs', label: '"Found them. Under Biscuit, naturally."' });
  if (!f.specsPromised && !f.specsGiven) choices.push({ id: 'ask-specs', label: '"What would the clock crank cost me?"' });
  if (f.specsPromised && !f.specsTaken && !f.specsGiven) choices.push({ id: 'ask-specs-again', label: '"About those spectacles\u2026"' });
  if (!f.ritualTaught) choices.push({ id: 'ask-bell', label: '"Teach me how the bell is called home."' });
  if (f.ritualTaught && !s.finished) choices.push({ id: 'ask-bell-again', label: '"Remind me of the bell custom?"' });
  if (has(s, 'plums')) choices.push({ id: 'give-plums', label: 'Offer Tam the dried plums.' });
  if (!f.strikerGiven && f.specsGiven) choices.push({ id: 'ask-striker', label: '"And something to light the lantern with?"' });
  choices.push(leave);
  const opener = has(s, 'spectacles') && f.tamGreeted === 'kind'
    ? 'You came polite at dusk and back with my eyes by night. Manners and spectacles \u2014 your mother raised a keeper.'
    : has(s, 'spectacles') && f.tamGreeted === 'rude'
      ? 'Sharp tongue earlier. Kind hands now. Let\u2019s see them, then.'
      : f.specsGiven
    ? (s.trust >= 3 ? 'There\u2019s my keeper. What does the night need now?'
      : s.trust <= -1 ? 'Back again. Come to demand something else?'
      : 'Wren. Clock behaving itself?')
    : 'Well? The nets won\u2019t mend themselves. Worse luck.';
  return node(opener, choices);
}

export function chooseTam(s, id) {
  const f = s.flags;
  switch (id) {
    case 'greet-kind':
      f.tamMet = true; f.tamGreeted = 'kind'; s.trust += 1;
      return node('Hah. Manners, at this hour. Your mother\u2019s doing. Sit a moment \u2014 no, you\u2019re on keeper\u2019s business. I can smell it.', [
        { id: 'ask-specs', label: '"The harbour clock needs its crank, Tam."' },
        { id: 'ask-bell', label: '"Teach me how the bell is called home."' },
        leave,
      ]);
    case 'greet-rude':
      f.tamMet = true; f.tamGreeted = 'rude'; s.trust -= 1;
      return node('"Now, please." Forty years I\u2019ve kept that crank oiled, and the new keeper arrives like a tax bill. Everything costs something, girl.', [
        { id: 'ask-specs', label: '"Name your price, then."' },
        { id: 'apologise', label: '"Sorry, Tam. It\u2019s been a long night already."' },
        leave,
      ]);
    case 'greet-curious':
      f.tamMet = true; f.tamGreeted = 'curious'; s.trust += 1;
      return node('Because the boats listen for it, that\u2019s why. A bell rung right tells them the harbour still loves them. Ask me properly later and I\u2019ll teach you.', [
        { id: 'ask-specs', label: '"First, the clock crank. What would it cost me?"' },
        { id: 'ask-bell', label: '"Teach me now, then. Properly."' },
        leave,
      ]);
    case 'apologise':
      s.trust += 1;
      return node('\u2026Aye. Long nights make short tempers. I should know. Ask your question, Wren.', [
        { id: 'ask-specs', label: '"What would the clock crank cost me?"' },
        leave,
      ]);
    case 'ask-specs':
      f.specsPromised = true;
      learn(s, 'spectacles');
      return node('My spectacles. Left them in the Net Loft, and Biscuit\u2019s asleep on the pile like she pays rent. Bring them back and the crank is yours \u2014 and my striker, for the lantern.', [
        { id: 'ask-cat', label: '"How do I move Biscuit?"' },
        leave,
      ]);
    case 'ask-cat':
      learn(s, 'cat');
      return node('One silver sardine from the fish stall. She\u2019d trade the whole harbour for one, and has, twice.', [leave]);
    case 'ask-specs-again':
      return node('Net Loft. Pile of nets. One cat, sitting on my eyesight. Sardine from the fish stall, Wren.', [leave]);
    case 'give-specs': {
      take(s, 'spectacles');
      f.specsGiven = true; f.crankGiven = true; f.strikerGiven = true;
      give(s, 'crank'); give(s, 'striker');
      solve(s, 'crank', SCORE.puzzle);
      s.trust += 1;
      const memory = f.tamGreeted === 'rude'
        ? 'You came in like a tax bill and you\u2019re leaving like a keeper. Take the crank, and my striker. Light that lantern properly.'
        : f.tamGreeted === 'curious'
          ? 'There she is. Eyesight restored. Crank and striker, as promised \u2014 now, about that bell you asked after\u2026'
          : 'Manners and spectacles. Your mother raised a keeper. Crank\u2019s yours, and my striker for the lantern.';
      return node(memory, [
        ...(f.ritualTaught ? [] : [{ id: 'ask-bell', label: '"Teach me how the bell is called home."' }]),
        leave,
      ]);
    }
    case 'ask-striker':
      // Safety net: the striker is always given with the crank, so this only
      // fires if state was hand-edited. Tam still honours the bargain.
      f.strikerGiven = true; give(s, 'striker');
      return node('Nearly forgot my own bargain. Here \u2014 flint striker. Mind your eyebrows.', [leave]);
    case 'give-plums': {
      take(s, 'plums');
      f.plumsGiven = true; s.trust += 2; s.score += SCORE.kindness;
      return node('Dried plums. You remembered. Nobody remembers an old man\u2019s plums, Wren. \u2026Thank you. That\u2019s +50 in my book, whatever yours says.', [
        ...(f.ritualTaught ? [] : [{ id: 'ask-bell', label: '"Teach me how the bell is called home."' }]),
        leave,
      ]);
    }
    case 'ask-bell':
      f.ritualTaught = true;
      learn(s, 'ritual');
      return node('Listen, then. You don\u2019t just ring her. You call twice \u2014 pull, pull \u2014 then you WAIT for the harbour to answer. You\u2019ll hear the echo come back off the water. Then once, for home. Rush it and she\u2019s only noise.', [leave]);
    case 'ask-bell-again':
      return node('Call twice. Wait for their answer. Ring once for home. Patience is part of the ringing, Wren.', [leave]);
    case 'leave':
    default:
      return null;
  }
}

// What Tam says at the end, depending on everything he remembers.
export function tamFarewell(s) {
  if (s.trust >= 3) return 'Old Tam, from the pier: "That\u2019s our keeper! Wren \u2014 the harbour heard you!"';
  if (s.trust >= 1) return 'Old Tam, from the pier: "Rung right, Wren. Rung right."';
  return 'Old Tam, from the pier: "\u2026Aye. She rang. Mind your manners next tide, keeper."';
}
