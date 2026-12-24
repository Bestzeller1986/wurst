// Plants, bones and useful junk.
import { T } from '../game/grid.js';
import { bake, cel, oval, box, poly, flat, dot, line, dark, light } from './bake.js';
import { WORKS } from './works.js';
import { hash } from './noise.js';

const INK = '#140b16';
const cache = new Map();
export function prop(name, k = 0) {
  const key = `${name}|${k}`;
  if (!cache.has(key)) { const [w, h, x, y, draw, opt] = P[name]; cache.set(key, bake(w, h, x, y, (c) => draw(c, k), opt)); }
  return cache.get(key);
}
const blade = (c, color, x, h, bend, w = 2.6) => { c.fillStyle = color; c.beginPath(); c.moveTo(x - w / 2, 1); c.quadraticCurveTo(x, -h * 0.6, x + bend, -h); c.quadraticCurveTo(x + w * 0.5 + bend * 0.2, -h * 0.5, x + w / 2, 1); c.fill(); };
const leaf = (c, color, x, y, len, a, fat = 0.32) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = color; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -len * fat, len, 0); c.quadraticCurveTo(len * 0.5, len * fat, 0, 0); c.fill(); c.strokeStyle = dark(color, 0.3); c.lineWidth = 0.9; c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.9, 0); c.stroke(); c.restore(); };

