// rooms.js — the six painted scenes of Brinewharf, one palette and focal point each.
// Everything is drawn from code in scene coordinates (1280 x 430): no images, no
// network. Props sit inside their hotspot rectangles from config.js, so what the
// player sees is exactly what answers a click.

import { drawCat, drawGull, drawMoth, drawTam, ellipse, glow, line, moon, poly, rng, rr, stars, texture, vgrad } from './art.js';

function floorBoards(c, y, colour, dark, seed = 7) {
  vgrad(c, 0, y, 1280, 430 - y, [[0, colour], [1, dark]]);
  const r = rng(seed);
  c.strokeStyle = 'rgba(0,0,0,0.35)';
  c.lineWidth = 2;
  for (let x = -40; x < 1320; x += 92) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 26, 430); c.stroke();
  }
  line(c, 0, y, 1280, y, 'rgba(255,220,160,0.22)', 3);
  texture(c, seed + 1, 0, y, 1280, 430 - y, '#000000', 60, 60);
  void r;
}

function stoneWall(c, top, bottom, seed) {
  vgrad(c, 0, 0, 1280, 430, [[0, top], [1, bottom]]);
  const r = rng(seed);
  c.strokeStyle = 'rgba(0,0,0,0.28)';
  c.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = 18 + row * 58;
    line(c, 0, y, 1280, y, 'rgba(0,0,0,0.22)', 2);
    for (let x = (row % 2) * 70; x < 1280; x += 140) {
      line(c, x + r() * 8, y, x + r() * 8, y + 58, 'rgba(0,0,0,0.2)', 2);
    }
  }
  texture(c, seed + 2, 0, 0, 1280, 360, '#ffffff', 110, 34);
  texture(c, seed + 3, 0, 0, 1280, 360, '#000000', 110, 34);
}

function harbourView(c, x, y, w, h, t, lit) {
  c.save();
  rr(c, x, y, w, h, 14); c.clip();
  vgrad(c, x, y, w, h, [[0, '#10263e'], [0.55, '#1a3a56'], [1, '#0d2233']]);
  stars(c, 41, x, y, w, h * 0.55, 60, t);
  moon(c, x + w * 0.74, y + h * 0.26, 26);
  // far headland + watchkeeper hut
  poly(c, [[x, y + h * 0.62], [x + w * 0.42, y + h * 0.5], [x + w * 0.72, y + h * 0.62], [x + w, y + h * 0.56], [x + w, y + h], [x, y + h]], '#0a1a29');
  c.fillStyle = '#12283c';
  c.fillRect(x + w * 0.8, y + h * 0.44, 34, 26);
  poly(c, [[x + w * 0.8 - 4, y + h * 0.44], [x + w * 0.8 + 17, y + h * 0.36], [x + w * 0.8 + 38, y + h * 0.44]], '#0a1a29');
  ellipse(c, x + w * 0.8 + 17, y + h * 0.55, 4, 5, lit ? '#ffd76a' : '#39506a');
  if (lit) glow(c, x + w * 0.8 + 17, y + h * 0.55, 30, 'rgba(255,205,110,0.9)', 0.6);
  // water with moon path
  vgrad(c, x, y + h * 0.68, w, h * 0.32, [[0, '#14324c'], [1, '#0a1e30']]);
  const r = rng(97);
  c.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const px = x + w * 0.55 + (r() - 0.5) * w * 0.34;
    const py = y + h * 0.7 + r() * h * 0.27;
    c.strokeStyle = i % 3 ? 'rgba(190,220,250,0.5)' : 'rgba(255,215,140,0.65)';
    c.lineWidth = 2;
    const len = 8 + r() * 22 + Math.sin(t * 2 + i) * 3;
    c.beginPath(); c.moveTo(px - len / 2, py); c.lineTo(px + len / 2, py); c.stroke();
  }
  // masts of sleeping boats
  for (const [mx, mh] of [[0.16, 0.42], [0.3, 0.34], [0.46, 0.46]]) {
    line(c, x + w * mx, y + h * 0.78, x + w * mx, y + h * (0.78 - mh), '#060f18', 4);
    line(c, x + w * mx, y + h * (0.8 - mh), x + w * (mx + 0.09), y + h * 0.78, 'rgba(6,15,24,0.8)', 2);
    poly(c, [[x + w * (mx - 0.07), y + h * 0.78], [x + w * (mx + 0.09), y + h * 0.78], [x + w * (mx + 0.05), y + h * 0.84], [x + w * (mx - 0.04), y + h * 0.84]], '#060f18');
  }
  c.restore();
  rr(c, x, y, w, h, 14);
  c.strokeStyle = '#4a3a28'; c.lineWidth = 8; c.stroke();
  line(c, x + w / 2, y, x + w / 2, y + h, '#4a3a28', 6);
  line(c, x, y + h / 2, x + w, y + h / 2, '#4a3a28', 5);
}

function door(c, x, y, w, h, colour, label) {
  rr(c, x, y, w, h, 8);
  c.fillStyle = colour; c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 3; c.stroke();
  for (let i = 1; i < 4; i++) line(c, x + (w / 4) * i, y + 6, x + (w / 4) * i, y + h - 6, 'rgba(0,0,0,0.3)', 2);
  ellipse(c, x + w - 16, y + h / 2, 6, 6, '#d9a44a');
  if (label) {
    c.fillStyle = 'rgba(10,18,28,0.82)';
    rr(c, x + w / 2 - 52, y - 30, 104, 24, 6); c.fill();
    c.fillStyle = '#f0d9a8';
    c.font = 'bold 14px Georgia, serif';
    c.textAlign = 'center';
    c.fillText(label, x + w / 2, y - 13);
  }
}

