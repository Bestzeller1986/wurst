// The backgrounds of world 3: a dead city at night, a supermarket, an underground station, a graveyard and the roofs.
import { hash } from './noise.js';
import { rect, windows, chain, girder, smoke, pipe, flange } from './factory.js';

const W = 1024;
const poly = (c, color, pts) => { c.fillStyle = color; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const round = (c, color, x, y, rx, ry = rx) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
const stroke = (c, color, w, pts) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const arc = (c, color, w, x0, y0, x1, y1, sag) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag * 2, x1, y1); c.stroke(); };
const word = (c, color, text, x, y, size) => { c.fillStyle = color; c.font = `900 ${size}px "Arial Black", Impact, sans-serif`; c.textAlign = 'center'; c.fillText(text, x, y); };
/** A glowing sign: dark box, bright rim, bright letters. */
const neon = (c, color, text, x, y, w, h, size) => { rect(c, '#120c1c', x, y, w, h); c.strokeStyle = color; c.lineWidth = 3; c.strokeRect(x + 4, y + 4, w - 8, h - 8); word(c, color, text, x + w / 2, y + h / 2 + size * 0.36, size); };

/** A block of flats: lit from the left, some windows on, the roof bitten off. */
const block = (c, [deep, mid, lit], x, y, w, s, lights, ruined) => {
  const top = [[x, y]]; const n = 6;
  for (let i = 0; i <= n; i++) top.push([x + (w * i) / n, y + (ruined ? hash(i, s, 3) * 40 : 0)]);
  poly(c, mid, [...top, [x + w, y + 500], [x, y + 500]]); rect(c, deep, x + w * 0.78, y + (ruined ? 42 : 0), w * 0.22, 500); rect(c, lit, x, y + (ruined ? 20 : 0), 3, 500);
  windows(c, x + 9, y + (ruined ? 50 : 14), Math.floor((w - 20) / 15), 14, s, lights, 7, 10, 15, 20);
};
const tree = (c, color, x, y, h, s, w = 12) => {
  const grow = (px, py, a, l, d) => { const ex = px + Math.cos(a) * l; const ey = py + Math.sin(a) * l; c.strokeStyle = color; c.lineWidth = Math.max(1.6, w * 0.66 ** d); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + Math.cos(a - 0.3) * l * 0.5, py + Math.sin(a - 0.3) * l * 0.5, ex, ey); c.stroke(); if (d < 5) for (const k of [-1, 1]) grow(ex, ey, a + k * (0.32 + hash(d, s, k + 4) * 0.42), l * (0.62 + hash(d, s, k + 9) * 0.18), d + 1); };
  grow(x, y, -Math.PI / 2 + (hash(s, 7) - 0.5) * 0.3, h * 0.34, 0);
};
const tomb = (c, [deep, mid, lit], x, y, w, h, kind) => {
  if (kind === 0) { round(c, deep, x + 3, y - h, w / 2); rect(c, deep, x - w / 2 + 3, y - h, w, h); round(c, mid, x, y - h, w / 2); rect(c, mid, x - w / 2, y - h, w, h); rect(c, lit, x - w / 2, y - h, 3, h); rect(c, deep, x - w * 0.24, y - h + 4, w * 0.48, 3); rect(c, deep, x - w * 0.24, y - h + 11, w * 0.34, 3); } else if (kind === 1) { rect(c, deep, x - 3, y - h * 1.4, 10, h * 1.4); rect(c, mid, x - 5, y - h * 1.4, 9, h * 1.4); rect(c, mid, x - w * 0.5, y - h * 1.05, w, 9); rect(c, lit, x - w * 0.5, y - h * 1.05, w, 2); } else { poly(c, mid, [[x - w * 0.3, y], [x - w * 0.24, y - h * 1.5], [x, y - h * 1.8], [x + w * 0.24, y - h * 1.5], [x + w * 0.3, y]]); poly(c, deep, [[x + w * 0.08, y], [x + w * 0.08, y - h * 1.68], [x + w * 0.24, y - h * 1.5], [x + w * 0.3, y]]); rect(c, mid, x - w * 0.5, y - 9, w, 9); }
};