const P = {
  tuft: [30, 22, 15, 20, (c, k) => { for (let i = 0; i < 9; i++) blade(c, ['#3f8c31', '#6cb934', '#a6da3e'][i % 3], -9 + i * 2.2, 7 + hash(i, k) * 9, (hash(i, k, 3) - 0.5) * 11); }],
  fern: [64, 44, 32, 41, (c, k) => { for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.12 + (i / 6) * 0.76); const col = i % 2 ? '#2c7a3a' : '#46a042'; for (let j = 1; j < 9; j++) { const d = j * 3.4; const x = Math.cos(a) * d; const y = Math.sin(a) * d + (j * j) * 0.17; leaf(c, col, x, y, 9 - j * 0.6, a + 1.1); leaf(c, light(col, 0.12), x, y, 9 - j * 0.6, a - 1.1); } } if (k > 1) for (const x of [-6, 7]) oval(c, '#ff5a8a', x, -22 - k, 4, 4, 0, 1.4); }],
  flower: [26, 34, 13, 32, (c, k) => { const col = ['#ff4f7a', '#ffd23a', '#b36bff', '#ff8a2e'][k % 4]; line(c, '#2f7a34', 2, [[0, 1], [1, -10], [0, -19]]); leaf(c, '#4fa83e', 0, -6, 9, -0.6); leaf(c, '#4fa83e', 0, -4, 9, Math.PI + 0.5); for (let i = 0; i < 6; i++) oval(c, col, Math.cos(i) * 5, -21 + Math.sin(i) * 5, 3.6, 3, i, 1.2, 0); dot(c, '#fff0a8', 0, -21, 2.6); }],
  bush: [90, 52, 45, 48, (c, k) => { for (let i = 0; i < 38; i++) { const a = hash(i, k) * Math.PI; const d = 8 + hash(i, k, 2) * 30; const x = Math.cos(a) * d; const y = -Math.sin(a) * d * 0.95; const col = y < -22 ? '#7cc83c' : y < -11 ? '#4a9a36' : '#2a6a32'; leaf(c, col, x * 0.8, y * 0.8, 13, -a + (hash(i, k, 5) - 0.5)); } if (k % 2) for (let i = 0; i < 6; i++) oval(c, '#d8311f', -24 + i * 10, -14 - hash(i, k, 7) * 14, 2.6, 2.6, 0, 1); }],
  stone: [44, 30, 22, 27, (c, k) => { poly(c, '#8d8fa6', [[-16 + k * 2, 2], [-13, -11 - k * 2], [-2, -18 + k * 3], [11, -13], [17, 2]], 3.5); line(c, '#5c5d78', 1.2, [[-3, -14], [0, -7], [-4, -2]]); oval(c, '#5aa832', -4, -15 + k * 2.6, 8, 2.4, -0.2, 1, 0); }],
  shroom: [40, 40, 20, 37, (c, k) => { const col = ['#c4322b', '#3fc0c8', '#c46bff'][k % 3]; for (const [x, h, r] of [[-7, 13, 7], [5, 21, 10]]) { box(c, '#f0e0c0', x - 2.4, -h, 5, h + 1, 2, 1.6); c.save(); c.translate(x, -h); oval(c, col, 0, 0, r, r * 0.62, 0, 2.4); for (const [a, b] of [[-0.4, -0.2], [0.4, 0], [0, -0.4]]) dot(c, '#fff3d0', a * r, b * r, 1.3); c.restore(); } }],
  skull: [30, 26, 15, 23, (c) => { oval(c, '#e8dcc0', 0, -9, 9, 8, 0, 2); box(c, '#e8dcc0', -4, -5, 10, 6, 1, 1); dot(c, INK, 0, -9, 2.5); dot(c, INK, 6, -9, 2); for (const x of [-1, 2, 5]) flat(c, INK, x, -2, 1, 3); }],
  vine: [18, 90, 9, 2, (c, k) => { const h = 40 + k * 16; c.strokeStyle = '#2a5a2e'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -2); c.quadraticCurveTo(4, h * 0.5, -1, h); c.stroke(); for (let y = 6; y < h; y += 8) { leaf(c, '#3f8c31', 1, y, 8, 0.7); leaf(c, '#5aa832', 1, y + 4, 8, Math.PI - 0.7); } }],
  crystal: [44, 40, 22, 37, (c, k) => { const col = k % 2 ? '#66e0ff' : '#c08bff'; for (const [x, h, a, w] of [[-8, 16, -0.35, 5], [8, 19, 0.3, 5], [0, 29, 0.03, 7]]) { c.save(); c.translate(x, 1); c.rotate(a); poly(c, col, [[-w / 2 - 1, 0], [-w / 2, -h * 0.75], [0, -h], [w / 2, -h * 0.75], [w / 2 + 1, 0]], 2.4); flat(c, '#f0ffff', -1, -h * 0.75, 1.5, h * 0.5); c.restore(); } }],
  icicle: [26, 38, 13, 2, (c, k) => { for (const [x, h] of [[-6, 14 + k * 4], [2, 24 + k * 3], [8, 11]]) poly(c, '#565484', [[x - 4, -3], [x + 4, -3], [x + 0.4, h]], 1.6); }],
  pot: [36, 38, 18, 35, (c, k) => { oval(c, '#b0693a', 0, -12, 11, 13, 0, 3); box(c, '#c98046', -8, -28, 16, 5, 2, 1.4); line(c, '#6f3a24', 1.6, [[-10, -13], [-3, -9], [3, -13], [10, -9]]); if (k % 2) poly(c, INK, [[2, -29], [9, -29], [5, -20]], 0, 0); }],
  column: [58, 92, 29, 89, (c, k) => { box(c, '#a8987a', -15, -8, 30, 9, 1, 2); box(c, '#c2b08a', -11, -62 + k * 12, 22, 55 - k * 12, 1, 4); for (const x of [-6, 0, 6]) line(c, '#8a7a5c', 1.6, [[x, -58 + k * 12], [x, -10]]); if (k === 0) box(c, '#c2b08a', -16, -72, 32, 11, 2, 2.4); else poly(c, '#8a7a5c', [[-11, -62 + k * 12], [-3, -57 + k * 12], [3, -63 + k * 12], [11, -58 + k * 12], [11, -54 + k * 12], [-11, -54 + k * 12]], 0, 0); oval(c, '#5aa832', -7, -9, 9, 3, 0, 1, 0); }],
  idol: [70, 92, 35, 89, (c) => { box(c, '#9a8c70', -26, -10, 52, 11, 2, 3); box(c, '#b8a882', -20, -66, 40, 57, 7, 6); box(c, '#a89870', -24, -72, 48, 11, 3, 3); for (const x of [-9, 9]) { box(c, INK, x - 6, -52, 12, 8, 2, 0, 0); dot(c, '#ffc61a', x, -48, 2.6); } poly(c, '#8a7a5c', [[-4, -44], [4, -44], [6, -31], [-6, -31]], 2); box(c, INK, -12, -27, 24, 9, 2, 0, 0); for (let i = 0; i < 4; i++) flat(c, '#e8dcc0', -10 + i * 6, -27, 4, 4); line(c, '#8a7a5c', 1.6, [[14, -64], [9, -56], [13, -50]]); oval(c, '#5aa832', -14, -73, 12, 4, 0, 1.4, 0); }],
  chest: [56, 50, 28, 44, (c, k) => { box(c, '#8a4a26', -17, -16, 34, 17, 2, 3); for (const x of [-12, 9]) box(c, '#ffc61a', x, -17, 4, 18, 1, 1); if (k) { box(c, '#6a3620', -17, -30, 34, 8, 3, 2); box(c, INK, -15, -20, 30, 5, 1, 0, 0); oval(c, '#fff0a0', 0, -19, 12, 3, 0, 0, 0); } else { box(c, '#a85c2e', -18, -27, 36, 12, 5, 3); for (const x of [-12, 9]) box(c, '#ffc61a', x, -28, 4, 13, 1, 1); box(c, '#ffe27a', -4, -19, 8, 9, 2, 1.6); dot(c, INK, 0, -15, 1.4); } }],
  barrel: [36, 44, 18, 40, (c) => { box(c, '#d8311f', -11, -31, 22, 32, 4, 4); box(c, '#8a1a1a', -12, -25, 24, 3, 1, 1, 0.6); box(c, '#8a1a1a', -12, -7, 24, 3, 1, 1, 0.6); poly(c, '#ffc61a', [[0, -21], [7, -10], [-7, -10]], 1); flat(c, INK, -0.8, -18, 1.8, 4); flat(c, INK, -0.8, -13, 1.8, 1.6); }],
  lamp: [40, 44, 20, 14, (c) => { line(c, '#6a4a2c', 2, [[0, -13], [0, -4]]); box(c, '#5a3a26', -7, -5, 14, 4, 1, 1); box(c, '#ffd77a', -5, -1, 10, 13, 2, 2); flat(c, '#fff8d8', -2, 2, 4, 7); box(c, '#5a3a26', -7, 11, 14, 4, 1, 1); }],
  sign: [56, 54, 28, 50, (c) => { box(c, '#7a4a2a', -3, -22, 6, 24, 1, 1.6); box(c, '#c98a4a', -21, -42, 42, 23, 2, 3); line(c, '#8f5a2e', 1, [[-18, -34], [18, -35]]); line(c, '#8f5a2e', 1, [[-18, -27], [12, -28]]); poly(c, '#5a2f1c', [[-10, -33], [2, -33], [2, -38], [13, -30.5], [2, -23], [2, -28], [-10, -28]], 0, 0); }],
  flag: [60, 84, 16, 80, (c, k) => { box(c, '#6a6a80', -7, -5, 14, 6, 2, 2); box(c, '#a8a8c0', -2, -72, 4, 68, 1, 1.4); oval(c, '#ffc61a', 0, -73, 4, 4, 0, 1.4); if (k) { const w = [0, 2, 0, -2][k - 1]; poly(c, '#ffc61a', [[2, -69], [18, -66 + w], [36, -69 - w], [36, -48 - w], [18, -45 + w], [2, -48]], 3); c.save(); c.translate(19, -57); c.rotate(-0.4); oval(c, '#c4532b', 0, 0, 10, 4, 0, 1.6); dot(c, '#fff', 4, -1, 1.6); dot(c, INK, 4.6, -1, 0.8); c.restore(); } else poly(c, '#7a7488', [[2, -26], [9, -22], [6, -8], [2, -9]], 1.6); }],
  scrap: [20, 20, 10, 10, (c, k) => { c.save(); c.scale([1, 0.75, 0.3, 0.75][k], 1); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * 1.047); box(c, '#ffc61a', -2, -7.5, 4, 5, 0.5, 1, 0.8); c.restore(); } oval(c, '#ffd84a', 0, 0, 5.4, 5.4, 0, 1.6); dot(c, '#5a3a10', 0, 0, 2); c.restore(); }],
  heart: [26, 24, 13, 13, (c) => { c.beginPath(); poly(c, '#ff3b4e', [[0, 8], [-9, -1], [-8, -6], [-4, -8], [0, -4], [4, -8], [8, -6], [9, -1]], 2.6); flat(c, '#ffe0e0', -6, -5, 3, 3); }],
  stalak: [36, 52, 18, 4, (c) => { poly(c, '#6a68a0', [[-12, -3], [12, -3], [7, 12], [4, 27], [0, 42], [-4, 26], [-8, 11]], 4); line(c, '#3d3b66', 1.4, [[2, 4], [-1, 14], [1, 26]]); line(c, '#c9c4ea', 1.4, [[-7, 0], [-4, 14], [-1, 28]]); }],
  thorn: [T + 12, 34, 6, 28, (c, k) => { c.strokeStyle = '#5a2440'; c.lineWidth = 4; c.beginPath(); c.moveTo(-3, 0); c.quadraticCurveTo(6, -16 - k * 2, 13, -5); c.quadraticCurveTo(19, 3, T + 3, -9 + k); c.stroke(); for (const [x, y, a] of [[2, -8, -2.1], [8, -10, -1.4], [13, -5, -1.8], [19, -3, -1.2], [23, -8, -1.7]]) { c.save(); c.translate(x, y); c.rotate(a); poly(c, '#ffd6c0', [[0, -2], [10, 0], [0, 2]], 0.8, 0.6); c.restore(); } }],
  toaster: [48, 44, 24, 39, (c, k) => { for (const x of [-9, 7]) box(c, '#4a4a60', x, -6, 4, 7, 1, 1); box(c, '#b8c4d8', -14, -25, 28, 20, 5, 4); box(c, INK, -9, -26, 18, 3, 1, 0, 0); flat(c, '#ff6a2e', -8, -25, 16, 1.4); dot(c, '#fff', 3, -16, 3.2); dot(c, INK, 4.4, -16, 1.5); dot(c, '#fff', 10, -16, 2.6); dot(c, INK, 11, -16, 1.3); box(c, '#3a3a50', 11, -23, 13, 6, 1, 1.4); if (k) box(c, '#e0a050', -7, -33, 13, 8, 2, 1.4); }],
  root: [40, 100, 20, 96, (c, k) => { const h = [30, 62, 88][k]; poly(c, '#7d9f48', [[-13, 4], [-7, -h * 0.5], [-4, -h], [5, -h * 0.62], [13, 4]], 4, 1.3); for (let y = 12; y < h - 14; y += 15) poly(c, '#e8f0b0', [[4, -y], [14, -y - 7], [6, -y - 9]], 1); }],
  bounce: [64, 44, 32, 40, (c, k) => { const s = k ? 5 : 0; box(c, '#f0e0c0', -6, -14 + s, 12, 16 - s, 3, 3); c.save(); c.translate(0, -15 + s); cel(c, '#ff4f8a', () => { c.moveTo(-25, 3); c.quadraticCurveTo(-20, -15 + s * 1.6, 0, -15 + s * 1.6); c.quadraticCurveTo(20, -15 + s * 1.6, 25, 3); c.quadraticCurveTo(0, 9, -25, 3); }, 4, 1.2); for (const [x, y, r] of [[-12, -4, 3], [1, -8, 3.6], [13, -3, 2.8]]) dot(c, '#fff3d0', x, y + s * 0.6, r); c.restore(); }],
  pumpkin: [22, 20, 11, 11, (c) => { oval(c, '#d86a1c', -4, 0, 4, 6, 0, 1); oval(c, '#d86a1c', 4, 0, 4, 6, 0, 1); oval(c, '#f79a3a', 0, 0, 4.4, 6.6, 0, 1.6); line(c, '#4a7a30', 2, [[0, -6], [2, -8]]); }],
  cart: [112, 52, 8, 8, (c) => { for (const x of [18, 78]) { oval(c, '#3a3440', x, 32, 9, 9, 0, 2.4); oval(c, '#9a96a8', x, 32, 3.6, 3.6, 0, 1); } poly(c, '#8a5a34', [[0, 0], [96, 0], [88, 27], [8, 27]], 5); for (const y of [9, 18]) line(c, '#5f3a20', 1.8, [[4, y], [92, y]]); box(c, '#7a7690', -3, -2, 102, 6, 2, 2); for (const x of [14, 48, 82]) { box(c, '#7a7690', x - 3, 3, 6, 23, 1, 1.4); dot(c, '#d8d4e4', x, 8, 1.3); dot(c, '#d8d4e4', x, 20, 1.3); } }],
  saw: [46, 46, 23, 23, (c, k) => { c.rotate(k * 0.2); const pts = []; for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; const l = i % 2 ? 14 : 20; pts.push([Math.cos(a + (i % 2 ? 0 : 0.16)) * l, Math.sin(a + (i % 2 ? 0 : 0.16)) * l]); } poly(c, '#c4ccdc', pts, 3); dot(c, '#7a8698', 0, 0, 8); dot(c, '#d8311f', 0, 0, 4); }],
  jet: [40, 18, 20, 12, (c) => { box(c, '#4a5164', -13, -5, 26, 9, 2, 2); for (const x of [-7, 0, 7]) box(c, '#1c1020', x - 2, -5, 4, 4, 0, 0, 0); }],
  leaf: [30, 18, 15, 9, (c) => { poly(c, '#9a3a8a', [[-12, 0], [-4, -6], [6, -5], [13, 0], [6, 5], [-4, 6]], 2.4); line(c, '#e8b0dc', 1.6, [[-10, 0], [10, 0]]); }],
  cabbage: [30, 30, 15, 15, (c) => { oval(c, '#7a2a78', 0, 0, 11, 10.5, 0, 3); for (const a of [-0.9, 0, 0.9]) line(c, '#d890cc', 1.6, [[0, 9], [Math.sin(a) * 6, 0], [Math.sin(a) * 9, -7]]); }],
  twig: [58, 24, 5, 6, (c) => { box(c, '#8a6a4a', 0, 0, 48, 7, 3, 3); line(c, '#c9a078', 1.6, [[4, 2], [44, 2]]); for (const x of [14, 31]) line(c, '#3a2a24', 1.6, [[x, 0], [x + 3, 3], [x, 7]]); for (const [x, y, a] of [[4, 9, 0.6], [22, 11, 1.8], [42, 9, 2.4]]) oval(c, '#5aa878', x, y, 5.5, 2.6, a, 1.2); }],
  peel: [30, 30, 15, 15, (c) => { poly(c, '#ffd83a', [[0, -4], [11, -11], [6, 1], [12, 8], [1, 5], [-9, 11], [-5, 0], [-12, -7]], 2.6); dot(c, '#fff3b0', 0, 0, 3); }],
  sting: [20, 8, 10, 4, (c) => { line(c, '#ff5a6a', 3, [[-6, 0], [3, 0]]); line(c, '#fff', 1.4, [[-3, 0], [7, 0]]); }, { shade: 0 }],
  log: [92, 34, 10, 6, (c) => { box(c, '#6a5048', 0, 0, 72, 17, 8, 5); line(c, '#8a6a58', 2, [[8, 3], [62, 3]]); line(c, '#4a3838', 1.4, [[12, 9], [40, 10]]); line(c, '#4a3838', 1.4, [[34, 13], [60, 12]]); oval(c, '#c9a078', 70, 8.5, 5, 8, 0, 2); oval(c, '#8a6048', 70, 8.5, 2.4, 4, 0, 0.8); for (const x of [6, 24, 47]) oval(c, '#7a9a38', x, 1, 7, 2.6, 0, 1, 0); }],
  van: [170, 124, 80, 118, (c, k) => { for (const x of [-46, 42]) { oval(c, '#2a2430', x, -10, 12, 12, 0, 3); oval(c, '#aab4c4', x, -10, 5, 5, 0, 1.4); } box(c, '#fff0d0', -70, -76, 104, 62, 5, 5); box(c, '#d8311f', -70, -36, 104, 14, 1, 2); cel(c, '#d8311f', () => { c.moveTo(34, -14); c.lineTo(34, -62); c.lineTo(54, -62); c.lineTo(70, -36); c.lineTo(72, -14); c.closePath(); }, 5, 1.2); poly(c, '#aee6ff', [[39, -57], [52, -57], [62, -38], [39, -38]], 2); box(c, '#3a2430', -58, -68, 66, 28, 2, 0, 1); box(c, '#ffd77a', -55, -65, 60, 22, 1, 0, 0); for (let i = 0; i < 6; i++) poly(c, i % 2 ? '#fff0d0' : '#d8311f', [[-64 + i * 13, -78], [-51 + i * 13, -78], [-50 + i * 13, -64], [-65 + i * 13, -64]], 1.4, 0.8); c.save(); c.translate(-18, -98); c.rotate(-0.12 + (k % 2) * 0.06); oval(c, '#c4532b', 0, 0, 34, 10, 0, 4, 1.2); line(c, '#ffd22e', 3.4, [[-24, -2], [-14, -6], [-4, 0], [6, -5], [16, 0], [25, -3]]); c.restore(); dot(c, '#fff8d0', 71, -24, 3); }],
  toast: [18, 18, 9, 9, (c) => { box(c, '#c98a3e', -6, -6, 12, 12, 3, 1.4); box(c, '#ffd890', -4, -4, 8, 8, 2, 1); }],
  potato: [18, 16, 9, 8, (c) => { oval(c, '#c99a52', 0, 0, 6.5, 5, 0.3, 1.8); dot(c, '#7a5426', -2, -1, 1); dot(c, '#7a5426', 3, 1, 1); }],
  rocket: [34, 18, 17, 9, (c) => { box(c, '#b8794a', -9, -5, 17, 10, 1, 2.4); poly(c, '#d8311f', [[8, -5], [15, 0], [8, 5]], 1.6); poly(c, '#5a5a74', [[-9, -5], [-14, -8], [-12, 0], [-14, 8], [-9, 5]], 1); flat(c, '#e8d8a0', -4, -5, 3, 10); }],
  duck: [28, 26, 13, 15, (c) => { oval(c, '#ffd22e', -1, 3, 9, 6, 0, 2.4); oval(c, '#ffd22e', 5, -5, 5.4, 5.2, 0, 1.6); poly(c, '#ff7a1e', [[9, -6], [15, -4], [9, -2]], 0.8); dot(c, INK, 6, -6, 1.5); poly(c, '#ffb01e', [[-8, 1], [-13, -3], [-9, 4]], 1); }],
  crate: [44, 44, 22, 41, (c, k) => { box(c, '#b0763e', -16, -32, 32, 32, 2, 4); for (const y of [-31, -5]) box(c, '#d09a58', -16, y, 32, 5, 1, 1.4); for (const x of [-16, 11]) box(c, '#d09a58', x, -32, 5, 32, 1, 1.4); line(c, '#7a4a28', 3, [[-9, -7], [9, -25]]); if (k % 2) { c.save(); c.translate(0, -16); c.rotate(-0.5); oval(c, '#c4532b', 0, 0, 9, 3.6, 0, 1.4); c.restore(); } }],
  drum: [36, 46, 18, 42, (c, k) => { const col = ['#3f8f9a', '#c4722e', '#5a7a3a'][k % 3]; box(c, col, -12, -34, 24, 35, 3, 4); for (const y of [-26, -10]) box(c, dark(col, 0.25), -13, y, 26, 3, 1, 1, 0.6); oval(c, light(col, 0.2), 0, -34, 11, 2.6, 0, 0.8); dot(c, '#ffd23a', 0, -16, 5); poly(c, INK, [[-3, -14], [0, -20], [3, -14]], 0, 0); }],
  valve: [44, 62, 22, 59, (c) => { box(c, '#6a7f84', -5, -40, 10, 41, 1, 3); box(c, '#8aa0a2', -9, -6, 18, 7, 1, 1.6); box(c, '#8aa0a2', -8, -42, 16, 6, 1, 1.4); c.strokeStyle = '#7a1c14'; c.lineWidth = 5; c.beginPath(); c.arc(0, -28, 9, 0, 7); c.stroke(); c.strokeStyle = '#d8402a'; c.lineWidth = 3; c.stroke(); line(c, '#d8402a', 2, [[-8, -28], [8, -28]]); line(c, '#d8402a', 2, [[0, -36], [0, -20]]); }],
  gauge: [40, 56, 20, 53, (c, k) => { box(c, '#5a6a70', -3, -26, 6, 27, 1, 2); oval(c, '#8aa0a2', 0, -34, 13, 13, 0, 3); dot(c, '#f4ecd4', 0, -34, 9.6); line(c, '#d8311f', 2.4, [[4, -41], [8, -36]]); line(c, INK, 2, [[0, -34], [[-6, -4, 3, 6][k % 4], -40 + (k % 2) * 3]]); dot(c, INK, 0, -34, 1.6); }],
  cog: [54, 34, 27, 30, (c, k) => { const pts = []; for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2 + k; const l = i % 4 < 2 ? 19 : 15; pts.push([Math.cos(a) * l, -6 + Math.sin(a) * l]); } poly(c, ['#8a7a6a', '#6f8286', '#a0623e', '#6f8286'][k % 4], pts, 3.4); dot(c, INK, 0, -6, 6); c.clearRect(-30, 3, 60, 40); }],
  cable: [22, 92, 11, 2, (c, k) => { const h = 34 + k * 16; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -2); c.quadraticCurveTo(6, h * 0.5, -1, h); c.stroke(); c.strokeStyle = ['#c4722e', '#3f8f9a', '#8a3a44'][k % 3]; c.lineWidth = 2; c.stroke(); if (k % 2) { box(c, '#5a6a70', -4, h - 4, 7, 9, 1, 1.4); flat(c, '#ffe27a', -2, h + 2, 3, 3); } }],
  hook: [30, 96, 15, 2, (c, k) => { const h = 26 + k * 12; for (let i = 0; i < h; i += 6) { c.strokeStyle = '#7d8d92'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, i, i % 12 ? 0.8 : 2, 3.4, 0, 0, 7); c.stroke(); } c.save(); c.translate(0, h); c.strokeStyle = '#7a2f20'; c.lineWidth = 11; c.beginPath(); c.moveTo(0, 7); c.quadraticCurveTo(5, 20, 0, 34); c.stroke(); c.strokeStyle = '#c4532b'; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#f0956a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-2, 9); c.quadraticCurveTo(3, 20, -2, 32); c.stroke(); c.restore(); }],
  spike: [36, 52, 18, 4, (c) => { poly(c, '#9adcf4', [[-12, -3], [12, -3], [7, 12], [4, 27], [0, 42], [-4, 26], [-8, 11]], 4); line(c, '#3a86b8', 1.4, [[3, 4], [0, 14], [1, 26]]); line(c, '#ffffff', 1.8, [[-7, 0], [-4, 14], [-1, 28]]); }],
  cookie: [58, 26, 5, 6, (c) => { box(c, '#c98a3e', 0, 0, 48, 11, 5, 4); for (const [x, y] of [[8, 4], [17, 7], [26, 3], [35, 7], [42, 4]]) dot(c, '#5a2f1c', x, y, 2.4, 2); line(c, '#f0c078', 1.4, [[5, 1.6], [42, 1.6]]); }],
  slice: [22, 22, 11, 11, (c) => { box(c, '#b8742e', -7, -7, 14, 14, 3, 2); box(c, '#ffdc98', -5, -5, 10, 10, 2, 1); dot(c, '#d8311f', 0, 0, 2.6); }],
  shard: [28, 14, 14, 7, (c) => { poly(c, '#9adcf4', [[-10, -3], [4, -4], [12, 0], [4, 4], [-10, 3]], 1.6); line(c, '#ffffff', 1.2, [[-7, -1], [6, -1]]); }],
  blade: [54, 54, 27, 27, (c, k) => { c.rotate(k * 0.2); const pts = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; const l = i % 2 ? 17 : 24; pts.push([Math.cos(a + (i % 2 ? 0 : 0.14)) * l, Math.sin(a + (i % 2 ? 0 : 0.14)) * l]); } poly(c, '#dfe8ea', pts, 4); dot(c, '#8a2f2a', 0, 0, 9); dot(c, '#ffd23a', 0, 0, 4); }],
  can: [18, 20, 9, 10, (c) => { box(c, '#c8d2d8', -5, -7, 10, 14, 1, 2); box(c, '#d8311f', -5, -3, 10, 6, 0, 1, 0); dot(c, '#ffe27a', 0, 0, 2); }],
  press: [76, 40, 38, 34, (c) => { box(c, '#5a6a70', -12, -34, 24, 14, 1, 3); box(c, '#8a9c9c', -31, -22, 62, 15, 2, 4); for (const x of [-24, 24]) dot(c, '#dfe8e4', x, -15, 2.4); for (let i = 0; i < 6; i++) poly(c, i % 2 ? '#23222a' : '#ffd23a', [[-30 + i * 10, -7], [-20 + i * 10, -7], [-20 + i * 10, 0], [-30 + i * 10, 0]], 0.8, 0.5); }],
  needle: [18, 8, 9, 4, (c) => { line(c, '#eaffb0', 2, [[-6, 0], [6, 0]]); }, { shade: 0 }],
  floret: [30, 30, 15, 16, (c) => { box(c, '#a8c66a', -3, 0, 6, 10, 2, 1.6); for (const [x, y] of [[-6, -2], [6, -2], [0, -7], [0, 0]]) oval(c, '#3f8f3a', x, y, 6.4, 5.6, 0, 2); }],
  steak: [26, 20, 13, 10, (c) => { oval(c, '#b8452e', 0, 0, 10, 6.6, -0.2, 2.4); oval(c, '#f0b0a0', -3, -1, 4, 2.4, 0, 0.6, 0); line(c, '#5a1c14', 1.2, [[0, -4], [4, 3]]); line(c, '#5a1c14', 1.2, [[4, -4], [8, 1]]); }],
};