function lanternRoom(c, s, t) {
  const f = s.flags;
  stoneWall(c, '#1d3a44', '#12262e', 11);
  harbourView(c, 884, 40, 300, 238, t, f.lampLit);
  floorBoards(c, 356, '#5a4632', '#3a2c1e', 13);
  // rug
  poly(c, [[330, 372], [900, 372], [960, 424], [270, 424]], '#7a2e35');
  poly(c, [[360, 380], [872, 380], [916, 416], [316, 416]], '#8f3a40');
  c.strokeStyle = '#d9a44a'; c.lineWidth = 3;
  c.strokeRect(392, 386, 448, 24);
  // hanging ropes + pulley
  line(c, 330, 0, 330, 120, '#8a7a5a', 4);
  ellipse(c, 330, 132, 15, 15, '#6b532c');
  ellipse(c, 330, 132, 6, 6, '#3a2c1e');
  line(c, 330, 140, 356, 210, '#8a7a5a', 3);
  // cabinet (hotspot 118,128,150,212)
  c.fillStyle = '#4a3423';
  rr(c, 118, 128, 150, 212, 6); c.fill();
  c.strokeStyle = '#2c1e12'; c.lineWidth = 4; c.stroke();
  if (!f.cabinetOpen) {
    c.fillStyle = '#5a4030';
    c.fillRect(130, 140, 56, 188);
    c.fillRect(200, 140, 56, 188);
    line(c, 193, 140, 193, 328, '#2c1e12', 4);
    glow(c, 193, 238, 44, 'rgba(255,205,110,0.8)', 0.35);
    rr(c, 172, 216, 42, 46, 8); c.fillStyle = '#b8862e'; c.fill();
    c.strokeStyle = '#7a5a1e'; c.lineWidth = 3; c.stroke();
    ellipse(c, 193, 234, 7, 7, '#3a2c1e');
    c.fillStyle = '#3a2c1e'; c.fillRect(190, 238, 6, 14);
    c.strokeStyle = '#d9a44a'; c.lineWidth = 5;
    c.beginPath(); c.arc(193, 216, 14, Math.PI, 0); c.stroke();
  } else {
    c.fillStyle = '#241708';
    c.fillRect(130, 140, 126, 188);
    line(c, 130, 232, 256, 232, '#4a3423', 7);
    poly(c, [[118, 128], [82, 152], [82, 330], [118, 340]], '#5a4030');
    poly(c, [[268, 128], [304, 152], [304, 330], [268, 340]], '#54402c');
    if (!f.clothTaken) {
      poly(c, [[150, 210], [196, 200], [206, 226], [160, 230]], '#cfd6da');
    }
    if (!f.canTaken) {
      poly(c, [[216, 300], [220, 258], [242, 258], [248, 300]], '#8a8f96');
      poly(c, [[220, 258], [232, 242], [240, 242], [242, 258]], '#a7adb5');
    }
    glow(c, 193, 240, 70, 'rgba(255,205,110,0.55)', 0.3);
  }
  // keeper's note (352,168,92,116)
  c.save();
  c.translate(398, 226); c.rotate(-0.03);
  rr(c, -46, -58, 92, 116, 3); c.fillStyle = '#e9dcc0'; c.fill();
  c.strokeStyle = '#b39b6d'; c.lineWidth = 2; c.stroke();
  ellipse(c, 0, -50, 5, 5, '#c33d31');
  c.fillStyle = '#4a3a28';
  c.font = 'bold 13px Georgia, serif';
  c.fillText('KEEPER\u2019S', 0, -30);
  c.fillText('NOTE', 0, -14);
  c.strokeStyle = '#8a7a5a'; c.lineWidth = 2;
  for (let i = 0; i < 5; i++) line(c, -34, 2 + i * 11, 34 - (i % 2) * 14, 2 + i * 11, '#8a7a5a', 2);
  c.restore();
  // THE LANTERN — focal point (520,52,300,300)
  const cx = 670, cy = 202;
  if (f.lampLit) {
    glow(c, cx, cy, 340, 'rgba(255,190,90,0.95)', 0.75);
    c.save();
    c.globalAlpha = 0.16 + Math.sin(t * 1.3) * 0.03;
    poly(c, [[cx + 90, cy - 60], [1280, cy - 130], [1280, cy + 90], [cx + 90, cy + 60]], '#ffd76a');
    c.restore();
  } else if (f.lensClean) {
    glow(c, cx, cy, 190, 'rgba(170,210,240,0.7)', 0.3);
  }
  // pedestal + frame
  poly(c, [[cx - 70, 352], [cx + 70, 352], [cx + 46, 300], [cx - 46, 300]], '#3a2c1e');
  c.fillStyle = '#6b532c';
  c.fillRect(cx - 112, 292, 224, 16);
  poly(c, [[cx - 118, 96], [cx + 118, 96], [cx + 84, 52], [cx - 84, 52]], '#6b532c');
  drawMoth(c, cx, 76, t, 0.55); // the keeper's moth mark, same as on the bell
  ellipse(c, cx, 44, 16, 12, '#8a6b3a');
  line(c, cx, 32, cx, 6, '#8a6b3a', 5);
  // glass chamber
  const glass = c.createRadialGradient(cx, cy, 20, cx, cy, 130);
  if (f.lampLit) { glass.addColorStop(0, '#fff3c4'); glass.addColorStop(0.45, '#ffd76a'); glass.addColorStop(1, '#e8873a'); }
  else if (f.lensClean) { glass.addColorStop(0, '#cfe6f5'); glass.addColorStop(0.6, '#7fa8c4'); glass.addColorStop(1, '#46657e'); }
  else { glass.addColorStop(0, '#4a4238'); glass.addColorStop(0.6, '#33291f'); glass.addColorStop(1, '#1e1812'); }
  c.fillStyle = glass;
  rr(c, cx - 104, 104, 208, 188, 18); c.fill();
  // lens rings + vertical ribs + the unlit wick, so it reads as a lamp, not a target
  c.strokeStyle = f.lampLit ? 'rgba(255,243,196,0.95)' : 'rgba(220,200,160,0.55)';
  for (const r of [34, 58, 82]) {
    c.lineWidth = 5;
    c.beginPath(); c.ellipse(cx, cy, r, r * 1.18, 0, 0, Math.PI * 2); c.stroke();
  }
  c.strokeStyle = 'rgba(138,107,58,0.8)';
  c.lineWidth = 6;
  for (const dx of [-68, -34, 34, 68]) line(c, cx + dx, 108, cx + dx, 288, 'rgba(138,107,58,0.75)', 6);
  if (!f.lampLit) {
    poly(c, [[cx - 20, 292], [cx + 20, 292], [cx + 11, 252], [cx - 11, 252]], '#2c2114');
    ellipse(c, cx, 248, 7, 12, f.oilPoured ? '#8a6b3a' : '#4a4238');
    c.save();
    c.globalAlpha = 0.16;
    poly(c, [[cx - 88, 112], [cx - 40, 112], [cx - 84, 288], [cx - 100, 288]], '#ffffff');
    c.restore();
  }
  if (!f.lensClean) {
    texture(c, 55, cx - 100, 108, 200, 180, '#000000', 150, 30);
    rr(c, cx - 46, cy + 48, 92, 30, 8);
    c.fillStyle = 'rgba(20,16,12,0.82)';
    c.fill();
    c.fillStyle = '#e8dcc0';
    c.font = 'bold 17px Georgia, serif';
    c.textAlign = 'center';
    c.fillText('SOOT', cx, cy + 69);
  }
  if (f.lampLit) {
    const flick = Math.sin(t * 11) * 3;
    ellipse(c, cx, cy + 26, 17, 30 + flick, '#fff8dc');
    ellipse(c, cx, cy + 34, 9, 17, '#ffb347');
  } else if (f.oilPoured) {
    ellipse(c, cx, cy + 62, 30, 9, 'rgba(255,205,110,0.8)');
    c.fillStyle = '#f0d9a8';
    c.font = 'bold 14px Georgia, serif';
    c.fillText('OIL READY', cx, cy + 88);
  }
  // brass ribs + bolts
  c.strokeStyle = '#8a6b3a'; c.lineWidth = 9;
  rr(c, cx - 104, 104, 208, 188, 18); c.stroke();
  line(c, cx - 104, cy, cx + 104, cy, '#8a6b3a', 6);
  for (const [bx, by] of [[-104, 104], [104, 104], [-104, 292], [104, 292]]) {
    ellipse(c, cx + bx, by, 8, 8, '#d9a44a');
  }
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 16px Georgia, serif';
  c.fillText('THE HARBOUR LANTERN', cx, 330);
  // stairs down (1128,262,132,150)
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? '#4a3a28' : '#5a4632';
    c.fillRect(1128 + i * 8, 300 + i * 24, 140 - i * 8, 24);
  }
  line(c, 1128, 262, 1268, 368, '#8a6b3a', 6);
  for (let i = 0; i < 4; i++) line(c, 1150 + i * 34, 278 + i * 24, 1150 + i * 34, 330 + i * 20, '#6b532c', 4);
  c.fillStyle = 'rgba(10,18,28,0.85)';
  rr(c, 1122, 232, 146, 26, 6); c.fill();
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 14px Georgia, serif';
  c.fillText('CLOCK LOFT \u2193', 1195, 250);
  if (!s.moths.includes('moth-lantern')) drawMoth(c, 474, 116, t);
}

