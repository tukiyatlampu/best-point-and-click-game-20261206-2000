// art.js — shared drawing primitives, the cast, and the inventory icons.
// One painterly voice for the whole harbour: deep blue night, brass and gold
// light, cream coats and red scarves readable by silhouette at thumbnail size.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function vgrad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  return g;
}

export function glow(c, x, y, r, colour, alpha = 0.5) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}

export function ellipse(c, x, y, rx, ry, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}

export function poly(c, pts, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  c.fill();
}

export function line(c, x1, y1, x2, y2, colour, w = 2) {
  c.strokeStyle = colour;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

// Deterministic brush strokes so painted texture never flickers between frames.
export function texture(c, seed, x, y, w, h, colour, n = 90, len = 26) {
  const r = rng(seed);
  c.save();
  c.strokeStyle = colour;
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const px = x + r() * w, py = y + r() * h, a = (r() - 0.5) * 0.7;
    c.globalAlpha = 0.05 + r() * 0.1;
    c.lineWidth = 1 + r() * 3;
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px + Math.cos(a) * len * (0.4 + r()), py + Math.sin(a) * len * 0.3);
    c.stroke();
  }
  c.restore();
}

export function stars(c, seed, x, y, w, h, n = 70, t = 0) {
  const r = rng(seed);
  c.save();
  c.fillStyle = '#e8f0ff';
  for (let i = 0; i < n; i++) {
    const px = x + r() * w, py = y + r() * h, s = 0.7 + r() * 1.8;
    c.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 0.7 + i * 1.7));
    c.fillRect(px, py, s, s);
  }
  c.restore();
}

export function moon(c, x, y, r) {
  glow(c, x, y, r * 4.2, 'rgba(220,232,255,0.8)', 0.35);
  ellipse(c, x, y, r, r, '#eef3ff');
  ellipse(c, x - r * 0.35, y - r * 0.2, r * 0.16, r * 0.16, '#cfdaf2');
  ellipse(c, x + r * 0.3, y + r * 0.35, r * 0.12, r * 0.12, '#cfdaf2');
  ellipse(c, x + r * 0.42, y - r * 0.42, r * 0.09, r * 0.09, '#dbe4f7');
}

// Wren: cream coat, red scarf, dark bob. ~150px tall at scale 1, feet at (x, y).
// walkPhase animates legs/arms; idle breathes. Silhouette first, detail second.
export function drawWren(c, x, y, facing = 1, walkPhase = 0, walking = false, t = 0) {
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 4 : Math.sin(t * 1.6) * 1.4;
  const swing = walking ? Math.sin(walkPhase) * 16 : 0;
  c.save();
  c.translate(x, y);
  ellipse(c, 0, 2, 34, 7, 'rgba(0,0,0,0.35)');
  c.scale(facing, 1);
  c.translate(0, -bob);
  // legs + boots
  line(c, -6, -52, -6 + swing, -6, '#33415c', 11);
  line(c, 8, -52, 8 - swing, -6, '#2a3850', 11);
  ellipse(c, -4 + swing, -4, 11, 5, '#1d2739');
  ellipse(c, 10 - swing, -4, 11, 5, '#1d2739');
  // cream coat, flared
  poly(c, [[-20, -118], [20, -118], [27, -44], [12, -38], [-14, -38], [-27, -44]], '#f2e3c2');
  poly(c, [[-20, -118], [0, -118], [-2, -38], [-14, -38], [-27, -44]], '#e6d2ab');
  line(c, 0, -116, 1, -44, '#c9ad7c', 3);
  for (let i = 0; i < 3; i++) ellipse(c, 5, -102 + i * 18, 3, 3, '#8a6b3a');
  // arms
  line(c, -17, -110, -26 - swing * 0.7, -62, '#e9d6ae', 12);
  line(c, 18, -110, 27 + swing * 0.7, -62, '#f2e3c2', 12);
  ellipse(c, -27 - swing * 0.7, -58, 6, 6, '#e8b48c');
  ellipse(c, 28 + swing * 0.7, -58, 6, 6, '#e8b48c');
  // red scarf, tail flying behind
  const flutter = Math.sin(t * 3.1) * 4 - (walking ? 8 : 0);
  poly(c, [[-12, -122], [-34, -112 + flutter], [-38, -88 + flutter], [-14, -104]], '#c33d31');
  rr(c, -15, -128, 32, 14, 7); c.fillStyle = '#d6493b'; c.fill();
  // head + dark bob hair
  ellipse(c, 2, -140, 17, 19, '#f0bd94');
  c.fillStyle = '#2c2118';
  c.beginPath();
  c.ellipse(0, -146, 20, 19, 0, Math.PI * 0.95, Math.PI * 2.05);
  c.fill();
  poly(c, [[-20, -148], [-21, -118], [-9, -122], [-10, -146]], '#2c2118');
  poly(c, [[20, -148], [21, -120], [10, -124], [11, -146]], '#38291c');
  ellipse(c, 9, -138, 2.6, 3.4, '#241a12');
  c.strokeStyle = '#a86a4a'; c.lineWidth = 2;
  c.beginPath(); c.arc(8, -130, 5, 0.15 * Math.PI, 0.75 * Math.PI); c.stroke();
  ellipse(c, 14, -132, 4.5, 3, 'rgba(232,130,110,0.55)');
  c.restore();
}

