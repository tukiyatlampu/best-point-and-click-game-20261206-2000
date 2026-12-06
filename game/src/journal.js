// journal.js — Wren's notebook: clues she has earned and hints she writes herself.
// A hint always points at the next unsolved story beat and costs score, so the
// journal is a fair trade, never a walkthrough pasted over the game.

import { SCORE } from './config.js';
import { has } from './state.js';

export const CLUES = {
  note:      { title: 'The keeper\u2019s note', text: '"Soot on the lens, oil in the boathouse barrel, striker with Tam. In that order, Wren. And mind the bell: wait until the harbour finishes answering. — M."' },
  chart:     { title: 'Waxed tide chart', text: 'Low water 11:47. The back reads: "Roll me. I pour true." Waxed paper holds its shape — and oil.' },
  notice:    { title: 'Harbour notice', text: '"When the lantern burns, the watchkeeper raises the tide gate. No light, no crossing. No exceptions, Tam."' },
  spectacles:{ title: 'Tam\u2019s spectacles', text: 'Tam left his spectacles in the Net Loft, under Biscuit. He will trade the clock crank for them.' },
  cat:       { title: 'Biscuit the cat', text: 'Biscuit sleeps on the nets and moves for exactly one thing: a silver sardine from the fish stall.' },
  clapper:   { title: 'The spare clapper', text: 'The dawn bell\u2019s spare clapper was stored in the Clock Loft. The gulls have since built over it.' },
  ritual:    { title: 'Calling the bell home', text: 'Tam\u2019s custom: "Call twice. Wait for their answer. Ring once for home." Patience is part of the ringing.' },
  moths:     { title: 'Brass moths', text: 'Five brass moths are hidden around Brinewharf, one per room but the last. Keepers collect them. So do you.' },
};

// Three escalating hints per story beat: a nudge, a direction, the plain answer.
const HINTS = [
  { when: (s) => !s.flags.cabinetOpen, lines: [
    'The cabinet is locked, but I am literally holding a key.',
    'Select the brass key, then click the locked cabinet.',
    'Use brass key with locked cabinet. Take the cloth and the oil can inside.' ] },
  { when: (s) => !s.flags.lensClean, lines: [
    'That lens is black with soot. No light gets through soot.',
    'Something soft in the cabinet was made for exactly this.',
    'Use the lens cloth on the harbour lantern.' ] },
  { when: (s) => !s.flags.specsGiven && !s.flags.specsTaken, lines: [
    'Tam cannot mend nets he cannot see. His spectacles are in the Net Loft.',
    'Biscuit is asleep on them. Biscuit moves for a sardine from the fish stall.',
    'Take a sardine at Tide Market, give it to Biscuit, then search the pile of nets.' ] },
  { when: (s) => !s.flags.specsGiven && s.flags.specsTaken, lines: [
    'Spectacles in hand. Tam is waiting at Tide Market.',
    'Give the spectacles to Old Tam. He promised the crank.',
    'Select Tam\u2019s spectacles, then click Old Tam.' ] },
  { when: (s) => !s.flags.clockWound, lines: [
    'The harbour clock stopped at 11:47. It wants winding, not sympathy.',
    'The crank Tam gave me fits the clock in the Clock Loft.',
    'Use the clock crank on the harbour clock. Mind the gull.' ] },
  { when: (s) => !s.flags.clapperTaken, lines: [
    'The chime scared the gull off. Something brass glints under the nest.',
    'Search the gull\u2019s nest in the Clock Loft.',
    'Click the gull\u2019s nest to take the bell clapper.' ] },
  { when: (s) => !has(s, 'oilfull') && !s.flags.oilPoured, lines: [
    'The lantern is thirsty and the oil lives in the Boathouse.',
    'The barrel has no funnel. But waxed paper rolls into one\u2026',
    'Use the empty oil can on the lamp-oil barrel; the tide chart becomes the funnel.' ] },
  { when: (s) => !s.flags.lampLit, lines: [
    'Clean lens, full can. The lantern still needs oil inside it, then a spark.',
    'Pour first, strike second. Tam\u2019s flint striker does the second part.',
    'Use the full oil can on the lantern, then the flint striker on the lantern.' ] },
  { when: (s) => !s.flags.clapperFitted, lines: [
    'The lantern burns, so the watchkeeper will raise the tide gate.',
    'Cross from Tide Market, then fit the clapper to the drowned bell.',
    'Go through the tide gate and use the bell clapper on the bell.' ] },
  { when: (s) => !s.finished, lines: [
    'A bell is not rung any old way. Tam knows the custom.',
    '"Call twice. Wait for their answer. Ring once for home."',
    'Pull the rope twice, wait for the harbour echo, then pull once more.' ] },
];

export function nextHint(s) {
  const beat = HINTS.find((h) => h.when(s));
  if (!beat) return 'The night is done. Watch the dawn, keeper.';
  const level = Math.min(s.hintsUsed, 2);
  return beat.lines[level];
}

export function takeHint(s) {
  const text = nextHint(s);
  s.hintsUsed += 1;
  s.score = Math.max(0, s.score - SCORE.hintCost);
  return text;
}