function clockLoft(c, s, t) {
  const f = s.flags;
  stoneWall(c, '#3a2a3e', '#241a2c', 21);
  floorBoards(c, 360, '#4a3644', '#2e212c', 23);
  // window slit with moon
  harbourView(c, 66, 36, 190, 150, t, f.lampLit);
  // gears (120,150,240,210)
  const gear = (x, y, r, teeth, col, rot) => {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = col;
    for (let i = 0; i < teeth; i++) {
      c.save(); c.rotate((i / teeth) * Math.PI * 2);
      c.fillRect(-7, -r - 12, 14, 20);
      c.restore();
    }
    ellipse(c, 0, 0, r, r, col);
    ellipse(c, 0, 0, r * 0.62, r * 0.62, '#241a2c');
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      line(c, 0, 0, Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, col, 9);
    }
    ellipse(c, 0, 0, 12, 12, '#d9a44a');
    c.restore();
  };
  const spin = f.clockWound ? t * 0.35 : 0.4;
  gear(196, 248, 74, 12, '#8a6b3a', spin);
  gear(316, 306, 50, 10, '#6e747c', -spin * 1.5);
  gear(300, 196, 38, 9, '#b8862e', spin * 2);
  // THE CLOCK (430,18,420,330)
  const cx = 640, cy = 182;
  glow(c, cx, cy, 280, f.clockWound ? 'rgba(255,205,110,0.8)' : 'rgba(150,170,210,0.6)', 0.4);
  ellipse(c, cx, cy, 168, 168, '#5a4030');
  ellipse(c, cx, cy, 156, 156, '#8a6b3a');
  ellipse(c, cx, cy, 142, 142, '#f2e8d2');
  texture(c, 61, cx - 140, cy - 140, 280, 280, '#b39b6d', 60, 26);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(c, cx + Math.cos(a) * (big ? 112 : 122), cy + Math.sin(a) * (big ? 112 : 122),
      cx + Math.cos(a) * 134, cy + Math.sin(a) * 134, '#3a2c1e', big ? 8 : 4);
  }
  c.fillStyle = '#3a2c1e';
  c.font = 'bold 30px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('XII', cx, cy - 92);
  c.fillText('VI', cx, cy + 112);
  c.fillText('III', cx + 104, cy + 10);
  c.fillText('IX', cx - 104, cy + 10);
  c.font = 'bold 15px Georgia, serif';
  c.fillStyle = '#7a5a1e';
  c.fillText('BRINEWHARF', cx, cy - 52);
  // hands: stopped 11:47, or running near midnight
  const mins = f.clockWound ? 47 + (t * 2) % 13 : 47;
  const hourA = ((11 + mins / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (mins / 60) * Math.PI * 2 - Math.PI / 2;
  line(c, cx, cy, cx + Math.cos(hourA) * 74, cy + Math.sin(hourA) * 74, '#241a12', 11);
  line(c, cx, cy, cx + Math.cos(minA) * 112, cy + Math.sin(minA) * 112, '#241a12', 7);
  ellipse(c, cx, cy, 13, 13, '#b8862e');
  // winding square
  rr(c, cx - 15, cy + 58, 30, 30, 4);
  c.fillStyle = f.clockWound ? '#8a6b3a' : '#3a2c1e'; c.fill();
  c.strokeStyle = '#d9a44a'; c.lineWidth = 3; c.stroke();
  if (!f.clockWound) {
    c.fillStyle = '#7a2e35';
    rr(c, cx - 92, cy + 96, 184, 30, 7); c.fill();
    c.fillStyle = '#ffe9c4';
    c.font = 'bold 16px Georgia, serif';
    c.fillText('STOPPED 11:47', cx, cy + 117);
  } else {
    c.fillStyle = '#2e6b4a';
    rr(c, cx - 82, cy + 96, 164, 30, 7); c.fill();
    c.fillStyle = '#e6ffe9';
    c.font = 'bold 16px Georgia, serif';
    c.fillText('TICKING AGAIN', cx, cy + 117);
  }
  // pendulum
  const swing = f.clockWound ? Math.sin(t * 2.4) * 0.32 : 0.06;
  line(c, cx, 348, cx + Math.sin(swing) * 66, 348 + Math.cos(swing) * 60, '#8a6b3a', 5);
  ellipse(c, cx + Math.sin(swing) * 66, 352 + Math.cos(swing) * 60, 17, 17, '#d9a44a');
  // beam + nest (916,66,190,110)
  c.fillStyle = '#4a3423';
  c.fillRect(880, 158, 330, 20);
  texture(c, 67, 880, 158, 330, 20, '#000000', 26, 40);
  const nx = 1010, ny = 150;
  for (let i = 0; i < 26; i++) {
    const r = rng(300 + i);
    line(c, nx - 74 + r() * 148, ny - 6 + r() * 16, nx - 60 + r() * 120, ny - 22 + r() * 18,
      i % 3 ? '#8a7a5a' : '#6b5a40', 3.4);
  }
  ellipse(c, nx, ny - 4, 72, 17, '#7a6a4c');
  if (!f.clapperTaken) {
    glow(c, nx + 34, ny - 16, 36, 'rgba(255,205,110,0.9)', 0.55);
    ellipse(c, nx + 34, ny - 14, 13, 13, '#d9a44a');
    ellipse(c, nx + 30, ny - 18, 4, 4, '#fff3c4');
  }
  if (!f.gullGone) drawGull(c, nx - 16, ny - 34, false, t);
  else drawGull(c, 1090 + Math.sin(t * 0.8) * 26, 84 + Math.cos(t * 1.3) * 12, true, t);
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 14px Georgia, serif';
  c.fillText(f.gullGone ? 'THE NEST, VACATED' : 'GULL IN RESIDENCE', nx, 206);
  door(c, 36, 216, 110, 196, '#3d5a4a', 'TIDE MARKET');
  // stairs up right
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? '#4a3644' : '#5a4454';
    c.fillRect(1136 + i * 6, 300 + i * 22, 136 - i * 6, 22);
  }
  line(c, 1136, 262, 1268, 362, '#8a6b3a', 6);
  c.fillStyle = 'rgba(10,18,28,0.85)';
  rr(c, 1118, 228, 152, 26, 6); c.fill();
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 14px Georgia, serif';
  c.fillText('LANTERN ROOM \u2191', 1194, 246);
  if (!s.moths.includes('moth-clock')) drawMoth(c, 378, 104, t);
}