// Old Tam: flat cap, grey beard, teal oilskin, mending a net across his knees.
export function drawTam(c, x, y, t = 0) {
  const sway = Math.sin(t * 1.1) * 1.6;
  c.save();
  c.translate(x, y);
  ellipse(c, 0, 2, 46, 8, 'rgba(0,0,0,0.4)');
  // stool + legs
  c.fillStyle = '#5a4030'; c.fillRect(-34, -46, 68, 10);
  line(c, -26, -36, -30, 0, '#4a3428', 8);
  line(c, 26, -36, 30, 0, '#4a3428', 8);
  line(c, -16, -58, -34, -8, '#3d4a5a', 14);
  line(c, 18, -58, 36, -8, '#34424f', 14);
  ellipse(c, -38, -5, 13, 6, '#22201e');
  ellipse(c, 40, -5, 13, 6, '#22201e');
  // oilskin coat
  poly(c, [[-30, -128 + sway], [30, -128 + sway], [38, -52], [-38, -52]], '#2e6b6b');
  poly(c, [[-30, -128 + sway], [0, -128 + sway], [-4, -52], [-38, -52]], '#265c5c');
  line(c, 0, -126 + sway, 0, -56, '#1d4747', 3);
  // net across knees
  c.save();
  c.strokeStyle = 'rgba(230,220,190,0.45)';
  c.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.moveTo(-52 + i * 4, -66 + sway);
    c.quadraticCurveTo(-10, -34, 54 - i * 3, -62 + sway);
    c.stroke();
    c.beginPath();
    c.moveTo(-50, -64 + i * 5 + sway);
    c.quadraticCurveTo(0, -48 + i * 4, 52, -60 + i * 5 + sway);
    c.stroke();
  }
  c.restore();
  // arms working the net
  const work = Math.sin(t * 2.2) * 5;
  line(c, -27, -118 + sway, -44, -70 + work, '#2e6b6b', 13);
  line(c, 28, -118 + sway, 42, -72 - work, '#357a7a', 13);
  ellipse(c, -45, -66 + work, 7, 7, '#d99e72');
  ellipse(c, 43, -68 - work, 7, 7, '#d99e72');
  // head, beard, cap
  ellipse(c, 0, -146 + sway, 19, 21, '#e0a878');
  poly(c, [[-17, -140 + sway], [17, -140 + sway], [10, -104 + sway], [0, -98 + sway], [-11, -104 + sway]], '#cfd4d8');
  ellipse(c, -7, -148 + sway, 2.6, 3.2, '#241a12');
  ellipse(c, 8, -148 + sway, 2.6, 3.2, '#241a12');
  line(c, -13, -156 + sway, -2, -158 + sway, '#e8ecee', 4);
  line(c, 3, -158 + sway, 14, -156 + sway, '#e8ecee', 4);
  ellipse(c, 0, -166 + sway, 24, 10, '#6b4a35');
  c.fillStyle = '#7d5840';
  c.fillRect(-24, -168 + sway, 48, 7);
  ellipse(c, 26, -163 + sway, 13, 4, '#5a4030');
  c.restore();
}

