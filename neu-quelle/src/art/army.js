// The army of world 5, and the general who tastes of nothing.
import { cel, oval, box, poly, flat, dot, line, limb, dark, light } from './bake.js';
import { INK, WHITE, eye, legPair } from './parts.js';

const helmet = (c, x, y, r, color = '#5f7040') => { cel(c, color, () => { c.moveTo(x - r, y); c.quadraticCurveTo(x - r, y - r * 1.05, x, y - r * 1.05); c.quadraticCurveTo(x + r, y - r * 1.05, x + r, y); c.closePath(); }, r * 0.3, 1.2); box(c, color, x - r * 1.16, y - 2, r * 2.32, 4.4, 2, 1.4, 1); };

// anims as in enemies.js: walk, attack (0 = getting ready, 1 = striking, 2 = after)
export const ARMY = {
  rosen(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const g = '#7fae44'; const duck = at === 2;
    if (!duck) legPair(c, p, anim === 'walk', { hip: 10, w: 4.4, len: 5.6, stride: 8, color: '#5a7a34', shoe: '#4a3428' });
    c.save(); c.translate(0, duck ? 0 : -9 - Math.abs(Math.sin(p)) * 1.6); c.rotate([-0.12, 0.1, 0][at] ?? 0);
    oval(c, g, 0, -12, 14, 13, 0, 4, 1.4); for (const [x, y, a] of [[-7, -8, 0.5], [6, -5, -0.6], [-2, -3, 0.1]]) { c.save(); c.translate(x, y); c.rotate(a); oval(c, light(g, 0.14), 0, 0, 7, 5, 0, 1.6, 0.9); line(c, '#dcecb0', 1.2, [[-5, 0], [5, 0]]); c.restore(); }
    if (!duck) { for (const x of [1, 9]) eye(c, x, -14, 3.4, 1, 0.4, INK, 1.6); line(c, INK, 2.2, [[-3, -19], [4, -17]]); line(c, INK, 2.2, [[7, -17], [13, -19]]); poly(c, '#3a0f1e', [[0, -8], [11, -8], [8, -4], [3, -4]], 0, 1); flat(c, WHITE, 3, -8, 3, 2); }
    if (duck) { helmet(c, 0, -5, 17); poly(c, WHITE, [[-4, -18], [4, -18], [3, -10], [-3, -10]], 0, 0.6); dot(c, INK, -1.6, -15, 1.1); dot(c, INK, 1.8, -15, 1.1); } else helmet(c, 1, -18, 14);
    if (!duck) { c.save(); c.translate(8, -5); c.rotate(at === 0 ? -0.3 : 0); const k = at === 1 ? -4 : 0; box(c, '#6a4a30', -10 + k, -3, 13, 6, 2, 1.4); box(c, '#5a6270', 2 + k, -4, 16, 5, 1, 1.4); line(c, '#aab4c4', 2, [[8 + k, -3], [22 + k, -3]]); box(c, '#7fae44', 5 + k, 1, 5, 7, 1, 1); oval(c, g, -3 + k, 2, 3.6, 3.4, 0, 1); c.restore(); }
    c.restore();
  },
  spargel(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const s = '#eee4c0'; legPair(c, p, anim === 'walk', { hip: 14, w: 4.4, len: 8, stride: 9, color: '#c8b888', shoe: '#4a3a2c' });
    c.save(); c.translate(0, -13); c.rotate([0.02, -0.1, 0][at] ?? Math.sin(p) * 0.03);
    cel(c, s, () => { c.moveTo(-7, 4); c.lineTo(-7, -38); c.quadraticCurveTo(-6, -52, 1, -56); c.quadraticCurveTo(8, -51, 8, -38); c.lineTo(8, 4); c.closePath(); }, 4, 1.4);
    for (const [x, y] of [[-6, -6], [4, -16], [-5, -26]]) poly(c, '#a8a05c', [[x, y], [x + 4, y - 8], [x + 7, y]], 1.2, 0.9); for (const [x, y] of [[-4, -48], [1, -51], [5, -46], [0, -44]]) poly(c, '#8a9a4a', [[x - 3, y + 5], [x, y - 7], [x + 4, y + 5]], 1.2, 0.9);
    // Camouflage: two leaves and a lot of confidence.
    poly(c, '#5f7040', [[-9, -4], [10, -4], [10, -16], [-9, -13]], 2, 1); for (const [x, y] of [[-4, -8], [5, -11]]) dot(c, '#3f5030', x, y, 2.4); line(c, '#5a9a34', 3, [[-5, -40], [-14, -48]]); line(c, '#5a9a34', 3, [[-4, -36], [-13, -36]]);
    eye(c, 5, -35, 4, 1, 0, '#d8311f', 1.8); line(c, INK, 2.6, [[-3, -34], [0, -34]]); line(c, INK, 2, [[1, -41], [9, -39]]); line(c, INK, 1.8, [[0, -26], [6, -27]]);
    c.save(); c.translate(5, -28 + (at === 1 ? -1 : 0)); const k = at === 1 ? -5 : 0; box(c, '#6a4a30', -12 + k, 0, 18, 6, 2, 1.4); box(c, '#3c4450', 4 + k, 0, 16, 5, 1, 1.2); line(c, INK, 4, [[18 + k, 2], [38 + k, 2]]); line(c, '#8a94a4', 2, [[18 + k, 1.6], [38 + k, 1.6]]); box(c, '#23222a', 3 + k, -6, 12, 4.6, 2, 1); dot(c, '#ff4a3a', 15 + k, -3.6, 2); limb(c, s, 4, [[-9, 8], [0, 10], [9 + k, 5]]); c.restore(); c.restore();
  },
  paprika(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; c.translate(0, -16); c.rotate(at === 0 ? 0.16 : 0.05 + Math.sin(p) * 0.03); const spin = Math.abs(Math.cos(p * 3 + 0.4)) * 30 + 6;
    limb(c, '#8a2a22', 6, [[-12, -2], [-34, -7]]); poly(c, '#5a9a34', [[-32, -6], [-42, -16], [-37, -4]], 1.6, 1); const q = 4 + (i % 2) * 5; line(c, '#dfe8ea', 2, [[-37, -9 - q], [-37, -9 + q]]);
    cel(c, '#e8b020', () => { c.moveTo(-17, -6); c.quadraticCurveTo(-18, -20, -5, -17); c.quadraticCurveTo(1, -21, 8, -17); c.quadraticCurveTo(22, -18, 20, -2); c.quadraticCurveTo(18, 14, 5, 13); c.quadraticCurveTo(-14, 14, -17, -6); c.closePath(); }, 6, 1.4);
    line(c, '#b07a10', 2, [[-5, -16], [-7, 11]]); cel(c, '#9adcf4', () => { c.moveTo(4, -13); c.quadraticCurveTo(17, -14, 17, -3); c.lineTo(3, -2); c.closePath(); }, 3, 1.2); eye(c, 9, -7, 3, 1, 0.6, INK, 1.5); line(c, INK, 2, [[5, -12], [12, -9]]); line(c, WHITE, 1.6, [[13, -11], [15, -7]]);
    poly(c, WHITE, [[4, 2], [17, 1], [14, 6], [6, 7]], 0, 1); for (const x of [8, 11, 14]) line(c, INK, 1, [[x, 2], [x - 0.6, 6]]);
    line(c, '#5a9a34', 5, [[-1, -18], [0, -25]]); c.fillStyle = 'rgba(220,240,250,.55)'; c.beginPath(); c.ellipse(0, -26, 34, 3, 0, 0, 7); c.fill(); line(c, INK, 4, [[-spin, -26], [spin, -26]]); line(c, '#dfe8ea', 2, [[-spin, -26], [spin, -26]]);
    line(c, '#4a3a2c', 2.4, [[-11, 18], [15, 18]]); for (const x of [-6, 9]) line(c, '#4a3a2c', 2, [[x, 11], [x, 18]]); box(c, '#5a6270', 10, 9, 15, 5, 2, 1.4); if (at === 1) dot(c, '#fff2a0', 27, 11, 4);
  },
  panzer(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const k = '#c89a58'; const back = at === 1 ? -4 : 0;
    box(c, '#4a4440', -34, -17, 68, 17, 8, 4, 1.4); for (let j = 0; j < 9; j++) { const x = -31 + (((j * 7.5 + (anim === 'walk' ? (p / 6.28) * 7.5 : 0)) % 66) + 66) % 66; flat(c, '#2a2628', x, -17, 3, 3); flat(c, '#2a2628', 62 - x - 34, -3, 3, 3); } for (let j = 0; j < 5; j++) { dot(c, INK, -25 + j * 12.5, -8, 6.4); dot(c, '#8a8478', -25 + j * 12.5, -8, 5); dot(c, '#4a4440', -25 + j * 12.5, -8, 2); }
    cel(c, k, () => { c.moveTo(-33 + back * 0.5, -16); c.quadraticCurveTo(-38, -36, -16, -38); c.quadraticCurveTo(10, -44, 28, -33); c.quadraticCurveTo(38, -24, 33, -16); c.closePath(); }, 7, 1.4); for (const [x, y] of [[-25, -25], [-10, -32], [24, -24], [2, -20]]) oval(c, dark(k, 0.3), x, y, 3, 2, 0.3, 0, 0);
    c.save(); c.translate(back, 0); limb(c, '#5f7040', 9, [[8, -43], [44, -45]]); box(c, '#5f7040', 40, -51, 9, 12, 2, 2, 1.2); cel(c, light(k, 0.1), () => { c.moveTo(-20, -36); c.quadraticCurveTo(-20, -56, 0, -56); c.quadraticCurveTo(20, -55, 18, -36); c.closePath(); }, 5, 1.4); helmet(c, -2, -50, 13); c.restore();
    for (const x of [0 + back, 9 + back]) eye(c, x, -43, 3.4, 1, 0, '#d8311f', 1.6); line(c, INK, 2.4, [[-4 + back, -48], [4 + back, -46]]); line(c, INK, 2.4, [[7 + back, -46], [14 + back, -48]]); if (at === 1) { dot(c, '#ffe08a', 52, -46, 7); dot(c, '#ff8a2a', 57, -46, 4); }
    line(c, '#7a5a38', 2, [[-24, -38], [-27, -60]]); poly(c, '#d8311f', [[-27, -60], [-40, -56], [-27, -51]], 1, 0.8);
  },
  sani(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const g = '#b8d070'; legPair(c, p, anim === 'walk', { hip: 12, w: 4.4, len: 7, stride: 9, color: '#8aa84a', shoe: '#e8e0d0' }); c.save(); c.translate(0, -11); c.rotate(Math.sin(p) * 0.05);
    for (const [x, h, a] of [[-6, 50, -0.16], [6, 52, 0.14], [0, 56, 0]]) { c.save(); c.rotate(a); cel(c, g, () => { c.moveTo(x - 5, 0); c.lineTo(x - 4, -h + 12); c.lineTo(x + 4, -h + 12); c.lineTo(x + 5, 0); c.closePath(); }, 3, 1.2); line(c, '#8aa84a', 1.4, [[x, -6], [x, -h + 16]]); for (const [dx, dy, r] of [[-6, 6, 6], [5, 5, 6], [0, 0, 7]]) oval(c, '#4f9a3a', x + dx, -h + dy, r, r * 0.8, 0, 2, 1); c.restore(); }
    poly(c, '#f4f0e4', [[-12, 2], [12, 2], [9, -20], [-9, -20]], 3, 1.2); flat(c, '#d8311f', -2, -17, 5, 13); flat(c, '#d8311f', -6, -13, 13, 5); for (const x of [0, 8]) eye(c, x, -29, 3.4, 0.8, 0.4, '#3a7ad8', 1.6); line(c, INK, 1.8, [[1, -23], [8, -23]]); box(c, '#f4f0e4', -9, -41, 19, 6, 2, 1.4); flat(c, '#d8311f', -1, -40, 3, 5);
    c.save(); c.translate(11, -13); c.rotate(at === 0 ? -0.9 : at === 1 ? 0.2 : 0); limb(c, g, 4, [[-6, 0], [6, 1]]); box(c, '#e8f4f8', 6, -4, 15, 8, 2, 1.4); flat(c, '#ff5a7a', 8, -2, 8, 4); line(c, '#aab4c4', 2, [[21, 0], [29, 0]]); line(c, '#8a94a4', 3, [[4, -4], [4, 5]]); c.restore(); c.restore();
  },
  koloss(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const g = '#a8c878'; c.save(); c.scale(1.12, 1.12); legPair(c, p, anim === 'walk', { hip: 24, w: 15, len: 13, stride: 14, color: '#7a9a52', shoe: '#3a3440' });
    c.translate(0, -22 - Math.abs(Math.sin(p)) * 2.4); c.rotate([-0.12, 0.16, 0.05][at] ?? 0.02);
    const up = at === 0 ? -54 : at === 1 ? 10 : 0; limb(c, '#7a9a52', 13, [[-22, -40], [-38, -26 + up * 0.5], [-34, -6 + up]]); oval(c, g, -34, -4 + up, 11, 10, 0, 3, 1.4);
    cel(c, g, () => { c.moveTo(-28, 0); c.quadraticCurveTo(-44, -30, -24, -56); c.quadraticCurveTo(0, -70, 26, -56); c.quadraticCurveTo(44, -28, 28, 2); c.quadraticCurveTo(0, 12, -28, 0); c.closePath(); }, 10, 1.6); for (const x of [-20, 22]) { c.strokeStyle = '#d8e8b0'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, -52); c.quadraticCurveTo(x * 1.5, -26, x, 0); c.stroke(); }
    // Leaves out of the head, chains over the belly, and a very small tie.
    for (const [a, l] of [[-0.9, 26], [-0.3, 34], [0.35, 34], [0.95, 25]]) { c.save(); c.translate(0, -58); c.rotate(a); limb(c, '#8aa85a', 5, [[0, 0], [0, -l]]); oval(c, '#4f8a3a', 0, -l - 4, 8, 13, 0, 3, 1.2); c.restore(); } line(c, '#3a3440', 7, [[-32, -34], [30, -6]]); for (let k = 0; k < 7; k++) dot(c, '#c8b060', -28 + k * 9, -32 + k * 4.1, 2.4);
    for (const [x, r] of [[2, 6], [18, 5.4]]) eye(c, x, -44, r, 1.6, 0.6, '#d8311f', r * 0.46); line(c, INK, 4.4, [[-8, -54], [7, -49]]); line(c, INK, 4.4, [[13, -49], [27, -54]]); poly(c, '#3a0f1e', [[-6, -32], [26, -33], [22, at === 1 ? -14 : -21], [-1, at === 1 ? -13 : -20]], 1, 1.4); for (const x of [-2, 6, 14, 21]) poly(c, WHITE, [[x - 3, -32], [x + 3, -32], [x, -25]], 0, 0.8); poly(c, '#d8311f', [[6, -10], [12, -10], [14, 4], [9, 8], [4, 4]], 1.4, 1);
    limb(c, g, 14, [[24, -40], [42, -26 + up * 0.6], [40, -4 + up]]); oval(c, light(g, 0.08), 41, -1 + up, 12.4, 11, 0, 3, 1.4); for (const k of [-5, 1, 7]) line(c, '#5a7a3a', 1.8, [[36 + k, 2 + up], [37 + k, 8 + up]]); c.restore();
  },
};
export const ARMY_SIZE = { rosen: [76, 60, 36, 50], spargel: [104, 96, 40, 84], paprika: [108, 72, 54, 52], panzer: [120, 84, 52, 74], sani: [84, 92, 40, 80], koloss: [150, 160, 74, 146] };

