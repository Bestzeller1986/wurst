// The skyline and halls of world 2: chimneys, silos, pipes, girders and far too many sausages on hooks.
import { hash } from './noise.js';

const W = 1024;
export const SMOG = ['#16243a', '#1f3a4c', '#33585e', '#5f7f68', '#a3a05e', '#e2ae52', '#ffd587'];
/** Colours for the space above and below the three deep layers. */
export const FILL = ['#2f5058', '#1d3a45', '#10242f'];

export const rect = (c, color, x, y, w, h) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
/** A body with light from the left and shadow on the right. */
const tube = (c, [deep, mid, lit], x, y, w, h) => { rect(c, mid, x, y, w, h); rect(c, lit, x + w * 0.12, y, Math.max(2, w * 0.16), h); rect(c, deep, x + w * 0.7, y, w * 0.3, h); };
/** A pipe lying on its side. */
export const pipe = (c, [deep, mid, lit], x, y, w, d) => { rect(c, mid, x, y, w, d); rect(c, lit, x, y + d * 0.14, w, Math.max(2, d * 0.16)); rect(c, deep, x, y + d * 0.7, w, d * 0.3); };
export const flange = (c, [deep, , lit], x, y, w, h) => { rect(c, deep, x - 1, y - 1, w + 2, h + 2); rect(c, lit, x, y, w, 2); };
export const windows = (c, x, y, nx, ny, s, colors, w = 7, h = 9, gx = 12, gy = 15) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const r = hash(i, j, s); rect(c, r < 0.42 ? colors[0] : r < 0.55 ? colors[1] : colors[2], x + i * gx, y + j * gy, w, h); } };
export const smoke = (c, colors, x, y, n, size, s) => { colors.forEach((col, k) => { c.fillStyle = col; for (let i = 0; i < n; i++) { const r = size * (0.5 + i * 0.16) * (1 - k * 0.26); c.beginPath(); c.ellipse(x + i * i * 1.5 + (hash(i, s) - 0.5) * 8 - k * 4, y - i * size * 0.75 - k * 5, r, r * 0.8, 0, 0, 7); c.fill(); } }); };
const chimney = (c, tone, x, y, w, h, band) => { c.fillStyle = tone[1]; c.beginPath(); c.moveTo(x - w * 0.5, y); c.lineTo(x + w * 0.5, y); c.lineTo(x + w * 0.72, y + h); c.lineTo(x - w * 0.72, y + h); c.fill(); rect(c, tone[2], x - w * 0.36, y, w * 0.2, h); rect(c, tone[0], x + w * 0.2, y, w * 0.32, h); if (band) for (const k of [8, 26]) rect(c, band, x - w * 0.52, y + k, w * 1.06, 9); flange(c, tone, x - w * 0.62, y - 4, w * 1.24, 6); };
export const girder = (c, [deep, mid, lit], x, y, w, h) => { rect(c, mid, x, y, w, h); rect(c, lit, x, y, w, 2); rect(c, deep, x, y + h - 3, w, 3); };
/** Lattice between two chords. */
const truss = (c, tone, x, y, w, h) => { c.strokeStyle = tone[1]; c.lineWidth = 4; for (let i = 0; i < w; i += h) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + h / 2, y); c.lineTo(x + i + h, y + h); c.stroke(); } girder(c, tone, x, y - 3, w, 7); girder(c, tone, x, y + h - 3, w, 7); };
export const chain = (c, color, x, y, h) => { for (let i = 0; i < h; i += 7) { c.strokeStyle = color; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y + i, i % 14 ? 1 : 2.4, 4, 0, 0, 7); c.stroke(); } };
const wurst = (c, [skin, lit, deep], x, y, k = 1) => { c.strokeStyle = deep; c.lineWidth = 13 * k; c.beginPath(); c.moveTo(x, y + 6 * k); c.quadraticCurveTo(x + 5 * k, y + 22 * k, x, y + 38 * k); c.stroke(); c.strokeStyle = skin; c.lineWidth = 10 * k; c.stroke(); c.strokeStyle = lit; c.lineWidth = 2.4 * k; c.beginPath(); c.moveTo(x - 2 * k, y + 9 * k); c.quadraticCurveTo(x + 3 * k, y + 22 * k, x - 2 * k, y + 35 * k); c.stroke(); rect(c, deep, x - 1, y - 2 * k, 3, 6 * k); };
const gear = (c, [deep, mid, lit], x, y, r, teeth) => { for (const [col, o] of [[deep, 2], [mid, 0]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < teeth * 4; i++) { const a = (i / (teeth * 4)) * Math.PI * 2; const l = i % 4 < 2 ? r : r * 0.82; c.lineTo(x + o + Math.cos(a) * l, y + o + Math.sin(a) * l); } c.fill(); } c.strokeStyle = lit; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r * 0.66, 2.6, 5.2); c.stroke(); c.fillStyle = deep; c.beginPath(); c.arc(x, y, r * 0.3, 0, 7); c.fill(); };