const LIGHTS = ['#ffd872', '#ff9a5a', '#1a1a34'];
const skyline = (c) => {
  for (let i = 0; i < 14; i++) { const x = i * 74 + hash(i, 1) * 24; const h = 90 + hash(i, 2) * 170; block(c, ['#4a4a72', '#5c5c86', '#8484a8'], x, 300 - h, 54 + hash(i, 3) * 26, i, ['#ffe08a', '#c8a878', '#4a4a72'], i % 4 === 1); if (i % 5 === 2) stroke(c, '#5c5c86', 3, [[x + 24, 300 - h], [x + 24, 262 - h]]); }
  for (const [x, y] of [[190, 80], [720, 60]]) { stroke(c, '#4a4a72', 5, [[x, 400], [x, y], [x + 110, y]]); stroke(c, '#4a4a72', 3, [[x - 36, y], [x, y - 24], [x + 110, y]]); stroke(c, '#4a4a72', 2, [[x + 84, y], [x + 84, y + 60]]); }
};
const blocks = (c) => {
  rect(c, '#26264a', 0, 290, W, 200); for (const [x, y] of [[330, 60], [880, 90]]) smoke(c, ['#5a4a72', '#7a5a80', '#a87a88'], x, y, 8, 22, x);
  for (let i = 0; i < 9; i++) { const x = i * 116 + hash(i, 21) * 20; const h = 110 + hash(i, 22) * 150; block(c, ['#20203e', '#30305a', '#54548a'], x, 330 - h, 98, i + 30, LIGHTS, i % 3 === 0); if (i % 2) { rect(c, '#20203e', x + 30, 312 - h, 30, 20); rect(c, '#54548a', x + 30, 312 - h, 30, 2); } }
};