/** Decorates the surface of one terrain chunk. */
export function growProps(c, grid, x0, w, nearCave, theme) {
  const works = !!WORKS[theme];
  const open = (t) => t === '.' || t === 'c';
  const put = (name, k, x, y) => { const s = prop(name, k); c.drawImage(s, Math.round(x - x0 - s.ox), Math.round(y - s.oy)); };
  for (let ty = 1; ty < grid.h; ty++) for (let tx = Math.floor(x0 / T) - 2; tx <= Math.floor((x0 + w) / T) + 2; tx++) {
    const t = grid.at(tx, ty);
    if (tx < 0 || tx >= grid.w) continue;
    const r = hash(tx, ty, 50); const k = Math.floor(hash(tx, ty, 51) * 4);
    const x = tx * T + hash(tx, ty, 52) * T; const y = ty * T;
    const flatHere = grid.at(tx - 1, ty) === t && grid.at(tx + 1, ty) === t && open(grid.at(tx - 1, ty - 1)) && open(grid.at(tx + 1, ty - 1));
    if (works) {
      if ((t === '#' || t === 'R') && open(grid.at(tx, ty - 1)) && flatHere) { if (r < 0.1) put('crate', k, x, y + 1); else if (r < 0.19) put('drum', k, x, y + 1); else if (r < 0.25) put('valve', 0, x, y + 1); else if (r < 0.31) put('gauge', k, x, y + 1); else if (r < 0.38) put('cog', k, x, y + 1); }
      if ((t === '#' || t === 'R' || t === '=') && open(grid.at(tx, ty + 1)) && ty > 0) { const top = y + (t === '=' ? 8 : T); if (r < 0.2) put('cable', k % 3, x, top); else if (r < 0.32) put('hook', k % 3, x, top); }
      continue;
    }
    if ((t === '#' || t === 'R') && open(grid.at(tx, ty - 1))) {
      const cave = grid.at(tx, ty - 1) === 'c';
      if (cave) {
        if (flatHere && r < 0.12) put('crystal', k, x, y + 2); else if (r < 0.28) put('shroom', 1 + (k % 2), x, y + 2); else if (r < 0.36) put('skull', 0, x, y + 1); else if (flatHere && r < 0.48) put('stone', k % 3, x, y + 1);
      } else if (t === 'R') {
        if (flatHere && r < 0.12) put('column', k % 4 === 3 ? 0 : k, x, y + 1); else if (flatHere && r < 0.17 && tx % 5 === 0) put('idol', 0, x, y + 1); else if (r < 0.3) put('pot', k, x, y + 1); else if (r < 0.55) put('tuft', k, x, y + 2); else if (r < 0.63) put('flower', k, x, y + 1);
      } else {
        if (flatHere && r < 0.13) put('bush', k, x, y + 3); else if (r < 0.3) put('fern', k, x, y + 3); else if (r < 0.4) put('flower', k, x, y + 1); else if (flatHere && r < 0.47) put('stone', k % 3, x, y + 1); else if (r < 0.52) put('shroom', 0, x, y + 1);
        put('tuft', k, x + 7, y + 3); put('tuft', k + 1, x - 7, y + 3);
      }
    }
    if ((t === '#' || t === 'R' || t === '=') && open(grid.at(tx, ty + 1))) {
      if (grid.at(tx, ty + 1) === 'c' && t === '#' && r < 0.4) put('icicle', k % 3, x, y + T - 1);
      else if (t !== '#' && r < 0.3) put('vine', k % 3, x, y + (t === '=' ? 8 : T));
    }
  }
}