export const STRIPS = {
  peaks(c) {
    const a = ['#6a8a78', '#7f9c7e', '#a3b284']; const b = ['#4d7470', '#5f8878', '#86a582'];
    for (const [x, y, w] of [[60, 96, 16], [210, 60, 20], [390, 120, 14], [560, 70, 18], [600, 100, 14], [820, 84, 20], [960, 130, 14]]) { smoke(c, ['#8a9c7c', '#b4b484', '#dccb8c'], x, y - 6, 8, w * 0.95, x); chimney(c, a, x, y, w, 300, '#b0785a'); }
    for (let i = 0; i < 12; i++) { const x = i * 86 + hash(i, 1) * 30; const h = 90 + hash(i, 2) * 90; rect(c, a[1], x, 280 - h, 62, 300); rect(c, a[2], x, 280 - h, 62, 3); rect(c, a[0], x + 44, 280 - h, 18, 300); }
    for (let i = 0; i < 9; i++) { const x = i * 114 + hash(i, 11) * 40; const h = 40 + hash(i, 12) * 90; if (i % 3 === 0) { tube(c, b, x, 270 - h, 54, 300); c.fillStyle = b[1]; c.beginPath(); c.ellipse(x + 27, 270 - h, 27, 15, 0, 0, 7); c.fill(); } else { for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? b[1] : b[2]; c.beginPath(); c.moveTo(x + k * 24, 270 - h); c.lineTo(x + k * 24, 250 - h); c.lineTo(x + k * 24 + 24, 270 - h); c.fill(); } rect(c, b[1], x, 270 - h, 96, 300); rect(c, b[0], x + 76, 270 - h, 20, 300); windows(c, x + 8, 284 - h, 6, 4, i, ['#ffe08a', '#d8b060', b[0]], 6, 7, 11, 13); } }
  },
  far(c) {
    const t = ['#254850', '#355f64', '#578078'];
    rect(c, '#2f5058', 0, 230, W, 200);
    for (const [x, y, w] of [[90, 70, 24], [330, 40, 28], [700, 60, 26], [905, 90, 22]]) { smoke(c, ['#557a72', '#7d9878', '#aab482'], x, y - 8, 7, w * 0.8, x + 3); chimney(c, t, x, y, w, 340, '#a85a44'); }
    for (const [x, y, w] of [[0, 190, 150], [180, 160, 130], [380, 200, 210], [620, 170, 150], [800, 205, 190]]) { for (let k = 0; k < w / 38; k++) { c.fillStyle = t[k % 2 ? 1 : 2]; c.beginPath(); c.moveTo(x + k * 38, y); c.lineTo(x + k * 38, y - 24); c.lineTo(x + k * 38 + 38, y); c.fill(); } rect(c, t[1], x, y, w, 260); rect(c, t[2], x, y, w, 3); rect(c, t[0], x + w - 22, y, 22, 260); windows(c, x + 12, y + 18, Math.floor((w - 40) / 16), 6, x, ['#ffd674', '#e09a4a', '#234048'], 9, 13, 16, 24); }
    for (const [x, y] of [[158, 120], [545, 130], [985, 140]]) { tube(c, t, x, y, 44, 300); c.fillStyle = t[1]; c.beginPath(); c.ellipse(x + 22, y, 22, 14, 0, 0, 7); c.fill(); rect(c, t[2], x + 6, y - 6, 8, 6); for (const k of [30, 80, 130]) flange(c, t, x - 2, y + k, 48, 5); }
    pipe(c, t, 0, 300, W, 16); for (let i = 0; i < 9; i++) flange(c, t, i * 114 + 30, 297, 8, 22);
  },
  mid(c) {
    const t = ['#122b36', '#20424d', '#3b6468']; const rust = ['#3e2a30', '#6a4038', '#a0623e'];
    girder(c, t, 0, 66, W, 16); truss(c, t, 0, 92, W, 32);
    for (const x of [40, 296, 552, 808]) { rect(c, t[1], x, 80, 26, 450); rect(c, t[2], x, 80, 4, 450); rect(c, t[0], x + 18, 80, 8, 450); for (let y = 140; y < 520; y += 26) { rect(c, t[0], x + 7, y, 3, 3); rect(c, t[0], x + 15, y, 3, 3); } }
    for (const [x, y, k] of [[150, 260, 1], [660, 240, 1.15]]) { const w = 100 * k; tube(c, rust, x, y, w, 300); c.fillStyle = rust[1]; c.beginPath(); c.ellipse(x + w / 2, y, w / 2, 26, 0, 0, 7); c.fill(); c.fillStyle = rust[2]; c.beginPath(); c.ellipse(x + w * 0.38, y - 6, w * 0.24, 9, -0.2, 0, 7); c.fill(); for (const q of [40, 110, 180]) flange(c, rust, x - 3, y + q, w + 6, 7); rect(c, '#0f2029', x + w * 0.36, y + 56, 24, 34); rect(c, '#ff9a3a', x + w * 0.36 + 3, y + 59, 18, 28); rect(c, '#ffdf8a', x + w * 0.36 + 3, y + 73, 18, 14); }
    gear(c, t, 450, 300, 62, 12); gear(c, rust, 532, 360, 38, 9); gear(c, t, 950, 330, 52, 11);
    pipe(c, t, 0, 196, W, 22); for (let i = 0; i < 8; i++) flange(c, t, i * 128 + 84, 192, 10, 30);
    pipe(c, rust, 0, 430, W, 26); for (let i = 0; i < 7; i++) flange(c, rust, i * 146 + 22, 426, 12, 34);
    for (const x of [116, 396, 620, 880]) { rect(c, t[0], x - 1, 124, 3, 26); c.fillStyle = t[0]; c.beginPath(); c.moveTo(x - 15, 162); c.lineTo(x - 5, 148); c.lineTo(x + 5, 148); c.lineTo(x + 15, 162); c.fill(); rect(c, '#ffe9a0', x - 10, 162, 20, 4); }
    rect(c, '#1d3a45', 0, 470, W, 60);
  },
  near(c) {
    const t = ['#0a1a24', '#142e39', '#28505a']; const meat = ['#7a3a34', '#b86a4e', '#2a1620'];
    girder(c, t, 0, 0, W, 26); truss(c, t, 0, 30, W, 44); girder(c, t, 0, 72, W, 14);
    for (const x of [70, 582]) { rect(c, t[1], x, 80, 58, 560); rect(c, t[2], x, 80, 7, 560); rect(c, t[0], x + 40, 80, 18, 560); for (let y = 110; y < 620; y += 34) for (const q of [14, 32]) { rect(c, t[0], x + q, y, 5, 5); rect(c, t[2], x + q, y, 5, 2); } for (let k = 0; k < 5; k++) { c.fillStyle = k % 2 ? '#15161c' : '#b88a28'; c.beginPath(); c.moveTo(x, 330 + k * 14); c.lineTo(x + 58, 316 + k * 14); c.lineTo(x + 58, 330 + k * 14); c.lineTo(x, 344 + k * 14); c.fill(); } }
    // The sausage line.
    for (let i = 0; i < 10; i++) { const x = 160 + i * 41; chain(c, t[2], x, 86, 24 + (i % 3) * 10); wurst(c, meat, x, 112 + (i % 3) * 10); }
    for (let i = 0; i < 8; i++) { const x = 672 + i * 41; chain(c, t[2], x, 86, 20 + ((i + 1) % 3) * 12); wurst(c, meat, x, 108 + ((i + 1) % 3) * 12); }
    pipe(c, t, 0, 470, W, 38); for (let i = 0; i < 6; i++) flange(c, t, i * 171 + 20, 464, 16, 50);
    tube(c, t, 330, 470, 44, 200); tube(c, t, 840, 470, 44, 200); gear(c, t, 470, 600, 74, 13); gear(c, t, 250, 616, 52, 10);
    rect(c, '#10242f', 0, 596, W, 30);
  },
  front(c) {
    const ink = '#060e14';
    for (const [x, sag, w] of [[30, 60, 260], [420, 84, 210], [760, 48, 250]]) { c.strokeStyle = ink; c.lineWidth = 7; c.beginPath(); c.moveTo(x, -10); c.quadraticCurveTo(x + w / 2, sag * 2, x + w, -10); c.stroke(); }
    for (const [x, h] of [[340, 88], [700, 60], [1000, 74]]) { chain(c, ink, x, 0, h); c.strokeStyle = ink; c.lineWidth = 6; c.beginPath(); c.arc(x - 6, h + 14, 11, -1.2, 2.6); c.stroke(); }
  },
};

export const DUSTY = 'rgba(236,176,96';