function netLoft(c, s, t) {
  const f = s.flags;
  stoneWall(c, '#1e3a30', '#12241d', 31);
  floorBoards(c, 362, '#4a4030', '#2e281c', 33);
  // round window + light shaft
  harbourView(c, 96, 34, 210, 150, t, f.lampLit);
  c.save();
  c.globalAlpha = 0.1;
  poly(c, [[150, 184], [280, 184], [520, 362], [300, 362]], '#cfe6f5');
  c.restore();
  // hanging nets from the rafters
  const hangingNet = (x, w, drop, seed) => {
    const r = rng(seed);
    c.strokeStyle = 'rgba(216,204,170,0.55)';
    c.lineWidth = 1.8;
    for (let i = 0; i <= 8; i++) {
      c.beginPath();
      c.moveTo(x + (w / 8) * i, 0);
      c.quadraticCurveTo(x + (w / 8) * i + Math.sin(t + i) * 4, drop / 2, x + (w / 8) * i + (r() - 0.5) * 16, drop);
      c.stroke();
    }
    for (let j = 1; j < 6; j++) {
      c.beginPath();
      c.moveTo(x, (drop / 6) * j);
      c.quadraticCurveTo(x + w / 2, (drop / 6) * j + 18, x + w, (drop / 6) * j);
      c.stroke();
    }
    for (let i = 0; i < 9; i++) ellipse(c, x + (w / 8) * i, 6, 5, 5, '#b8862e');
  };
  hangingNet(380, 300, 170, 71);
  hangingNet(760, 260, 140, 73);
  hangingNet(1060, 200, 190, 79);
  // tar barrels (110,230,220,160)
  const barrel = (x, y, w, h, col) => {
    poly(c, [[x, y + 14], [x + w, y + 14], [x + w - 8, y + h], [x + 8, y + h]], col);
    ellipse(c, x + w / 2, y + 14, w / 2, 13, '#6b532c');
    ellipse(c, x + w / 2, y + 14, w / 2 - 9, 9, '#241a12');
    c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 5;
    line(c, x + 3, y + h * 0.36, x + w - 3, y + h * 0.36, 'rgba(0,0,0,0.5)', 5);
    line(c, x + 6, y + h * 0.74, x + w - 6, y + h * 0.74, 'rgba(0,0,0,0.5)', 5);
  };
  barrel(126, 252, 92, 138, '#4a4030');
  barrel(226, 238, 100, 152, '#54462f');
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 14px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('TAR', 276, 330);
  // THE NET PILE (470,190,380,200) + Biscuit
  const px = 660;
  ellipse(c, px, 384, 210, 30, 'rgba(0,0,0,0.4)');
  for (const [dx, dy, rx, ry, col] of [
    [0, 330, 196, 62, '#5a6b52'], [-90, 348, 130, 46, '#4c5c46'], [96, 348, 128, 46, '#66765c'],
    [-40, 306, 140, 48, '#718268'], [70, 312, 118, 42, '#5f7057'], [0, 288, 104, 36, '#7d8f74'],
  ]) ellipse(c, px + dx, dy, rx, ry, col);
  // net mesh over the pile
  c.save();
  c.strokeStyle = 'rgba(226,216,186,0.5)';
  c.lineWidth = 1.7;
  for (let i = 0; i < 15; i++) {
    c.beginPath();
    c.moveTo(px - 190 + i * 27, 384);
    c.quadraticCurveTo(px - 150 + i * 22, 268, px - 60 + i * 12, 258);
    c.stroke();
  }
  for (let j = 0; j < 6; j++) {
    c.beginPath();
    c.moveTo(px - 196, 372 - j * 20);
    c.quadraticCurveTo(px, 330 - j * 24, px + 196, 372 - j * 20);
    c.stroke();
  }
  c.restore();
  for (let i = 0; i < 11; i++) ellipse(c, px - 180 + i * 36, 388, 6, 6, '#b8862e');
  if (!f.specsTaken) {
    const glint = 0.5 + 0.5 * Math.sin(t * 3.4);
    glow(c, px + 118, 322, 34, 'rgba(200,230,255,0.95)', 0.35 + glint * 0.4);
    c.strokeStyle = '#e8f4ff'; c.lineWidth = 3;
    c.beginPath(); c.arc(px + 106, 322, 11, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(px + 130, 322, 11, 0, Math.PI * 2); c.stroke();
    line(c, px + 117, 320, px + 119, 320, '#e8f4ff', 3);
  }
  if (!f.catMoved) drawCat(c, px - 6, 268, false, t);
  else {
    drawCat(c, 1010, 398, true, t);
    // sardine remains, honoured
    ellipse(c, 950, 402, 20, 5, '#b9cdd9');
    line(c, 934, 402, 966, 402, '#7d9db2', 3);
  }
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 15px Georgia, serif';
  c.fillText(f.catMoved ? 'THE NET PILE, UNGUARDED' : 'BISCUIT, ON DUTY', px, 238);
  door(c, 1120, 210, 124, 202, '#3d5a4a', 'TIDE MARKET');
  if (!s.moths.includes('moth-net')) drawMoth(c, 980, 130, t);
}

function tideMarket(c, s, t) {
  const f = s.flags;
  // night sky over the harbour
  vgrad(c, 0, 0, 1280, 300, [[0, '#0d2138'], [0.7, '#1a3a56'], [1, '#24486a']]);
  stars(c, 83, 0, 0, 1280, 190, 110, t);
  moon(c, 1146, 62, 30);
  // far shore + watchkeeper
  poly(c, [[0, 238], [300, 214], [640, 232], [980, 210], [1280, 228], [1280, 300], [0, 300]], '#0d2233');
  // water strip behind the quay
  vgrad(c, 0, 252, 1280, 52, [[0, '#14324c'], [1, '#0d2233']]);
  const r = rng(89);
  for (let i = 0; i < 46; i++) {
    const px = r() * 1280, py = 258 + r() * 40;
    c.strokeStyle = i % 4 ? 'rgba(170,210,240,0.4)' : 'rgba(255,215,140,0.6)';
    c.lineWidth = 2;
    const len = 10 + r() * 26;
    c.beginPath(); c.moveTo(px, py); c.lineTo(px + len, py); c.stroke();
  }
  for (const mx of [180, 520, 880]) {
    line(c, mx, 262, mx, 168, '#060f18', 4);
    poly(c, [[mx - 34, 262], [mx + 38, 262], [mx + 24, 274], [mx - 22, 274]], '#060f18');
  }
  // quay stones
  vgrad(c, 0, 300, 1280, 130, [[0, '#3d4a5a'], [1, '#26313f']]);
  texture(c, 91, 0, 300, 1280, 130, '#ffffff', 70, 44);
  c.strokeStyle = 'rgba(0,0,0,0.4)'; c.lineWidth = 2;
  for (let x = 0; x < 1280; x += 106) line(c, x, 300, x - 18, 430, 'rgba(0,0,0,0.35)', 2);
  line(c, 0, 300, 1280, 300, 'rgba(255,220,160,0.25)', 3);
  // string lights across the market
  for (const [x1, x2, sag] of [[40, 470, 54], [470, 900, 64], [900, 1260, 50]]) {
    c.strokeStyle = 'rgba(20,16,12,0.8)'; c.lineWidth = 2.4;
    c.beginPath();
    c.moveTo(x1, 66);
    c.quadraticCurveTo((x1 + x2) / 2, 66 + sag * 2, x2, 66);
    c.stroke();
    for (let i = 1; i < 9; i++) {
      const u = i / 9;
      const bx = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
      const by = (1 - u) * (1 - u) * 66 + 2 * (1 - u) * u * (66 + sag * 2) + u * u * 66;
      const warm = i % 2 === 0;
      glow(c, bx, by + 10, 26, warm ? 'rgba(255,190,90,0.95)' : 'rgba(150,210,240,0.9)', 0.5);
      ellipse(c, bx, by + 10, 5.5, 7, warm ? '#ffd76a' : '#bfe2f5');
    }
  }
  // notice board (92,120,180,190)
  c.fillStyle = '#4a3423';
  c.fillRect(108, 300, 14, 92);
  c.fillRect(242, 300, 14, 92);
  rr(c, 92, 120, 180, 190, 6); c.fillStyle = '#5a4030'; c.fill();
  c.strokeStyle = '#2c1e12'; c.lineWidth = 4; c.stroke();
  rr(c, 106, 134, 152, 162, 4); c.fillStyle = '#e9dcc0'; c.fill();
  c.fillStyle = '#7a2e35';
  c.font = 'bold 19px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('HARBOUR', 182, 164);
  c.fillText('NOTICE', 182, 188);
  c.strokeStyle = '#8a7a5a'; c.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) line(c, 122, 208 + i * 16, 242 - (i % 2) * 26, 208 + i * 16, '#8a7a5a', 2.4);
  ellipse(c, 182, 142, 5, 5, '#c33d31');
  glow(c, 182, 210, 120, 'rgba(255,205,110,0.7)', 0.28);
  // Net Loft door behind the stalls (560,120,96,170)
  door(c, 560, 140, 96, 162, '#2e5c4a', 'NET LOFT');
  // Boathouse door (36,300,120,112) as a quay shed
  door(c, 36, 300, 112, 112, '#54462f', null);
  c.fillStyle = 'rgba(10,18,28,0.85)';
  rr(c, 22, 272, 140, 26, 6); c.fill();
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 14px Georgia, serif';
  c.fillText('BOATHOUSE', 92, 290);
  // fish stall (640,170,230,190)
  const stall = (x, w, awning, stripe) => {
    c.fillStyle = '#4a3423';
    c.fillRect(x + 8, 238, 12, 150);
    c.fillRect(x + w - 20, 238, 12, 150);
    poly(c, [[x - 14, 196], [x + w + 14, 196], [x + w - 16, 152], [x + 16, 152]], awning);
    c.save();
    poly(c, [[x - 14, 196], [x + w + 14, 196], [x + w - 16, 152], [x + 16, 152]], awning);
    c.clip();
    c.fillStyle = stripe;
    for (let i = 0; i < 6; i += 2) c.fillRect(x - 14 + (w + 28) * (i / 6), 148, (w + 28) / 6, 52);
    c.restore();
    c.fillStyle = '#5a4030';
    c.fillRect(x, 300, w, 20);
    c.fillRect(x + 6, 320, w - 12, 68);
    texture(c, x, x, 320, w, 68, '#000000', 30, 40);
  };
  stall(640, 230, '#2e6b8a', '#e9dcc0');
  // sardines on ice
  ellipse(c, 756, 296, 96, 16, '#dfeaf2');
  for (let i = 0; i < 7; i++) {
    const fx = 690 + i * 22, fy = 290 + (i % 2) * 8;
    if (f.sardineTaken && i === 3) continue;
    poly(c, [[fx - 15, fy], [fx + 4, fy - 6], [fx + 17, fy], [fx + 4, fy + 6]], '#b9cdd9');
    poly(c, [[fx - 15, fy], [fx - 22, fy - 6], [fx - 22, fy + 6]], '#8fb0c4');
    ellipse(c, fx + 11, fy - 1, 2, 2, '#1d2739');
  }
  if (!f.sardineTaken) glow(c, 756, 292, 60, 'rgba(190,225,250,0.9)', 0.4);
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 15px Georgia, serif';
  c.fillText('FISH STALL', 756, 352);
  c.font = '13px Georgia, serif';
  c.fillText('sardines for night cats', 756, 372);
  // plum bowl (890,236,120,90) on a crate
  c.fillStyle = '#5a4030';
  c.fillRect(904, 322, 92, 66);
  texture(c, 103, 904, 322, 92, 66, '#000000', 22, 36);
  poly(c, [[898, 292], [1002, 292], [978, 326], [922, 326]], '#7a4a35');
  ellipse(c, 950, 292, 52, 11, '#8f5a40');
  if (!f.plumsTaken) {
    for (const [dx, dy] of [[-28, -8], [0, -14], [28, -8], [-14, -20], [15, -21]]) {
      ellipse(c, 950 + dx, 292 + dy, 13, 12, '#5b3a6e');
      ellipse(c, 946 + dx, 287 + dy, 4, 3, 'rgba(255,255,255,0.4)');
    }
    glow(c, 950, 282, 52, 'rgba(190,150,230,0.8)', 0.35);
  }
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 13px Georgia, serif';
  c.fillText('DRIED PLUMS', 950, 352);
  c.font = '12px Georgia, serif';
  c.fillText('for Tam', 950, 370);
  // Tam + his lantern (300,150,190,250), feet at 400
  glow(c, 395, 300, 150, 'rgba(255,190,90,0.9)', 0.42);
  drawTam(c, 395, 400, t);
  // hanging lantern by Tam
  line(c, 486, 150, 486, 196, '#2c1e12', 3);
  rr(c, 468, 196, 36, 46, 7); c.fillStyle = '#3a2c1e'; c.fill();
  ellipse(c, 486, 219, 11, 15, '#ffd76a');
  glow(c, 486, 219, 56, 'rgba(255,205,110,0.95)', 0.6);
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 15px Georgia, serif';
  c.fillText('OLD TAM', 395, 168);
  // tide gate (1064,130,180,282)
  const gx = 1064;
  c.fillStyle = '#26313f';
  c.fillRect(gx, 130, 26, 282);
  c.fillRect(gx + 154, 130, 26, 282);
  c.fillStyle = '#33424f';
  c.fillRect(gx - 6, 116, 192, 24);
  if (!f.gateOpen) {
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#3d4a5a' : '#46586a';
      c.fillRect(gx + 28 + i * 21, 150, 17, 262);
    }
    line(c, gx + 26, 240, gx + 154, 240, '#26313f', 10);
    line(c, gx + 26, 340, gx + 154, 340, '#26313f', 10);
    glow(c, gx + 90, 290, 44, 'rgba(255,205,110,0.7)', 0.3);
    rr(c, gx + 68, 268, 44, 48, 8); c.fillStyle = '#8a8f96'; c.fill();
    ellipse(c, gx + 90, 288, 7, 7, '#26313f');
    c.fillStyle = '#26313f'; c.fillRect(gx + 87, 292, 6, 14);
  } else {
    const lift = 120;
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i % 2 ? '#3d4a5a' : '#46586a';
      c.fillRect(gx + 28 + i * 21, 150 - lift + 40, 17, 150);
    }
    glow(c, gx + 90, 320, 110, 'rgba(255,205,110,0.85)', 0.45);
    // the watchkeeper, awake at last
    ellipse(c, gx + 90, 330, 15, 34, '#12283c');
    ellipse(c, gx + 90, 292, 11, 12, '#e0a878');
    ellipse(c, gx + 90, 282, 15, 6, '#7a2e35');
    line(c, gx + 78, 318, gx + 52, 288, '#12283c', 9);
    line(c, gx + 102, 318, gx + 128, 292, '#12283c', 9);
    ellipse(c, gx + 130, 288, 7, 9, '#ffd76a');
    glow(c, gx + 130, 288, 40, 'rgba(255,205,110,0.95)', 0.65);
  }
  c.fillStyle = 'rgba(10,18,28,0.85)';
  rr(c, gx + 6, 82, 168, 28, 6); c.fill();
  c.fillStyle = '#f0d9a8';
  c.font = 'bold 15px Georgia, serif';
  c.fillText(f.gateOpen ? 'TIDE GATE \u2014 OPEN' : 'TIDE GATE \u2014 SHUT', gx + 90, 101);
  if (!s.moths.includes('moth-market')) drawMoth(c, 1040, 104, t);
}

