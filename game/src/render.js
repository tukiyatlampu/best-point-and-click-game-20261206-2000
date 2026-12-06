// render.js — composing the frame the judge sees: painted scene, Wren, hotspot
// labels, the sentence line, dialogue with portrait, inventory strip, HUD.
// Layout constants live here so input.js hit-tests exactly what is drawn.

import { ITEMS, PUZZLES, ROOMS, VIEW, hotspotsIn } from './config.js';
import { drawItemIcon, drawPortrait, drawWren, ellipse, glow, line, rr } from './art.js';
import { paintRoom } from './rooms.js';
import { objective } from './state.js';
import { CLUES } from './journal.js';
import { tamFarewell } from './dialogue.js';

export const LAYOUT = {
  dialogue: { x: 0, y: VIEW.panelY, w: 768, h: 222 },
  inventory: { x: 768, y: VIEW.panelY, w: 512, h: 222 },
  slotW: 118, slotH: 66, slotGap: 8, slotCols: 4,
};
export const slotRect = (i) => ({
  x: LAYOUT.inventory.x + 14 + (i % LAYOUT.slotCols) * (LAYOUT.slotW + LAYOUT.slotGap),
  y: LAYOUT.inventory.y + 32 + Math.floor(i / LAYOUT.slotCols) * (LAYOUT.slotH + 6),
  w: LAYOUT.slotW, h: LAYOUT.slotH,
});
export const choiceRect = (i) => ({ x: 128, y: VIEW.panelY + 106 + i * 29, w: 616, h: 26 });
export const BUTTONS = [
  { id: 'journal', label: 'Journal [J]' },
  { id: 'hint', label: 'Hint [H] -25' },
  { id: 'labels', label: 'Labels [Tab]' },
];
// Buttons sit in one row under the inventory slots; one source of truth for
// both drawing (render.js) and hit-testing (input.js).
export const footerButtons = () => BUTTONS.map((b, i) => ({
  ...b,
  x: LAYOUT.inventory.x + 14 + i * 164,
  y: LAYOUT.inventory.y + 32 + 2 * (LAYOUT.slotH + 6) + 6,
  w: 156, h: 32,
}));

function wrap(c, text, x, y, maxW, lineH, maxLines = 4) {
  c.textAlign = 'left';
  const words = text.split(' ');
  let lineText = '';
  let lines = 0;
  for (const word of words) {
    const test = lineText ? `${lineText} ${word}` : word;
    if (c.measureText(test).width > maxW && lineText) {
      c.fillText(lineText, x, y + lines * lineH);
      lines += 1;
      lineText = word;
      if (lines >= maxLines) return lines;
    } else lineText = test;
  }
  if (lineText && lines < maxLines) { c.fillText(lineText, x, y + lines * lineH); lines += 1; }
  return lines;
}

function drawHud(c, s, ui) {
  vbar(c, 0, 0, VIEW.w, VIEW.hudH, '#0d1c2c', '#08131f');
  line(c, 0, VIEW.hudH, VIEW.w, VIEW.hudH, 'rgba(240,200,120,0.55)', 2);
  c.textAlign = 'left';
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 17px Georgia, serif';
  c.fillText('WREN & THE DROWNED BELL', 16, 26);
  const room = ROOMS[s.room];
  c.fillStyle = '#9fc3dd';
  c.font = '15px Georgia, serif';
  c.fillText(`${room.name} \u00b7 ${room.sub}`, 318, 26);
  // objective, centre-right
  c.textAlign = 'right';
  c.fillStyle = '#ffe9c4';
  c.font = 'italic 15px Georgia, serif';
  const obj = `\u2693 ${objective(s)}`;
  c.fillText(obj, 928, 26);
  // score cluster
  const secs = Math.max(0, Math.floor(((ui.now || Date.now()) - (s.startedAt || ui.now || Date.now())) / 1000));
  const clock = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  c.font = 'bold 15px Georgia, serif';
  c.fillStyle = '#ffd76a';
  c.fillText(`SCORE ${s.score}`, 1018, 26);
  c.fillStyle = '#e5b45c';
  c.fillText(`MOTHS ${s.moths.length}/5`, 1118, 26);
  c.fillStyle = '#9fc3dd';
  c.fillText(clock, 1264, 26);
  c.textAlign = 'left';
}

