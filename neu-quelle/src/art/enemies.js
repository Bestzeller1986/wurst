import { bake, cel, oval, box, poly, flat, dot, line, limb, joint, dark, light } from './bake.js';

const INK = '#1c1020';
const WHITE = '#fff6e0';
const eye = (c, x, y, r, px = 1, py = 0, iris = INK, pr = r * 0.5) => { dot(c, INK, x, y, r + 0.9); dot(c, WHITE, x, y, r); dot(c, iris, x + px, y + py, pr); };
const legPair = (c, p, moving, { hip, w, len, stride, color, shoe }) => {
  for (const [q, shade] of [[p + Math.PI, 0.3], [p, 0]]) {
    const foot = moving ? [Math.cos(q) * stride, -Math.max(0, Math.sin(q)) * 6] : [shade ? -5 : 5, 0];
    const from = [shade ? -3 : 3, -hip];
    const to = [foot[0], foot[1] - 3];
    limb(c, dark(color, shade), w, [from, joint(from, to, Math.max(len, Math.hypot(to[0] - from[0], to[1] - from[1]) / 2 + 0.2), 1), to]);
    oval(c, dark(shoe, shade), foot[0] + 2, foot[1] - 2.4, w * 0.9 + 1.5, 2.8, 0, 1);
  }
};