export function drawCat(c, x, y, awake = false, t = 0) {
  const breathe = Math.sin(t * 2) * 1.5;
  c.save();
  c.translate(x, y);
  ellipse(c, 0, 2, 44, 8, 'rgba(0,0,0,0.35)');
  // curled body
  ellipse(c, 0, -16 + breathe * 0.3, 46, 22, '#3a3f4a');
  ellipse(c, -8, -24 + breathe * 0.3, 34, 17, '#454b58');
  // stripes
  c.strokeStyle = '#2c3038'; c.lineWidth = 4; c.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.moveTo(-30 + i * 17, -40 + breathe * 0.3);
    c.quadraticCurveTo(-24 + i * 17, -26, -30 + i * 17, -12);
    c.stroke();
  }
  // tail wrapped round
  c.strokeStyle = '#3a3f4a'; c.lineWidth = 10;
  c.beginPath();
  c.moveTo(40, -10);
  c.quadraticCurveTo(58, 2, 22, 4);
  c.stroke();
  line(c, 30, 3, 38, 1, '#e8e2d4', 7);
  // head resting on paws
  ellipse(c, -38, -22 + breathe * 0.3, 19, 16, '#4a505e');
  poly(c, [[-54, -34], [-50, -50], [-40, -38]], '#4a505e');
  poly(c, [[-36, -38], [-28, -52], [-22, -36]], '#454b58');
  poly(c, [[-50, -37], [-48, -45], [-43, -38]], '#c98a8a');
  if (awake) {
    ellipse(c, -44, -24, 3, 4, '#ffd76a');
    ellipse(c, -32, -24, 3, 4, '#ffd76a');
    ellipse(c, -44, -24, 1.2, 3, '#1a1a1a');
    ellipse(c, -32, -24, 1.2, 3, '#1a1a1a');
  } else {
    line(c, -48, -23, -40, -23, '#22262e', 2.5);
    line(c, -36, -23, -28, -23, '#22262e', 2.5);
    // sleeping Z
    c.fillStyle = 'rgba(220,232,255,0.85)';
    c.font = 'bold 17px Georgia, serif';
    const lift = (t * 14) % 26;
    c.globalAlpha = 1 - lift / 30;
    c.fillText('z', -58, -52 - lift);
    c.globalAlpha = 1;
  }
  ellipse(c, -52, -16, 3, 2.4, '#c98a8a');
  c.restore();
}

export function drawGull(c, x, y, flying = false, t = 0) {
  c.save();
  c.translate(x, y);
  if (flying) {
    const flap = Math.sin(t * 10) * 16;
    poly(c, [[0, 0], [-52, -18 - flap], [-58, -6 - flap], [-8, 8]], '#e8edf2');
    poly(c, [[0, 0], [52, -18 - flap], [58, -6 - flap], [8, 8]], '#dfe6ee');
    ellipse(c, 0, 2, 26, 11, '#f4f7fa');
    ellipse(c, 26, -4, 10, 8, '#f4f7fa');
    poly(c, [[34, -5], [48, -2], [34, 2]], '#e8a33d');
    ellipse(c, 28, -6, 2.2, 2.2, '#1a1a1a');
  } else {
    ellipse(c, 0, 0, 34, 20, '#eef2f6');
    poly(c, [[-30, -4], [-58, 8], [-28, 12]], '#c9d3de');
    ellipse(c, 30, -16, 14, 12, '#f6f9fb');
    poly(c, [[42, -17], [60, -12], [42, -8]], '#e8a33d');
    ellipse(c, 34, -19, 2.6, 2.6, '#1a1a1a');
    line(c, 24, -26, 38, -28, '#c33d31', 3); // the offended eyebrow
    ellipse(c, -4, -4, 24, 12, '#d7dfe8');
  }
  c.restore();
}

// A brass moth: two wing ellipses, a body, a sparkle. Collectible and proud of it.
export function drawMoth(c, x, y, t = 0, scale = 1) {
  const flutter = Math.sin(t * 9 + x) * 0.35;
  c.save();
  c.translate(x, y + Math.sin(t * 2.4 + x) * 3);
  c.scale(scale, scale);
  glow(c, 0, 0, 30, 'rgba(255,205,110,0.9)', 0.45);
  c.save(); c.rotate(-0.6 - flutter);
  ellipse(c, -13, 0, 14, 8, '#d9a44a'); c.restore();
  c.save(); c.rotate(0.6 + flutter);
  ellipse(c, 13, 0, 14, 8, '#e5b45c'); c.restore();
  ellipse(c, 0, 2, 4.5, 11, '#8a6b3a');
  ellipse(c, 0, -9, 4, 4, '#6b532c');
  line(c, -2, -12, -9, -20, '#8a6b3a', 1.8);
  line(c, 2, -12, 9, -20, '#8a6b3a', 1.8);
  c.restore();
}

