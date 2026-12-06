// main.js — boot and the frame loop: walking, room fades, the harbour echo,
// dialogue wiring, save/restore. Rules live in puzzles.js; this file only
// moves Wren to the place where a rule is allowed to happen.

import { ROOMS, VIEW, hotspotById } from './config.js';
import { deserialize, newGame, say, serialize } from './state.js';
import { combineItems, examine, examineItem, harbourAnswers, useHotspot } from './puzzles.js';
import { chooseTam, startTam } from './dialogue.js';
import { takeHint } from './journal.js';
import { buttonAt, choiceAt, hotspotAt, nearestHotspot, sentenceFor, slotAt } from './input.js';
import { drawFrame } from './render.js';
import { applyShot } from './shots.js';
import { ensureAudio, isMuted, playSound, setMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const SAVE_KEY = 'wren-drowned-bell-save-v1';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let s;
let ui;
if (shot) {
  ({ s, ui } = applyShot(shot));
} else {
  s = newGame();
  s.startedAt = Date.now();
  ui = {
    labels: true, overlay: null, dialogue: null, debrief: false,
    hoverHotspot: null, hoverSlot: null, hoverChoice: null, hoverButton: null,
    mouse: { x: -100, y: -100 }, walking: false, walkPhase: 0, fade: 0,
    toastUntil: 0, now: Date.now(), sentence: '',
  };
  const saved = deserialize(localStorage.getItem(SAVE_KEY) || '');
  const startRoom = params.get('room');
  if (startRoom && ROOMS[startRoom]) {
    s.room = startRoom;
    s.wrenX = 640;
  } else if (saved && !saved.finished && saved.steps > 0) {
    s = saved;
    say(s, 'Wren', 'Where was I? Right \u2014 the lantern, the bell, and everybody home by dawn.');
    s.toast = 'Saved night restored  ·  R restarts';
    ui.toastUntil = Date.now() + 4200;
  }
}

let walkTarget = null;      // scene x Wren is heading for
let walkSpeed = 470;
let pending = null;         // action to run on arrival
let fadeDir = 0;            // -1 fading in, +1 fading out
let fadeNext = null;        // {room, enterX} applied at full fade
let echoTimer = null;
const keysDown = new Set();
let lastSay = '';

function toast(text) {
  s.toast = text;
  ui.toastUntil = Date.now() + 4200;
}

function applyEvent(event) {
  if (!event) return;
  if (event.sound) playSound(event.sound);
  if (event.toast) toast(event.toast);
  if (event.dialogue === 'tam') ui.dialogue = startTam(s);
  if (event.exit) startRoomChange(event.exit, event.enterX);
  if (event.awaitEcho) {
    clearTimeout(echoTimer);
    echoTimer = setTimeout(() => {
      if (harbourAnswers(s)) {
        playSound('bell-dull');
        toast('The harbour answered  ·  ring once for home');
      }
    }, 2600);
  }
  if (event.finished) {
    ui.debrief = true;
    localStorage.removeItem(SAVE_KEY);
  }
  autosave();
}

function autosave() {
  if (shot || s.finished) return;
  try { localStorage.setItem(SAVE_KEY, serialize(s)); } catch { /* private mode */ }
}

function startRoomChange(room, enterX) {
  fadeDir = 1;
  fadeNext = { room, enterX };
  walkTarget = null;
  pending = null;
}

function walkTo(x, action = null, run = false) {
  const room = ROOMS[s.room];
  walkTarget = Math.max(room.walkMin, Math.min(room.walkMax, x));
  walkSpeed = run ? 1020 : 470;
  pending = action;
  if (Math.abs(walkTarget - s.wrenX) < 6) {
    walkTarget = null;
    if (pending) { const run2 = pending; pending = null; run2(); }
  }
}

function useAt(hotspot, run = false) {
  ui.pulse = { x: hotspot.rect[0] + hotspot.rect[2] / 2, y: hotspot.rect[1] + hotspot.rect[3] / 2, at: Date.now() };
  ui.queued = ui.sentence;
  walkTo(hotspot.walkX, () => {
    s.facing = hotspot.rect[0] + hotspot.rect[2] / 2 >= s.wrenX ? 1 : -1;
    applyEvent(useHotspot(s, hotspot.id, s.selected));
  }, run);
}

function examineAt(hotspot) {
  ui.pulse = { x: hotspot.rect[0] + hotspot.rect[2] / 2, y: hotspot.rect[1] + hotspot.rect[3] / 2, at: Date.now() };
  ui.queued = `Examine ${hotspot.name}`;
  walkTo(hotspot.walkX, () => {
    s.facing = hotspot.rect[0] + hotspot.rect[2] / 2 >= s.wrenX ? 1 : -1;
    applyEvent(examine(s, hotspot.id));
  });
}

function chooseDialogue(index) {
  if (!ui.dialogue) return;
  const choice = ui.dialogue.choices[index];
  if (!choice) return;
  playSound('click');
  ui.dialogue = chooseTam(s, choice.id);
  if (!ui.dialogue) {
    say(s, 'Wren', s.flags.specsGiven && !s.flags.clockWound
      ? 'Crank and striker in hand. The Clock Loft is waiting.'
      : 'Right. Back to the night\u2019s work.');
  }
  autosave();
}

function restart() {
  localStorage.removeItem(SAVE_KEY);
  s = newGame();
  s.startedAt = Date.now();
  ui.dialogue = null;
  ui.overlay = null;
  ui.debrief = false;
  walkTarget = null;
  pending = null;
  toast('A new night in Brinewharf');
}

function pressButton(id) {
  playSound('click');
  if (id === 'journal') ui.overlay = ui.overlay === 'journal' ? null : 'journal';
  if (id === 'labels') { ui.labels = !ui.labels; toast(ui.labels ? 'Hotspot labels on' : 'Hotspot labels off'); }
  if (id === 'hint') {
    const text = takeHint(s);
    say(s, 'Wren (journal)', text);
    toast(`Hint written  ·  -25 score  ·  ${s.hintsUsed} used`);
    autosave();
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.w / rect.width),
    y: (event.clientY - rect.top) * (VIEW.h / rect.height),
  };
}

