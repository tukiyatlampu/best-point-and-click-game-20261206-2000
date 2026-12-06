// audio.js — every sound synthesized live: harbour waves, chimes, the bell.
// No audio files, no network. Starts on the first click (browser policy) and
// can be muted from the panel; screenshots and tests never depend on it.

let ctx = null;
let master = null;
let muted = false;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}
export const isMuted = () => muted;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    startWaves();
  } catch {
    ctx = null; // silent harbour is still a harbour
  }
}

function startWaves() {
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.97 + white * 0.03; // brown-ish, like water against stone
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = ctx.createGain();
  gain.gain.value = 0.16;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.07;
  lfo.connect(lfoGain);
  lfoGain.connect(gain.gain);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  lfo.start();
}

function tone(freq, at, dur, type = 'sine', vol = 0.2, slideTo = null) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(vol, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

function bellTone(base, vol = 0.32, dur = 3.2) {
  if (!ctx) return;
  const at = ctx.currentTime;
  // Inharmonic partials: what makes a bell a bell and not a piano note.
  for (const [ratio, gain] of [[1, 1], [2.02, 0.55], [2.74, 0.34], [3.76, 0.2], [5.4, 0.1]]) {
    tone(base * ratio, at, dur / (1 + ratio * 0.35), 'sine', vol * gain);
  }
}

export function playSound(name) {
  if (!ctx || muted) return;
  const at = ctx.currentTime;
  switch (name) {
    case 'click': tone(660, at, 0.07, 'triangle', 0.08); break;
    case 'examine': tone(520, at, 0.12, 'sine', 0.07); tone(780, at + 0.07, 0.12, 'sine', 0.05); break;
    case 'take': tone(523, at, 0.1, 'triangle', 0.12); tone(784, at + 0.08, 0.16, 'triangle', 0.12); break;
    case 'unlock': tone(196, at, 0.09, 'square', 0.06); tone(392, at + 0.09, 0.14, 'triangle', 0.14); break;
    case 'clean': tone(880, at, 0.3, 'sine', 0.06, 1320); break;
    case 'pour': tone(300, at, 0.5, 'sine', 0.08, 190); tone(1200, at + 0.1, 0.3, 'sine', 0.03, 900); break;
    case 'lamp': tone(392, at, 0.4, 'triangle', 0.12); tone(587, at + 0.12, 0.5, 'triangle', 0.12); tone(784, at + 0.24, 0.8, 'sine', 0.12); break;
    case 'chime': bellTone(523, 0.2, 2.2); bellTone(659, 0.16, 2.2); setTimeout(() => bellTone(784, 0.18, 2.6), 260); break;
    case 'cat': tone(740, at, 0.22, 'sine', 0.1, 980); tone(980, at + 0.2, 0.3, 'sine', 0.08, 620); break;
    case 'moth': tone(1175, at, 0.14, 'sine', 0.1); tone(1568, at + 0.09, 0.22, 'sine', 0.1); break;
    case 'clunk': tone(98, at, 0.35, 'sine', 0.3, 65); tone(196, at, 0.2, 0.18, 'triangle', 0.12); break;
    case 'gate': tone(130, at, 0.9, 'sawtooth', 0.05, 98); tone(262, at + 0.3, 0.5, 'triangle', 0.08); break;
    case 'steps': tone(180, at, 0.06, 'triangle', 0.05); tone(160, at + 0.12, 0.06, 'triangle', 0.05); break;
    case 'bell': bellTone(196, 0.34, 3.6); break;
    case 'bell-dull': bellTone(185, 0.2, 1.4); break;
    case 'bell-final':
      bellTone(196, 0.38, 5);
      setTimeout(() => bellTone(262, 0.26, 4.4), 700);
      setTimeout(() => bellTone(392, 0.22, 4), 1400);
      break;
    default: break;
  }
}
