// The backgrounds of world 4: dunes, a scrapyard, a canyon, the inside of a pyramid and the fighting dome.
import { hash } from './noise.js';
import { rect, chain, girder, smoke } from './factory.js';

const W = 1024;
const poly = (c, color, pts) => { c.fillStyle = color; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const round = (c, color, x, y, rx, ry = rx) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
const stroke = (c, color, w, pts) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.lineCap = 'butt'; };
const arc = (c, color, w, x0, y0, x1, y1, sag) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag * 2, x1, y1); c.stroke(); };
const word = (c, color, text, x, y, size) => { c.fillStyle = color; c.font = `900 ${size}px "Arial Black", Impact, sans-serif`; c.textAlign = 'center'; c.fillText(text, x, y); };
const TAU = Math.PI * 2;

/** A row of dunes with a bright windward side and a sharp crest. Repeats every W. */
const dunes = (c, [deep, mid, lit], base, amp, waves, seed, h = 500) => {
  const top = (x) => { const q = ((x / W) * waves + seed * 0.37) % 1; const s = q < 0.68 ? Math.sin((q / 0.68) * Math.PI * 0.5) : Math.cos(((q - 0.68) / 0.32) * Math.PI * 0.5); return base - s * amp * (0.7 + 0.3 * Math.sin((x / W) * TAU + seed)) - Math.sin((x / W) * TAU * 2 + seed) * amp * 0.18; };
  for (let x = 0; x < W; x++) { const y = top(x); const q = ((x / W) * waves + seed * 0.37) % 1; rect(c, q < 0.68 ? mid : deep, x, y, 1, h - y); if (q < 0.7) rect(c, lit, x, y, 1, 3); }
  c.globalAlpha = 0.3; for (let i = 0; i < 70; i++) { const x = hash(i, seed) * W; const y = top(x) + 12 + hash(i, seed, 2) * 90; rect(c, i % 2 ? lit : deep, x, y, 18 + hash(i, seed, 3) * 26, 2); } c.globalAlpha = 1;
};
const mesa = (c, [deep, mid, lit], x, y, w, s, h = 500) => {
  poly(c, mid, [[x - 26, h], [x - 10, y + 60], [x, y + 8], [x + w * 0.3, y], [x + w * 0.8, y + 3], [x + w, y + 12], [x + w + 12, y + 64], [x + w + 30, h]]);
  poly(c, deep, [[x + w * 0.66, y + 3], [x + w * 0.8, y + 3], [x + w, y + 12], [x + w + 12, y + 64], [x + w + 30, h], [x + w * 0.62, h]]);
  for (let k = 0; k < 6; k++) { const yy = y + 18 + k * 24 + hash(k, s) * 8; rect(c, k % 2 ? lit : deep, x - 4 - k * 2, yy, w * 0.68 + k * 2, 3 + hash(k, s, 2) * 4); }
  rect(c, lit, x + 2, y + 6, w * 0.6, 4); for (let k = 0; k < 4; k++) rect(c, deep, x + 8 + hash(k, s, 5) * w * 0.55, y + 12, 3, 60 + hash(k, s, 6) * 70);
};
const cactus = (c, [deep, mid, lit], x, y, h) => {
  const w = h * 0.1; const limb = (px, py, qy, r) => { c.lineCap = 'round'; stroke(c, deep, r * 2, [[px + 1.5, py], [px + 1.5, qy]]); stroke(c, mid, r * 1.6, [[px, py], [px, qy]]); stroke(c, lit, Math.max(1.4, r * 0.3), [[px - r * 0.5, py], [px - r * 0.5, qy]]); };
  stroke(c, mid, w * 1.2, [[x, y - h * 0.36], [x - h * 0.27, y - h * 0.36]]); limb(x - h * 0.27, y - h * 0.38, y - h * 0.66, w * 0.62);
  stroke(c, mid, w * 1.2, [[x, y - h * 0.5], [x + h * 0.25, y - h * 0.5]]); limb(x + h * 0.25, y - h * 0.52, y - h * 0.84, w * 0.62); limb(x, y, y - h, w);
};
const pyramid = (c, [deep, mid, lit], x, y, w, h) => {
  poly(c, mid, [[x - w, y], [x, y - h], [x + w * 0.3, y]]); poly(c, deep, [[x, y - h], [x + w, y], [x + w * 0.3, y]]); stroke(c, lit, 3, [[x - w, y], [x, y - h]]);
  c.globalAlpha = 0.5; for (let k = 1; k < 9; k++) { const q = k / 9; rect(c, deep, x - w * q, y - h * (1 - q), w * q * 1.3, 2); } c.globalAlpha = 1; poly(c, lit, [[x - w * 0.12, y - h * 0.88], [x, y - h], [x + w * 0.12, y - h * 0.88], [x + w * 0.036, y - h * 0.86]]);
};
const heap = (c, tones, x, y, w, h, s) => {
  poly(c, tones[1], [[x - w, y + 60], [x - w * 0.8, y - h * 0.3], [x - w * 0.4, y - h * 0.72], [x, y - h], [x + w * 0.4, y - h * 0.66], [x + w * 0.85, y - h * 0.24], [x + w, y + 60]]);
  for (let i = 0; i < 26; i++) { const a = hash(i, s) * 2 - 1; const px = x + a * w * 0.86; const py = y - hash(i, s, 2) * h * (1 - Math.abs(a)) * 0.95; const k = Math.floor(hash(i, s, 3) * 4); const col = tones[i % 3]; if (k === 0) { round(c, tones[0], px, py, 13); round(c, tones[2], px, py, 6); } else if (k === 1) { rect(c, tones[0], px - 20, py - 12, 40, 20); rect(c, col, px - 18, py - 10, 36, 15); rect(c, tones[0], px - 9, py - 7, 14, 7); } else if (k === 2) stroke(c, tones[2], 4, [[px - 18, py + 8], [px + 14, py - 14]]); else poly(c, col, [[px - 14, py + 6], [px - 4, py - 13], [px + 15, py - 5], [px + 9, py + 9]]); }
};