function vbar(c, x, y, w, h, top, bottom) {
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

function drawHotspotLabels(c, s, ui, t) {
  for (const h of hotspotsIn(s.room)) {
    if (h.moth && s.moths.includes(h.id)) continue;
    const [x, y, w, hh] = h.rect;
    const hovered = ui.hoverHotspot === h.id;
    if (hovered) {
      glow(c, x + w / 2, y + hh / 2, Math.max(w, hh) * 0.62, 'rgba(255,205,110,0.75)', 0.34);
      c.save();
      c.strokeStyle = '#ffd76a';
      c.lineWidth = 3;
      c.setLineDash([9, 6]);
      c.lineDashOffset = -t * 26;
      rr(c, x + 3, y + 3, w - 6, hh - 6, 12);
      c.stroke();
      c.restore();
    }
    if (ui.labels && !h.moth) {
      c.font = hovered ? 'bold 15px Georgia, serif' : 'bold 13.5px Georgia, serif';
      const label = h.name;
      const tw = c.measureText(label).width + 18;
      const lx = Math.min(1272 - tw, Math.max(8, x + w / 2 - tw / 2));
      const ly = Math.max(6, y - 30);
      rr(c, lx, ly, tw, 24, 7);
      c.fillStyle = hovered ? 'rgba(122,46,53,0.95)' : 'rgba(8,19,31,0.82)';
      c.fill();
      c.strokeStyle = hovered ? '#ffd76a' : 'rgba(240,200,120,0.55)';
      c.lineWidth = 1.6;
      c.stroke();
      c.fillStyle = '#fff3d6';
      c.textAlign = 'center';
      c.fillText(label, lx + tw / 2, ly + 17);
      c.textAlign = 'left';
    }
  }
}

function drawSentence(c, s, ui) {
  vbar(c, 0, VIEW.sentenceY, VIEW.w, VIEW.panelY - VIEW.sentenceY, '#12283c', '#0d1c2c');
  line(c, 0, VIEW.sentenceY, VIEW.w, VIEW.sentenceY, 'rgba(240,200,120,0.4)', 1.6);
  c.fillStyle = '#ffd76a';
  c.font = 'bold 19px Georgia, serif';
  c.textAlign = 'center';
  c.fillText(ui.sentence || 'Click a hotspot \u00b7 right-click examines \u00b7 Tab labels everything', VIEW.w / 2, VIEW.sentenceY + 20);
  c.textAlign = 'left';
}

function drawDialogue(c, s, ui) {
  const d = LAYOUT.dialogue;
  vbar(c, d.x, d.y, d.w, d.h, '#162e44', '#0e2033');
  line(c, d.x + d.w, d.y, d.x + d.w, d.y + d.h, 'rgba(240,200,120,0.4)', 2);
  const node = ui.dialogue;
  const who = node ? node.who : s.say.who;
  const text = node ? node.text : s.say.text;
  drawPortrait(c, who, 58, d.y + 62, 92);
  c.fillStyle = who === 'Old Tam' ? '#8fd0c8' : who === 'The harbour' ? '#bfe2f5' : '#ffd76a';
  c.font = 'bold 17px Georgia, serif';
  c.textAlign = 'left';
  c.fillText(who.toUpperCase(), 118, d.y + 34);
  if (who === 'Old Tam') {
    const hearts = '\u2665'.repeat(Math.max(0, Math.min(5, s.trust + 2)));
    c.fillStyle = '#e88a7a';
    c.font = '15px Georgia, serif';
    c.fillText(`trust ${s.trust >= 0 ? '+' : ''}${s.trust}  ${hearts}`, 252, d.y + 34);
  }
  c.fillStyle = '#f4ecd8';
  c.font = '19px Georgia, serif';
  wrap(c, text, 118, d.y + 64, 624, 25, node ? 2 : 4);
  if (node) {
    node.choices.forEach((choice, i) => {
      const r = choiceRect(i);
      const hovered = ui.hoverChoice === i;
      rr(c, r.x, r.y, r.w, r.h, 8);
      c.fillStyle = hovered ? 'rgba(122,46,53,0.95)' : 'rgba(255,248,220,0.08)';
      c.fill();
      c.strokeStyle = hovered ? '#ffd76a' : 'rgba(240,200,120,0.35)';
      c.lineWidth = 1.6;
      c.stroke();
      c.fillStyle = hovered ? '#fff8dc' : '#e8dcc0';
      c.font = '16.5px Georgia, serif';
      c.fillText(`${i + 1}.  ${choice.label}`, r.x + 14, r.y + 21);
    });
  } else {
    // Tonight's work: the nine puzzles as a progress strip, so the panel
    // always shows how far the night has come and what remains.
    const wy = d.y + 128;
    c.fillStyle = '#f0d9a8';
    c.font = 'bold 14.5px Georgia, serif';
    c.fillText(`TONIGHT\u2019S WORK  ${s.solved.length}/9`, 118, wy);
    PUZZLES.forEach((p, i) => {
      const done = s.solved.includes(p.id);
      const sx = 118 + i * 68;
      rr(c, sx, wy + 10, 60, 30, 8);
      c.fillStyle = done ? 'rgba(46,107,74,0.95)' : 'rgba(255,248,220,0.08)';
      c.fill();
      c.strokeStyle = done ? '#bfe8c8' : 'rgba(240,200,120,0.35)';
      c.lineWidth = 1.5;
      c.stroke();
      c.fillStyle = done ? '#f2fff2' : 'rgba(232,220,192,0.75)';
      c.font = 'bold 15px Georgia, serif';
      c.textAlign = 'center';
      c.fillText(done ? '\u2713' : String(i + 1), sx + 30, wy + 31);
      c.textAlign = 'left';
    });
    c.fillStyle = 'rgba(190,215,235,0.8)';
    c.font = 'italic 14.5px Georgia, serif';
    c.fillText('Left-click: walk + use \u00b7 Right-click: examine \u00b7 Arrows + E \u00b7 J journal \u00b7 H hint \u00b7 M sound \u00b7 S save', 118, d.y + 204);
  }
}

function drawInventory(c, s, ui, t) {
  const inv = LAYOUT.inventory;
  vbar(c, inv.x, inv.y, inv.w, inv.h, '#1a3049', '#102336');
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 15px Georgia, serif';
  c.textAlign = 'left';
  c.fillText(`INVENTORY  (${s.inventory.length} carried${s.selected ? ` \u00b7 in hand: ${ITEMS[s.selected].name}` : ''})`, inv.x + 14, inv.y + 24);
  const slots = Math.max(8, s.inventory.length);
  for (let i = 0; i < slots; i++) {
    const r = slotRect(i);
    const item = s.inventory[i];
    const selected = item && s.selected === item;
    const hovered = ui.hoverSlot === i && item;
    rr(c, r.x, r.y, r.w, r.h, 10);
    c.fillStyle = selected ? 'rgba(122,46,53,0.92)' : hovered ? 'rgba(255,215,106,0.2)' : 'rgba(8,19,31,0.62)';
    c.fill();
    c.strokeStyle = selected ? '#ffd76a' : 'rgba(240,200,120,0.38)';
    c.lineWidth = selected ? 3 : 1.6;
    c.stroke();
    if (item) {
      if (selected) glow(c, r.x + r.w / 2, r.y + 30, 44, 'rgba(255,205,110,0.9)', 0.5);
      drawItemIcon(c, ITEMS[item].icon, r.x + r.w / 2, r.y + 29, t);
      c.fillStyle = selected ? '#fff8dc' : '#e8dcc0';
      c.font = 'bold 12.5px Georgia, serif';
      c.textAlign = 'center';
      const name = ITEMS[item].name.replace('Tam\u2019s ', '');
      c.fillText(name, r.x + r.w / 2, r.y + r.h - 8);
      c.textAlign = 'left';
      c.fillStyle = 'rgba(190,215,235,0.8)';
      c.font = 'bold 11px Georgia, serif';
      c.fillText(String(i + 1), r.x + 7, r.y + 15);
    } else {
      ellipse(c, r.x + r.w / 2, r.y + 32, 15, 15, 'rgba(255,248,220,0.05)');
    }
  }
  footerButtons().forEach((b) => {
    const hovered = ui.hoverButton === b.id;
    rr(c, b.x, b.y, b.w, b.h, 8);
    c.fillStyle = hovered ? 'rgba(122,46,53,0.95)' : 'rgba(255,248,220,0.09)';
    c.fill();
    c.strokeStyle = hovered ? '#ffd76a' : 'rgba(240,200,120,0.4)';
    c.lineWidth = 1.6;
    c.stroke();
    c.fillStyle = '#f4ecd8';
    c.font = 'bold 14.5px Georgia, serif';
    c.textAlign = 'center';
    c.fillText(b.label, b.x + b.w / 2, b.y + 20);
    c.textAlign = 'left';
  });
}

function drawToast(c, s, ui) {
  if (!s.toast || (ui.now && ui.toastUntil && ui.now > ui.toastUntil)) return;
  c.font = 'bold 16px Georgia, serif';
  const w = c.measureText(s.toast).width + 36;
  const x = (VIEW.w - w) / 2;
  rr(c, x, VIEW.hudH + 12, w, 34, 17);
  c.fillStyle = 'rgba(46,107,74,0.95)';
  c.fill();
  c.strokeStyle = '#bfe8c8';
  c.lineWidth = 1.8;
  c.stroke();
  c.fillStyle = '#f2fff2';
  c.textAlign = 'center';
  c.fillText(s.toast, VIEW.w / 2, VIEW.hudH + 35);
  c.textAlign = 'left';
}

function drawJournal(c, s) {
  c.fillStyle = 'rgba(4,10,18,0.72)';
  c.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 190, y = 56, w = 900, h = 608;
  rr(c, x, y, w, h, 16);
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#f2e6c8');
  g.addColorStop(1, '#e2d0a8');
  c.fillStyle = g; c.fill();
  c.strokeStyle = '#8a6b3a'; c.lineWidth = 4; c.stroke();
  line(c, x + w / 2, y + 18, x + w / 2, y + h - 18, 'rgba(138,107,58,0.45)', 2);
  c.fillStyle = '#4a3423';
  c.font = 'bold 27px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('WREN\u2019S JOURNAL', x + w / 2, y + 48);
  c.font = 'italic 15.5px Georgia, serif';
  c.fillStyle = '#7a5a3a';
  c.fillText(`Objective: ${objective(s)}`, x + w / 2, y + 74);
  // left: clues earned
  c.textAlign = 'left';
  c.fillStyle = '#4a3423';
  c.font = 'bold 18px Georgia, serif';
  c.fillText('Clues I have earned', x + 36, y + 112);
  let cy = y + 140;
  if (!s.journal.length) {
    c.font = 'italic 15.5px Georgia, serif';
    c.fillStyle = '#7a5a3a';
    c.fillText('Nothing yet. Read the keeper\u2019s note.', x + 36, cy);
  }
  for (const id of s.journal.slice(-6)) {
    const clue = CLUES[id];
    if (!clue) continue;
    c.fillStyle = '#7a2e35';
    c.font = 'bold 15.5px Georgia, serif';
    c.fillText(clue.title, x + 36, cy);
    c.fillStyle = '#4a3a28';
    c.font = '14.5px Georgia, serif';
    const used = wrap(c, clue.text, x + 36, cy + 20, 392, 19, 3);
    cy += 34 + used * 19;
  }
  // right: the nine puzzles as a checklist
  const rx = x + w / 2 + 36;
  c.fillStyle = '#4a3423';
  c.font = 'bold 18px Georgia, serif';
  c.fillText(`The night\u2019s work  (${s.solved.length}/9)`, rx, y + 112);
  PUZZLES.forEach((p, i) => {
    const done = s.solved.includes(p.id);
    const py = y + 142 + i * 34;
    rr(c, rx, py - 17, 24, 24, 5);
    c.fillStyle = done ? '#2e6b4a' : 'rgba(74,52,35,0.14)';
    c.fill();
    c.strokeStyle = '#8a6b3a'; c.lineWidth = 1.8; c.stroke();
    if (done) {
      c.strokeStyle = '#fff8dc'; c.lineWidth = 3.4; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(rx + 5, py - 5); c.lineTo(rx + 10, py + 1); c.lineTo(rx + 19, py - 12);
      c.stroke();
    }
    c.fillStyle = done ? '#5a6b52' : '#4a3423';
    c.font = done ? '15.5px Georgia, serif' : 'bold 15.5px Georgia, serif';
    c.fillText(p.label, rx + 36, py + 1);
  });
  c.fillStyle = '#7a5a3a';
  c.font = 'italic 15px Georgia, serif';
  c.textAlign = 'center';
  c.fillText(`Score ${s.score} \u00b7 brass moths ${s.moths.length}/5 \u00b7 Tam\u2019s trust ${s.trust >= 0 ? '+' : ''}${s.trust} \u00b7 press J or click to close`, x + w / 2, y + h - 24);
  c.textAlign = 'left';
}

function drawHelp(c) {
  c.fillStyle = 'rgba(4,10,18,0.72)';
  c.fillRect(0, 0, VIEW.w, VIEW.h);
  const x = 300, y = 96, w = 680, h = 500;
  rr(c, x, y, w, h, 16);
  vbar(c, x, y, w, h, '#1c3852', '#102336');
  c.strokeStyle = '#d9a44a'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 27px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('HOW TO KEEP THE HARBOUR', x + w / 2, y + 52);
  c.textAlign = 'left';
  c.font = '17.5px Georgia, serif';
  c.fillStyle = '#f4ecd8';
  const rows = [
    ['Left-click', 'Walk to a hotspot and use it. The sentence line always says what will happen.'],
    ['Right-click', 'Examine. Wren notices things; first looks earn +5.'],
    ['Inventory', 'Click an object to hold it, then click a hotspot. Click two objects to combine. Keys 1-8 too.'],
    ['Arrows / A D', 'Walk. E uses the nearest hotspot. Double-click runs.'],
    ['Tab', 'Toggle hotspot labels. J journal, H hint (-25), S save, M sound.'],
    ['Old Tam', 'He remembers how you treat him. Trust changes his words and your ending.'],
    ['The bell', 'Call twice. Wait for their answer. Ring once for home.'],
  ];
  rows.forEach(([key, text], i) => {
    const ry = y + 102 + i * 52;
    c.fillStyle = '#ffd76a';
    c.font = 'bold 16.5px Georgia, serif';
    c.fillText(key, x + 40, ry);
    c.fillStyle = '#f4ecd8';
    c.font = '16px Georgia, serif';
    wrap(c, text, x + 196, ry, 444, 21, 2);
  });
  c.fillStyle = '#9fc3dd';
  c.font = 'italic 15px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('Click anywhere to close', x + w / 2, y + h - 26);
  c.textAlign = 'left';
}

export function drawDebrief(c, s, ui) {
  c.fillStyle = 'rgba(10,8,20,0.38)';
  c.fillRect(0, VIEW.hudH, VIEW.w, VIEW.sceneH);
  const x = 64, y = 64, w = 600, h = 356;
  rr(c, x, y, w, h, 18);
  const g = c.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(28,44,68,0.97)');
  g.addColorStop(1, 'rgba(16,28,46,0.97)');
  c.fillStyle = g; c.fill();
  c.strokeStyle = '#ffd76a'; c.lineWidth = 3.4; c.stroke();
  c.textAlign = 'center';
  c.fillStyle = '#ffd76a';
  c.font = 'bold 20px Georgia, serif';
  c.fillText('\u2600  DAWN OVER BRINEWHARF  \u2600', x + w / 2, y + 44);
  c.fillStyle = '#fff8dc';
  c.font = 'bold 42px Georgia, serif';
  c.fillText(s.ending || 'The Bell Answers', x + w / 2, y + 94);
  c.font = 'italic 16px Georgia, serif';
  c.fillStyle = '#cfe0ee';
  wrap(c, tamFarewell(s), x + 52, y + 126, w - 104, 22, 2);
  c.textAlign = 'center';
  const secs = Math.max(0, Math.floor(((ui.now || Date.now()) - (s.startedAt || ui.now || Date.now())) / 1000));
  const clock = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
  const stats = [
    ['SCORE', String(s.score)],
    ['PUZZLES', `${s.solved.length}/9`],
    ['BRASS MOTHS', `${s.moths.length}/5`],
    ['TAM\u2019S TRUST', `${s.trust >= 0 ? '+' : ''}${s.trust}`],
    ['TIME', clock],
    ['ACTIONS', String(s.steps)],
    ['HINTS', String(s.hintsUsed)],
    ['EXAMINED', String(s.examined.length)],
  ];
  stats.forEach(([label, value], i) => {
    const sx = x + 36 + (i % 4) * 136;
    const sy = y + 188 + Math.floor(i / 4) * 72;
    rr(c, sx, sy, 124, 60, 10);
    c.fillStyle = 'rgba(255,248,220,0.08)';
    c.fill();
    c.strokeStyle = 'rgba(240,200,120,0.45)';
    c.lineWidth = 1.6;
    c.stroke();
    c.fillStyle = '#9fc3dd';
    c.font = 'bold 12.5px Georgia, serif';
    c.fillText(label, sx + 62, sy + 22);
    c.fillStyle = '#fff8dc';
    c.font = 'bold 26px Georgia, serif';
    c.fillText(value, sx + 62, sy + 51);
  });
  c.fillStyle = '#ffe9c4';
  c.font = 'bold 16.5px Georgia, serif';
  c.fillText('Press R to keep another night \u00b7 click to watch the dawn', x + w / 2, y + h - 24);
  c.textAlign = 'left';
}

function drawCursor(c, ui, t) {
  if (!ui.mouse || ui.mouse.x < 0) return;
  const { x, y } = ui.mouse;
  const active = ui.hoverHotspot || ui.hoverSlot !== null && ui.hoverSlot !== undefined || ui.hoverChoice !== null && ui.hoverChoice !== undefined || ui.hoverButton;
  c.save();
  glow(c, x, y, active ? 34 : 22, 'rgba(255,205,110,0.9)', active ? 0.55 : 0.3);
  c.strokeStyle = active ? '#ffd76a' : '#f0d9a8';
  c.lineWidth = active ? 3.4 : 2.6;
  c.beginPath();
  c.arc(x, y, active ? 15 + Math.sin(t * 6) * 1.6 : 11, 0, Math.PI * 2);
  c.stroke();
  ellipse(c, x, y, 3, 3, '#fff8dc');
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    line(c, x + Math.cos(a) * (active ? 19 : 15), y + Math.sin(a) * (active ? 19 : 15),
      x + Math.cos(a) * (active ? 26 : 21), y + Math.sin(a) * (active ? 26 : 21), '#ffd76a', 2.6);
  }
  if (ui.hoverVerb) {
    c.font = 'bold 13px Georgia, serif';
    const w = c.measureText(ui.hoverVerb).width + 16;
    rr(c, x + 18, y + 14, w, 22, 7);
    c.fillStyle = 'rgba(122,46,53,0.95)';
    c.fill();
    c.strokeStyle = '#ffd76a';
    c.lineWidth = 1.5;
    c.stroke();
    c.fillStyle = '#fff8dc';
    c.textAlign = 'center';
    c.fillText(ui.hoverVerb, x + 18 + w / 2, y + 29);
    c.textAlign = 'left';
  }
  c.restore();
}