// anims: walk, attack (0 = getting ready, 1 = striking, 2 = after)
const PAINT = {
  gob(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1;
    legPair(c, p, anim === 'walk', { hip: 13, w: 4.4, len: 7, stride: 10, color: '#7d9a35', shoe: '#6b3d28' });
    c.save(); c.translate(0, -13 - Math.abs(Math.sin(p)) * 1.6); c.rotate([-0.25, 0.35, 0.1][at] ?? 0.1);
    poly(c, '#8a4a32', [[-9, 2], [-8, -13], [7, -13], [10, 2], [5, 6], [1, 2], [-4, 6]], 3);
    line(c, '#e0c080', 1.6, [[-8, -4], [9, -4]]);
    const reach = [-6, 15, 6][at] ?? 2;
    c.save(); c.translate(4 + reach, -8); c.rotate(at === 0 ? -0.35 : 0);
    line(c, dark('#8a96a8', 0.7), 4.4, [[-16, 0], [22, 0]]); line(c, '#aab4c4', 2.6, [[-16, 0], [22, 0]]);
    for (const y of [-4, 0, 4]) line(c, '#dfe5f0', 1.8, [[22, y], [31, y]]); line(c, '#aab4c4', 2.4, [[22, -4], [22, 4]]);
    c.restore();
    oval(c, '#9dbb42', 4 + reach * 0.8, -7, 3.6, 3.4, 0, 1);
    c.translate(1, -15); c.rotate(at === 1 ? -0.2 : 0);
    poly(c, '#9dbb42', [[-6, -8], [-22, -15], [-7, -1]], 1.5); poly(c, '#d98a7a', [[-8, -7], [-17, -12], [-8, -4]], 0, 0);
    cel(c, '#9dbb42', () => { c.moveTo(-9, -6); c.quadraticCurveTo(-7, -17, 3, -16); c.quadraticCurveTo(13, -14, 11, -4); c.quadraticCurveTo(7, 4, -3, 2); c.quadraticCurveTo(-9, 0, -9, -6); }, 3, 1);
    poly(c, '#b4d050', [[8, -9], [20, -5], [9, -2]], 1.4);
    eye(c, 1, -8, 3.2, 1.2, 0, '#c4322b', 1.4); eye(c, 8, -9, 2.6, 0.9, 0, '#c4322b', 1.2);
    line(c, INK, 1.8, [[-3, -13], [4, -10.6]]); line(c, INK, 1.8, [[6, -11.4], [11, -13]]);
    poly(c, '#4a0f1e', [[-3, -2], [8, -1.4], [4, 2 + (at === 1 ? 2 : 0)], [-1, 1]], 0, 0.8); poly(c, WHITE, [[0, -1.8], [2, -1.6], [1, 1]], 0, 0); poly(c, WHITE, [[4, -1.6], [6, -1.4], [5, 1]], 0, 0);
    // A colander for a helmet.
    cel(c, '#aab4c4', () => { c.moveTo(-10, -10); c.quadraticCurveTo(-8, -21, 2, -21); c.quadraticCurveTo(12, -20, 13, -11); c.closePath(); }, 3, 1);
    for (const [x, y] of [[-5, -13], [0, -13.4], [5, -13.4], [-2, -17], [3.4, -17.2]]) dot(c, '#3a404c', x, y, 0.9);
    c.restore();
  },
  kroete(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1;
    const puff = at === 0 ? 5 : 0;
    const hop = anim === 'walk' ? Math.max(0, Math.sin(p)) * 3 : 0;
    c.translate(0, -hop);
    for (const s of [-1, 1]) { oval(c, dark('#4f8a6a', s < 0 ? 0.3 : 0), s * 12 - 2, -8, 8, 7, s * 0.4, 2); oval(c, '#e0a03c', s * 14, -1.8 + hop * 0.4, 7, 2.6, 0, 1); }
    cel(c, '#5aa27c', () => { c.moveTo(-17, -6); c.quadraticCurveTo(-18, -26, 2, -27); c.quadraticCurveTo(20, -26, 19, -8); c.quadraticCurveTo(2, 1, -17, -6); }, 5, 1);
    for (const [x, y, r] of [[-11, -17, 2.2], [-6, -23, 1.8], [-13, -10, 1.6], [2, -24, 1.4]]) oval(c, '#8a5a9c', x, y, r, r, 0, 0.8);
    oval(c, '#e6d9a0', 9, -7 - puff * 0.4, 9 + puff, 6 + puff, 0, 3);
    oval(c, '#5aa27c', 2, -28, 6, 6, 0, 1.5); oval(c, '#5aa27c', 13, -27, 5, 5, 0, 1.5);
    eye(c, 3, -28.6, 3.8, 0.8, 0, '#7a1f5c', 1.7); eye(c, 14, -27.6, 3.2, 0.7, 0, '#7a1f5c', 1.4);
    if (at === 1) { oval(c, '#4a0f1e', 17, -16, 5, 5.4, 0, 0); dot(c, '#b8f03c', 18, -15, 2.6); } else line(c, INK, 1.6, [[2, -15], [12, -13.6], [20, -17]]);
    line(c, '#b8f03c', 1.6, [[17, -15], [17, -11]]);
  },
  brumm(c, anim, i, p) {
    const f = i % 2 ? 1 : -1;
    const at = anim === 'attack';
    c.translate(0, -16); c.rotate(at ? 0.7 : 0.08);
    c.globalAlpha = 0.75;
    for (const [x, a] of [[-4, -0.5], [3, 0.1]]) { c.save(); c.translate(x, -8); c.rotate(a + f * 0.35); dot(c, INK, 0, -9, 5.8, 11); dot(c, '#bfe8f4', 0, -9, 4.8, 10); line(c, '#fff', 1, [[0, -1], [-1, -16]]); c.restore(); }
    c.globalAlpha = 1;
    for (const x of [-5, 0, 5]) line(c, INK, 1.6, [[x, 5], [x - 3 + f, 12]]);
    oval(c, '#3f5a8a', -7, 0, 12, 9.5, 0.2, 4); for (const x of [-13, -8, -3]) line(c, '#7fb0d8', 1.6, [[x, -6], [x - 1, 5]]);
    oval(c, '#4c6ea8', 7, -3, 9, 8.4, 0, 3);
    oval(c, '#d8311f', 5, -7, 6, 6.4, 0, 2); oval(c, '#d8311f', 14, -6, 4.6, 5.4, 0, 1.5);
    dot(c, '#ff9a80', 3.6, -9, 1.7); dot(c, '#ff9a80', 13, -8, 1.3);
    poly(c, '#c9ccd6', [[11, 1], [24, 7], [10, 5]], 1);
    line(c, INK, 2.2, [[-1, -15], [8, -12]]); line(c, INK, 2.2, [[11, -11.6], [17, -14]]);
  },
  zwiebel(c, anim, i, p) {
    const at = anim === 'attack';
    const hot = at && i % 2;
    const w = Math.sin(p) * 2;
    legPair(c, p, true, { hip: 7, w: 2.6, len: 4.5, stride: 8, color: '#8a5a3a', shoe: '#5a2f4a' });
    c.translate(0, -7 - Math.abs(Math.sin(p)) * 2);
    const skin = hot ? '#ffe27a' : '#b0508f';
    const body = () => { c.moveTo(0, 3); c.bezierCurveTo(-19, 3, -19, -20, -4, -24); c.quadraticCurveTo(-1, -26, -2 + w, -31); c.lineTo(3 + w, -31); c.quadraticCurveTo(3, -26, 6, -24); c.bezierCurveTo(20, -19, 18, 3, 0, 3); };
    cel(c, skin, body, 4, 1);
    c.save(); c.beginPath(); body(); c.clip();
    for (const x of [-11, -5, 8, 13]) { c.strokeStyle = hot ? '#d8a02e' : '#83356a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -28); c.quadraticCurveTo(x * 1.5, -11, x * 0.3, 4); c.stroke(); }
    c.restore();
    line(c, '#e8d9a8', 1.8, [[0 + w, -31], [3 + w * 2, -36], [8 + w, -37]]);
    dot(c, '#ff8b2e', 8 + w, -37, 2.6); dot(c, '#fff0a0', 8 + w, -37, 1.3);
    eye(c, 0, -12, 4.2, 1, 0, INK, at ? 1 : 1.8); eye(c, 9, -12, 3.6, 0.8, 0, INK, at ? 0.9 : 1.6);
    line(c, INK, 1.8, [[-5, -18], [3, -15.4]]); line(c, INK, 1.8, [[6, -15.6], [13, -18]]);
    line(c, '#7fd8ff', 1.8, [[-1, -7], [-2, -2]]);
    box(c, WHITE, -1, -5.6, 11, 4, 1, 0.6); for (const x of [2, 4.6, 7.2]) line(c, INK, 0.8, [[x, -5.6], [x, -1.6]]);
  },
  deckel(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1;
    legPair(c, p, anim === 'walk', { hip: 14, w: 5.6, len: 7.5, stride: 8, color: '#5a6478', shoe: '#3a404c' });
    c.save(); c.translate(0, -14 - Math.abs(Math.sin(p)) * 1.2); c.rotate([-0.2, 0.25, 0][at] ?? 0);
    box(c, '#8a5a9c', -10, -19, 20, 23, 4, 4); line(c, '#5b2a6b', 3, [[-10, -3], [10, -3]]); dot(c, '#ffc61a', 3, -3, 2.2);
    c.translate(1, -20);
    oval(c, '#e8a878', 2, -7, 8, 8.4, 0, 2.5);
    cel(c, '#aab4c4', () => { c.moveTo(-10, -4); c.lineTo(-9, -15); c.quadraticCurveTo(1, -21, 12, -14); c.lineTo(12, -9); c.lineTo(1, -8); c.lineTo(0, -2); c.closePath(); }, 3, 1);
    flat(c, INK, 2, -8, 9, 3); dot(c, '#ff4b3a', 5, -6.6, 1.2); dot(c, '#ff4b3a', 9, -6.6, 1.2);
    poly(c, '#d8311f', [[-3, -17], [-14, -25], [-16, -14], [-8, -13]], 2);
    line(c, '#6b3d28', 3, [[3, 0], [10, 1]]);
    c.restore();
    // The pot lid is a shield as tall as the knight.
    c.save(); c.translate([10, 21, 17][at] ?? 15, -24);
    cel(c, '#c2ccd9', () => c.ellipse(0, 0, 6.5, 19, 0.06, 0, 7), 4, 1.2); line(c, '#f4f8ff', 1.8, [[-3, -12], [-3.4, 2]]); oval(c, '#3a404c', 5, 0, 3.4, 5, 0, 1); dot(c, '#8d96a8', -1, 11, 1.2); dot(c, '#8d96a8', -1, -14, 1.2);
    c.restore();
  },
  keiler(c, anim, i, p) {
    const run = anim === 'attack';
    const q = run ? p * 1.0 : p;
    const s = run ? 13 : 7;
    for (const [x, o, shade] of [[-17, 0, 0.35], [15, 1.6, 0.35], [-22, 3.1, 0], [11, 4.7, 0]]) {
      const f = [x + Math.cos(q + o) * s, -Math.max(0, Math.sin(q + o)) * 6];
      limb(c, dark('#6b4638', shade), 6.4, [[x, -17], [(x + f[0]) / 2 + 2, -9], [f[0], f[1] - 3]]); box(c, dark('#2f2026', shade), f[0] - 4, f[1] - 4, 8, 4, 1, 1);
    }
    c.translate(0, -Math.abs(Math.sin(q)) * (run ? 3 : 1.2));
    line(c, '#6b4638', 2.4, [[-33, -29], [-39, -34], [-36, -39]]);
    cel(c, '#855a45', () => { c.moveTo(-34, -20); c.bezierCurveTo(-37, -44, -10, -47, 8, -45); c.bezierCurveTo(28, -42, 30, -14, 18, -11); c.bezierCurveTo(-4, -6, -30, -8, -34, -20); }, 7, 1);
    for (let k = 0; k < 9; k++) poly(c, k % 2 ? '#3a262c' : '#54363a', [[-28 + k * 5, -40 - Math.sin(k * 0.4) * 5], [-31 + k * 5, -52 - (k % 3) * 2.4], [-22 + k * 5, -42 - Math.sin(k * 0.4) * 5]], 1);
    c.save(); c.translate(17, -29); c.rotate(run ? 0.35 : 0.05 + Math.sin(p) * 0.05);
    poly(c, '#6b4638', [[-6, -12], [-12, -24], [2, -15]], 1.5);
    cel(c, '#96694f', () => { c.moveTo(-12, -12); c.quadraticCurveTo(2, -18, 11, -9); c.lineTo(25, -3); c.lineTo(25, 8); c.lineTo(8, 11); c.quadraticCurveTo(-12, 12, -12, -12); }, 4, 1);
    oval(c, '#d98a7a', 25, 2.4, 4, 6, 0, 1.5); dot(c, INK, 25.6, 0.4, 1); dot(c, INK, 25.6, 4.4, 1);
    cel(c, '#fff0c8', () => { c.moveTo(14, 8); c.quadraticCurveTo(24, 10, 23, -5); c.quadraticCurveTo(17, 1, 11, 3); c.closePath(); }, 1.4, 1);
    eye(c, 6, -6, 3, 1, 0, '#ff4b3a', 1.4); line(c, INK, 2.6, [[0, -12], [10, -8]]);
    line(c, '#ffc61a', 2, [[24, 8], [27, 13], [30, 8]]);
    c.restore();
    poly(c, '#d8311f', [[2, -44], [14, -43], [12, -13], [4, -12]], 2); flat(c, WHITE, 5, -33, 6, 9); line(c, INK, 1.4, [[7, -31], [7, -26]]);
  },
  pflanze(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1;
    const sway = Math.sin(p) * 4;
    const head = [[-8, -26], [24, -34], [8, -36]][at] ?? [sway, -40];
    for (const s of [-1, 1]) for (const k of [0, 1]) { c.save(); c.scale(s, 1); cel(c, k ? '#3f8a4a' : '#2f6e44', () => { c.moveTo(0, -2); c.quadraticCurveTo(12, -18 + k * 8, 25 - k * 3, -8 + k * 6); c.quadraticCurveTo(14, -4, 0, 0); }, 2, 1); c.restore(); }
    limb(c, '#5aa24a', 5.4, [[0, 0], [-6 - sway * 0.4, -14], [head[0] * 0.4, -25], [head[0], head[1] + 4]]);
    c.save(); c.translate(head[0], head[1]); c.rotate(at === 1 ? 0.1 : at === 0 ? -0.5 : -0.1);
    const open = at === 0 ? 0.75 : at === 1 ? 0.12 : 0.35 + Math.sin(p) * 0.1;
    for (const s of [1, -1]) {
      c.save(); c.rotate(s * open);
      cel(c, s > 0 ? '#c23a6b' : '#e0527f', () => { c.moveTo(-9, 0); c.quadraticCurveTo(-6, s * 15, 10, s * 13); c.quadraticCurveTo(23, s * 9, 24, 0); c.closePath(); }, 3, 1);
      for (let k = 0; k < 5; k++) poly(c, WHITE, [[2 + k * 4.4, 0], [6 + k * 4.4, 0], [4 + k * 4.4, -s * 5]], 0, 0.7);
      for (const [x, y] of [[1, 7], [9, 9], [15, 5]]) dot(c, '#ffb3c8', x, s * y, 1.3);
      c.restore();
    }
    for (let k = 0; k < 5; k++) { const a = 2 + k * 0.55; poly(c, '#ffc61a', [[-8, -2], [-8 + Math.cos(a) * 14, Math.sin(a) * 14], [-8, 3]], 1); }
    c.restore();
  },
  pilz(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1;
    const sq = at === 0 ? 0.75 : at === 1 ? 1.15 : 1 + Math.sin(p) * 0.03;
    c.scale(1 / Math.sqrt(sq), sq);
    cel(c, '#e6d9b0', () => { c.moveTo(-9, 0); c.quadraticCurveTo(-6, -12, -8, -20); c.lineTo(8, -20); c.quadraticCurveTo(7, -10, 10, 0); c.closePath(); }, 3, 1);
    cel(c, '#7a4fb0', () => { c.moveTo(-23, -17); c.quadraticCurveTo(-20, -40, 1, -40); c.quadraticCurveTo(22, -40, 24, -17); c.quadraticCurveTo(1, -10, -23, -17); }, 6, 1);
    for (const [x, y, r] of [[-12, -26, 4], [2, -33, 4.6], [14, -25, 3.6], [-2, -21, 2.4]]) dot(c, '#7ef0c0', x, y, r, r * 0.8);
    if (at < 0) { line(c, INK, 1.6, [[-4, -10], [0, -9]]); line(c, INK, 1.6, [[4, -9], [8, -10]]); dot(c, INK, 3, -4, 1.4); } else { eye(c, -1, -10, 3, 0.8); eye(c, 6, -10, 2.8, 0.8); oval(c, '#4a0f1e', 3, -3.4, 4, 2.6, 0, 0); }
  },
  moskito(c, anim, i, p) {
    const at = anim === 'attack'; const f = i % 2 ? 1 : -1;
    c.translate(0, -13); c.rotate(at ? 0.12 : -0.06);
    c.globalAlpha = 0.78; for (const s of [-0.5, 0.25]) { c.save(); c.translate(-3, -8); c.rotate(-1.4 + s + f * 0.38); oval(c, '#e6f4ff', 11, 0, 13, 4.4, 0, 1, 0.7); c.restore(); } c.globalAlpha = 1;
    for (const x of [-7, -1, 5]) line(c, '#3a2458', 1.6, [[x, 2], [x - 4, 9], [x - 7, 15]]);
    c.save(); c.rotate(0.5); oval(c, '#8a5ac8', -12, 6, 12, 6, 0, 2.4); for (const x of [-18, -12, -6]) line(c, '#4a2c7a', 2, [[x, 1.4], [x, 10.6]]); oval(c, '#ff5a6a', -14, 8, 5, 3, 0, 1, 0); c.restore();
    oval(c, '#7a4ab8', 0, -2, 8, 7, 0, 2); oval(c, '#9a6ad8', 9, -5, 7, 6.4, 0, 1.8);
    // A revolver where others have a nose.
    box(c, '#8a96a8', 13, -5, 15, 4, 1, 1.2); oval(c, '#aab4c4', 16, -2.4, 4, 3.6, 0, 1.2); if (at && i === 1) dot(c, '#ffe27a', 31, -3, 4);
    eye(c, 8, -9, 4, 1.2, 0.4, '#d8311f', 1.8); eye(c, 13, -9, 3, 0.9, 0.4, '#d8311f', 1.4); line(c, INK, 2, [[3, -14], [10, -11.6]]); line(c, INK, 2, [[11, -11.6], [17, -13.6]]);
    poly(c, '#c98a4a', [[-1, -12], [18, -14], [14, -17], [11, -21], [5, -20], [3, -16]], 1.6);
  },
  kuerbis(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const squash = at === 0 ? 4 : at === 1 ? -3 : Math.abs(Math.sin(p)) * 1.4;
    legPair(c, p, anim === 'walk', { hip: 10, w: 5, len: 6, stride: 7, color: '#4a7a30', shoe: '#5a3a26' });
    c.translate(0, -24 + squash);
    // The mortar on the back.
    c.save(); c.translate(-5, -16); c.rotate(at === 1 ? -0.1 : 0.12); box(c, '#5a6478', -8, -15, 17, 20, 2, 3); box(c, '#7a8698', -10, -18, 21, 6, 2, 1.6); if (at === 0) oval(c, '#f08a2a', 0, -19, 6, 5, 0, 1.6); c.restore();
    for (const [x, w] of [[-12, 9], [12, 9], [-5, 10], [6, 10]]) oval(c, x > 9 || x < -9 ? '#d86a1c' : '#f08a2a', x, 0, w, 15 - squash * 0.5, 0, 3); oval(c, '#f79a3a', 1, 0, 8, 15.4 - squash * 0.5, 0, 2.4);
    line(c, '#4a7a30', 4, [[1, -14], [2, -19], [7, -21]]);
    for (const [x, y] of [[-3, -4], [10, -5]]) { poly(c, INK, [[x - 5, y + 3], [x, y - 5], [x + 5, y + 3]], 0, 0); dot(c, '#ffe27a', x + 0.6, y + 0.8, 2); }
    poly(c, INK, [[-8, 5], [-3, 7], [0, 4.6], [4, 7.4], [8, 4.6], [12, 7], [16, 4], [12, 11], [4, 13], [-4, 11]], 0, 0); poly(c, '#ff8a1e', [[-3, 9], [4, 10], [11, 8.6], [4, 12]], 0, 0);
    oval(c, '#4a7a30', 17, 5, 4, 4, 0, 1.2);
  },
  banane(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1;
    legPair(c, p, anim === 'walk', { hip: 12, w: 4, len: 7, stride: 9, color: '#c89a20', shoe: '#5a3a26' });
    c.save(); c.translate(0, -12 - Math.abs(Math.sin(p)) * 1.5); c.rotate([-0.22, 0.2, 0.05][at] ?? 0.02);
    cel(c, '#ffd83a', () => { c.moveTo(-7, 4); c.quadraticCurveTo(-15, -14, -4, -34); c.lineTo(2, -36); c.quadraticCurveTo(12, -18, 9, 2); c.quadraticCurveTo(2, 8, -7, 4); }, 4, 1.2);
    line(c, '#d8a020', 1.6, [[-6, 1], [-8, -14], [-2, -30]]); box(c, '#6a4a26', -5, -40, 6, 6, 1, 1.4);
    // Mask and hat: a bandit.
    poly(c, '#d8311f', [[-10, -11], [10, -11], [8, -1], [2, 3], [-7, -1]], 2.4); for (const [x, y] of [[-5, -7], [1, -5], [5, -8]]) dot(c, WHITE, x, y, 1.1);
    eye(c, 1, -17, 3.6, 1.3, 0.3, INK, 1.6); eye(c, 8, -17, 3, 1, 0.3, INK, 1.4); line(c, INK, 2, [[-3, -22], [4, -19.6]]); line(c, INK, 2, [[6, -20], [12, -22.4]]);
    const hand = [[-14, -20], [18, -12], [12, -4]][at] ?? [9, -3]; limb(c, '#ffd83a', 4, [[3, -8], joint([3, -8], hand, 12, 1), hand]);
    if (at !== 1) { c.translate(hand[0], hand[1]); poly(c, '#fff0a0', [[-2, 2], [-8, -6], [-3, -4], [0, -10], [3, -4], [9, -6], [3, 2]], 1.6); }
    c.restore();
  },
  kokos(c, anim, i, p) {
    if (anim === 'attack' && i === 1) { c.translate(0, -17); c.rotate(p); oval(c, '#7a4a2a', 0, 0, 17, 17, 0, 4); for (const a of [0, 1.3, 2.6, 3.9, 5.2]) line(c, '#b07a48', 1.8, [[Math.cos(a) * 5, Math.sin(a) * 5], [Math.cos(a + 0.5) * 14, Math.sin(a + 0.5) * 14]]); for (const [x, y] of [[-4, -4], [4, -4], [0, 3]]) dot(c, INK, x, y, 2.2); return; }
    const at = anim === 'attack' ? i : -1;
    legPair(c, p, anim === 'walk', { hip: 7, w: 4.4, len: 4, stride: 6, color: '#7a4a2a', shoe: '#4a2c1c' });
    c.save(); c.translate(0, -20 + (at === 0 ? 3 : -Math.abs(Math.sin(p)) * 1.4)); c.rotate(at === 2 ? 0.16 : at === 0 ? -0.2 : 0);
    oval(c, '#7a4a2a', 0, 0, 17, 16, 0, 4); for (const [a, b] of [[-13, -9], [-15, 2], [-10, 9]]) line(c, '#b07a48', 1.8, [[a, b], [a + 6, b - 2]]);
    for (const x of [-5, 0, 5]) line(c, '#5a3620', 2.2, [[x * 0.6, -14], [x * 1.4, -22]]);
    if (at === 2) for (const x of [2, 10]) { line(c, WHITE, 1.8, [[x - 3, -6], [x + 3, 0]]); line(c, WHITE, 1.8, [[x + 3, -6], [x - 3, 0]]); } else { eye(c, 2, -3, 4, 1.3, 0.4, '#c4322b', 1.8); eye(c, 10, -3, 3.4, 1.1, 0.4, '#c4322b', 1.6); line(c, INK, 2.4, [[-4, -9], [5, -6]]); line(c, INK, 2.4, [[8, -6], [15, -9]]); }
    poly(c, '#4a0f1e', [[0, 5], [12, 4], [10, 10], [3, 10]], 0, 1); poly(c, WHITE, [[2, 5], [5, 5], [4, 8]], 0, 0); poly(c, WHITE, [[7, 5], [10, 5], [9, 7.6]], 0, 0);
    c.restore();
  },
  moehre(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1;
    if (at === 0 || at === -1) { // Only the greens look out of the ground.
      for (const [a, l] of [[-0.6, 13], [-0.15, 18], [0.3, 16], [0.75, 11]]) line(c, a > 0 ? '#5aa832' : '#8fce3a', 3.4, [[0, 1], [Math.sin(a + Math.sin(p) * 0.1) * l * 0.6, -l * 0.6], [Math.sin(a) * l * 1.2, -l]]);
      poly(c, '#6a5048', [[-15, 2], [-9, -4], [-2, -6], [5, -5], [11, -2], [16, 2]], 3); return;
    }
    c.save(); c.translate(0, at === 1 ? -4 : -2); if (at === 2) c.rotate(Math.sin(p) * 0.05);
    for (const [a, l] of [[-0.6, 12], [-0.1, 17], [0.4, 13]]) line(c, '#6cb934', 3.4, [[0, -38], [Math.sin(a) * l * 0.6, -38 - l * 0.6], [Math.sin(a) * l * 1.2, -38 - l]]);
    // Upside down she is a drill, the right way up she is angry.
    cel(c, '#f0802a', () => { c.moveTo(-11, -34); c.quadraticCurveTo(0, -42, 11, -34); c.quadraticCurveTo(10, -14, 1, 3); c.quadraticCurveTo(-9, -14, -11, -34); }, 4, 1.2);
    for (const y of [-26, -18, -10]) line(c, '#b85414', 1.6, [[-8 - (y + 10) * 0.12, y], [-1, y + 2]]);
    if (at === 2) { for (const x of [-3, 5]) { line(c, INK, 1.8, [[x - 2.5, -32], [x + 2.5, -27]]); line(c, INK, 1.8, [[x + 2.5, -32], [x - 2.5, -27]]); } oval(c, '#4a0f1e', 2, -21, 3, 2.4, 0, 0, 0); } else { eye(c, -2, -30, 3.6, 1, 0.4, '#c4322b', 1.6); eye(c, 6, -30, 3, 0.8, 0.4, '#c4322b', 1.4); line(c, INK, 2.2, [[-7, -36], [1, -32]]); line(c, INK, 2.2, [[4, -32], [10, -35]]); poly(c, '#4a0f1e', [[-4, -24], [8, -24], [3, -17]], 0, 1); poly(c, WHITE, [[-2, -24], [1, -24], [0, -21]], 0, 0); }
    for (const s of [-1, 1]) { limb(c, '#f0802a', 4, [[s * 8, -26], [s * 14, -22 + (at === 1 ? -8 : 4)], [s * 17, -18 + (at === 1 ? -14 : 6)]]); }
    c.restore();
  },
  knobi(c, anim, i, p) {
    const at = anim === 'attack' && i === 1; const f = i % 2 ? 1 : -1;
    c.translate(0, -13);
    for (const s of [-1, 1]) poly(c, s < 0 ? '#4a2f6a' : '#5f3f86', at ? [[s * 6, -4], [s * 20, -16], [s * 29, -6], [s * 21, -5], [s * 16, 2], [s * 11, 0], [s * 5, 5]] : [[s * 6, -4], [s * 17, -12 * f - 2], [s * 27, -14 * f], [s * 23, -4 * f + 3], [s * 17, 2], [s * 11, 3], [s * 5, 5]], 2.6);
    for (const [x, w] of [[-5, 6], [5, 6], [0, 6.5]]) oval(c, x ? '#e4d8e8' : '#fff6f0', x, 1, w, 10, 0, 3); poly(c, '#d8c8a0', [[-3, -8], [-1, -16], [2, -17], [4, -8]], 1.6);
    line(c, '#c49ad0', 1.4, [[-6, -5], [-6, 6]]); eye(c, -2, -1, 3.4, 0.8, 0.4, '#d8311f', 1.6); eye(c, 6, -1, 3, 0.7, 0.4, '#d8311f', 1.4); line(c, INK, 2, [[-7, -6], [1, -3.4]]); line(c, INK, 2, [[4, -3.4], [10, -6]]);
    poly(c, '#4a0f1e', [[-3, 4], [7, 4], [5, 7], [-1, 7]], 0, 0.8); poly(c, WHITE, [[-2, 4], [0, 4], [-1, 9]], 0, 0); poly(c, WHITE, [[4, 4], [6, 4], [5, 9]], 0, 0);
    poly(c, '#d8311f', [[-6, 9], [0, 11], [-5, 14]], 1); poly(c, '#d8311f', [[6, 9], [0, 11], [6, 14]], 1);
  },
  drohne(c, anim, i, p) {
    const at = anim === 'attack'; const f = i % 2 ? 1 : -1;
    c.translate(0, -12);
    for (const s of [-1, 1]) { line(c, '#4a5a62', 3, [[s * 8, -4], [s * 21, -9]]); box(c, '#6a7f84', s * 21 - 2.5, -13, 5, 7, 1, 1); c.globalAlpha = 0.7; dot(c, '#dff4f4', s * 21, -14, f * s > 0 ? 13 : 7, 1.7); c.globalAlpha = 1; }
    // A tin can that has learned to fly.
    box(c, '#c8d2d8', -12, -10, 24, 19, 3, 4); box(c, '#d8311f', -12, -4, 24, 10, 0, 2); line(c, '#8a9aa2', 1.4, [[-11, -7], [11, -7]]);
    oval(c, '#1c2a34', 2, 0, 8, 6.4, 0, 0, 1); dot(c, at ? '#ff5a3a' : '#ffd23a', 4, 0, 4); dot(c, INK, 5, 0, 1.8); dot(c, WHITE, 3, -1.8, 1.2);
    line(c, INK, 2.6, [[-6, -8], [10, -4]]);
    if (!at || i === 0) { box(c, '#8aa0a2', -7, 9, 14, 3, 1, 1); box(c, '#e0a03c', -5, 11, 10, 9, 1, 2); line(c, '#8a4a1e', 1.4, [[-5, 15], [5, 15]]); } else for (const s of [-1, 1]) line(c, '#8aa0a2', 2.4, [[s * 4, 9], [s * 9, 15]]);
  },
  kaffee(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const j = at === 0 ? (i % 2 ? 1 : -1) : 0;
    for (const x of [-12, 8]) box(c, '#23222a', x, -4, 6, 5, 1, 1);
    c.translate(j, 0); box(c, '#8a2f2a', -17, -52, 34, 49, 4, 6); box(c, '#c4483a', -17, -52, 34, 14, 4, 3); box(c, '#2a2630', -11, -25, 26, 17, 2, 0, 1);
    // The pot, always too full.
    cel(c, '#d8f0f0', () => { c.moveTo(-4, -20); c.lineTo(12, -20); c.lineTo(14, -9); c.lineTo(-6, -9); c.closePath(); }, 2, 1); poly(c, '#6a3a1e', [[-4, -16], [12, -16], [13.4, -10], [-5.4, -10]], 1.4, 0.6);
    limb(c, '#8aa0a2', 5, [[13, -36], [20, -37 - (at === 1 ? 3 : 0)], [23, -33 - (at === 1 ? 6 : 0)]]); if (at === 1) oval(c, '#8a5430', 26, -40, 5, 4, 0, 1);
    eye(c, 0, -37, 4.4, 1.4, 0.3, '#d8311f', 2); eye(c, 9, -37, 3.8, 1.2, 0.3, '#d8311f', 1.8); line(c, INK, 2.8, [[-6, -44], [3, -40.6]]); line(c, INK, 2.8, [[6, -40.6], [14, -44]]);
    poly(c, INK, [[-3, -30], [12, -30], [9, -27], [0, -27]], 0, 0);
    box(c, '#ffd23a', -14, -49, 5, 5, 1, 1); box(c, '#7ad82e', -14, -42, 5, 5, 1, 1);
    box(c, '#5a6a70', -13, -59, 9, 8, 1, 2); if (at === 0) for (const [x, y, r] of [[-9, -64, 5], [-4, -70, 6], [-12, -72, 4]]) dot(c, '#e8e4dc', x, y, r);
    oval(c, '#e8dcc0', 6, -56, 7, 4.6, 0, 1.6); line(c, '#e8dcc0', 2.4, [[13, -58], [16, -56], [12, -54]]);
  },
  mixer(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const spin = at > 0; const lean = at === 0 ? -0.2 : spin ? 0.16 : 0.04;
    legPair(c, p, anim === 'walk', { hip: 9, w: 5, len: 5.6, stride: 8, color: '#4a5a62', shoe: '#c4483a' });
    c.save(); c.translate(0, -9); c.rotate(lean);
    box(c, '#e8e0cc', -14, -13, 28, 14, 5, 3); box(c, '#3f8f9a', -14, -8, 28, 5, 0, 1); dot(c, '#d8311f', 8, -10, 2);
    cel(c, '#f2ead6', () => { c.moveTo(-14, -12); c.lineTo(-14, -30); c.quadraticCurveTo(-13, -41, 2, -41); c.lineTo(20, -39); c.quadraticCurveTo(25, -31, 18, -26); c.lineTo(-2, -26); c.lineTo(-3, -12); c.closePath(); }, 5, 1);
    eye(c, 4, -33, 4, 1.2, 0.2, '#d8311f', 1.8); eye(c, 12, -33, 3.4, 1, 0.2, '#d8311f', 1.6); line(c, INK, 2.6, [[-2, -39], [7, -36]]); line(c, INK, 2.6, [[9, -36], [17, -38]]);
    // A red headband, because of course.
    poly(c, '#d8311f', [[-14, -33], [-1, -37], [-1, -34], [-14, -29]], 1); poly(c, '#d8311f', [[-14, -32], [-24, -36], [-21, -30], [-26, -26], [-14, -29]], 1.4);
    c.save(); c.translate(11, -26); if (spin) { c.globalAlpha = 0.85; for (const s of [-1, 1]) { const w = i === 1 ? 15 : 8; oval(c, '#c8d2d8', s * 3, 14, w, 11, 0, 3, 1); } dot(c, '#fff', i === 1 ? -8 : 6, 9, 3, 6); c.globalAlpha = 1; } else for (const s of [-4, 0, 4]) line(c, s ? '#9aa8ac' : '#dfe8ea', 2, [[0, 0], [s * 1.7, 9], [s * 1.5, 18], [0, 23]]); c.restore();
    c.restore(); line(c, '#23222a', 2.4, [[-12, -14], [-20, -9], [-24, -3], [-31, -1]]); for (const y of [-3, 1]) line(c, '#c8d2d8', 1.6, [[-31, y - 1], [-36, y - 1]]);
  },
  eis(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const h = anim === 'walk' ? Math.abs(Math.sin(p)) * 3 : 0;
    box(c, '#e0b070', -3, -12 - h, 6, 13, 2, 1.6); c.translate(0, -10 - h); c.rotate(at === 0 ? -0.22 : at === 1 ? 0.24 : Math.sin(p) * 0.06);
    cel(c, '#ff7ab0', () => { c.moveTo(-13, 0); c.lineTo(-13, -28); c.quadraticCurveTo(-12, -41, 0, -41); c.quadraticCurveTo(12, -41, 13, -28); c.lineTo(13, 0); c.closePath(); }, 5, 1.2);
    poly(c, '#6a3a24', [[-13, -26], [-13, -31], [-9, -39], [0, -42], [9, -39], [13, -31], [13, -23], [8, -27], [3, -22], [-3, -27], [-8, -22]], 2.6); for (const [x, y, q] of [[-7, -33, '#ffd23a'], [1, -36, '#8fe0ff'], [7, -31, '#fff']]) box(c, q, x, y, 4, 1.8, 0.6, 0, 0);
    if (at !== 1) for (const [x, y, w] of [[-9, 1, 3], [6, 2, 2.4]]) oval(c, '#ff9ac4', x, y, w, 4, 0, 1);
    eye(c, 1, -16, 4, 1.3, 0.2, '#2a78b4', 1.9); eye(c, 9, -16, 3.4, 1.1, 0.2, '#2a78b4', 1.6); line(c, INK, 2.6, [[-5, -22], [4, -18.6]]); line(c, INK, 2.6, [[6, -18.6], [13, -21]]);
    poly(c, '#5a1030', [[-3, -9], [11, -9], [8, -4], [0, -4]], 0, 1); poly(c, WHITE, [[0, -9], [3, -9], [1.5, -6]], 0, 0); poly(c, WHITE, [[6, -9], [9, -9], [7.5, -6]], 0, 0);
    limb(c, '#ff9ac4', 4, [[8, -8], [at === 1 ? 20 : 15, at === 0 ? -20 : -8]]); if (at !== 1) poly(c, '#bfe8ff', at === 0 ? [[13, -20], [19, -34], [20, -19]] : [[14, -6], [27, -10], [15, -11]], 1);
  },
  toast(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const s = at === 0 ? 3 : 0;
    legPair(c, p, anim === 'walk', { hip: 8, w: 4.6, len: 5, stride: 7, color: '#5a6478', shoe: '#8a2f2a' }); c.translate(0, -7 + s);
    if (at !== 1) for (const x of [-8, 2]) { box(c, '#b8742e', x, -36 + s * 2, 11, 12, 3, 1.6); box(c, '#ffdc98', x + 2, -34 + s * 2, 7, 9, 2, 1); }
    box(c, '#c2cede', -17, -27, 34, 26, 7, 5); box(c, INK, -13, -28, 26, 3, 1, 0, 0); if (at === 0) flat(c, '#ff6a2e', -12, -27, 24, 1.6); box(c, '#d8311f', -17, -8, 34, 5, 1, 1.4); box(c, '#3a3a50', -21, -20 + s, 5, 7, 1, 1.4);
    // A bandana and very little patience.
    poly(c, '#23222a', [[-17, -21], [17, -21], [17, -25], [-17, -25]], 1); poly(c, '#23222a', [[-16, -23], [-26, -27], [-23, -21], [-27, -17]], 1);
    eye(c, 3, -15, 4, 1.3, 0.2, '#d8311f', 1.8); eye(c, 11, -15, 3.4, 1.1, 0.2, '#d8311f', 1.6); line(c, INK, 2.6, [[-3, -20], [6, -17]]); line(c, INK, 2.6, [[8, -17], [15, -20]]); line(c, INK, 2, [[0, -8.6], [12, -8.6]]);
  },
  ratte(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const run = Math.sin(p) * 3; c.rotate(at === 1 ? -0.2 : 0);
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-14, -8); c.quadraticCurveTo(-28, -4 + run, -35, -15); c.stroke(); c.strokeStyle = '#d8a0a8'; c.lineWidth = 2.4; c.stroke();
    for (const [x, k] of [[-10, run], [-5, -run], [8, run], [12, -run]]) line(c, '#d8a0a8', 3, [[x, -5], [x + k + (at === 1 ? 5 : 0), 0]]);
    cel(c, '#8a7a8a', () => { c.moveTo(-17, -5); c.quadraticCurveTo(-18, -21, -2, -21); c.quadraticCurveTo(14, -20, 27, -8); c.quadraticCurveTo(16, 0, -17, -5); }, 4, 1.2);
    oval(c, '#d8a0a8', 6, -20, 5.4, 6, 0.2, 1.4); oval(c, '#8a7a8a', 1, -20, 4.4, 5, 0, 1.2); dot(c, '#ff9ab0', 27, -8, 2.4);
    eye(c, 13, -13, 3.2, 0.9, 0.2, '#d8311f', 1.5); line(c, INK, 2.2, [[7, -18], [16, -15]]);
    poly(c, at === 1 ? '#4a0f1e' : WHITE, at === 1 ? [[13, -6], [25, -6], [17, 1]] : [[20, -5], [24, -5], [22, -1]], 0, 0.8); if (at === 1) poly(c, WHITE, [[19, -6], [23, -6], [21, -2]], 0, 0);
    // One tooth, one eye patch strap, no regrets.
    poly(c, '#d8311f', [[-6, -20], [3, -21], [2, -12], [-7, -11]], 1.2);
  },
  zombie(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; if (at === 2) { c.translate(4, -9); c.rotate(-1.45); c.translate(0, 20); }
    legPair(c, p, anim === 'walk', { hip: 11, w: 4.6, len: 6, stride: 8, color: '#4a5478', shoe: '#6b4a3a' });
    c.translate(0, -10); c.rotate([-0.2, 0.3, 0][at] ?? 0.08 + Math.sin(p) * 0.06);
    cel(c, '#7a9a4a', () => { c.moveTo(-11, 0); c.quadraticCurveTo(-15, -20, -8, -36); c.quadraticCurveTo(1, -44, 9, -35); c.quadraticCurveTo(14, -18, 10, 0); c.closePath(); }, 5, 1.2);
    for (const [x, y] of [[-7, -30], [-9, -18], [-5, -38], [5, -39], [-10, -8]]) dot(c, '#b0c868', x, y, 1.5);
    poly(c, '#8a4a5a', [[-13, -1], [-12, -14], [12, -14], [11, -2], [7, 3], [3, -2], [-3, 3], [-8, -1]], 2.4); line(c, '#d8b0a0', 1.4, [[-2, -13], [-1, -3]]); poly(c, '#f0e0c0', [[3, -14], [8, -14], [6, -8]], 0, 0.6);
    dot(c, INK, -1, -28, 5); dot(c, '#fff2a0', -1, -28, 4); dot(c, '#d8311f', at === 2 ? -2 : 0.6, -27.4, 1.6);
    // The other eye hangs by a thread.
    dot(c, INK, 8, -28, 3.6); line(c, '#e08a8a', 1.6, [[8, -28], [11, -22 + Math.sin(p)]]); dot(c, INK, 11.5, -20 + Math.sin(p), 3.6); dot(c, '#fff2a0', 11.5, -20 + Math.sin(p), 2.7); dot(c, INK, 12.4, -20 + Math.sin(p), 1.1);
    poly(c, '#3a0f1e', at === 1 ? [[-1, -20], [10, -19], [8, -13], [1, -13]] : [[0, -19], [9, -19], [7, -16], [2, -16]], 0, 1); poly(c, WHITE, [[2, -19], [5, -19], [3.5, -17]], 0, 0);
    const lift = at === 0 ? -9 : at === 1 ? 2 : Math.sin(p) * 2; for (const [y, col] of [[-11, dark('#7a9a4a', 0.25)], [-7, '#7a9a4a']]) { limb(c, col, 4.4, [[4, y], [13, y - 3 + lift * 0.5], [at === 0 ? 15 : 23, y - 4 + lift]]); for (const k of [-2, 0.5, 3]) line(c, '#e8e0b0', 1.4, [[at === 0 ? 16 : 24, y - 4 + lift + k], [at === 0 ? 19 : 28, y - 4 + lift + k]]); }
  },
  geist(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const w = Math.sin(p) * 2; c.translate(0, -2); c.rotate([-0.16, 0.24][at] ?? 0);
    cel(c, '#dcecfc', () => { c.moveTo(-14, -26); c.lineTo(-15, -4); c.quadraticCurveTo(-12, 4 + w, -9, -2); c.quadraticCurveTo(-5, 6 - w, -1, -2); c.quadraticCurveTo(4, 6 + w, 8, -2); c.quadraticCurveTo(12, 4 - w, 15, -4); c.lineTo(14, -26); c.closePath(); }, 5, 1.2);
    // The carton: gable roof, cap and a date nobody wants to read.
    poly(c, '#f4f8ff', [[-14, -24], [-14, -30], [-7, -40], [9, -40], [14, -30], [14, -24]], 3); box(c, '#4a86c8', -9, -44, 18, 5, 1, 1.2); box(c, '#4a86c8', -14, -10, 28, 5, 0, 1, 0.6); dot(c, '#d8311f', 8, -34, 3);
    for (const x of [-3, 7]) { oval(c, INK, x, -23, 3.2, at === 0 ? 5.4 : 4.2, 0, 0, 0); dot(c, '#8ae0ff', x + 0.8, -23, 1.5); } oval(c, INK, 3, -15, at === 1 ? 6 : 3.4, at === 1 ? 5 : 2.6, 0, 0, 0); if (at === 1) dot(c, '#ff8aa0', 3, -13, 2.4);
    limb(c, '#f4f8ff', 4, [[11, -14], [at === 1 ? 23 : 18, at === 0 ? -26 : -16 + w]]); limb(c, '#c8dcf0', 4, [[-11, -14], [at === 1 ? -4 : -19, at === 0 ? -26 : -13 - w]]);
  },
  pizza(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; legPair(c, p, anim === 'walk', { hip: 9, w: 4, len: 5, stride: 9, color: '#23222a', shoe: '#23222a' });
    c.translate(0, -9 + (at === 0 ? 2 : 0)); c.rotate([-0.24, 0.28][at] ?? Math.sin(p) * 0.05);
    poly(c, '#ffc84a', [[-16, -32], [16, -32], [2, 3], [-2, 3]], 5, 1.4); for (const [x, y, r] of [[-8, -12, 0], [7, -9, 4], [-2, -3, 3.2]]) if (r) dot(c, '#c4322b', x * 0.6, y, r); poly(c, '#ffe28a', [[4, -8], [8, -8], [6, 2]], 0, 0.6);
    box(c, '#c98a3e', -18, -38, 36, 9, 5, 3, 1.2); poly(c, '#23222a', [[-15, -29], [15, -29], [12, -20], [-12, -20]], 1.4); for (const [a, b] of [[-27, -31], [-28, -23]]) poly(c, '#d8311f', [[-14, -27], [a, b], [a + 3, b + 5], [-14, -24]], 0.8);
    line(c, '#d8311f', 2.4, [[-15, -29], [15, -29]]); for (const [x, r] of [[0, 3.6], [8, 3.2]]) { dot(c, WHITE, x, -24.6, r); dot(c, INK, x + 1.2, -24.4, 1.4); } line(c, '#23222a', 2.4, [[-4, -28], [3, -26]]); line(c, '#23222a', 2.4, [[6, -26], [12, -28]]);
    limb(c, '#23222a', 4, [[6, -14], [at === 1 ? 21 : 14, at === 0 ? -34 : -15]]); limb(c, '#23222a', 4, [[-5, -14], [-13, -8]]); if (at !== 1) { const [x, y] = at === 0 ? [15, -37] : [16, -16]; dot(c, INK, x, y, 5); dot(c, '#c4322b', x, y, 4); dot(c, '#ffb0a0', x - 1, y - 1, 1); }
  },
  burger(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const s = [7, -5, 5][at] ?? Math.abs(Math.sin(p)) * 2;
    legPair(c, p, anim === 'walk', { hip: 9, w: 6, len: 5, stride: 8, color: '#6a4a34', shoe: '#d8311f' }); c.translate(0, -8 + s * 0.4);
    box(c, '#d8944a', -21, -8, 42, 9, 4, 3, 1.2); box(c, '#5a3020', -23, -15 + s * 0.2, 46, 9, 4, 3); poly(c, '#ffd23a', [[-22, -16 + s * 0.3], [22, -16 + s * 0.3], [15, -9], [9, -15], [-4, -7], [-10, -15]], 1); for (let k = 0; k < 7; k++) oval(c, k % 2 ? '#6cb934' : '#8ad84a', -20 + k * 6.6, -18 + s * 0.4, 5, 3, 0, 1, 0.8); box(c, '#d8311f', -20, -23 + s * 0.5, 40, 5, 2, 1.4);
    c.translate(0, -22 + s * 0.6); cel(c, '#e0a052', () => { c.moveTo(-22, 0); c.quadraticCurveTo(-23, -23, 0, -24); c.quadraticCurveTo(23, -23, 22, 0); c.closePath(); }, 6, 1.4); for (const [x, y] of [[-11, -16], [-4, -20], [5, -20], [13, -15], [-16, -9]]) oval(c, '#fff0c8', x, y, 2, 1.2, 0.4, 0, 0);
    for (const [x, r] of [[2, 4.8], [12, 4.4]]) eye(c, x, -9, r, 1.4, 0.4, '#d8311f', 2); line(c, INK, 3.4, [[-4, -16], [5, -12.6]]); line(c, INK, 3.4, [[8, -12.6], [18, -16]]);
    // The mouth is where the patty is.
    c.translate(0, 22 - s * 0.6); for (let k = 0; k < 5; k++) poly(c, WHITE, [[-4 + k * 5, -16], [1 + k * 5, -16], [-1.5 + k * 5, -11]], 0, 0.7);
    for (const x of [-1, 1]) limb(c, '#d8944a', 6, [[x * 20, -12], [x * 27, at === 1 ? -30 : at === 0 ? 0 : -8 + Math.sin(p + x) * 3]]);
  },
  skorpion(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const n = '#f0b040';
    for (const s of [-1, 0, 1]) { const q = Math.sin(p + s * 2) * 3; line(c, INK, 5, [[s * 8, -9], [s * 12 + q, -5], [s * 13 + q, 0]]); line(c, '#c8702a', 2.8, [[s * 8, -9], [s * 12 + q, -5], [s * 13 + q, 0]]); }
    // The tail is made of crisps, the sting of chili.
    const tail = at === 1 ? [[-14, -14], [-16, -30], [2, -38], [22, -24]] : at === 0 ? [[-14, -14], [-28, -28], [-26, -46], [-12, -50]] : [[-14, -14], [-24, -26 + Math.sin(p)], [-18, -42], [-3, -44 + Math.sin(p) * 2]];
    tail.forEach(([x, y], k) => { if (k < 3) { c.save(); c.translate(x, y); c.rotate(k * 0.8 - 0.4); poly(c, n, [[-8, 6], [0, -9], [8, 6]], 2.4, 1.2); dot(c, '#c4532b', 0, 1, 1.6); c.restore(); } }); const [tx, ty] = tail[3]; c.save(); c.translate(tx, ty); c.rotate(at === 1 ? 1 : 0.4); poly(c, '#d8311f', [[-6, -5], [5, -4], [13, 5], [2, 5]], 2, 1.2); line(c, '#5a9a34', 3, [[-6, -2], [-11, -4]]); c.restore();
    cel(c, n, () => { c.moveTo(-20, -8); c.lineTo(2, -25); c.lineTo(22, -7); c.quadraticCurveTo(0, 0, -20, -8); c.closePath(); }, 5, 1.4); poly(c, '#ffe27a', [[-10, -13], [2, -22], [12, -13], [6, -9], [2, -12], [-4, -8]], 1, 0.8); for (const [x, y] of [[-6, -8], [2, -6], [-1, -16]]) dot(c, '#c4532b', x, y, 1.7);
    for (const x of [8, 15]) { dot(c, INK, x, -15, 4); dot(c, WHITE, x, -15, 3); dot(c, INK, x + 1, -14.6, 1.4); } line(c, INK, 2.2, [[4, -20], [12, -17]]);
    for (const y of [-7, -3]) { const o = at === 1 ? 6 : 0; limb(c, n, 3.6, [[16, -8], [22 + o, y - 4]]); poly(c, n, [[21 + o, y - 8], [32 + o, y - 7], [26 + o, y - 4], [32 + o, y], [21 + o, y]], 1.6, 1.2); }
  },
  kaktus(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const g = '#5f9a44'; const s = at === 0 ? 5 : at === 1 ? -4 : 0; const asleep = at < 0;
    poly(c, '#c87a44', [[-15, -10], [15, -10], [11, 1], [-11, 1]], 3); box(c, '#c87a44', -17, -14, 34, 6, 2, 2);
    c.translate(0, -12); const lift = at === 1 ? -16 : asleep ? 0 : -6; limb(c, g, 9, [[-8, -16], [-20, -17], [-21, -28 + lift]]); limb(c, g, 9, [[8, -13], [20, -14], [21, -26 + lift]]);
    cel(c, g, () => { c.moveTo(-12, 0); c.quadraticCurveTo(-15, -20, -11, -36 + s); c.quadraticCurveTo(0, -48 + s, 11, -36 + s); c.quadraticCurveTo(15, -20, 12, 0); c.closePath(); }, 6, 1.4);
    for (let y = 5; y < 36; y += 8) for (const x of [-9, 0, 9]) line(c, '#e8f4b8', 1.4, [[x, -y], [x + (x || 1) * 0.36, -y - 4]]); if (at !== 1) for (const x of [-1, 1]) for (const y of [-10, -22]) line(c, '#e8f4b8', 1.6, [[x * 13, y], [x * 18, y - 2]]);
    oval(c, '#ff5a8a', 1, -43 + s, 7, 4, 0, 1.6);
    if (asleep) { for (const x of [-3, 6]) line(c, INK, 2, [[x - 3, -26], [x, -24.6 + Math.sin(p) * 0.4], [x + 3, -26]]); line(c, INK, 1.8, [[-1, -16], [5, -16]]); } else { for (const x of [-3, 7]) eye(c, x, -26 + s * 0.5, 4.4, 1.2, 0, '#d8311f', 1.6); line(c, INK, 2.8, [[-9, -33 + s], [1, -29 + s]]); line(c, INK, 2.8, [[3, -29 + s], [13, -33 + s]]); oval(c, '#3a0f1e', 2, -15, 6, at === 1 ? 5 : 2.6, 0, 0, 1); poly(c, WHITE, [[-2, -18], [1, -18], [-0.5, -15]], 0, 0); poly(c, WHITE, [[3, -18], [6, -18], [4.5, -15]], 0, 0); }
  },
  geier(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const flap = at === 1 ? -0.9 : Math.sin(p) * 0.75; c.translate(0, -14); c.rotate(at === 1 ? 0.5 : at === 0 ? -0.2 : 0);
    const wing = (k, col) => { c.save(); c.translate(-4, -5); c.scale(1, k); poly(c, col, [[0, 0], [-10, -22], [-34, -29], [-30, -20], [-36, -17], [-27, -11], [-30, -6], [-14, 1]], 3, 1.4); c.restore(); }; wing(flap * 0.8 + 0.4, '#3a2a3a');
    cel(c, '#5a3f50', () => { c.moveTo(-20, 2); c.quadraticCurveTo(-8, -14, 9, -8); c.quadraticCurveTo(14, 4, 4, 9); c.quadraticCurveTo(-10, 10, -20, 2); }, 4); poly(c, '#3a2a3a', [[-17, 0], [-29, -2], [-26, 3], [-30, 7], [-15, 6]], 1.6);
    for (const x of [-2, 4]) line(c, '#ffb02e', 2.4, [[x, 8], [x + 2, 13], [x + 5, 14]]);
    for (let k = 0; k < 6; k++) oval(c, '#f4ecdc', 6 + (k % 3) * 3, -9 + Math.floor(k / 3) * 4, 4, 3.4, 0, 1, 0.8); limb(c, '#e89a90', 5, [[10, -8], [17, -11], [19, -17]]); oval(c, '#e89a90', 21, -20, 7, 6.4, 0, 2); poly(c, '#ffb02e', [[25, -23], [36, -18], [33, -12], [26, -16]], 2, 1.2);
    dot(c, WHITE, 22, -22, 3); dot(c, INK, 23, -21.6, 1.4); line(c, INK, 2, [[18, -26], [25, -24]]); // One gold tooth and a bankrupt's top hat.
    poly(c, '#23222a', [[14, -26], [16, -39], [27, -37], [27, -25]], 2, 1.2); line(c, '#23222a', 3, [[11, -26], [31, -24]]); flat(c, '#d8311f', 16, -30, 11, 3); wing(flap, '#6a4a5c');
  },
  mumie(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const w = '#f4ecdc'; const d = '#b8a890'; legPair(c, p, anim === 'walk', { hip: 12, w: 5.6, len: 7, stride: 7, color: d, shoe: w }); c.translate(0, -11); c.rotate([-0.2, 0.22, 0][at] ?? Math.sin(p) * 0.05);
    line(c, w, 3, [[-9, -8], [-18, -4 + Math.sin(p) * 3], [-26, -9 + Math.sin(p + 1) * 4]]);
    cel(c, w, () => { c.moveTo(-11, 1); c.quadraticCurveTo(-14, -14, -10, -24); c.quadraticCurveTo(-13, -42, 1, -43); c.quadraticCurveTo(14, -42, 10, -24); c.quadraticCurveTo(14, -12, 11, 1); c.closePath(); }, 5, 1.4);
    for (let y = 3; y < 42; y += 6) line(c, d, 1.6, [[-11, -y + (y % 4) - 2], [0, -y], [11, -y - 3 + (y % 5)]]); poly(c, '#2c1a24', [[-6, -37], [10, -35], [10, -26], [-6, -28]], 0, 0.8);
    for (const [x, r] of [[0, 3.2], [7, 2.8]]) { dot(c, '#a8ff5a', x, -31, r); dot(c, INK, x + 0.8, -31, 1.2); } line(c, d, 3, [[-9, -34], [-2, -39]]);
    const roll = (x, y) => { dot(c, INK, x, y, 7.6); dot(c, WHITE, x, y, 6.4); dot(c, '#8a5a3a', x, y, 2.2); }; const a = at === 0 ? [-14, -40] : at === 1 ? [24, -8] : [16, -14]; limb(c, w, 5, [[-7, -20], [at === 1 ? 6 : -13, -10]]); limb(c, w, 5, [[8, -20], [at === 0 ? -2 : 15, at === 0 ? -34 : -16], a]); if (at !== 1) roll(a[0] + 2, a[1] - 4);
  },
  raser(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1; const j = at === 1 ? -2 : 0; for (const x of [-18, 18]) { dot(c, INK, x, -9, 10); dot(c, '#4a4454', x, -9, 8); for (let k = 0; k < 3; k++) { const a = (anim === 'walk' ? p : at) + k * 1.05; line(c, '#c8d2d8', 1.8, [[x - Math.cos(a) * 5.4, -9 - Math.sin(a) * 5.4], [x + Math.cos(a) * 5.4, -9 + Math.sin(a) * 5.4]]); } }
    if (at === 1) for (const [y, l] of [[-18, 16], [-14, 11]]) { oval(c, '#ff7a1e', -30 - l * 0.4, y, l * 0.7, 3.6, 0, 0, 0); oval(c, '#ffe08a', -28, y, 5, 2, 0, 0, 0); }
    // Chili at the wheel, no licence.
    c.save(); c.translate(-2, -24 + j); c.rotate(at === 0 ? -0.24 : at === 1 ? 0.2 : Math.sin(p) * 0.05); cel(c, '#e0301c', () => { c.moveTo(-9, 4); c.quadraticCurveTo(-13, -16, -3, -20); c.quadraticCurveTo(9, -20, 9, -6); c.quadraticCurveTo(9, 2, 6, 5); c.closePath(); }, 5, 1.4); line(c, '#5a9a34', 5, [[-2, -20], [-6, -27], [-12, -29]]); box(c, '#23222a', -5, -15, 17, 8, 3, 0, 1.2); for (const x of [0, 8]) dot(c, '#8ae0ff', x, -11, 3); poly(c, WHITE, [[-1, -4], [9, -4], [7, 0], [1, 0]], 0, 1); line(c, '#ffd23a', 2.4, [[-9, -5], [-19, -8 + Math.sin(p) * 2], [-25, -4]]); c.restore();
    poly(c, '#3a8a94', [[-29, -12], [-28, -24], [-14, -26], [-10, -18], [10, -18], [16, -25], [27, -20], [30, -11]], 4, 1.4); poly(c, '#dfe8ea', [[27, -22], [38, -17], [28, -13]], 1.6, 1.1); poly(c, '#dfe8ea', [[27, -15], [37, -10], [28, -8]], 1.6, 1.1); dot(c, '#ffe9a0', 24, -18, 3); line(c, '#ffd23a', 3, [[-24, -18], [-14, -20]]); line(c, '#c8d2d8', 4, [[-26, -16], [-33, -19]]);
  },
  griller(c, anim, i, p) {
    const at = anim === 'attack' ? i : -1;
    legPair(c, p, anim === 'walk', { hip: 19, w: 10, len: 10.5, stride: 12, color: '#3c4450', shoe: '#23262f' });
    c.save(); c.translate(0, -19 - Math.abs(Math.sin(p)) * 2); c.rotate([-0.15, 0.12, 0][at] ?? 0.03);
    box(c, '#c23a2c', -31, -34, 13, 30, 5, 4); box(c, '#8d96a8', -28, -39, 7, 6, 1, 1.5); flat(c, WHITE, -29, -22, 9, 7); line(c, INK, 1.6, [[-27, -20], [-22, -17]]);
    cel(c, '#8a9a3c', () => { c.moveTo(-21, 2); c.quadraticCurveTo(-27, -34, -8, -39); c.lineTo(12, -39); c.quadraticCurveTo(28, -32, 22, 3); c.quadraticCurveTo(0, 12, -21, 2); }, 7, 1);
    cel(c, '#f0ede0', () => { c.moveTo(-9, -31); c.lineTo(17, -31); c.lineTo(22, 6); c.quadraticCurveTo(4, 14, -12, 6); c.closePath(); }, 5, 1);
    for (const [x, y, r] of [[0, -6, 4], [12, -16, 2.6], [8, 2, 3]]) dot(c, '#b03a24', x, y, r, r * 0.8);
    line(c, '#e0a03c', 2.6, [[-20, -30], [-10, -10], [12, -8]]);
    c.save(); c.translate(16, -15); c.rotate([-0.5, 0, 0][at] ?? 0.25);
    limb(c, '#8a9a3c', 11, [[-10, -8], [0, 2], [12, 0]]); box(c, '#4a5164', 8, -5, 30, 9, 2, 3); poly(c, '#d98324', [[37, -8], [46, -10], [46, 9], [37, 7]], 2.5); oval(c, '#9dbb42', 13, 2, 6, 5.6, 0, 2);
    c.restore();
    c.translate(3, -39);
    cel(c, '#9dac46', () => { c.moveTo(-11, 1); c.quadraticCurveTo(-13, -17, 1, -18); c.quadraticCurveTo(15, -17, 14, -2); c.quadraticCurveTo(4, 7, -11, 1); }, 4, 1);
    eye(c, 1, -9, 3, 1, 0, '#ff8b2e', 1.4); eye(c, 9, -9, 2.8, 1, 0, '#ff8b2e', 1.3); line(c, INK, 2.8, [[-4, -14], [5, -11.6]]); line(c, INK, 2.8, [[7, -11.6], [14, -14]]);
    poly(c, '#4a0f1e', [[-4, -3], [13, -4], [8, 3], [0, 3]], 0, 1); poly(c, WHITE, [[-2, 0], [1, -6], [3, 0]], 0.6, 0.8); poly(c, WHITE, [[8, 0], [10, -7], [12, -1]], 0.6, 0.8);
    for (const [x, y] of [[-6, -26], [8, -27], [1, -30]]) oval(c, WHITE, x, y, 9, 8, 0, 2.5); box(c, WHITE, -11, -23, 24, 8, 2, 2);
    c.restore();
  },
};
const SIZE = { skorpion: [108, 72, 46, 62], kaktus: [84, 96, 42, 84], geier: [96, 88, 48, 58], mumie: [100, 84, 46, 72], raser: [112, 78, 56, 66], zombie: [100, 84, 44, 72], geist: [76, 80, 38, 60], pizza: [96, 84, 46, 72], burger: [96, 96, 48, 80],  eis: [84, 84, 38, 74], toast: [96, 80, 44, 68], ratte: [92, 56, 46, 44],  kaffee: [90, 96, 42, 84], mixer: [104, 76, 48, 62],  griller: [150, 128, 62, 110], keiler: [110, 74, 54, 64], kuerbis: [84, 84, 40, 74], kroete: [70, 56, 34, 46], pilz: [70, 60, 34, 50] };
export const FRAMES = { walk: 8, attack: 3 };