const wide = (c) => { dunes(c, ['#c88a58', '#e0a868', '#f4d090'], 300, 70, 3, 1, 420); for (const [x, y, w, h] of [[250, 300, 120, 128], [420, 304, 74, 76], [830, 296, 100, 104]]) pyramid(c, ['#b87850', '#d89c60', '#f8dc98'], x, y, w, h); dunes(c, ['#b87a4c', '#d49a5c', '#f0c480'], 352, 50, 4, 5, 420); };
const rocks = (c) => { for (const [x, y, w] of [[60, 170, 120], [330, 220, 84], [560, 140, 150], [860, 200, 100]]) mesa(c, ['#a85a40', '#c87850', '#eca870'], x, y, w, x, 420); dunes(c, ['#a86a44', '#c88c54', '#e8b470'], 372, 34, 5, 2, 420); };

const plain = {
  peaks: wide,
  far(c) { for (const [x, y, w] of [[140, 210, 110], [700, 180, 150]]) mesa(c, ['#8a4a3a', '#b06a48', '#d89460'], x, y, w, x); dunes(c, ['#a06040', '#c48450', '#ecb870'], 340, 60, 4, 3); for (const [x, h] of [[70, 60], [450, 74], [560, 48], [960, 66]]) cactus(c, ['#4a5a3a', '#6a7a44', '#a0a85c'], x, 340, h); },
  mid(c) {
    dunes(c, ['#7a4430', '#a06440', '#d09458'], 410, 80, 3, 7); // A wreck of a plane, a skeleton and a sign to nowhere.
    poly(c, '#6a5a58', [[180, 420], [210, 340], [330, 300], [366, 316], [350, 350], [250, 420]]); poly(c, '#9a8478', [[196, 390], [214, 342], [330, 302], [356, 312]]); poly(c, '#6a5a58', [[196, 360], [160, 276], [190, 276], [236, 344]]); for (let k = 0; k < 4; k++) round(c, '#3a2a30', 250 + k * 24, 340 - k * 9, 6);
    for (let k = 0; k < 8; k++) { c.strokeStyle = '#ecd8b0'; c.lineWidth = 6 - k * 0.3; c.beginPath(); c.arc(640 + k * 25, 410, 54 - Math.abs(k - 3) * 6, Math.PI * 0.95, Math.PI * 1.65); c.stroke(); } round(c, '#ecd8b0', 596, 396, 26, 20); round(c, '#4a2a28', 588, 392, 7); poly(c, '#ecd8b0', [[574, 404], [548, 416], [580, 416]]);
    rect(c, '#5a3a2c', 898, 296, 8, 130); rect(c, '#e8d0a0', 850, 300, 104, 36); rect(c, '#7a4a34', 854, 304, 96, 28); word(c, '#ffe8b0', 'STRAND 0 KM', 902, 323, 12);
    for (const [x, h] of [[110, 120], [470, 90], [780, 130], [1000, 80]]) cactus(c, ['#38482e', '#566638', '#8a9448'], x, 430, h);
  },
  near(c) {
    const t = ['#2a1820', '#4a2a28', '#8a5238']; dunes(c, t, 590, 44, 4, 4, 640); for (const [x, h] of [[90, 300], [600, 250], [880, 330]]) cactus(c, ['#1a201c', '#2c3626', '#5c6638'], x, 610, h);
    for (const [x, y] of [[330, 556], [740, 566]]) { round(c, '#ecd4a8', x, y, 26, 22); rect(c, '#ecd4a8', x - 12, y + 12, 26, 18); round(c, t[0], x - 7, y, 7); round(c, t[0], x + 11, y, 6); for (const s of [-1, 1]) { c.strokeStyle = '#ecd4a8'; c.lineWidth = 8; c.beginPath(); c.arc(x + s * 34, y - 22, 20, s > 0 ? 0.6 : 0.4, s > 0 ? 2.8 : 2.5); c.stroke(); } }
  },
  front(c) { for (const [x, w] of [[120, 90], [560, 70], [860, 110]]) for (let k = 0; k < 4; k++) stroke(c, '#1a0f14', 3, [[x + k * w * 0.25, -4], [x + k * w * 0.25 + 10, 14 + (k % 2) * 12]]); },
};