function boathouse(c, s, t) {
  const f = s.flags;
  // timber walls
  vgrad(c, 0, 0, 1280, 430, [[0, '#2c241c'], [1, '#1a140f']]);
  for (let x = 0; x < 1280; x += 86) {
    line(c, x, 0, x, 362, 'rgba(0,0,0,0.45)', 3);
    line(c, x + 3, 0, x + 3, 362, 'rgba(255,220,170,0.05)', 2);
  }
  texture(c, 107, 0, 0, 1280, 362, '#000000', 130, 50);
  // roof beams
  for (const bx of [140, 470, 800, 1130]) {
    poly(c, [[bx - 16, 0], [bx + 16, 0], [bx + 90, 92], [bx + 58, 92]], '#3a2c1e');
    poly(c, [[bx - 16, 0], [bx + 16, 0], [bx - 58, 92], [bx - 90, 92]], '#33271a');
  }
  c.fillStyle = '#3a2c1e';
  c.fillRect(0, 84, 1280, 16);
  floorBoards(c, 362, '#4a3a28', '#2c2114', 109);
  // high window with harbour light
  harbourView(c, 540, 104, 220, 118, t, f.lampLit);
  // rope coils (120,150,150,200)
  for (const [rx, ry, rr2] of [[186, 196, 52], [186, 282, 44], [118, 330, 34]]) {
    for (let i = 3; i >= 1; i--) {
      c.strokeStyle = i % 2 ? '#a68d5f' : '#8a7a5a';
      c.lineWidth = 9;
      c.beginPath(); c.ellipse(rx, ry, rr2 * (i / 3), rr2 * 0.82 * (i / 3), 0, 0, Math.PI * 2); c.stroke();
    }
    line(c, rx + rr2 * 0.7, ry + 20, rx + rr2 + 22, ry + 58, '#8a7a5a', 6);
  }
  // THE SLEEPING BOAT (300,170,470,220)
  const bx = 535;
  ellipse(c, bx, 396, 250, 18, 'rgba(0,0,0,0.45)');
  // cradle
  line(c, bx - 150, 392, bx - 110, 336, '#3a2c1e', 12);
  line(c, bx + 150, 392, bx + 110, 336, '#3a2c1e', 12);
  // hull
  poly(c, [[bx - 228, 252], [bx + 228, 252], [bx + 168, 348], [bx - 140, 348]], '#7a3a35');
  poly(c, [[bx - 228, 252], [bx + 228, 252], [bx + 206, 292], [bx - 202, 292]], '#8f4640');
  poly(c, [[bx - 202, 292], [bx + 206, 292], [bx + 188, 322], [bx - 178, 322]], '#e9dcc0');
  texture(c, 113, bx - 220, 252, 440, 96, '#000000', 60, 50);
  c.fillStyle = '#f6ead2';
  c.font = 'bold 26px Georgia, serif';
  c.fillText('SECOND BREAKFAST', bx, 316);
  // mast + furled sail
  line(c, bx - 20, 252, bx - 20, 116, '#4a3423', 9);
  poly(c, [[bx - 16, 128], [bx + 66, 238], [bx - 16, 238]], '#d9cdb2');
  texture(c, 127, bx - 16, 128, 82, 110, '#8a7a5a', 30, 26);
  line(c, bx - 20, 116, bx + 190, 248, 'rgba(216,204,170,0.6)', 2.4);
  line(c, bx - 20, 116, bx - 210, 248, 'rgba(216,204,170,0.6)', 2.4);
  // lantern on the stern
  glow(c, bx + 196, 232, 52, 'rgba(255,205,110,0.95)', 0.55);
  rr(c, bx + 184, 214, 24, 32, 6); c.fillStyle = '#3a2c1e'; c.fill();
  ellipse(c, bx + 196, 230, 7, 10, '#ffd76a');
  // THE OIL BARREL (880,190,200,200)
  const ox = 980;
  glow(c, ox, 292, 140, 'rgba(255,190,90,0.85)', 0.4);
  poly(c, [[ox - 78, 222], [ox + 78, 222], [ox + 64, 390], [ox - 64, 390]], '#6b4a2a');
  poly(c, [[ox - 78, 222], [ox - 20, 222], [ox - 28, 390], [ox - 64, 390]], '#7d5836');
  ellipse(c, ox, 222, 78, 19, '#8a6b3a');
  ellipse(c, ox, 222, 64, 14, '#3a2a10');
  ellipse(c, ox, 222, 56, 11, '#c98f2e');
  ellipse(c, ox - 18, 219, 20, 4, 'rgba(255,230,170,0.85)');
  for (const hy of [262, 322, 374]) {
    c.strokeStyle = '#2c2114'; c.lineWidth = 8;
    c.beginPath();
    c.moveTo(ox - 76 + (hy - 222) * 0.08, hy);
    c.quadraticCurveTo(ox, hy + 10, ox + 76 - (hy - 222) * 0.08, hy);
    c.stroke();
  }
  texture(c, 131, ox - 76, 222, 152, 168, '#000000', 50, 44);
  // tap
  c.fillStyle = '#b8862e';
  c.fillRect(ox - 12, 336, 24, 16);
  ellipse(c, ox, 360, 9, 9, '#d9a44a');
  c.fillStyle = '#ffe9c4';
  c.font = 'bold 19px Georgia, serif';
  c.fillText('LAMP OIL', ox, 306);
  c.font = '13px Georgia, serif';
  c.fillText('no funnel \u2014 bring paper', ox, 326);
  door(c, 1140, 220, 110, 192, '#3d5a4a', 'MARKET');
  if (!s.moths.includes('moth-boat')) drawMoth(c, 812, 116, t);
}