const cache = new Map();
export function enemyFrame(kind, anim, i, res = 1) {
  const key = `${kind}|${anim}|${i}|${res}`;
  if (!cache.has(key)) {
    const [w, h, x, y] = SIZE[kind] ?? [96, 76, 44, 62];
    // The boar gallops while attacking, so its attack frames keep cycling.
    const p = anim === 'attack' && kind === 'keiler' ? (i / 3) * Math.PI * 2 : (i / FRAMES.walk) * Math.PI * 2;
    cache.set(key, bake(w, h, x, y, (c) => PAINT[kind](c, anim, i, p), { res }));
  }
  return cache.get(key);
}

// The Brokkolossus is put together from big parts that the game moves separately.
const floret = (c, x, y, r, color) => {
  for (let k = 0; k < 9; k++) { const a = k * 0.7 + x; oval(c, k % 2 ? color : light(color, 0.1), x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.5, r * 0.46, r * 0.42, 0, 4, 0.9); }
  oval(c, color, x, y - r * 0.2, r * 0.66, r * 0.55, 0, 5, 0.9);
  for (let k = 0; k < 16; k++) { const a = k * 2.4; const d = r * 0.2 * Math.sqrt(k) * 0.95; dot(c, k % 3 ? light(color, 0.28) : dark(color, 0.3), x + Math.cos(a) * d, y - r * 0.15 + Math.sin(a) * d * 0.8, 1.7); }
};
const GREEN = {
  head(c, mood) {
    const g = ['#3f8f3a', '#4a8a30', '#7a7a28'][mood] ?? '#3f8f3a';
    cel(c, '#a8c66a', () => { c.moveTo(-31, 34); c.quadraticCurveTo(-39, -14, -20, -26); c.lineTo(24, -26); c.quadraticCurveTo(43, -10, 35, 34); c.quadraticCurveTo(2, 46, -31, 34); }, 9, 1.4);
    if (mood < 2) floret(c, -42, -28, 25, g);
    floret(c, 40, -31, 25, g); floret(c, -20, -47, 28, g); if (mood < 1) floret(c, 18, -52, 28, g); else { oval(c, '#d8e8a0', 18, -34, 16, 9, 0, 3); for (const x of [10, 17, 24]) dot(c, '#a8c66a', x, -35, 2); }
    if (mood) { line(c, dark('#a8c66a', 0.5), 2.4, [[-26, 4], [-18, 12], [-24, 20]]); poly(c, WHITE, [[18, -14], [35, -9], [33, -3], [17, -8]], 1); }
    for (const [x, r] of [[-9, 10], [17, 9]]) { dot(c, INK, x, -1, r + 1.6); dot(c, mood === 2 ? '#ffd0a0' : WHITE, x, -1, r); dot(c, '#c4322b', x + 3, 1, r * 0.5); dot(c, INK, x + 3.6, 1, r * 0.25); }
    line(c, '#2f5a2a', 6, [[-24, -17], [-1, -8]]); line(c, '#2f5a2a', 6, [[10, -8], [31, -16]]);
    const o = [5, 9, 14][mood];
    c.fillStyle = '#3a0c1a'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-18, 17); c.lineTo(26, 16); c.quadraticCurveTo(28, 20 + o * 1.3, 4, 20 + o * 1.4); c.quadraticCurveTo(-20, 20 + o * 1.3, -18, 17); c.fill(); c.stroke();
    for (let k = 0; k < 6; k++) poly(c, '#fff0c8', [[-15 + k * 7, 17], [-9 + k * 7, 17], [-12 + k * 7, 23 + (k % 2) * 3]], 1, 0.9);
  },
  body(c) {
    cel(c, '#94b658', () => { c.moveTo(-36, -42); c.quadraticCurveTo(-50, 4, -31, 36); c.lineTo(33, 36); c.quadraticCurveTo(53, 2, 38, -42); c.quadraticCurveTo(0, -56, -36, -42); }, 12, 1.4);
    for (const x of [-22, -6, 11, 26]) { c.strokeStyle = '#6f9140'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, -44); c.quadraticCurveTo(x * 1.3, 0, x * 0.9, 36); c.stroke(); }
    floret(c, -40, -36, 19, '#3f8f3a'); floret(c, 42, -36, 19, '#3f8f3a');
    poly(c, '#7a4a2c', [[-40, 14], [42, 10], [42, 20], [-38, 25]], 3, 1.4); oval(c, '#e0a03c', 2, 17, 13, 11, 0, 4, 1.4); poly(c, '#d8311f', [[-4, 12], [8, 12], [2, 24]], 1, 1);
    line(c, '#c9d98a', 3, [[-18, -30], [0, -25]]); line(c, '#c9d98a', 3, [[6, -25], [24, -30]]);
  },
  fist(c) { floret(c, 0, 0, 27, '#3a8436'); for (const x of [-12, 0, 12]) line(c, '#1f4a2a', 2.6, [[x, 4], [x + 2, 15]]); },
  foot(c) { cel(c, '#7d9f48', () => { c.moveTo(-15, -22); c.lineTo(13, -22); c.quadraticCurveTo(29, -6, 27, 4); c.lineTo(-20, 4); c.closePath(); }, 5, 1.4); for (const x of [6, 14, 22]) oval(c, '#e8e0b0', x, 1, 4, 3.4, 0, 1); },
};
// King Red Cabbage: leaves, a crown that slips a little more with every phase, and a very small sceptre of humility.
const ball = (c, r, col = '#7a2a78') => {
  oval(c, dark(col, 0.12), 0, 0, r, r * 0.95, 0, r * 0.22);
  for (const [a, k] of [[-1.15, 0.5], [-0.45, 0.2], [0.45, 0.2], [1.15, 0.5]]) { c.save(); c.rotate(a * 0.55); oval(c, k > 0.3 ? light(col, 0.08) : light(col, 0.16), Math.sin(a) * r * 0.34, r * 0.08, r * 0.56, r * 0.84, 0, r * 0.14, 1); line(c, '#e0a0d4', 2, [[Math.sin(a) * r * 0.34, r * 0.82], [Math.sin(a) * r * 0.36, -r * 0.55]]); c.restore(); }
};
const ROYALTY = {
  head(c, mood) {
    ball(c, 46, ['#7a2a78', '#8a2a6a', '#a02a52'][mood]);
    for (const s of [-1, 1]) poly(c, '#5a1e62', [[s * 36, 8], [s * 58, -8], [s * 54, 14], [s * 60, 30], [s * 38, 30]], 4);
    if (mood) { line(c, INK, 2.4, [[-34, 10], [-26, 18], [-32, 28]]); poly(c, WHITE, [[20, -24], [36, -17], [33, -11], [18, -18]], 1); }
    c.save(); c.translate([0, 5, 12][mood], -40 + mood * 2); c.rotate([0, 0.12, 0.3][mood]);
    poly(c, '#ffc61a', [[-27, 8], [-32, -20], [-17, -7], [-9, -28], [0, -8], [10, -28], [17, -7], [32, -20], [27, 8]], 5, 1.4); for (const [x, y, q] of [[-15, 1, '#d8311f'], [0, 1, '#3ac8ff'], [15, 1, '#d8311f']]) dot(c, q, x, y, 3.4); for (const x of [-32, -9, 10, 32]) dot(c, '#fff0a0', x, x === -32 || x === 32 ? -21 : -29, 3);
    c.restore();
    for (const [x, r] of [[-11, 9.6], [16, 10.4]]) { dot(c, INK, x, -4, r + 1.6); dot(c, mood === 2 ? '#ffd0a0' : WHITE, x, -4, r); dot(c, '#ffb01e', x + 3, -2, r * 0.5); dot(c, INK, x + 3.6, -2, r * 0.26); }
    c.strokeStyle = '#ffc61a'; c.lineWidth = 2.6; c.beginPath(); c.arc(16, -4, 13.4, 0, 7); c.stroke(); line(c, '#ffc61a', 1.6, [[29, -2], [36, 14], [33, 30]]);
    line(c, INK, 6, [[-26, -20], [-3, -11]]); line(c, INK, 6, [[9, -14], [30, -21]]);
    const o = [4, 8, 13][mood]; c.fillStyle = '#2a0820'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-17, 17); c.lineTo(25, 16); c.quadraticCurveTo(27, 20 + o * 1.3, 4, 20 + o * 1.4); c.quadraticCurveTo(-19, 20 + o * 1.3, -17, 17); c.fill(); c.stroke();
    for (let k = 0; k < 6; k++) poly(c, k === 2 ? '#ffc61a' : '#fff0c8', [[-14 + k * 7, 17], [-8 + k * 7, 17], [-11 + k * 7, 23]], 1, 0.9);
    for (const s of [-1, 1]) poly(c, '#4a1a52', [[4, 13], [4 + s * 14, 8], [4 + s * 27, 14], [4 + s * 15, 17]], 1.6);
  },
  body(c) {
    cel(c, '#b8202e', () => { c.moveTo(-40, -42); c.quadraticCurveTo(-60, 10, -46, 42); c.lineTo(48, 42); c.quadraticCurveTo(62, 8, 42, -42); c.quadraticCurveTo(0, -56, -40, -42); }, 12, 1.4);
    cel(c, '#8a3a86', () => { c.moveTo(-24, -40); c.quadraticCurveTo(-32, 6, -20, 36); c.lineTo(24, 36); c.quadraticCurveTo(36, 4, 28, -40); c.closePath(); }, 9, 1.2);
    for (const x of [-10, 4, 16]) line(c, '#c880bc', 2, [[x, -34], [x * 1.2, 32]]);
    for (let k = 0; k < 9; k++) oval(c, WHITE, -40 + k * 10.2, -40 + Math.abs(k - 4) * -1 + 4, 7, 6.4, 0, 2); for (const x of [-30, -8, 14, 36]) dot(c, INK, x, -39, 1.7);
    poly(c, '#ffc61a', [[-26, 12], [30, 9], [30, 18], [-25, 22]], 3, 1.2); oval(c, '#ffe27a', 2, 16, 9, 8, 0, 2, 1.2);
  },
  fist(c) { ball(c, 25); }, foot(c) { cel(c, '#5a1e62', () => { c.moveTo(-15, -22); c.lineTo(13, -22); c.quadraticCurveTo(29, -6, 32, -4); c.quadraticCurveTo(34, 4, 24, 4); c.lineTo(-20, 4); c.closePath(); }, 5, 1.4); oval(c, '#ffc61a', 14, -7, 5, 4, 0, 1.4); },
};
// The meat grinder of doom: a funnel full of regrets, a sieve for a mouth and two hydraulic fists.
const STEEL = {
  head(c, mood) {
    const m = ['#8a9ca4', '#94908e', '#a87a6c'][mood];
    cel(c, '#b8c8cc', () => { c.moveTo(-46, -54); c.lineTo(46, -54); c.lineTo(28, -22); c.lineTo(-28, -22); c.closePath(); }, 9, 1.4); oval(c, '#23222a', 0, -54, 45, 9, 0, 0, 1.4);
    for (const [x, a] of [[-24, -0.5], [-6, 0.2], [14, -0.1], [29, 0.5]]) { c.save(); c.translate(x, -58); c.rotate(a); oval(c, x === 14 ? '#e8806a' : '#c4532b', 0, -4, 6, 14, 0, 2.4); c.restore(); } cel(c, '#9fb2b8', () => c.ellipse(0, -52, 46, 9, 0, 0.05, 3.1), 3, 1);
    box(c, m, -38, -26, 78, 62, 14, 10, 1.4); for (const [x, y] of [[-32, -20], [34, -20], [-32, 30], [34, 30]]) dot(c, '#dfe8ea', x, y, 2.6);
    for (const [x, r] of [[-12, 10], [17, 11]]) { dot(c, INK, x, -6, r + 3); dot(c, mood === 2 ? '#ff5a2e' : mood ? '#ffb02e' : '#ffe27a', x, -6, r); dot(c, '#fff8d8', x - 2, -8, r * 0.4); dot(c, INK, x + 3, -5, r * 0.3); }
    line(c, INK, 7, [[-30, -22], [-3, -13]]); line(c, INK, 7, [[8, -13], [34, -23]]);
    // The sieve plate.
    oval(c, '#3a4650', 4, 22, 25 + mood * 2, 12 + mood * 2, 0, 0, 2); for (let k = 0; k < 9; k++) dot(c, k % 3 === mood ? '#e8806a' : INK, -14 + (k % 5) * 9, 17 + Math.floor(k / 5) * 9, 3);
    if (mood) { line(c, INK, 2.6, [[-34, 0], [-24, 9], [-30, 18]]); for (const [x, y] of [[-40, 8], [-44, 0], [42, 6]]) dot(c, '#ffd23a', x, y, 2.4); } if (mood === 2) { line(c, '#ff8a1e', 3, [[24, -26], [30, -40], [26, -48]]); line(c, INK, 2.6, [[20, 34], [28, 24], [24, 14]]); }
    c.strokeStyle = '#d8311f'; c.lineWidth = 6; c.beginPath(); c.moveTo(39, 4); c.lineTo(52, 4); c.lineTo(52, -12); c.stroke(); dot(c, INK, 52, -16, 7); dot(c, '#d8311f', 52, -16, 5.4);
  },
  body(c) {
    box(c, '#c4483a', -42, -44, 86, 84, 12, 13, 1.4); box(c, '#2a2630', -28, -28, 58, 34, 4, 0, 1.4); for (let k = 0; k < 6; k++) flat(c, k % 2 ? '#ff8a1e' : '#ffd23a', -24 + k * 9, -24 + (k % 3) * 3, 6, 26 - (k % 3) * 3);
    for (let k = 0; k < 7; k++) poly(c, k % 2 ? '#23222a' : '#ffd23a', [[-40 + k * 12, 18], [-28 + k * 12, 18], [-32 + k * 12, 30], [-44 + k * 12, 30]], 0, 0.6);
    for (const [x, y] of [[-37, -39], [39, -39], [-37, 35], [39, 35]]) dot(c, '#ffe0d0', x, y, 2.6); box(c, '#dfe8ea', -12, 9, 30, 8, 1, 1.4); line(c, INK, 1.6, [[-8, 13], [14, 13]]);
  },
  fist(c) { box(c, '#8a9ca4', -23, -20, 46, 40, 9, 9, 1.4); for (const x of [-12, 0, 12]) line(c, INK, 2.8, [[x, 2], [x, 18]]); box(c, '#ffd23a', -23, -12, 46, 7, 0, 1.4, 1); dot(c, '#dfe8ea', 0, -9, 3); },
  foot(c) { box(c, '#3a4650', -20, -20, 46, 24, 6, 6, 1.4); for (const x of [-12, 0, 12, 21]) dot(c, '#8a9ca4', x, -4, 3.6); line(c, '#8a9ca4', 3, [[-14, -14], [20, -14]]); },
};
// The Dönerminator: a metre and a half of meat with sunglasses, a knife for a hand and no manners.
const SPITTY = {
  head(c, mood) {
    line(c, '#c8d2d8', 7, [[0, -52], [0, -20]]); dot(c, '#dfe8ea', 0, -58, 6); dot(c, '#fff', -2, -60, 2);
    oval(c, '#e8e0f0', 0, -36, 30, 13, 0, 4, 1.4); for (const r of [22, 13]) { c.strokeStyle = '#b08ac0'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -36, r, r * 0.42, 0, 0, 7); c.stroke(); }
    const m = ['#a8562e', '#9a4a34', '#7a4a3a'][mood];
    cel(c, m, () => { c.moveTo(-42, -28); c.quadraticCurveTo(-48, 4, -34, 36); c.lineTo(36, 36); c.quadraticCurveTo(50, 2, 42, -28); c.quadraticCurveTo(0, -40, -42, -28); }, 11, 1.4);
    for (const [y, w] of [[-20, 40], [28, 34]]) { line(c, dark(m, 0.35), 2.6, [[-w, y], [-w * 0.3, y + 4], [w * 0.4, y - 1], [w, y + 3]]); line(c, '#e8a060', 2, [[-w + 3, y - 4], [-w * 0.2, y - 1]]); }
    // The glasses lose a lens, then the temper.
    line(c, INK, 5, [[-40, -10], [40, -10]]); box(c, '#17141f', -24, -14, 26, 17, 4, 0, 1.6); box(c, '#17141f', 6, -14, 28, 17, 4, 0, 1.6); line(c, '#ff6a4a', 2.4, [[-20, -9], [-10, -9]]); line(c, '#ff6a4a', 2.4, [[11, -9], [22, -9]]);
    if (mood) { dot(c, INK, 20, -5, 11); dot(c, '#ff3b2e', 20, -5, 8); dot(c, '#ffe0a0', 20, -5, 3.4); box(c, '#9fb2b8', 28, -18, 13, 26, 3, 2, 1); for (const y of [-12, 0]) dot(c, '#4a5a64', 34, y, 1.8); } if (mood === 2) { dot(c, INK, -11, -5, 10); dot(c, '#ff3b2e', -11, -5, 7); dot(c, '#ffe0a0', -11, -5, 3); }
    const o = [4, 8, 13][mood]; c.fillStyle = '#3a0c14'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-18, 12); c.lineTo(28, 11); c.quadraticCurveTo(29, 15 + o * 1.2, 5, 15 + o * 1.3); c.quadraticCurveTo(-20, 15 + o * 1.2, -18, 12); c.fill(); c.stroke();
    for (let k = 0; k < 6; k++) poly(c, k === 3 ? '#ffc61a' : '#fff0c8', [[-15 + k * 7.4, 12], [-8.5 + k * 7.4, 12], [-11.5 + k * 7.4, 18]], 1, 0.9);
    for (const [x, y, r] of [[-30, -28, 7], [30, -29, 7]]) oval(c, '#d8311f', x, y, r, r * 0.8, 0, 2.4, 1);
  },
  body(c) {
    cel(c, '#a8562e', () => { c.moveTo(-34, -44); c.quadraticCurveTo(-50, -4, -26, 42); c.lineTo(26, 42); c.quadraticCurveTo(50, -4, 36, -44); c.closePath(); }, 12, 1.4);
    for (let k = 0; k < 6; k++) { const y = -36 + k * 14; const w = 38 - Math.abs(k - 2) * 3.4; line(c, k % 2 ? '#7a3620' : '#8a4226', 4, [[-w, y], [-w * 0.3, y + 5], [w * 0.3, y], [w, y + 4]]); line(c, '#e8a060', 2.2, [[-w + 4, y - 5], [-w * 0.4, y - 2]]); }
    poly(c, '#f0d8a0', [[-42, 4], [44, -4], [45, 12], [-40, 20]], 4, 1.4); for (let k = 0; k < 6; k++) dot(c, '#c89a50', -30 + k * 13, 10 - k * 1.2, 2); oval(c, '#8ad84a', -10, 26, 12, 5, 0.3, 2, 1); oval(c, '#d8311f', 14, 25, 8, 6, 0, 2, 1); line(c, '#fff6e0', 4, [[-24, -26], [-10, -18], [4, -28], [18, -20]]);
  },
  fist(c) { box(c, '#6a3a24', -8, -2, 17, 26, 4, 3, 1.4); for (const y of [4, 14]) dot(c, '#ffd23a', 0, y, 2.4); poly(c, '#dfe8ea', [[-9, -2], [10, -2], [16, -34], [4, -50], [-6, -34]], 5, 1.4); line(c, '#fff', 2, [[-3, -8], [2, -40]]); box(c, '#8a9ca4', -13, -5, 27, 7, 2, 1.4); },
  foot(c) { cel(c, '#e0b870', () => { c.moveTo(-16, -22); c.lineTo(13, -22); c.quadraticCurveTo(30, -6, 28, 4); c.lineTo(-20, 4); c.closePath(); }, 5, 1.4); for (const [x, y] of [[-8, -8], [4, -13], [14, -5]]) dot(c, '#a87a3a', x, y, 2.2); },
};
// The Wurmfortsatz: a very long, very inflamed part of the desert. Comes with two smaller relatives.
const WORMY = {
  head(c, mood) {
    const m = ['#e09a78', '#dc7e64', '#d85c4c'][mood]; cel(c, m, () => { c.moveTo(-34, 38); c.quadraticCurveTo(-56, 0, -36, -34); c.quadraticCurveTo(0, -62, 38, -34); c.quadraticCurveTo(56, 0, 34, 38); c.closePath(); }, 12, 1.5);
    for (const [y, w] of [[-38, 26], [28, 40]]) { line(c, dark(m, 0.3), 3, [[-w, y + 6], [0, y], [w, y + 6]]); } for (const [x, y] of [[-34, -8], [-30, 14], [36, -14], [-20, -36]]) dot(c, light(m, 0.24), x, y, 4);
    // The mouth: round, deep, and well stocked with teeth.
    const o = [0, 2, 5][mood]; oval(c, dark(m, 0.42), 4, 8, 30 + o, 25 + o, 0, 0, 1.6); oval(c, '#5a1424', 4, 8, 25 + o, 20 + o, 0, 0, 0); oval(c, '#2a0814', 5, 9, 14 + o, 11 + o, 0, 0, 0);
    for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; const R = 26 + o; const q = (d, r) => [4 + Math.cos(a + d) * r, 8 + Math.sin(a + d) * r * 0.82]; poly(c, k === 4 ? '#ffc61a' : '#fff0c8', [q(-0.17, R), q(0.17, R), q(0, R - 13)], 1, 0.9); } for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 + 0.2; const q = (d, r) => [5 + Math.cos(a + d) * r, 9 + Math.sin(a + d) * r * 0.8]; poly(c, '#e8c890', [q(-0.2, 15 + o), q(0.2, 15 + o), q(0, 8 + o)], 0, 0.6); }
    for (const [x, r] of [[-15, 9], [22, 8]]) { eye(c, x, -28, r, 2, 1.6, mood ? '#ffd23a' : '#8a3a2a', r * 0.42); line(c, INK, 5, x < 0 ? [[-27, -41 + mood * 2], [-4, -32 + mood * 2]] : [[12, -32 + mood * 2], [34, -40 + mood * 2]]); }
    for (const x of [-30, -12, 8, 28]) { line(c, INK, 4, [[x, -46 + Math.abs(x) * 0.2], [x * 1.2, -58]]); line(c, '#6a4a3a', 2.2, [[x, -46 + Math.abs(x) * 0.2], [x * 1.2, -58]]); } if (mood) { box(c, '#fff0dc', -44, 14, 16, 8, 3, 1, 1); box(c, '#fff0dc', -40, 10, 8, 16, 3, 1, 1); }
  },
  body(c) { for (let k = 0; k < 4; k++) { const y = 34 - k * 23; const w = 44 - k * 2.6; cel(c, k % 2 ? '#d88a6c' : '#e09a78', () => { c.moveTo(-w, y); c.quadraticCurveTo(-w - 7, y - 13, -w + 3, y - 27); c.lineTo(w - 3, y - 27); c.quadraticCurveTo(w + 7, y - 13, w, y); c.quadraticCurveTo(0, y + 11, -w, y); c.closePath(); }, 7, 1.4); poly(c, '#f4c8a0', [[-6, y - 2], [28, y - 5], [27, y - 21], [-4, y - 20]], 2, 0); dot(c, '#a85a4a', -w * 0.62, y - 13, 3); } },
  fist(c) { limb(c, '#d88a6c', 22, [[0, 30], [0, 6], [2, -8]]); for (const y of [22, 10]) line(c, '#a85a4a', 2, [[-10, y], [11, y - 2]]); oval(c, '#e09a78', 2, -14, 17, 16, 0, 4, 1.4); oval(c, '#5a1424', 6, -10, 10, 8, 0, 0, 1.2); for (let k = 0; k < 4; k++) poly(c, '#fff0c8', [[-1 + k * 4, -17], [3 + k * 4, -17], [1 + k * 4, -10]], 0, 0.6); dot(c, WHITE, -3, -23, 4); dot(c, INK, -2, -22.6, 1.8); dot(c, WHITE, 9, -24, 3.6); dot(c, INK, 10, -23.6, 1.6); },
  foot(c) { cel(c, '#dca45c', () => { c.moveTo(-34, 5); c.quadraticCurveTo(-24, -20, -4, -22); c.quadraticCurveTo(20, -22, 34, 5); c.closePath(); }, 6, 1.4); for (const [x, y] of [[-14, -8], [4, -14], [16, -4]]) dot(c, '#f8dc98', x, y, 2.6); },
};
export function bossPart(part, mood = 0, res = 1, king = false) {
  const BOSS = king === 'worm' ? WORMY : king === 'spit' ? SPITTY : king === 'wolf' ? STEEL : king ? ROYALTY : GREEN;
  const key = `boss|${king}|${part}|${mood}|${res}`;
  if (!cache.has(key)) cache.set(key, bake(part === 'head' ? 160 : 124, part === 'head' ? 148 : 112, part === 'head' ? 78 : 62, part === 'head' ? 92 : 60, (c) => BOSS[part](c, mood), { res, shade: 0.18 }));
  return cache.get(key);
}