const street = {
  peaks: skyline, far: blocks,
  mid(c) {
    const t = ['#14122a', '#221f42', '#403a6a']; const shops = [['DÖNER', '#ff4a5a'], ['BÄCKER', '#ffc43a'], ['KINO', '#4af0ff'], ['IMBISS', '#8aff5a']];
    shops.forEach(([text, color], i) => {
      const x = i * 256; const y = 90 + (i % 2) * 34; const w = 232; rect(c, t[1], x, y, w, 460); rect(c, t[2], x, y, w, 4); rect(c, t[2], x, y, 4, 460); rect(c, t[0], x + w - 30, y, 30, 460); rect(c, t[2], x - 4, y - 8, w + 8, 9);
      for (let j = 0; j < 2; j++) for (let k = 0; k < 4; k++) { const wx = x + 18 + k * 48; const wy = y + 24 + j * 62; const lit = hash(i, j, k) < 0.36; rect(c, t[2], wx - 3, wy - 3, 32, 44); rect(c, lit ? '#ffcf6a' : '#0f0d20', wx, wy, 26, 38); if (lit) { rect(c, '#ffeeb0', wx, wy, 26, 12); if (k % 2) { round(c, '#3a2a30', wx + 14, wy + 22, 6, 7); rect(c, '#3a2a30', wx + 6, wy + 28, 16, 10); } } else { stroke(c, '#7a5a48', 5, [[wx - 2, wy + 10], [wx + 28, wy + 22]]); if (k % 2) stroke(c, '#7a5a48', 5, [[wx - 2, wy + 30], [wx + 28, wy + 16]]); } }
      const sy = 284; neon(c, color, text, x + 20, sy, w - 56, 42, 27);
      for (let k = 0; k < 8; k++) poly(c, k % 2 ? '#e8dcd0' : '#a82a3a', [[x + 10 + k * 25, sy + 48], [x + 35 + k * 25, sy + 48], [x + 37 + k * 25, sy + 76], [x + 8 + k * 25, sy + 76]]);
      rect(c, '#0f0d20', x + 16, sy + 80, 118, 130); rect(c, '#5a4a6a', x + 20, sy + 84, 110, 110); poly(c, '#0f0d20', [[x + 60, sy + 100], [x + 78, sy + 122], [x + 104, sy + 112], [x + 90, sy + 140], [x + 100, sy + 168], [x + 74, sy + 152], [x + 50, sy + 164], [x + 58, sy + 136]]); rect(c, t[0], x + 146, sy + 80, 46, 130); rect(c, color, x + 152, sy + 92, 34, 20);
    });
  },
  near(c) {
    const ink = '#0c0a1a'; const t = '#1a1732'; const lit = '#3c366a';
    for (const x of [130, 640]) { rect(c, ink, x - 7, 120, 15, 520); rect(c, t, x - 6, 120, 9, 520); rect(c, lit, x - 6, 120, 3, 520); stroke(c, t, 8, [[x, 124], [x + 10, 100], [x + 62, 96]]); poly(c, ink, [[x + 40, 90], [x + 88, 90], [x + 96, 106], [x + 34, 106]]); rect(c, '#ffe9a0', x + 40, 106, 50, 6); rect(c, ink, x - 12, 420, 24, 90); rect(c, '#c4a03a', x - 34, 200, 60, 30); rect(c, ink, x - 30, 204, 52, 22); word(c, '#c4a03a', x < 300 ? 'NOPE' : 'TSCHÜSS', x - 4, 220, x < 300 ? 15 : 10); }
    for (const [x0, y0, x1, y1, sag] of [[0, 60, 380, 40, 40], [380, 40, 800, 66, 34], [800, 66, 1024, 60, 28], [0, 90, 520, 70, 30], [520, 70, 1024, 90, 44]]) arc(c, ink, 3, x0, y0, x1, y1, sag);
    for (const [x, y] of [[300, 72], [334, 68], [700, 84]]) { round(c, ink, x, y, 9, 6); poly(c, ink, [[x + 6, y], [x + 18, y + 4], [x + 6, y + 5]]); poly(c, '#c4a03a', [[x - 8, y - 2], [x - 14, y], [x - 8, y + 1]]); }
    // Stacked wrecks along the lower edge.
    for (const [x, k] of [[270, 0], [440, 1], [860, 2]]) { const col = ['#3a2440', '#24343e', '#40302a'][k]; poly(c, ink, [[x - 74, 600], [x - 78, 566], [x - 46, 558], [x - 26, 530], [x + 34, 530], [x + 56, 558], [x + 80, 566], [x + 78, 600]]); poly(c, col, [[x - 70, 596], [x - 72, 570], [x - 42, 562], [x - 22, 535], [x + 30, 535], [x + 52, 562], [x + 74, 570], [x + 72, 596]]); poly(c, ink, [[x - 32, 560], [x - 18, 540], [x + 2, 540], [x + 2, 560]]); poly(c, ink, [[x + 8, 560], [x + 8, 540], [x + 26, 540], [x + 42, 560]]); for (const q of [-44, 44]) round(c, ink, x + q, 600, 17); }
    rect(c, ink, 0, 600, W, 30);
  },
  front(c) { for (const [x, sag, w] of [[0, 50, 340], [340, 70, 300], [640, 44, 384]]) arc(c, '#07060f', 5, x, -8, x + w, -8, sag); for (const [x, l] of [[180, 60], [500, 84], [830, 58]]) for (let k = 0; k < 5; k++) stroke(c, '#07060f', 4, [[x + k * 9, 20 + k * 3], [x + k * 9 + (k % 2 ? 4 : -4), l + (k % 3) * 9]]); },
};