const yard = {
  peaks: wide,
  far(c) { rect(c, '#8a5a44', 0, 330, W, 170); for (const [x, y] of [[230, 120], [770, 90]]) smoke(c, ['#7a4a40', '#9a6450', '#c08a68'], x, y, 8, 22, x); for (let i = 0; i < 6; i++) heap(c, ['#6a4038', '#8a5a48', '#b88460'], i * 176 + 80, 360, 110, 90 + hash(i, 3) * 80, i); for (const x of [180, 690]) { stroke(c, '#6a4038', 9, [[x, 400], [x, 90], [x + 170, 110]]); stroke(c, '#6a4038', 4, [[x - 50, 120], [x, 60], [x + 170, 110]]); stroke(c, '#6a4038', 3, [[x + 150, 108], [x + 150, 200]]); round(c, '#6a4038', x + 150, 214, 24, 13); } },
  mid(c) {
    const t = ['#3a2228', '#6a3e34', '#b87848']; for (let i = 0; i < 5; i++) heap(c, t, i * 205 + 70, 440, 130, 110 + hash(i, 5) * 70, i + 20);
    for (const [x, text] of [[60, 'FETT & CO'], [560, 'KEIN TÜV']]) { for (const q of [16, 190]) rect(c, t[0], x + q, 250, 9, 200); rect(c, t[0], x, 188, 216, 72); rect(c, '#d89a38', x + 5, 193, 206, 62); rect(c, '#4a2a2a', x + 11, 199, 194, 50); word(c, '#ffd878', text, x + 108, 234, 28); for (let k = 0; k < 5; k++) round(c, k % 2 ? '#fff0b0' : '#7a4a30', x + 20 + k * 44, 188, 5); }
    for (const x of [390, 890]) { round(c, t[0], x, 330, 70); round(c, t[1], x - 3, 327, 60); round(c, t[0], x, 330, 34); round(c, t[2], x - 2, 328, 20); for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; rect(c, t[0], x + Math.cos(a) * 66 - 6, 330 + Math.sin(a) * 66 - 6, 12, 12); } } rect(c, t[0], 0, 440, W, 90);
  },
  near(c) {
    const t = ['#160e16', '#2c1a22', '#6a3e30']; girder(c, t, 0, 0, W, 26); for (const x of [70, 600]) { rect(c, t[1], x, 20, 34, 620); rect(c, t[2], x, 20, 5, 620); for (let y = 60; y < 620; y += 52) { stroke(c, t[1], 7, [[x + 34, y], [x + 110, y + 52]]); stroke(c, t[1], 7, [[x + 110, y], [x + 34, y + 52]]); } rect(c, t[1], x + 104, 20, 22, 620); }
    for (const x of [300, 460, 860]) { chain(c, t[2], x, 26, 60 + (x % 50)); round(c, t[0], x + 4, 110 + (x % 50), 26); round(c, t[2], x + 4, 110 + (x % 50), 12); }
    for (let i = 0; i < 6; i++) { const x = i * 171 + 60; for (let k = 0; k < 3; k++) { round(c, t[0], x, 600 - k * 24, 40, 15); round(c, t[1], x - 2, 597 - k * 24, 36, 11); round(c, t[0], x, 597 - k * 24, 15, 5); } } rect(c, t[0], 0, 604, W, 36);
  },
  front(c) { for (const [x, sag, w] of [[0, 46, 360], [360, 60, 330], [690, 40, 334]]) arc(c, '#0c070c', 6, x, -8, x + w, -8, sag); },
};

