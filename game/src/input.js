// input.js — translating pointer and keyboard into intents, and the sentence
// line that always says what a click will do before the player commits to it.
// Hit-testing reuses render.js layout, so the drawn thing is the clickable thing.

import { ITEMS, VIEW, hotspotsIn } from './config.js';
import { choiceRect, footerButtons, slotRect } from './render.js';

export const inRect = (mx, my, r) => mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;

export function hotspotAt(s, mx, my) {
  const sy = my - VIEW.sceneY;
  if (sy < 0 || sy > VIEW.sceneH) return null;
  // Smallest hotspot wins, so the moth on the wall beats the lantern behind it.
  const hits = hotspotsIn(s.room)
    .filter((h) => !(h.moth && s.moths.includes(h.id)))
    .filter((h) => mx >= h.rect[0] && mx <= h.rect[0] + h.rect[2] && sy >= h.rect[1] && sy <= h.rect[1] + h.rect[3])
    .sort((a, b) => a.rect[2] * a.rect[3] - b.rect[2] * b.rect[3]);
  return hits[0] || null;
}

export function slotAt(s, mx, my) {
  for (let i = 0; i < s.inventory.length; i++) {
    if (inRect(mx, my, slotRect(i))) return i;
  }
  return null;
}

export function choiceAt(ui, mx, my) {
  if (!ui.dialogue) return null;
  for (let i = 0; i < ui.dialogue.choices.length; i++) {
    if (inRect(mx, my, choiceRect(i))) return i;
  }
  return null;
}

export function buttonAt(mx, my) {
  for (const b of footerButtons()) {
    if (inRect(mx, my, b)) return b.id;
  }
  return null;
}

const GIVE_TO = { tam: 'Old Tam', cat: 'Biscuit' };

export function sentenceFor(s, ui) {
  if (ui.queued && ui.walking) return `${ui.queued} \u2026`;
  if (ui.overlay === 'journal') return 'Wren\u2019s journal \u2014 clues earned, work remaining. Click to close.';
  if (ui.overlay === 'help') return 'How to keep the harbour. Click to close.';
  if (s.finished && ui.debrief) return 'Dawn over Brinewharf. Press R to keep another night.';
  if (ui.dialogue && ui.hoverChoice !== null && ui.hoverChoice !== undefined) {
    return ui.dialogue.choices[ui.hoverChoice].label;
  }
  if (ui.hoverButton) {
    return { journal: 'Open Wren\u2019s journal [J]', hint: 'Write myself a hint (-25 score) [H]', labels: 'Toggle hotspot labels [Tab]' }[ui.hoverButton];
  }
  if (ui.hoverSlot !== null && ui.hoverSlot !== undefined) {
    const item = s.inventory[ui.hoverSlot];
    if (!item) return '';
    if (s.selected && s.selected !== item) return `Use ${ITEMS[s.selected].name} with ${ITEMS[item].name}`;
    return s.selected === item
      ? `${ITEMS[item].name} \u2014 in hand. Click a hotspot to use it, right-click to examine.`
      : `Hold the ${ITEMS[item].name}`;
  }
  const h = ui.hoverHotspot ? hotspotsIn(s.room).find((x) => x.id === ui.hoverHotspot) : null;
  if (h) {
    if (s.selected && !h.exit && !h.moth) {
      if (GIVE_TO[h.id]) return `Give ${ITEMS[s.selected].name} to ${GIVE_TO[h.id]}`;
      return `Use ${ITEMS[s.selected].name} with ${h.name}`;
    }
    return `${h.verb} ${h.name}`;
  }
  if (s.selected) return `${ITEMS[s.selected].name} in hand \u2014 click a hotspot to use it`;
  return 'Click a hotspot \u00b7 right-click examines \u00b7 Tab labels everything';
}

export function nearestHotspot(s) {
  const list = hotspotsIn(s.room).filter((h) => !(h.moth && s.moths.includes(h.id)));
  list.sort((a, b) => Math.abs(a.walkX - s.wrenX) - Math.abs(b.walkX - s.wrenX));
  return list[0] || null;
}