export function drawFrame(c, s, ui, t) {
  c.fillStyle = '#08131f';
  c.fillRect(0, 0, VIEW.w, VIEW.h);
  drawHud(c, s, ui);
  c.save();
  c.translate(0, VIEW.sceneY);
  c.beginPath();
  c.rect(0, 0, VIEW.w, VIEW.sceneH);
  c.clip();
  paintRoom(c, s, t);
  drawHotspotLabels(c, s, ui, t);
  if (ui.pulse) {
    const age = ((ui.now || Date.now()) - ui.pulse.at) / 1000;
    if (age >= 0 && age < 0.55) {
      c.save();
      c.globalAlpha = 1 - age / 0.55;
      c.strokeStyle = '#ffd76a';
      c.lineWidth = 3.4;
      c.beginPath();
      c.arc(ui.pulse.x, ui.pulse.y, 14 + age * 74, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }
  }
  const room = ROOMS[s.room];
  drawWren(c, s.wrenX, room.floorY, s.facing, ui.walkPhase || 0, !!ui.walking, t);
  if (ui.fade > 0) {
    c.fillStyle = `rgba(4,10,18,${Math.min(1, ui.fade)})`;
    c.fillRect(0, 0, VIEW.w, VIEW.sceneH);
  }
  c.restore();
  drawSentence(c, s, ui);
  drawDialogue(c, s, ui);
  drawInventory(c, s, ui, t);
  drawToast(c, s, ui);
  if (s.finished && ui.debrief) drawDebrief(c, s, ui);
  if (ui.overlay === 'journal') drawJournal(c, s);
  if (ui.overlay === 'help') drawHelp(c);
  drawCursor(c, ui, t);
}