const market = {
  peaks: skyline, far: blocks,
  mid(c) {
    const t = ['#1c2c34', '#2c444c', '#4c6c70']; rect(c, '#24383f', 0, 0, W, 520); girder(c, t, 0, 40, W, 14); girder(c, t, 0, 112, W, 10);
    for (let i = 0; i < 8; i++) { const x = i * 128 + 14; chain(c, t[2], x + 14, 54, 30); chain(c, t[2], x + 76, 54, 30); rect(c, t[0], x, 84, 92, 10); if (i % 3 !== 1) { rect(c, '#e8fff0', x + 4, 92, 84, 6); poly(c, '#34525a', [[x, 98], [x + 92, 98], [x + 120, 210], [x - 26, 210]]); } }
    const goods = ['#d84a3a', '#e8b43a', '#4aa85a', '#4a86c8', '#c86aa8', '#e8e0c8'];
    for (let i = 0; i < 4; i++) { const x = i * 256 + 8; const w = 214; rect(c, t[0], x, 212, w, 320); rect(c, t[2], x, 212, w, 5); rect(c, t[2], x, 212, 4, 300); rect(c, t[0], x + w, 222, 14, 300); for (let row = 0; row < 5; row++) { const y = 262 + row * 52; for (let k = 0; k < 17; k++) { if (hash(i, row, k) < 0.24) continue; const h = 18 + hash(i, row, k + 20) * 18; const col = goods[Math.floor(hash(i, row, Math.floor(k / 3) + 40) * 6)]; rect(c, col, x + 8 + k * 12, y - h, 10, h); rect(c, '#f4ecd8', x + 8 + k * 12, y - h * 0.6, 10, 4); } rect(c, t[2], x, y, w, 5); rect(c, '#ffd84a', x + 20 + (row * 47) % 120, y + 1, 26, 7); } }
    for (const [x, text, col] of [[120, 'ANGEBOT', '#d8311f'], [400, 'GAMMELFLEISCH', '#3a6a3a'], [660, '-99%', '#d8311f'], [900, 'HIRNE', '#7a3a8a']]) { const w = text.length > 9 ? 176 : 124; chain(c, t[2], x - w / 3, 118, 26); chain(c, t[2], x + w / 3, 118, 26); rect(c, '#f4ecd8', x - w / 2, 146, w, 40); rect(c, col, x - w / 2 + 4, 150, w - 8, 32); word(c, '#fff6e0', text, x, 174, text.length > 9 ? 17 : 21); }
  },
  near(c) {
    const t = ['#0c181e', '#16282e', '#30484c']; girder(c, t, 0, 0, W, 30);
    for (const x of [60, 572]) { rect(c, t[1], x, 30, 54, 600); rect(c, t[2], x, 30, 6, 600); rect(c, t[0], x + 38, 30, 16, 600); rect(c, '#a82a2a', x, 250, 54, 26); rect(c, '#e8dcc8', x, 276, 54, 8); word(c, '#e8dcc8', x < 100 ? '3' : '4', x + 26, 236, 30); }
    pipe(c, t, 0, 56, W, 26); for (let i = 0; i < 6; i++) flange(c, t, i * 171 + 20, 52, 12, 34);
    for (let i = 0; i < 9; i++) { const x = 180 + i * 40; chain(c, t[2], x, 82, 18 + (i % 3) * 10); round(c, i % 2 ? '#5a2430' : '#6a4a2a', x, 122 + (i % 3) * 10, 10, 16); round(c, i % 2 ? '#8a3c42' : '#96703c', x - 3, 118 + (i % 3) * 10, 4, 8); }
    for (const x of [300, 720, 900]) { rect(c, t[1], x, 520, 110, 100); rect(c, t[2], x, 520, 110, 5); for (let k = 0; k < 5; k++) rect(c, ['#5a2a2a', '#5a4a24', '#264a34'][k % 3], x + 8 + k * 20, 498 - (k % 2) * 10, 16, 24 + (k % 2) * 10); } rect(c, t[0], 0, 596, W, 30);
  },
  front(c) { const ink = '#060c10'; for (const x of [110, 520, 880]) { chain(c, ink, x, 0, 34); chain(c, ink, x + 90, 0, 34); rect(c, ink, x - 10, 34, 110, 14); } },
};