const canyon = {
  peaks: rocks,
  far(c) { for (const [x, y, w] of [[-20, 60, 150], [260, 150, 110], [470, 40, 190], [780, 120, 150]]) { mesa(c, ['#8a3c34', '#b05a42', '#dc8c5c'], x, y, w, x + 3); if (x < 0) mesa(c, ['#8a3c34', '#b05a42', '#dc8c5c'], x + W, y, w, x + 3); } for (const [x, y] of [[250, 130], [620, 190]]) { c.strokeStyle = '#b05a42'; c.lineWidth = 34; c.beginPath(); c.arc(x + 70, y + 170, 84, Math.PI, 0); c.stroke(); } dunes(c, ['#7a3830', '#a0543c', '#cc8054'], 400, 24, 5, 3); },
  mid(c) {
    const t = ['#4a2028', '#7a3830', '#b86444']; for (const [x, y, w] of [[90, 120, 130], [420, 200, 120], [720, 80, 160]]) mesa(c, t, x, y, w, x + 9);
    // A rope bridge and a hotel that isn't there.
    for (const o of [0, 26]) arc(c, '#d8b078', 4, 210, 250 + o, 440, 270 + o, 34); for (let k = 1; k < 12; k++) { const q = k / 12; const x = 210 + 230 * q; const y = 250 + 20 * q + 136 * q * (1 - q); rect(c, '#d8b078', x - 4, y + 24, 11, 5); rect(c, '#d8b078', x, y, 2, 26); }
    c.globalAlpha = 0.55; rect(c, '#e8fff0', 560, 300, 130, 90); for (let k = 0; k < 12; k++) rect(c, '#6ac0c8', 570 + (k % 4) * 30, 310 + Math.floor(k / 4) * 26, 18, 14); word(c, '#ff6aa0', 'HOTEL', 625, 294, 26); c.globalAlpha = 1; rect(c, t[0], 0, 440, W, 90); dunes(c, ['#4a2028', '#7a3830', '#b86444'], 456, 24, 6, 1, 520);
  },
  near(c) {
    const t = ['#1c0e18', '#38182a', '#7a3a38']; for (const [x, w] of [[-40, 110], [500, 90]]) { mesa(c, t, x, -30, w, x + 5, 640); if (x < 0) mesa(c, t, x + W, -30, w, x + 5, 640); } dunes(c, t, 604, 34, 5, 6, 640); for (const [x, h] of [[250, 190], [790, 240]]) cactus(c, ['#14181a', '#262e26', '#56603a'], x, 614, h);
  },
  front(c) { poly(c, '#10080e', [[0, -4], [0, 30], [60, 44], [130, 20], [200, 30], [260, -4]]); poly(c, '#10080e', [[560, -4], [620, 26], [720, 50], [800, 22], [880, -4]]); },
};