// Inventory icons, drawn in a 64x64 box centred on (x, y).
export function drawItemIcon(c, icon, x, y, t = 0) {
  c.save();
  c.translate(x, y);
  switch (icon) {
    case 'chart': {
      rr(c, -22, -15, 44, 30, 4); c.fillStyle = '#e9dcc0'; c.fill();
      c.strokeStyle = '#b39b6d'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = '#4a7a9e'; c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(-18, 8);
      c.quadraticCurveTo(-6, -8, 4, 2);
      c.quadraticCurveTo(12, 9, 19, -4);
      c.stroke();
      ellipse(c, 12, -9, 4, 4, '#c33d31');
      line(c, -18, -10, 2, -10, '#8a7a5a', 2);
      line(c, -18, -4, -4, -4, '#8a7a5a', 2);
      break;
    }
    case 'key': {
      c.strokeStyle = '#d9a44a'; c.lineWidth = 6;
      c.beginPath(); c.arc(-13, -8, 11, 0, Math.PI * 2); c.stroke();
      line(c, -5, 0, 20, 18, '#d9a44a', 6);
      line(c, 12, 11, 20, 6, '#d9a44a', 5);
      line(c, 19, 17, 26, 11, '#d9a44a', 5);
      break;
    }
    case 'cloth': {
      poly(c, [[-22, -12], [16, -18], [24, 8], [-6, 18], [-24, 6]], '#cfd6da');
      poly(c, [[-22, -12], [0, -4], [-6, 18], [-24, 6]], '#b9c2c8');
      line(c, -14, -8, 12, -12, '#9aa6ae', 2);
      break;
    }
    case 'oilcan': case 'oilfull': {
      const full = icon === 'oilfull';
      poly(c, [[-14, 20], [-11, -8], [8, -8], [14, 20]], full ? '#b8862e' : '#8a8f96');
      poly(c, [[-11, -8], [2, -20], [10, -20], [8, -8]], full ? '#d9a44a' : '#a7adb5');
      c.strokeStyle = full ? '#8a6b3a' : '#6e747c'; c.lineWidth = 4;
      c.beginPath(); c.arc(16, 4, 9, -1.2, 1.4); c.stroke();
      if (full) { ellipse(c, 0, 8, 7, 9, 'rgba(255,205,110,0.85)'); }
      else { line(c, -6, 2, 6, 2, '#6e747c', 3); }
      break;
    }
    case 'sardine': {
      poly(c, [[-24, 0], [-4, -11], [16, -6], [24, 0], [16, 7], [-4, 11]], '#b9cdd9');
      poly(c, [[-24, 0], [-32, -10], [-30, 0], [-32, 10]], '#8fb0c4');
      ellipse(c, 15, -2, 3, 3, '#1d2739');
      c.strokeStyle = '#7d9db2'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(4, -8); c.quadraticCurveTo(0, 0, 4, 8); c.stroke();
      break;
    }
    case 'plums': {
      ellipse(c, -10, 6, 12, 11, '#5b3a6e');
      ellipse(c, 11, 8, 12, 11, '#6e4682');
      ellipse(c, 0, -7, 12, 11, '#4c2f5e');
      ellipse(c, -14, 1, 4, 3, 'rgba(255,255,255,0.35)');
      ellipse(c, -4, -12, 4, 3, 'rgba(255,255,255,0.35)');
      line(c, 0, -17, 4, -24, '#4a6b3a', 3);
      break;
    }
    case 'spectacles': {
      c.strokeStyle = '#3a3f4a'; c.lineWidth = 3.4;
      c.beginPath(); c.arc(-13, 2, 11, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(14, 2, 11, 0, Math.PI * 2); c.stroke();
      line(c, -2, 0, 3, 0, '#3a3f4a', 3.4);
      line(c, -24, 0, -30, -10, '#3a3f4a', 3);
      line(c, 25, 0, 31, -10, '#3a3f4a', 3);
      c.strokeStyle = 'rgba(180,220,255,0.8)'; c.lineWidth = 2.4;
      line(c, -19, 8, -9, -5, 'rgba(180,220,255,0.8)', 2.4);
      line(c, 8, 8, 18, -5, 'rgba(180,220,255,0.8)', 2.4);
      break;
    }
    case 'crank': {
      c.strokeStyle = '#6e747c'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-20, 16); c.lineTo(-2, -2); c.lineTo(14, -2); c.lineTo(14, -16);
      c.stroke();
      ellipse(c, -20, 16, 8, 8, '#8a8f96');
      rr(c, 6, -24, 17, 11, 5); c.fillStyle = '#8a5a35'; c.fill();
      break;
    }
    case 'striker': {
      poly(c, [[-18, 14], [-6, -14], [10, -18], [18, 2], [4, 16]], '#5a6068');
      poly(c, [[-6, -14], [10, -18], [6, -2], [-8, 0]], '#767d87');
      const spark = 0.6 + 0.4 * Math.sin(t * 6);
      c.save(); c.globalAlpha = spark;
      line(c, 16, -16, 24, -24, '#ffd76a', 3);
      line(c, 20, -10, 29, -12, '#ffb347', 3);
      c.restore();
      break;
    }
    case 'clapper': {
      line(c, 0, -22, 0, 2, '#6e747c', 6);
      ellipse(c, 0, 12, 13, 13, '#b8862e');
      ellipse(c, -4, 7, 4.5, 4.5, 'rgba(255,230,170,0.9)');
      break;
    }
    default:
      ellipse(c, 0, 0, 14, 14, '#d9a44a');
  }
  c.restore();
}