const metro = {
  peaks: skyline, far: blocks,
  mid(c) {
    const t = ['#141c30', '#20304a', '#3e5672']; rect(c, '#1a2840', 0, 0, W, 520);
    for (let y = 60; y < 420; y += 18) for (let i = 0; i < 28; i++) { const x = i * 37 + ((y / 18) % 2) * 18; const r = hash(i, y); if (r > 0.12) rect(c, r > 0.8 ? '#2c4260' : r > 0.4 ? '#24364f' : '#203048', x, y, 35, 16); }
    rect(c, '#b83a30', 0, 196, W, 16); rect(c, '#e8dcc8', 0, 212, W, 4);
    for (const x of [30, 542]) { round(c, '#0a1020', x + 120, 300, 112, 96); rect(c, '#0a1020', x + 8, 300, 224, 130); c.strokeStyle = t[2]; c.lineWidth = 9; c.beginPath(); c.arc(x + 120, 300, 112, Math.PI, 0); c.stroke(); rect(c, '#101a30', x + 40, 262, 160, 160); for (const q of [52, 104, 150]) { rect(c, '#ffd872', x + q, 286, 36, 40); rect(c, '#2a2030', x + q + 12, 302, 12, 24); round(c, '#2a2030', x + q + 18, 298, 7); } rect(c, '#b83a30', x + 40, 346, 160, 12); for (const q of [58, 172]) round(c, '#fff6c8', x + q, 384, 8); }
    for (const [x, text] of [[395, 'ENDSTATION'], [907, 'AUSGANG: NEIN']]) { rect(c, '#0f1830', x - 88, 124, 176, 44); rect(c, '#e8f0f8', x - 84, 128, 168, 36); word(c, '#1c3a7a', text, x, 153, text.length > 11 ? 16 : 21); }
    for (const [x, col, text] of [[300, '#c8862a', 'BISS'], [350, '#3a7a5a', 'WURST'], [812, '#7a3a8a', 'HIRN'], [864, '#b83a30', 'SENF']]) { rect(c, '#e8dcc8', x - 4, 236, 46, 66); rect(c, col, x, 240, 38, 58); word(c, '#fff6e0', text, x + 19, 284, 11); round(c, '#fff6e0', x + 19, 258, 9, 7); }
    girder(c, t, 0, 30, W, 22); rect(c, '#101a30', 0, 418, W, 110);
  },
  near(c) {
    const t = ['#0a1020', '#141f36', '#2c4260']; girder(c, t, 0, 0, W, 26); pipe(c, t, 0, 34, W, 22); pipe(c, t, 0, 62, W, 12);
    for (const x of [90, 346, 602, 858]) { rect(c, t[1], x, 70, 46, 560); rect(c, t[2], x, 70, 6, 560); rect(c, t[0], x + 32, 70, 14, 560); for (let y = 90; y < 620; y += 22) rect(c, t[0], x, y, 46, 2); rect(c, '#1c3a7a', x, 220, 46, 40); word(c, '#e8f0f8', 'U', x + 22, 252, 32); poly(c, t[1], [[x - 26, 70], [x + 72, 70], [x + 46, 100], [x, 100]]); }
    for (const x of [230, 740]) { chain(c, t[2], x, 74, 26); chain(c, t[2], x + 76, 74, 26); rect(c, t[0], x - 12, 100, 100, 40); rect(c, '#c8a03a', x - 8, 104, 92, 32); word(c, '#141020', '← GLEIS 13', x + 38, 125, 13); }
    for (let i = 0; i < 6; i++) arc(c, t[0], 4, i * 171, 60, i * 171 + 171, 60, 18 + (i % 3) * 8); rect(c, t[0], 0, 590, W, 34);
  },
  front(c) { const ink = '#050810'; for (const [x, sag, w] of [[20, 40, 300], [420, 60, 240], [720, 36, 280]]) arc(c, ink, 7, x, -10, x + w, -10, sag); for (const x of [380, 700]) { chain(c, ink, x, 0, 50); poly(c, ink, [[x - 22, 66], [x - 8, 48], [x + 8, 48], [x + 22, 66]]); } },
};