/** A cube with an attitude. The later the evening, the more breadcrumbs. */
const block = (c, w, h, tone, crust = 0) => {
  const d = w * 0.24; poly(c, light(tone, 0.4), [[-w, -h], [-w + d, -h - d], [w + d, -h - d], [w, -h]], 1, 1.4); poly(c, dark(tone, 0.22), [[w, -h], [w + d, -h - d], [w + d, h - d], [w, h]], 1, 1.4); cel(c, tone, () => { c.roundRect(-w, -h, w * 2, h * 2, 3); }, w * 0.16, 1.4);
  for (let k = 0; k < 14; k++) dot(c, dark(tone, 0.16), -w * 0.9 + ((k * 37) % 100) * w * 0.018, -h * 0.86 + ((k * 61) % 100) * h * 0.0175, 1 + (k % 3) * 0.6); for (let k = 0; k < crust * 22; k++) { const e = k % 4; const q = ((k * 47) % 100) / 50 - 1; const [x, y] = e === 0 ? [q * w, -h + 2] : e === 1 ? [q * w, h - 3] : e === 2 ? [-w + 3, q * h] : [w - 3, q * h]; dot(c, k % 3 ? '#d8963a' : '#a8622a', x, y, 3 + (k % 3)); }
};
export const general = (titan) => ({
  head(c, mood) {
    const tone = titan ? ['#f0dcb0', '#ecc88a', '#e8a858'][mood] : ['#fbf5e4', '#f6e6c4', '#f0cc90'][mood]; c.save(); c.translate(-3, 6); block(c, 35, 33, tone, mood); c.restore();
    if (titan) { cel(c, '#5a6070', () => { c.moveTo(-47, -22); c.quadraticCurveTo(-44, -62, 2, -62); c.quadraticCurveTo(48, -62, 50, -22); c.closePath(); }, 9, 1.6); box(c, '#3c4252', -52, -25, 108, 8, 3, 2, 1.4); box(c, '#3c4252', -78, -26, 30, 8, 3, 2, 1.4); line(c, '#c8d2de', 3, [[-28, -44], [-10, -54]]); for (const s of [-1, 1]) poly(c, '#e8dcc0', [[s * 34, -46], [s * 58, -56], [s * 62, -82], [s * 48, -66], [s * 26, -56]], 3, 1.4); } else { poly(c, '#7c1620', [[-42, -34], [-50, -56], [0, -66], [52, -54], [42, -34]], 5, 1.5); box(c, '#23222a', -42, -37, 86, 8, 2, 2, 1.2); poly(c, '#23222a', [[2, -30], [50, -31], [58, -23], [8, -22]], 1.6, 1.2); box(c, '#fbf5e4', -7, -56, 13, 13, 1, 2, 1.2); line(c, '#ffc61a', 2.4, [[-38, -38], [40, -38]]); }
    for (const [x, r] of [[-15, 9], [15, 9]]) { dot(c, INK, x, -3, r + 1.6); dot(c, mood === 2 ? '#ffb060' : WHITE, x, -3, r); dot(c, titan ? '#d8311f' : '#4a7ad8', x + 2.6, -2, r * 0.48); dot(c, INK, x + 3, -2, r * 0.24); } line(c, INK, 5.4, [[-28, -18 - mood], [-6, -11 + mood]]); line(c, INK, 5.4, [[5, -11 + mood], [27, -18 - mood]]);
    if (!titan) { c.strokeStyle = '#ffc61a'; c.lineWidth = 2.6; c.beginPath(); c.arc(15, -3, 12.6, 0, 7); c.stroke(); line(c, '#ffc61a', 1.6, [[27, -1], [33, 14], [30, 28]]); }
    const o = [3, 8, 14][mood]; c.fillStyle = '#3a0c1a'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-19, 17); c.lineTo(20, 16); c.lineTo(17, 18 + o * 1.25); c.lineTo(-15, 19 + o * 1.25); c.closePath(); c.fill(); c.stroke(); for (let k = 0; k < 6; k++) flat(c, k === 1 ? '#ffc61a' : '#fff6e0', -16 + k * 6, 17, 5, 4); for (const s of [-1, 1]) poly(c, '#4a3a34', [[0, 11], [s * 13, 8], [s * 24, 12], [s * 27, 5], [s * 22, 17], [s * 11, 17]], 1.4, 1);
    if (mood) { line(c, '#c8a060', 2.6, [[-34, 8], [-26, 14], [-32, 22], [-24, 30]]); } if (mood === 2) for (const [x, y] of [[-30, -10], [24, 28], [-8, 34]]) { oval(c, '#ff7a1e', x, y, 5, 7, 0, 0, 0); oval(c, '#ffe08a', x, y + 2, 2.6, 4, 0, 0, 0); }
  },
  body(c) {
    const coat = titan ? '#5a6070' : '#7c1620'; cel(c, coat, () => { c.moveTo(-40, -44); c.quadraticCurveTo(-52, 0, -42, 40); c.lineTo(44, 40); c.quadraticCurveTo(54, 0, 42, -44); c.quadraticCurveTo(0, -54, -40, -44); c.closePath(); }, 11, 1.5);
    if (titan) { for (const y of [-26, -4, 18]) { line(c, '#2c3040', 2.6, [[-44, y], [46, y - 2]]); for (const x of [-34, -12, 12, 36]) dot(c, '#c8d2de', x, y + 7, 2.2); } box(c, '#fbf5e4', -13, -20, 27, 27, 2, 5, 1.6); for (const x of [-6, 5]) dot(c, INK, x, -8, 2.2); line(c, INK, 2, [[-6, 0], [7, 0]]); for (const s of [-1, 1]) oval(c, '#8a92a4', s * 42, -38, 15, 12, 0, 4, 1.4); } else {
      poly(c, '#fbf5e4', [[-9, -46], [12, -46], [2, -22]], 1.6, 1.2); poly(c, '#23222a', [[-2, -44], [6, -44], [8, -26], [2, -20], [-3, -26]], 1.4, 1); for (const y of [-14, 0, 14]) for (const x of [-10, 14]) dot(c, '#ffc61a', x, y, 3); for (const s of [-1, 1]) { box(c, '#ffc61a', s * 40 - 12, -46, 24, 8, 3, 2, 1.2); for (let k = 0; k < 5; k++) line(c, '#ffe27a', 2, [[s * 40 - 9 + k * 4.6, -38], [s * 40 - 9 + k * 4.6, -31]]); }
      // Medals for bravery, for taste, and for swimming.
      for (const [x, col] of [[-33, '#3a7ad8'], [-25, '#6cb934'], [25, '#ffb02e'], [33, '#fff6e0']]) { flat(c, col, x - 3, -24, 6, 9); dot(c, INK, x, -11, 5); dot(c, '#ffd85a', x, -11, 3.8); } box(c, '#23222a', -44, 23, 90, 9, 2, 2, 1.2); box(c, '#ffc61a', -8, 21, 18, 13, 2, 2, 1.2); }
  },
  fist(c) { box(c, titan ? '#5a6070' : '#7c1620', -13, 12, 27, 17, 4, 4, 1.4); c.save(); c.translate(-3, -3); block(c, 19, 17, titan ? '#8a92a4' : '#fbf5e4', titan ? 0 : 0.4); c.restore(); if (titan) for (const x of [-14, -4, 6]) poly(c, '#e8ecf4', [[x - 5, -16], [x + 5, -16], [x, -32]], 2, 1.2); else for (const x of [-10, -2, 6]) line(c, '#c8b898', 2, [[x, 2], [x, 11]]); },
  foot(c) { cel(c, titan ? '#3c4252' : '#23222a', () => { c.moveTo(-15, -24); c.lineTo(13, -24); c.lineTo(15, -10); c.quadraticCurveTo(32, -8, 32, 4); c.lineTo(-20, 4); c.closePath(); }, 5, 1.4); line(c, titan ? '#8a92a4' : '#8a7a88', 2.4, [[-12, -18], [11, -18]]); box(c, '#5a4a3a', -20, 1, 53, 4, 1, 1, 1); },
});