function refreshHover(mx, my) {
  ui.mouse = { x: mx, y: my };
  const h = hotspotAt(s, mx, my);
  ui.hoverHotspot = h ? h.id : null;
  ui.hoverVerb = h ? (s.selected && !h.exit && !h.moth ? 'Use' : h.verb) : null;
  ui.hoverSlot = slotAt(s, mx, my);
  ui.hoverChoice = choiceAt(ui, mx, my);
  ui.hoverButton = buttonAt(mx, my);
  ui.sentence = sentenceFor(s, ui);
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = canvasPos(event);
  refreshHover(x, y);
});
canvas.addEventListener('pointerleave', () => {
  ui.mouse = { x: -100, y: -100 };
  ui.hoverHotspot = null;
  ui.hoverSlot = null;
  ui.hoverChoice = null;
  ui.hoverButton = null;
});
canvas.addEventListener('contextmenu', (event) => event.preventDefault());

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const { x, y } = canvasPos(event);
  refreshHover(x, y);
  if (ui.overlay) { ui.overlay = null; playSound('click'); return; }
  if (s.finished && ui.debrief) { ui.debrief = false; return; }
  if (ui.dialogue) {
    const choice = choiceAt(ui, x, y);
    if (choice !== null) chooseDialogue(choice);
    return;
  }
  const button = buttonAt(x, y);
  if (button && event.button === 0) { pressButton(button); return; }
  const slot = slotAt(s, x, y);
  if (slot !== null) {
    const item = s.inventory[slot];
    if (event.button === 2) { applyEvent(examineItem(s, item)); return; }
    playSound('click');
    if (s.selected && s.selected !== item) {
      applyEvent(combineItems(s, s.selected, item));
    } else {
      s.selected = s.selected === item ? null : item;
    }
    refreshHover(x, y);
    return;
  }
  const h = hotspotAt(s, x, y);
  if (h) {
    if (event.button === 2) examineAt(h);
    else useAt(h, event.detail >= 2);
    return;
  }
  if (y > VIEW.sceneY && y < VIEW.sceneY + VIEW.sceneH && event.button === 0) {
    walkTo(x, null, event.detail >= 2);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'tab') {
    event.preventDefault();
    ui.labels = !ui.labels;
    toast(ui.labels ? 'Hotspot labels on' : 'Hotspot labels off');
    return;
  }
  ensureAudio();
  if (ui.overlay) { ui.overlay = null; return; }
  if (ui.dialogue && /^[1-9]$/.test(key)) { chooseDialogue(Number(key) - 1); return; }
  if (/^[1-8]$/.test(key)) {
    const item = s.inventory[Number(key) - 1];
    if (item) { s.selected = s.selected === item ? null : item; playSound('click'); }
    return;
  }
  keysDown.add(key);
  if (key === 'j') pressButton('journal');
  else if (key === 'h') pressButton('hint');
  else if (key === 'm') { setMuted(!isMuted()); toast(isMuted() ? 'Sound off' : 'Sound on'); }
  else if (key === 's') { autosave(); toast('Night saved'); }
  else if (key === '?' || key === 'f1') { event.preventDefault(); ui.overlay = 'help'; }
  else if (key === 'r' && (s.finished || event.shiftKey)) restart();
  else if (key === 'e') {
    const h = nearestHotspot(s);
    if (h) useAt(h);
  } else if (key === 'q') {
    const h = nearestHotspot(s);
    if (h) examineAt(h);
  }
});
window.addEventListener('keyup', (event) => keysDown.delete(event.key.toLowerCase()));