const grave = {
  peaks(c) {
    for (const [base, amp, col, s] of [[190, 70, '#5a6a8a', 1], [250, 50, '#445474', 4]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, 420); for (let x = 0; x <= W; x += 8) c.lineTo(x, base - Math.sin((x / W) * Math.PI * 4 + s) * amp * 0.6 - Math.sin((x / W) * Math.PI * 10 + s) * amp * 0.3); c.lineTo(W, 420); c.fill(); }
    for (const [x, y] of [[250, 120], [800, 150]]) { rect(c, '#445474', x, y, 70, 300); poly(c, '#364464', [[x - 6, y], [x + 35, y - 40], [x + 76, y]]); rect(c, '#445474', x + 70, y - 40, 34, 340); poly(c, '#364464', [[x + 66, y - 40], [x + 87, y - 130], [x + 108, y - 40]]); rect(c, '#364464', x + 85, y - 148, 4, 22); rect(c, '#364464', x + 80, y - 142, 14, 4); round(c, '#ffd872', x + 87, y - 14, 8); for (const q of [14, 42]) rect(c, '#ffd872', x + q, y + 24, 10, 26); }
  },
  far(c) {
    rect(c, '#2a3a52', 0, 280, W, 200); for (let i = 0; i < 9; i++) { round(c, '#2a3a52', i * 114 + 40, 286, 80, 30 + hash(i, 2) * 20); tree(c, '#324660', i * 114 + 50 + hash(i, 4) * 30, 290, 190 + hash(i, 5) * 60, i + 3, 11); }
    for (let i = 0; i < 26; i++) tomb(c, ['#22304a', '#3a4c68', '#5a7090'], i * 40 + hash(i, 8) * 16, 284 + hash(i, 9) * 26, 20, 22 + hash(i, 10) * 12, i % 3);
  },
  mid(c) {
    for (let i = 0; i < 5; i++) tree(c, '#16223a', i * 205 + 60 + hash(i, 12) * 50, 440, 360 + hash(i, 13) * 80, i + 40, 24);
    const t = ['#101a2e', '#22324a', '#46607e'];
    for (const x of [170, 700]) { rect(c, t[1], x, 270, 150, 180); rect(c, t[2], x, 270, 150, 4); poly(c, t[1], [[x - 14, 270], [x + 75, 214], [x + 164, 270]]); poly(c, t[2], [[x - 14, 270], [x + 75, 214], [x + 75, 219], [x - 4, 270]]); for (const q of [6, 40, 96, 130]) { rect(c, t[2], x + q, 280, 5, 170); rect(c, t[0], x + q + 5, 280, 9, 170); } rect(c, '#0a1020', x + 56, 310, 38, 140); round(c, '#0a1020', x + 75, 310, 19); round(c, '#8affa0', x + 68, 336, 3); round(c, '#8affa0', x + 80, 336, 3); word(c, t[2], x < 400 ? 'R.I.P.' : 'FAM. WURST', x + 75, 262, x < 400 ? 18 : 12); }
    for (let i = 0; i < 20; i++) tomb(c, t, i * 52 + hash(i, 18) * 24, 436 + hash(i, 19) * 14, 30, 34 + hash(i, 20) * 18, i % 3); rect(c, '#101a2e', 0, 440, W, 90);
  },
  near(c) {
    const ink = '#080e1c'; for (const [x, s] of [[80, 3], [420, 11], [800, 27]]) tree(c, ink, x, 640, 640, s, 46);
    for (let i = 0; i < 7; i++) { const x = 120 + i * 140; const y = 40 + hash(i, 3) * 40; round(c, ink, x, y, 8, 5); poly(c, ink, [[x, y], [x - 24, y - 12], [x - 16, y + 4]]); poly(c, ink, [[x, y], [x + 24, y - 12], [x + 16, y + 4]]); }
    for (let x = 0; x < W; x += 32) { rect(c, ink, x + 8, 500, 6, 130); poly(c, ink, [[x + 3, 502], [x + 11, 484], [x + 19, 502]]); } rect(c, ink, 0, 522, W, 7); rect(c, ink, 0, 580, W, 50); for (const x of [250, 762]) { rect(c, '#121c30', x, 470, 40, 160); rect(c, '#2a3c56', x, 470, 5, 160); rect(c, '#121c30', x - 8, 462, 56, 12); round(c, '#121c30', x + 20, 450, 14); }
  },
  front(c) { for (const [x, s] of [[40, 1], [540, 2]]) { c.save(); c.translate(x, -6); c.scale(1, -1); tree(c, '#04070f', 60, 0, 190, s, 15); c.restore(); } },
};