const tomb = {
  peaks: wide, far: rocks,
  mid(c) {
    const t = ['#5a3a30', '#8a5e40', '#c89858']; rect(c, '#7a5038', 0, 0, W, 530); for (let y = 0; y < 530; y += 34) for (let i = 0; i < 15; i++) { const r = hash(i, y); rect(c, r > 0.7 ? '#8a5e40' : r > 0.3 ? '#7e543a' : '#6e4834', i * 72 + ((y / 34) % 2) * 36 - 36, y, 70, 32); }
    for (const x of [40, 552]) { rect(c, t[0], x, 90, 200, 360); rect(c, '#e8c078', x + 6, 96, 188, 340); // A very serious wall painting.
      for (let k = 0; k < 3; k++) { const px = x + 40 + k * 60; const col = ['#3a7a8a', '#c44a2e', '#3a6a4a'][k]; round(c, '#8a4a2c', px, 150, 13, 14); poly(c, '#8a4a2c', [[px + 10, 144], [px + 28, 152], [px + 10, 158]]); rect(c, '#2c2030', px - 17, 134, 13, 34); rect(c, '#2c2030', px - 14, 131, 24, 8); round(c, '#fff0c8', px + 4, 147, 4, 3); round(c, '#2c2030', px + 5, 147, 2); poly(c, col, [[px - 20, 172], [px + 20, 172], [px + 10, 236], [px - 12, 236]]); stroke(c, '#8a4a2c', 7, [[px + 16, 176], [px + 32, 190], [px + 30, 164]]); stroke(c, '#8a4a2c', 7, [[px - 16, 178], [px - 24, 210]]); rect(c, '#8a4a2c', px - 10, 236, 8, 44); rect(c, '#8a4a2c', px + 6, 236, 8, 44); round(c, '#a83a22', px + 30, 156, 15, 5); }
      for (let k = 0; k < 24; k++) { const px = x + 18 + (k % 8) * 22; const py = 306 + Math.floor(k / 8) * 40; const q = Math.floor(hash(k, x) * 5); const col = '#7a3a28'; if (q === 0) round(c, col, px + 6, py + 9, 8, 4); else if (q === 1) poly(c, col, [[px, py + 18], [px + 8, py], [px + 16, py + 18]]); else if (q === 2) { rect(c, col, px + 5, py, 4, 20); rect(c, col, px, py + 5, 14, 4); } else if (q === 3) stroke(c, col, 3, [[px, py + 4], [px + 5, py + 12], [px + 10, py + 4], [px + 15, py + 12]]); else { round(c, col, px + 7, py + 6, 6); rect(c, col, px + 4, py + 11, 6, 9); } } }
    for (const x of [330, 860]) { rect(c, t[0], x - 6, 110, 80, 360); rect(c, t[1], x, 110, 60, 360); rect(c, t[2], x, 110, 8, 360); for (let y = 130; y < 460; y += 46) rect(c, t[0], x, y, 60, 5); poly(c, t[2], [[x - 14, 110], [x + 74, 110], [x + 60, 76], [x, 76]]); }
  },
  near(c) {
    const t = ['#1c1218', '#3c2824', '#8a5e38']; rect(c, t[0], 0, 0, W, 34); for (let x = 0; x < W; x += 64) { rect(c, t[2], x + 6, 34, 50, 5); rect(c, t[1], x + 6, 8, 50, 20); }
    for (const x of [120, 660]) { rect(c, t[1], x, 34, 70, 600); rect(c, t[2], x, 34, 7, 600); rect(c, t[0], x + 50, 34, 20, 600); for (let y = 70; y < 620; y += 60) { rect(c, t[0], x, y, 70, 4); round(c, t[2], x + 28, y + 30, 11, 6); round(c, t[0], x + 28, y + 30, 4); } poly(c, t[1], [[x - 22, 34], [x + 92, 34], [x + 70, 72], [x, 72]]); }
    for (const x of [400, 930]) { rect(c, t[1], x - 40, 520, 90, 120); round(c, t[1], x, 430, 34, 40); poly(c, t[1], [[x - 34, 420], [x - 54, 520], [x + 60, 520], [x + 34, 420]]); for (let k = 0; k < 6; k++) rect(c, k % 2 ? t[2] : '#2a5a6a', x - 46 + k * 3, 502 - k * 15, 92 - k * 6, 7); round(c, '#ffd878', x - 11, 432, 6, 4); round(c, '#ffd878', x + 12, 432, 6, 4); poly(c, t[2], [[x - 6, 466], [x + 6, 466], [x + 2, 500], [x - 3, 500]]); }
  },
  front(c) { for (const [x, l] of [[90, 60], [520, 90], [900, 50]]) for (let k = 0; k < 6; k++) stroke(c, '#0e080c', 2, [[x, -2], [x + Math.cos(k * 0.5 + 0.2) * l, Math.sin(k * 0.5 + 0.2) * l]]); },
};