// Speaker portraits for the dialogue panel: same silhouettes, head and shoulders.
export function drawPortrait(c, who, x, y, size = 84) {
  c.save();
  c.translate(x, y);
  const s = size / 84;
  c.scale(s, s);
  rr(c, -42, -42, 84, 84, 10);
  const g = c.createLinearGradient(0, -42, 0, 42);
  g.addColorStop(0, '#274b66'); g.addColorStop(1, '#14283c');
  c.fillStyle = g; c.fill();
  c.strokeStyle = 'rgba(240,200,120,0.6)'; c.lineWidth = 2; c.stroke();
  c.beginPath(); rr(c, -42, -42, 84, 84, 10); c.clip();
  if (who === 'Old Tam') {
    poly(c, [[-34, 42], [-26, 6], [26, 6], [34, 42]], '#2e6b6b');
    ellipse(c, 0, -12, 20, 22, '#e0a878');
    poly(c, [[-18, -6], [18, -6], [10, 30], [0, 36], [-11, 30]], '#cfd4d8');
    ellipse(c, -7, -14, 2.8, 3.4, '#241a12');
    ellipse(c, 8, -14, 2.8, 3.4, '#241a12');
    ellipse(c, 0, -32, 26, 11, '#6b4a35');
    c.fillStyle = '#7d5840'; c.fillRect(-26, -34, 52, 8);
  } else if (who === 'The harbour') {
    moon(c, 0, -8, 20);
    c.strokeStyle = 'rgba(160,210,240,0.9)'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(-34, 18 + i * 9);
      c.quadraticCurveTo(-17, 12 + i * 9, 0, 18 + i * 9);
      c.quadraticCurveTo(17, 24 + i * 9, 34, 18 + i * 9);
      c.stroke();
    }
  } else {
    poly(c, [[-34, 42], [-24, 8], [24, 8], [34, 42]], '#f2e3c2');
    rr(c, -16, 2, 34, 13, 6); c.fillStyle = '#d6493b'; c.fill();
    ellipse(c, 1, -16, 18, 20, '#f0bd94');
    c.fillStyle = '#2c2118';
    c.beginPath(); c.ellipse(0, -22, 21, 19, 0, Math.PI * 0.95, Math.PI * 2.05); c.fill();
    poly(c, [[-21, -24], [-22, 4], [-10, 0], [-11, -22]], '#2c2118');
    poly(c, [[21, -24], [22, 2], [11, -2], [12, -22]], '#38291c');
    ellipse(c, 8, -14, 2.8, 3.6, '#241a12');
    ellipse(c, -7, -14, 2.8, 3.6, '#241a12');
    c.strokeStyle = '#a86a4a'; c.lineWidth = 2.2;
    c.beginPath(); c.arc(1, -6, 6, 0.15 * Math.PI, 0.8 * Math.PI); c.stroke();
  }
  c.restore();
}