const roofs = {
  peaks: skyline,
  far(c) {
    blocks(c); // The television tower, still on air.
    for (const x of [600]) { poly(c, '#30305a', [[x - 7, 60], [x + 7, 60], [x + 20, 420], [x - 20, 420]]); rect(c, '#54548a', x - 5, 60, 4, 360); round(c, '#30305a', x, 90, 46, 20); round(c, '#54548a', x - 6, 84, 36, 11); for (let k = 0; k < 7; k++) rect(c, '#ffd872', x - 34 + k * 10, 90, 6, 5); rect(c, '#30305a', x - 3, -40, 6, 110); for (const y of [-20, 10, 40]) rect(c, '#ff4a5a', x - 4, y, 8, 6); }
  },
  mid(c) {
    const t = ['#170f28', '#2a1c42', '#52386a'];
    for (const [x, y, w] of [[0, 240, 210], [250, 300, 180], [470, 220, 230], [740, 280, 250]]) { rect(c, t[1], x, y, w, 330); rect(c, t[2], x, y, w, 4); rect(c, t[0], x + w - 34, y, 34, 330); rect(c, t[2], x - 5, y - 8, w + 10, 8); windows(c, x + 16, y + 26, Math.floor((w - 50) / 30), 8, x, ['#ffcf6a', '#d86a5a', '#100a1e'], 16, 22, 30, 36); }
    for (const [x, y] of [[60, 240], [560, 220]]) { for (const q of [0, 40]) rect(c, t[0], x + q, y - 60, 6, 60); rect(c, '#5a3a3a', x - 8, y - 122, 62, 62); rect(c, '#8a5a48', x - 4, y - 122, 8, 62); poly(c, '#3a2430', [[x - 14, y - 122], [x + 23, y - 150], [x + 60, y - 122]]); }
    for (const x of [320, 900]) { stroke(c, t[2], 4, [[x, 300], [x, 200]]); stroke(c, t[2], 3, [[x - 26, 212], [x + 26, 212]]); stroke(c, t[2], 3, [[x - 18, 230], [x + 18, 230]]); }
    neon(c, '#ff5a3a', 'MIT ALLES', 478, 236, 214, 54, 32); neon(c, '#ffd23a', 'UND SCHARF', 756, 300, 204, 46, 25);
  },
  near(c) {
    const ink = '#0e0818'; const t = ['#0e0818', '#1c1230', '#3e2c56'];
    for (const x of [110, 610]) { rect(c, t[1], x, 60, 22, 570); rect(c, t[2], x, 60, 4, 570); for (let y = 80; y < 600; y += 44) { stroke(c, t[1], 5, [[x, y], [x + 70, y + 44]]); stroke(c, t[1], 5, [[x + 70, y], [x, y + 44]]); } rect(c, t[1], x + 60, 60, 18, 570); }
    for (const [x0, x1, sag] of [[0, 340, 40], [340, 700, 54], [700, 1024, 36]]) { arc(c, ink, 3, x0, 60, x1, 60, sag); for (let k = 1; k < 9; k++) { const q = k / 9; round(c, ['#ff5a3a', '#ffd23a', '#5af0c8'][k % 3], x0 + (x1 - x0) * q, 60 + 4 * sag * q * (1 - q) + 6, 5, 6); } }
    for (const x of [330, 850]) { round(c, t[1], x, 540, 50, 46); round(c, t[2], x - 6, 534, 36, 32); round(c, t[0], x - 2, 540, 30, 27); stroke(c, t[2], 4, [[x, 540], [x - 40, 500]]); round(c, '#ff4a5a', x - 42, 498, 5); } rect(c, ink, 0, 580, W, 50); for (let x = 0; x < W; x += 64) rect(c, ink, x, 520, 6, 70); rect(c, ink, 0, 520, W, 6);
  },
  front(c) { for (const [x, sag, w] of [[0, 40, 400], [400, 56, 330], [730, 36, 294]]) arc(c, '#080510', 5, x, -8, x + w, -8, sag); },
};

export const CITY = { street, market, metro, grave, roofs };