const dome = {
  peaks: wide, far: yard.far,
  mid(c) {
    const t = ['#2c1424', '#5a2632', '#b0503a']; rect(c, t[0], 0, 250, W, 280);
    // The crowd: every seat sold, nobody sober.
    for (let row = 0; row < 6; row++) { rect(c, t[1], 0, 276 + row * 34, W, 8); for (let i = 0; i < 40; i++) { const x = i * 25.6 + (row % 2) * 12; const y = 268 + row * 34 - hash(i, row) * 7; const col = ['#c8502e', '#8aa03a', '#d8963a', '#7a4a7a'][Math.floor(hash(i, row, 2) * 4)]; round(c, col, x, y, 8, 9); rect(c, '#1c0e18', x - 4, y - 3, 3, 3); rect(c, '#1c0e18', x + 2, y - 3, 3, 3); if (hash(i, row, 3) > 0.6) for (const s of [-1, 1]) stroke(c, col, 3, [[x + s * 7, y + 4], [x + s * 11, y - 12]]); } }
    c.strokeStyle = t[1]; for (const [r, w] of [[500, 12], [404, 8], [300, 6]]) { c.lineWidth = w; c.beginPath(); c.ellipse(W / 2, 300, r, r * 0.72, 0, Math.PI, 0); c.stroke(); } for (let k = 0; k < 11; k++) { const a = Math.PI + (k / 10) * Math.PI; stroke(c, t[1], 6, [[W / 2 + Math.cos(a) * 60, 300 + Math.sin(a) * 44], [W / 2 + Math.cos(a) * 506, 300 + Math.sin(a) * 364]]); }
    for (const [x, text, col] of [[190, 'ZWEI WÜRSTE', '#d89a38'], [834, 'EIN BRÖTCHEN', '#c8402e']]) { rect(c, t[0], x - 110, 170, 220, 52); rect(c, col, x - 105, 175, 210, 42); word(c, '#fff0c8', text, x, 204, 23); }
  },
  near(c) {
    const t = ['#120914', '#2a1424', '#6a2e34']; for (const x of [40, 552]) { rect(c, t[1], x, 0, 26, 640); rect(c, t[2], x, 0, 5, 640); poly(c, t[0], [[x - 20, 150], [x + 46, 150], [x + 34, 176], [x - 8, 176]]); round(c, '#ff8a2a', x + 13, 136, 18, 22); round(c, '#ffe08a', x + 13, 142, 9, 13); }
    for (let x = 0; x < W; x += 26) for (let y = 470; y < 640; y += 26) { stroke(c, t[1], 3, [[x, y], [x + 26, y + 26]]); stroke(c, t[1], 3, [[x + 26, y], [x, y + 26]]); } rect(c, t[2], 0, 464, W, 8); for (let x = 12; x < W; x += 64) poly(c, t[2], [[x - 7, 466], [x, 440], [x + 7, 466]]);
    for (const x of [260, 790]) { chain(c, t[2], x, 0, 150); round(c, t[1], x + 4, 176, 30); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; poly(c, t[2], [[x + 4 + Math.cos(a - 0.2) * 28, 176 + Math.sin(a - 0.2) * 28], [x + 4 + Math.cos(a) * 44, 176 + Math.sin(a) * 44], [x + 4 + Math.cos(a + 0.2) * 28, 176 + Math.sin(a + 0.2) * 28]]); } }
  },
  front(c) { for (const [x, sag, w] of [[0, 40, 512], [512, 40, 512]]) arc(c, '#0a050a', 7, x, -10, x + w, -10, sag); },
};
export const DESERT = { dunes: plain, yard, canyon, pyramid: tomb, dome };