let last = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - last) / 1000);
  last = nowMs;
  ui.now = shot ? ui.now : Date.now();
  const t = shot ? 2.4 : nowMs / 1000;

  // keyboard walking
  const room = ROOMS[s.room];
  let keyDir = 0;
  if (keysDown.has('arrowleft') || keysDown.has('a')) keyDir -= 1;
  if (keysDown.has('arrowright') || keysDown.has('d')) keyDir += 1;
  if (keyDir !== 0 && !ui.dialogue && !ui.overlay) {
    walkTarget = null;
    pending = null;
    s.wrenX = Math.max(room.walkMin, Math.min(room.walkMax, s.wrenX + keyDir * 360 * dt));
    s.facing = keyDir;
    ui.walking = true;
    ui.walkPhase += dt * 11;
  } else if (walkTarget !== null) {
    const dx = walkTarget - s.wrenX;
    const step = walkSpeed * dt;
    s.facing = dx >= 0 ? 1 : -1;
    ui.walking = true;
    ui.walkPhase += dt * (walkSpeed > 600 ? 16 : 11);
    if (Math.abs(dx) <= step) {
      s.wrenX = walkTarget;
      walkTarget = null;
      ui.walking = false;
      if (pending) { const run = pending; pending = null; run(); }
    } else {
      s.wrenX += Math.sign(dx) * step;
    }
  } else {
    ui.walking = false;
  }

  // room fade
  if (fadeDir === 1) {
    ui.fade = Math.min(1, ui.fade + dt * 3.4);
    if (ui.fade >= 1 && fadeNext) {
      s.room = fadeNext.room;
      s.wrenX = fadeNext.enterX;
      fadeNext = null;
      fadeDir = -1;
      const entered = ROOMS[s.room];
      toast(`${entered.name} \u00b7 ${entered.sub}`);
      autosave();
    }
  } else if (fadeDir === -1) {
    ui.fade = Math.max(0, ui.fade - dt * 3.4);
    if (ui.fade <= 0) fadeDir = 0;
  }

  ui.sentence = sentenceFor(s, ui);
  drawFrame(ctx, s, ui, t);
  const spoken = ui.dialogue ? `${ui.dialogue.who}: ${ui.dialogue.text}` : `${s.say.who}: ${s.say.text}`;
  if (spoken !== lastSay) {
    lastSay = spoken;
    status.textContent = spoken;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for headless QA: the same state the player sees, nothing hidden.
window.__wren = { get state() { return s; }, get ui() { return ui; }, hotspotById };