function bellChamber(c, s, t) {
  const f = s.flags;
  const dawn = s.finished;
  stoneWall(c, dawn ? '#4a3a4a' : '#232c3e', dawn ? '#2e2438' : '#141c2a', 41);
  // great arch window behind the bell: night, or dawn breaking
  c.save();
  c.beginPath();
  c.moveTo(400, 352);
  c.lineTo(400, 150);
  c.quadraticCurveTo(640, -30, 880, 150);
  c.lineTo(880, 352);
  c.closePath();
  c.clip();
  if (dawn) {
    vgrad(c, 400, 0, 480, 352, [[0, '#3a4a7a'], [0.5, '#c46a5a'], [0.82, '#f2a65a'], [1, '#ffd76a']]);
    glow(c, 640, 330, 300, 'rgba(255,205,110,0.95)', 0.8);
    ellipse(c, 640, 344, 58, 58, '#fff3c4');
  } else {
    vgrad(c, 400, 0, 480, 352, [[0, '#0d2138'], [0.7, '#1a3a56'], [1, '#24486a']]);
    stars(c, 137, 400, 0, 480, 240, 80, t);
    moon(c, 788, 84, 27);
  }
  // sea + the boat that is listening
  vgrad(c, 400, 282, 480, 70, [[0, dawn ? '#7a5a6a' : '#14324c'], [1, dawn ? '#4a3a52' : '#0d2233']]);
  const r = rng(139);
  for (let i = 0; i < 30; i++) {
    const px = 420 + r() * 440, py = 290 + r() * 52;
    c.strokeStyle = dawn ? 'rgba(255,220,160,0.7)' : 'rgba(170,210,240,0.45)';
    c.lineWidth = 2.2;
    const len = 12 + r() * 26;
    c.beginPath(); c.moveTo(px, py); c.lineTo(px + len, py); c.stroke();
  }
  line(c, 512, 300, 512, 214, '#060f18', 5);
  poly(c, [[512, 220], [560, 292], [512, 292]], dawn ? '#f2e3c2' : '#d9e4ee');
  poly(c, [[472, 300], [566, 300], [544, 316], [492, 316]], '#060f18');
  ellipse(c, 540, 292, 4, 5, '#ffd76a');
  glow(c, 540, 292, 26, 'rgba(255,205,110,0.95)', 0.65);
  c.restore();
  c.strokeStyle = '#3a2c1e'; c.lineWidth = 10;
  c.beginPath();
  c.moveTo(400, 352); c.lineTo(400, 150);
  c.quadraticCurveTo(640, -30, 880, 150);
  c.lineTo(880, 352);
  c.stroke();
  // stone floor, wet
  vgrad(c, 0, 352, 1280, 78, [[0, dawn ? '#4a4052' : '#2e3a4a'], [1, dawn ? '#2e2638' : '#1a2432']]);
  texture(c, 149, 0, 352, 1280, 78, '#ffffff', 60, 60);
  line(c, 0, 352, 1280, 352, 'rgba(255,220,160,0.22)', 3);
  // tide pool (120,320,360,92)
  ellipse(c, 300, 396, 190, 30, dawn ? '#5a4a62' : '#16324c');
  ellipse(c, 300, 392, 168, 24, dawn ? '#8a6a72' : '#1e4462');
  ellipse(c, 236, 388, 34, 7, dawn ? 'rgba(255,220,160,0.8)' : 'rgba(220,235,255,0.75)');
  for (let i = 0; i < 8; i++) {
    c.strokeStyle = 'rgba(190,220,250,0.4)'; c.lineWidth = 2;
    const px = 170 + i * 36 + Math.sin(t * 2 + i) * 4;
    c.beginPath(); c.moveTo(px, 398 + (i % 3) * 6); c.lineTo(px + 20, 398 + (i % 3) * 6); c.stroke();
  }
  // echo rings when the harbour has answered
  if (f.bellAnswered && !s.finished) {
    c.save();
    for (let i = 0; i < 3; i++) {
      const rad = 90 + ((t * 46 + i * 60) % 180);
      c.globalAlpha = Math.max(0, 0.5 - rad / 420);
      c.strokeStyle = '#bfe2f5'; c.lineWidth = 3;
      c.beginPath(); c.ellipse(640, 210, rad, rad * 0.72, 0, 0, Math.PI * 2); c.stroke();
    }
    c.restore();
  }
  // THE DROWNED BELL (440,30,400,320)
  const cx = 640;
  const sway = s.finished ? Math.sin(t * 1.8) * 0.045
    : f.bellCalls > 0 ? Math.sin(t * 2.6) * 0.03 : Math.sin(t * 0.7) * 0.008;
  c.save();
  c.translate(cx, 26);
  c.rotate(sway);
  c.translate(-cx, -26);
  // beam + crown
  c.fillStyle = '#3a2c1e';
  c.fillRect(cx - 230, 8, 460, 26);
  texture(c, 151, cx - 230, 8, 460, 26, '#000000', 30, 50);
  line(c, cx, 34, cx, 74, '#2c2114', 14);
  ellipse(c, cx, 82, 30, 18, '#4a5a52');
  // bell body: green bronze, gold where hands and light have polished it
  const body = c.createLinearGradient(cx - 170, 0, cx + 170, 0);
  body.addColorStop(0, '#2e4a42');
  body.addColorStop(0.32, '#4a7a66');
  body.addColorStop(0.52, dawn ? '#c9a44e' : '#7fae94');
  body.addColorStop(0.72, '#3d6656');
  body.addColorStop(1, '#22382f');
  c.fillStyle = body;
  c.beginPath();
  c.moveTo(cx - 62, 92);
  c.quadraticCurveTo(cx - 128, 130, cx - 138, 238);
  c.quadraticCurveTo(cx - 142, 292, cx - 172, 322);
  c.lineTo(cx + 172, 322);
  c.quadraticCurveTo(cx + 142, 292, cx + 138, 238);
  c.quadraticCurveTo(cx + 128, 130, cx + 62, 92);
  c.quadraticCurveTo(cx, 74, cx - 62, 92);
  c.closePath();
  c.fill();
  texture(c, 157, cx - 160, 92, 320, 230, '#0d2018', 90, 36);
  texture(c, 163, cx - 160, 92, 320, 230, '#cfe8d8', 50, 30);
  // bands + inscription
  for (const [by, bh] of [[150, 12], [252, 14], [306, 16]]) {
    c.fillStyle = 'rgba(217,164,74,0.75)';
    c.fillRect(cx - 140 + (by - 150) * 0.12, by, 280 - (by - 150) * 0.24, bh);
  }
  c.fillStyle = 'rgba(240,230,200,0.92)';
  c.font = 'bold 21px Georgia, serif';
  c.textAlign = 'center';
  c.fillText('TWO CALLS FOR THE LIVING \u00b7 ONE FOR THE LOST', cx, 212);
  c.font = '15px Georgia, serif';
  c.fillStyle = 'rgba(220,235,220,0.8)';
  c.fillText('the rest is patience, and Tam knows it', cx, 238);
  drawMoth(c, cx, 176, t, 0.62);
  // mouth + clapper
  ellipse(c, cx, 326, 172, 20, '#16241e');
  ellipse(c, cx, 324, 150, 15, '#0d1812');
  if (f.clapperFitted) {
    line(c, cx, 300, cx + Math.sin(t * (s.finished ? 3.4 : 1.2)) * 22, 348, '#6e747c', 7);
    ellipse(c, cx + Math.sin(t * (s.finished ? 3.4 : 1.2)) * 24, 356, 19, 19, '#d9a44a');
    ellipse(c, cx + Math.sin(t * (s.finished ? 3.4 : 1.2)) * 24 - 6, 349, 6, 6, '#fff3c4');
    glow(c, cx, 352, 60, 'rgba(255,205,110,0.9)', 0.45);
  } else {
    c.fillStyle = '#ffe9c4';
    c.font = 'bold 16px Georgia, serif';
    c.fillText('NO CLAPPER \u2014 NO VOICE', cx, 360);
  }
  c.restore();
  // bell rope (884,90,90,300)
  const ropeSway = Math.sin(t * 1.4) * 5 + (f.bellCalls > 0 && !s.finished ? Math.sin(t * 5) * 7 : 0);
  c.strokeStyle = '#a68d5f'; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(806, 60);
  c.quadraticCurveTo(880, 90, 926 + ropeSway, 200);
  c.quadraticCurveTo(934 + ropeSway, 300, 926 + ropeSway, 392);
  c.stroke();
  c.strokeStyle = '#8a7a5a'; c.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const ry = 120 + i * 23;
    line(c, 918 + ropeSway * (i / 12), ry, 934 + ropeSway * (i / 12), ry + 10, '#8a7a5a', 3);
  }
  ellipse(c, 926 + ropeSway, 398, 13, 13, '#7a2e35');
  glow(c, 926 + ropeSway, 398, 40, 'rgba(255,205,110,0.8)', 0.4);
  if (f.bellCalls > 0 && !s.finished) {
    c.fillStyle = f.bellAnswered ? '#2e6b4a' : '#7a5a1e';
    rr(c, 806, 108, 240, 34, 8); c.fill();
    c.fillStyle = '#fff8dc';
    c.font = 'bold 17px Georgia, serif';
    c.fillText(f.bellAnswered ? 'THE HARBOUR ANSWERED' : `CALLED ${f.bellCalls} OF 2 \u2014 WAIT\u2026`, 926, 131);
  }
  // gate back (36,180,110,232)
  door(c, 36, 196, 110, 216, '#33424f', null);
}

const PAINTERS = {
  lantern: lanternRoom,
  clock: clockLoft,
  netloft: netLoft,
  market: tideMarket,
  boathouse,
  bell: bellChamber,
};

export function paintRoom(c, s, t) {
  PAINTERS[s.room](c, s, t);
  // vignette: the night presses in at the edges of every scene
  const g = c.createRadialGradient(640, 215, 420, 640, 215, 860);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(2,6,12,0.42)');
  c.fillStyle = g;
  c.fillRect(0, 0, 1280, 430);
}
