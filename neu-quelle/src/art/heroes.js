// The nine heroes. Each one has its own proportions, body and face; a shared skeleton moves them.
import { bake, oval, box, poly, flat, dot, line, limb, joint, cel, dark, light } from './bake.js';

const TAU = Math.PI * 2;
const WHITE = '#fff6e0';
const INK = '#1c1020';

export const ANIMS = { idle: 6, run: 8, jump: 1, fall: 1, slide: 1, hurt: 1, win: 8, special: 4, fly: 4 };

function pose(anim, i, d) {
  const n = ANIMS[anim];
  const p = (i / n) * TAU;
  const s = d.stance;
  const o = { anim, i, p, hip: d.hip, lean: 0, head: 0, bob: 0, far: [-s, 0, 0], near: [s, 0, 0], hands: null, face: 'calm' };
  if (anim === 'idle') { o.bob = Math.sin(p) * 0.9; o.hip += o.bob * 0.5; o.head = Math.sin(p) * 0.03; }
  if (anim === 'run') {
    const foot = (q) => [Math.cos(q) * d.stride, -Math.max(0, Math.sin(q)) * d.lift, Math.sin(q) > 0 ? 0.7 : Math.cos(q) > 0.5 ? -0.3 : 0.1];
    o.near = foot(p); o.far = foot(p + Math.PI);
    o.bob = -Math.abs(Math.sin(p)) * 2.4; o.hip -= o.bob * 0.6 - 1; o.lean = d.runLean; o.head = Math.sin(p * 2) * 0.05; o.face = 'fight';
  }
  if (anim === 'jump') { o.near = [s + 3, -9, 0.5]; o.far = [-s - 2, -2, 0.9]; o.lean = 0.1; o.hip += 2; o.face = 'fight'; }
  if (anim === 'fall') { o.near = [s + 4, -4, -0.3]; o.far = [-s - 5, -8, 0.5]; o.lean = -0.06; o.hip += 2; o.head = -0.08; o.face = 'shock'; }
  if (anim === 'slide') { o.near = [d.hip * 0.95, -2, -0.5]; o.far = [d.hip * 0.35, -1, 0]; o.lean = -0.62; o.hip = d.hip * 0.42; o.head = 0.35; o.face = 'fight'; }
  if (anim === 'hurt') { o.near = [s + 5, -3, -0.5]; o.far = [-s - 1, 0, 0]; o.lean = -0.32; o.head = -0.25; o.face = 'hurt'; }
  if (anim === 'win') {
    const hop = Math.abs(Math.sin(p));
    o.near = [s + 1, -hop * 9, 0.3]; o.far = [-s - 1, -hop * 7, 0.3]; o.hip += hop * 8; o.lean = Math.sin(p) * 0.12; o.head = -Math.sin(p) * 0.15;
    o.hands = [[-13, -14 - Math.sin(p) * 5], [14, -17 + Math.sin(p) * 5]]; o.face = 'happy';
  }
  if (anim === 'special') { o.near = [s + 6 + (i % 2) * 2, -2, 0]; o.far = [-s - 7, -(i % 2) * 2, 0.6]; o.lean = d.specialLean ?? 0.5; o.hip -= 2; o.head = -0.2; o.hands = d.specialHands ?? [[-10, 6], [16, 2]]; o.face = 'rage'; }
  if (anim === 'fly') { o.near = [s - 5, -6 + (i % 2) * 5, 0.9]; o.far = [-s - 5, -9 + ((i + 1) % 2) * 5, 0.9]; o.lean = 0.3; o.hip += 1; o.hands = [[-17, i % 2 ? -10 : 7], [19, i % 2 ? -12 : 5]]; o.face = 'shock'; }
  return o;
}

function eyes(c, face, list, lid = '#c98', t = 0) {
  for (const [x, y, r, px = 0.8, py = 0, pr = r * 0.48] of list) {
    if (face === 'happy') { line(c, INK, 1.5, [[x - r, y + 1], [x, y - r * 0.8], [x + r, y + 1]]); continue; }
    if (face === 'hurt') { line(c, INK, 1.5, [[x - r, y - r * 0.7], [x + r * 0.6, y], [x - r, y + r * 0.7]]); continue; }
    dot(c, INK, x, y, r + 0.9);
    dot(c, WHITE, x, y, r);
    const k = face === 'shock' ? 0.7 : 1;
    dot(c, INK, x + px + t, y + py, pr * k);
    if (face === 'fight' || face === 'rage') {
      c.save(); c.beginPath(); c.ellipse(x, y, r + 0.9, r + 0.9, 0, 0, 7); c.clip();
      poly(c, lid, [[x - r - 2, y - r - 3], [x + r + 2, y - r - 3], [x + r + 2, y - (face === 'rage' ? 0.2 : 0.9)], [x - r - 2, y - r * 0.75]], 0, 0.9);
      c.restore();
    }
  }
}
function mouth(c, face, x, y, w, teeth = true) {
  if (face === 'calm') return line(c, INK, 1.4, [[x - w / 2, y], [x + w * 0.2, y + 0.8], [x + w / 2, y - 0.8]]);
  const open = { fight: 0.45, rage: 0.95, shock: 0.8, hurt: 0.6, happy: 0.85 }[face] * w * 0.62;
  c.fillStyle = '#4a0f1e'; c.strokeStyle = INK; c.lineWidth = 1.2;
  c.beginPath();
  if (face === 'shock') c.ellipse(x, y + open * 0.3, w * 0.32, open * 0.65, 0, 0, 7);
  else { c.moveTo(x - w / 2, y - 0.6); c.lineTo(x + w / 2, y - 0.6); c.quadraticCurveTo(x + w * 0.4, y + open * 1.3, x, y + open * 1.2); c.quadraticCurveTo(x - w * 0.45, y + open, x - w / 2, y - 0.6); }
  c.fill(); c.stroke();
  if (teeth && face !== 'shock') flat(c, WHITE, x - w * 0.36, y - 0.2, w * 0.74, Math.max(1, open * 0.32));
}

/** paint(c, o) draws torso and head with the hip at the origin. */
const BODIES = {
  sausage: {
    hip: 12, stance: 4, stride: 10, lift: 7, runLean: 0.2, legW: 2.6, leg: '#8f3d22', shoe: '#f2f0e6', sole: '#c4322b', arm: 2.8, skin: '#b9532c', glove: WHITE, shoulder: [4, -16], specialLean: 0.1, specialHands: [[-19, -4], [20, -6]],
    paint(c, o) {
      const skin = '#d3643a';
      const wob = Math.sin(o.p) * (o.anim === 'run' ? 1.6 : 0.7);
      poly(c, '#a8472a', [[-3, 5], [-8, 9], [-1, 9]], 1);
      poly(c, '#a8472a', [[-8, -36], [-16 - wob, -41], [-10, -44 - wob]], 1);
      line(c, WHITE, 1.4, [[-8, -37], [-10, -35]]);
      const body = () => { c.moveTo(-9, -32); c.bezierCurveTo(-8, -43, 8, -43, 11, -32); c.bezierCurveTo(16, -18, 15, -4, 8, 3); c.bezierCurveTo(3, 8, -7, 6, -7, -1); c.bezierCurveTo(-3, -12, -5, -21, -9, -32); };
      cel(c, skin, body, 4, 1);
      c.save(); c.beginPath(); body(); c.clip();
      // Grill marks and a greasy shine.
      for (const y of [-14, -7, 0]) line(c, '#8a3520', 1.8, [[-5, y + 3], [13, y - 2]]);
      line(c, '#ffc58e', 2, [[-3, -37], [2, -39]]);
      line(c, '#f4a06a', 1.6, [[11, -13], [11, -5]]);
      c.restore();
      // A championship belt, because of course.
      poly(c, '#5b2a86', [[-6, -3], [13, -7], [12, -2], [-6, 2]], 1);
      oval(c, '#ffc61a', 6, -4, 3.6, 3, -0.2, 1);
      const cross = o.face === 'rage' || o.anim === 'fly' ? Math.sin(o.i * 2.4) * 1.6 : 0;
      eyes(c, o.face, [[-1, -29, 5.6, 2 + cross, 0.6, 1.9], [9, -28, 4.7, -1.8 - cross, -0.6, 1.8]], '#a8472a');
      c.fillStyle = '#4a0f1e'; c.strokeStyle = INK; c.lineWidth = 1.2;
      const gape = o.face === 'calm' ? 3 : 6;
      c.beginPath(); c.moveTo(-1, -21); c.quadraticCurveTo(7, -19, 13, -22); c.quadraticCurveTo(12, -20 + gape, 6, -20 + gape); c.quadraticCurveTo(0, -20 + gape, -1, -21); c.fill(); c.stroke();
      flat(c, WHITE, 3, -20.4, 3, 2.2);
      const drip = o.anim === 'run' ? wob * 2 : wob;
      cel(c, '#ff7d95', () => c.roundRect(6, -18 + gape * 0.4, 4.6, 8 + drip, 2.2), 1, 0.9);
      line(c, '#c84a68', 0.9, [[8, -17 + gape * 0.4], [8, -13 + gape * 0.4 + drip]]);
    },
  },
  bruce: {
    hip: 20, stance: 5, stride: 13, lift: 9, runLean: 0.26, legW: 6, leg: '#2f3a63', shoe: '#e9e2d0', sole: '#d8311f', arm: 5.4, skin: '#eeb07f', glove: '#d8311f', shoulder: [1, -16], specialLean: 0.75, specialHands: [[-12, 8], [24, -6]],
    paint(c, o) {
      const skin = '#eeb07f';
      line(c, '#d8311f', 3, [[-8, -31], [-15 - Math.sin(o.p) * 2, -29 + Math.sin(o.p) * 3], [-21, -31 - Math.sin(o.p) * 3]]);
      poly(c, '#d8311f', [[-11, -19], [-6, -22], [8, -22], [13, -18], [8, 1], [-7, 1]], 4);
      poly(c, skin, [[-2, -22], [6, -22], [3, -14]], 1, 0);
      line(c, '#ffd23c', 2.6, [[5, -14], [0, -9], [5, -8], [1, -2]]);
      flat(c, '#3a2430', -7, -1, 15, 3); flat(c, '#ffc61a', 1, -1, 4, 3);
      c.save(); c.translate(1, -23); c.rotate(o.head);
      box(c, skin, -7, -13, 15, 14, 3, 2);
      box(c, skin, -3, -3, 12, 6, 2, 1.5);
      line(c, '#c98a62', 1, [[0, 1.4], [5, 1.4]]);
      cel(c, '#4b2a1c', () => { c.moveTo(-9, -5); c.lineTo(-9, -16); c.quadraticCurveTo(-3, -25, 8, -22); c.quadraticCurveTo(16, -20, 14, -13); c.quadraticCurveTo(8, -16, 1, -13); c.lineTo(-4, -12); c.lineTo(-5, -5); c.closePath(); }, 3, 1);
      line(c, '#8a5536', 1.4, [[-3, -18], [4, -20], [10, -19]]);
      flat(c, '#d8311f', -8, -12.5, 17, 3);
      eyes(c, o.face, [[1.5, -6.5, 2.3, 0.7], [7, -6.5, 2.1, 0.6]], skin);
      line(c, '#4b2a1c', 2, [[-1.5, -9], [3.5, -8.6]]); line(c, '#4b2a1c', 2, [[5.5, -9], [9.6, -10.4]]);
      mouth(c, o.face, 5, -1, 7);
      c.restore();
    },
  },
  bob: {
    hip: 16, stance: 7, stride: 11, lift: 6, runLean: 0.14, legW: 8, leg: '#5a4433', shoe: '#8b5a35', sole: '#3b2620', arm: 7.4, skin: '#e8a878', glove: null, shoulder: [2, -18], specialLean: 1.05, specialHands: [[-16, 4], [-10, 10]],
    paint(c, o) {
      const skin = '#e8a878';
      const jig = Math.abs(Math.sin(o.p)) * 1.5;
      oval(c, skin, 2, -8 + jig * 0.5, 17, 12, 0, 4);
      cel(c, '#3f78c4', () => { c.moveTo(-15, -8); c.quadraticCurveTo(-18, -26, -7, -28); c.lineTo(9, -28); c.quadraticCurveTo(19, -25, 18, -8); c.quadraticCurveTo(2, -2 + jig, -15, -8); }, 5, 1);
      for (const x of [-9, 0, 9]) line(c, '#2f5c9c', 1.3, [[x, -26], [x * 1.25, -7]]);
      dot(c, '#8a4d33', 5, -1 + jig, 1.2, 1.6);
      box(c, '#7a4a2c', -14, 1, 31, 4, 1, 1); box(c, '#c9ccd6', 2, 0.5, 6, 5, 1, 1);
      c.save(); c.translate(3, -27); c.rotate(o.head);
      oval(c, skin, -8, -7, 3, 4, 0, 1);
      box(c, skin, -8, -17, 16, 17, 5, 3);
      box(c, skin, -6, -6, 18, 9, 4, 2.5);
      dot(c, '#d78f66', 6, 1, 6, 1.2);
      // Construction helmet, dented.
      cel(c, '#f2c318', () => { c.moveTo(-11, -12); c.quadraticCurveTo(-9, -23, 0, -23); c.lineTo(4, -21); c.quadraticCurveTo(11, -20, 11, -12); c.closePath(); }, 2.5, 1);
      box(c, '#f2c318', -12, -13, 27, 3, 1, 1);
      line(c, '#fff0a0', 1.4, [[-5, -19], [-1, -21]]);
      eyes(c, o.face, [[-1, -8, 2.4, -0.9, 0.5, 1], [7, -8.5, 3.1, 1.1, -0.8, 1.1]], skin);
      line(c, INK, 1.4, [[-3, -1], [3, -0.4], [9, -1.2]]);
      if (o.face !== 'calm') mouth(c, o.face, 4, -1, 10, false);
      box(c, WHITE, 5, -4, 3, 3.4, 0.5, 0.5, 0.8); box(c, WHITE, -1, -3.4, 2.4, 2.8, 0.5, 0.5, 0.8);
      c.restore();
    },
  },
  manni: {
    hip: 15, stance: 9, stride: 11, lift: 6, runLean: 0.22, legW: 9, leg: '#c9635c', shoe: '#b84d49', sole: '#7d2c33', arm: 10, skin: '#d9736a', glove: null, shoulder: [8, -22], specialLean: 0.4, specialHands: [[6, 14], [22, 14]],
    paint(c, o) {
      const mett = '#d9736a';
      const br = Math.sin(o.p) * 0.8;
      // Onion-ring spikes along the back.
      for (let k = 0; k < 9; k++) {
        const a = 2.5 + k * 0.29;
        const [x, y] = [-3 + Math.cos(a) * 20, -20 + Math.sin(a) * 23];
        const [tx, ty] = [-3 + Math.cos(a) * (33 + (k % 2) * 4 + br), -20 + Math.sin(a) * (35 + (k % 2) * 4 + br)];
        const [nx, ny] = [-Math.sin(a) * 4.4, Math.cos(a) * 4.4];
        poly(c, k % 2 ? '#f0e6f2' : '#c98fc9', [[x - nx, y - ny], [tx, ty], [x + nx, y + ny]], 1.5);
      }
      const body = () => { c.moveTo(-20, -4); c.bezierCurveTo(-28, -30, -14, -46, 4, -44); c.bezierCurveTo(20, -42, 24, -26, 19, -8); c.bezierCurveTo(16, 6, -16, 6, -20, -4); };
      cel(c, mett, body, 6, 1);
      c.save(); c.beginPath(); body(); c.clip();
      for (let k = 0; k < 40; k++) dot(c, k % 3 ? '#f0a39a' : '#a8443f', -20 + ((k * 17) % 42), -42 + ((k * 29) % 46), 1.3 + (k % 2) * 0.6, 0.9);
      c.restore();
      cel(c, light(mett, 0.12), () => { c.moveTo(6, -33); c.quadraticCurveTo(24, -36, 31, -23 + o.head * 20); c.quadraticCurveTo(24, -15, 8, -16); c.closePath(); }, 2, 1);
      oval(c, '#23130f', 31, -24 + o.head * 20, 3.4, 3, 0, 1);
      eyes(c, o.face, [[10, -32, 3.4, 1.2], [19, -32, 3, 1]], '#a8443f');
      line(c, '#6b2430', 3, [[5, -38], [13, -35.5]]); line(c, '#6b2430', 3, [[17, -35.5], [23, -37]]);
      mouth(c, o.face === 'calm' ? 'fight' : o.face, 19, -20, 14);
      poly(c, '#4f8d3a', [[-6, -45], [-1, -52], [2, -45]], 1); poly(c, '#6fb04a', [[-1, -45], [6, -51], [6, -44]], 1);
    },
  },
  nick: {
    hip: 27, stance: 3, stride: 18, lift: 13, runLean: 0.34, legW: 2.8, leg: '#ecc75c', shoe: '#19b5c9', sole: '#f4f4ec', arm: 2.8, skin: '#ecc75c', glove: null, shoulder: [1, -16], specialLean: 0.6,
    paint(c, o) {
      const pasta = '#f0cf6a';
      const w = Math.sin(o.p) * 2;
      cel(c, '#19b5c9', () => { c.moveTo(-6, -19); c.lineTo(6, -19); c.lineTo(5, 1); c.lineTo(-4, 1); c.closePath(); }, 2.5, 1);
      line(c, '#f4f4ec', 1.6, [[-4, -13], [5, -11]]); line(c, '#f4f4ec', 1.6, [[-4, -9], [5, -7]]);
      box(c, '#e8453c', -15, -20, 10, 13, 1, 2); flat(c, WHITE, -13, -16, 6, 2);
      c.save(); c.translate(1, -20); c.rotate(o.head);
      line(c, dark(pasta), 3.6, [[0, 1], [1, -4]]);
      for (let k = 0; k < 7; k++) {
        const y = -17 + k * 1.5;
        c.strokeStyle = k % 2 ? '#c9983a' : '#ffe39a'; c.lineWidth = 1.7;
        c.beginPath(); c.moveTo(-3 + k * 0.6, -15); c.quadraticCurveTo(-9 - k, y - 6 + w, -14 - (k % 3) * 3, y + w * (k % 2 ? 1 : -1)); c.stroke();
      }
      cel(c, pasta, () => c.ellipse(2, -10, 6, 8.5, 0.1, 0, 7), 2.5, 1);
      cel(c, '#19b5c9', () => { c.moveTo(-6, -12); c.quadraticCurveTo(-4, -21, 4, -20); c.quadraticCurveTo(9, -18, 9, -13); c.closePath(); }, 2, 1);
      line(c, '#0d7f90', 2.4, [[4, -13.4], [15, -13]]);
      eyes(c, o.face, [[3, -9.5, 2.5, 0.9], [8, -9.5, 2, 0.8]], pasta);
      poly(c, light(pasta), [[7, -8], [13, -5], [7, -5]], 1);
      mouth(c, o.face, 5, -3, 5);
      c.restore();
    },
  },
  schraube: {
    hip: 16, stance: 5, stride: 10, lift: 7, runLean: 0.2, legW: 4.4, leg: '#3c4450', shoe: '#6b4a34', sole: '#241a1a', arm: 5, skin: '#e3b592', glove: '#d98324', shoulder: [2, -15], specialLean: 0.25,
    paint(c, o) {
      const skin = '#e3b592';
      const f = Math.sin(o.p) * 2;
      cel(c, '#f0ede0', () => { c.moveTo(-9, -20); c.lineTo(8, -20); c.lineTo(11, 8); c.lineTo(3, 9); c.lineTo(1, 2); c.lineTo(-5, 10); c.lineTo(-15 - f, 9); c.closePath(); }, 4, 1);
      poly(c, '#4aa06a', [[-2, -20], [6, -20], [3, -10]], 1);
      for (const [x, y] of [[-7, -3], [6, 0], [-3, -9]]) dot(c, '#9bb14a', x, y, 1.6);
      line(c, '#7a4a2c', 2, [[-9, -19], [8, 1]]);
      box(c, '#c9ccd6', -8, -9, 3, 6, 0.5, 1);
      c.save(); c.translate(1, -20); c.rotate(o.head);
      for (let k = 0; k < 8; k++) { const a = 2.6 + k * 0.42; poly(c, k % 2 ? '#dfe4ee' : '#b9c0d2', [[Math.cos(a) * 6 - 2, -11 + Math.sin(a) * 5], [Math.cos(a) * (15 + (k % 2) * 3) - 2, -13 + Math.sin(a) * (13 + (k % 3) * 2) + f * 0.4], [Math.cos(a + 0.5) * 6 - 2, -11 + Math.sin(a + 0.5) * 5]], 1); }
      cel(c, skin, () => { c.moveTo(-7, -14); c.quadraticCurveTo(0, -23, 8, -15); c.lineTo(8, -4); c.quadraticCurveTo(4, 2, -2, 0); c.quadraticCurveTo(-7, -4, -7, -14); }, 3, 1);
      flat(c, '#5b4636', -8, -11.5, 16, 2.6);
      for (const [x, r] of [[0, 4.4], [8, 3.8]]) {
        oval(c, '#c98a2c', x, -10, r + 1.2, r + 1.2, 0, 1.2);
        dot(c, o.face === 'rage' ? '#ff6b3d' : '#7be0d2', x, -10, r); dot(c, '#e8fffa', x - 1.2, -11.4, 1.1);
        dot(c, INK, x + (x ? -0.9 : 1), -9.6 + (x ? 0.8 : -0.6), 1.2);
      }
      poly(c, light(skin, 0.1), [[4, -7], [12, -4], [5, -3.4]], 1);
      mouth(c, o.face === 'calm' ? 'fight' : o.face, 3, -1.8, 8);
      c.restore();
    },
  },
  nebel: {
    hip: 21, stance: 4, stride: 13, lift: 9, runLean: 0.32, legW: 4, leg: '#23223d', shoe: '#15142a', sole: '#5cf2d6', arm: 4.4, skin: '#2c2b4d', glove: '#5cf2d6', shoulder: [1, -15], specialLean: 0.8,
    paint(c, o) {
      const f = Math.sin(o.p);
      const cloak = '#34325c';
      const back = o.anim === 'idle' || o.anim === 'win' ? 0 : 9;
      cel(c, cloak, () => { c.moveTo(-6, -23); c.lineTo(8, -21); c.lineTo(9, 6); c.lineTo(5, 12 + f); c.lineTo(1, 7); c.lineTo(-4, 14 - f); c.lineTo(-9 - back * 0.5, 9); c.lineTo(-14 - back, 13 + f * 2 - back * 0.5); c.lineTo(-13 - back * 0.7, 3); c.closePath(); }, 4, 1);
      line(c, '#5cf2d6', 1.2, [[2, -14], [5, -9], [2, -5]]);
      poly(c, '#4a2f6b', [[-8, -20], [10, -20], [8, -15], [-6, -14]], 1.5);
      line(c, '#7d4fb0', 3, [[-7, -18], [-16 - back, -15 + f * 3], [-23 - back, -18 - f * 3]]);
      c.save(); c.translate(1, -21); c.rotate(o.head);
      cel(c, cloak, () => { c.moveTo(-9, 2); c.quadraticCurveTo(-13, -14, -7, -19); c.quadraticCurveTo(-3, -25, 3, -26); c.quadraticCurveTo(14, -16, 11, 0); c.closePath(); }, 3.5, 1);
      c.fillStyle = '#0b0a18'; c.beginPath(); c.ellipse(4.5, -8, 6.6, 8, 0.05, 0, 7); c.fill();
      const g = o.face === 'rage' ? '#ff5d8a' : '#5cf2d6';
      if (o.face === 'happy') { line(c, g, 1.6, [[0, -8], [2, -10], [4, -8]]); line(c, g, 1.6, [[6, -8], [8, -10], [10, -8]]); }
      else if (o.face === 'hurt') { line(c, g, 1.6, [[0, -11], [4, -7]]); line(c, g, 1.6, [[10, -11], [6, -7]]); }
      else { poly(c, g, [[-0.4, -11], [4, -8.4], [0.4, -7.6]], 0, 0); poly(c, g, [[10, -11], [6, -8.4], [9.6, -7.6]], 0, 0); }
      c.restore();
    },
  },
  kalle: {
    hip: 14, stance: 5, stride: 11, lift: 8, runLean: 0.16, legW: 4.6, leg: '#3f8f45', shoe: '#e2582f', sole: '#fff0c8', arm: 6, skin: '#55ad4e', glove: null, shoulder: [3, -16], specialLean: 0, specialHands: [[-20, -12], [21, -14]],
    paint(c, o) {
      const green = '#55ad4e';
      const s = Math.sin(o.p) * 1.4;
      const body = () => { c.moveTo(-10, 2); c.bezierCurveTo(-14 - s, -20, -12, -40, 1, -40); c.bezierCurveTo(14, -40, 15 + s, -20, 12, 2); c.quadraticCurveTo(1, 7, -10, 2); };
      cel(c, green, body, 5, 1);
      c.save(); c.beginPath(); body(); c.clip();
      for (const x of [-6, 0.5, 7]) line(c, '#367a3b', 1.4, [[x, 4], [x * 1.12, -20], [x * 0.8, -40]]);
      c.restore();
      for (const [x, y, dx, dy] of [[-12, -8, -4, -1], [-12, -18, -4, -2], [-11, -29, -4, -3], [13, -5, 4, 0], [14, -14, 4, -1], [-5, -38, -2, -4], [8, -37, 2, -4], [-4, -10, 2, 2], [4, -6, 2, 2]]) line(c, '#fff3c0', 1.2, [[x, y], [x + dx, y + dy]]);
      oval(c, '#ff5fa2', -2, -42, 4, 3.4, -0.4, 1); oval(c, '#ff5fa2', 4, -43, 4, 3.4, 0.4, 1); dot(c, '#ffd23c', 1, -42, 1.8);
      // Two different, badly caffeinated eyes and far too many teeth.
      eyes(c, o.face, [[-1, -28, 5.2, 0.9 + s * 0.6, 0.8, 1.5], [9, -29, 4, 0.2 - s * 0.6, -0.6, 2.2]], '#367a3b');
      line(c, '#2c4a1f', 2, [[-6, -36], [1, -34.4]]); line(c, '#2c4a1f', 2, [[6, -35], [13, -36]]);
      c.fillStyle = '#4a0f1e'; c.strokeStyle = INK; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(-5, -19); c.quadraticCurveTo(4, -15, 13, -20); c.quadraticCurveTo(12, -9, 4, -9.5); c.quadraticCurveTo(-4, -10, -5, -19); c.fill(); c.stroke();
      for (let k = 0; k < 5; k++) flat(c, WHITE, -3 + k * 3, -17.4 + (k === 2 ? 0.6 : 0), 2.4, 2.4);
      poly(c, '#c43a3a', [[-10, -6], [12, -8], [12, -5], [-10, -3]], 1);
    },
  },
  uschi: {
    hip: 17, stance: 7, stride: 10, lift: 6, runLean: 0.12, legW: 8, leg: '#6c7482', shoe: '#4b525f', sole: '#2a2e38', arm: 8, skin: '#8b94a5', glove: '#d8475f', shoulder: [4, -20], specialLean: 0, specialHands: [[-20, -2], [22, -4]],
    paint(c, o) {
      const steel = '#98a2b4';
      const open = o.face === 'rage';
      box(c, '#6c7482', -15, -25, 10, 22, 2, 2);
      for (const y of [-21, -16, -11]) line(c, '#3a404c', 1.3, [[-13, y], [-8, y]]);
      box(c, steel, -12, -30, 28, 32, 4, 5, 1.1);
      // Oven door with a glowing window.
      box(c, '#5d6573', -7, -21, 19, 17, 2, 1.5);
      const glow = open ? '#fff0a0' : '#ff8b2e';
      flat(c, glow, -4, -18, 13, 10); flat(c, open ? '#ff8b2e' : '#c23a1c', -4, -12 - Math.abs(Math.sin(o.p)) * 2, 13, 4 + Math.abs(Math.sin(o.p)) * 2);
      line(c, '#2a2e38', 1.1, [[2.5, -18], [2.5, -8]]); line(c, '#dfe5f0', 1.8, [[-5, -5.6], [10, -5.6]]);
      for (const x of [-5, 0, 5]) { dot(c, INK, x, -25.5, 2); dot(c, '#f4f4ec', x, -25.5, 1.3); }
      dot(c, '#ff4b3a', 11, -25.5, 1.4);
      oval(c, steel, -11, -28, 7, 5.5, 0, 2.5); oval(c, steel, 13, -28, 6, 5, 0, 2);
      c.save(); c.translate(3, -30); c.rotate(o.head * 0.6);
      // Curlers in pink, a pot for a helmet, very red lipstick.
      oval(c, '#eec09c', 1, -7, 7.5, 7.5, 0, 2);
      for (const [x, y] of [[-8, -7], [-7, -2], [9, -11]]) { oval(c, '#ff86b4', x, y, 3.4, 2.6, 0.2, 1); line(c, '#c24a7f', 0.9, [[x - 2, y], [x + 2, y]]); }
      cel(c, '#7c8698', () => { c.moveTo(-10, -9); c.lineTo(-9, -18); c.quadraticCurveTo(0, -21, 11, -18); c.lineTo(12, -9); c.closePath(); }, 3, 1);
      box(c, '#7c8698', -12, -11, 26, 3, 1, 1); line(c, '#d5dcea', 1.4, [[-6, -16], [-2, -17]]);
      oval(c, '#3a404c', 1, -20.5, 2.6, 1.8, 0, 0.6);
      eyes(c, o.face, [[1, -5.5, 2.2, 0.6], [7, -5.5, 2, 0.6]], '#7fb7d8');
      cel(c, '#d8203f', () => { c.moveTo(0, -0.6); c.quadraticCurveTo(4, -2.4, 8, -0.8); c.quadraticCurveTo(4, open ? 4 : 2.4, 0, -0.6); }, 0.6, 0.8);
      dot(c, '#4a2620', 9.4, -2, 0.8);
      c.restore();
    },
  },
};

export const bodyOf = (id) => BODIES[id];

function shoe(c, d, [x, y, turn]) {
  c.save(); c.translate(x, y - 2.4); c.rotate(turn);
  const w = d.legW + 5;
  cel(c, d.shoe, () => c.roundRect(-w * 0.42, -2.6, w, 4.4, 2), 1.2, 0.9);
  flat(c, d.sole, -w * 0.42, 1.2, w, 1.2);
  c.restore();
}

/** Draws one full frame, feet at the origin, looking right. arms: also draw the arms (without a weapon). */
export function paintHero(c, id, anim, i, arms = true) {
  const d = BODIES[id];
  const o = pose(anim, i, d);
  const hip = [0, -o.hip];
  const leg = (foot, shade, side) => {
    const from = [hip[0] + side * d.stance * 0.5, hip[1] + 1];
    const ankle = [foot[0], foot[1] - 4];
    const reach = Math.max((d.hip + 3) / 2, Math.hypot(ankle[0] - from[0], ankle[1] - from[1]) / 2 + 0.1);
    limb(c, shade ? dark(d.leg, 0.25) : d.leg, d.legW, [from, joint(from, ankle, reach, 1), ankle]);
    shoe(c, d, foot);
  };
  const arm = (hand, shade) => {
    const from = [d.shoulder[0] - (shade ? 7 : 0), d.shoulder[1]];
    const to = [from[0] + hand[0], from[1] + hand[1]];
    const l = Math.max(9, Math.hypot(hand[0], hand[1]) / 2 + 0.6);
    limb(c, shade ? dark(d.skin, 0.25) : d.skin, d.arm, [from, joint(from, to, l, -1), to]);
    oval(c, d.glove ?? light(d.skin, 0.08), to[0], to[1], d.arm * 0.62 + 0.8, d.arm * 0.6 + 0.8, 0, 1);
  };
  const hands = o.hands ?? (arms ? [[-4 - Math.cos(o.p) * (anim === 'run' ? 9 : 1), 13], [5 + Math.cos(o.p) * (anim === 'run' ? 10 : 1), anim === 'run' ? 9 : 13]] : null);
  leg(o.far, true, -1);
  c.save(); c.translate(hip[0], hip[1]); c.rotate(o.lean); if (hands) arm(hands[0], true); c.restore();
  leg(o.near, false, 1);
  c.save(); c.translate(hip[0], hip[1]); c.rotate(o.lean); d.paint(c, o); if (hands) arm(hands[1], false); c.restore();
}

/** Where the shoulder is in a frame, so that the weapon can be hung on. */
export function shoulderAt(id, anim, i) {
  const d = BODIES[id];
  const o = pose(anim, i, d);
  const [x, y] = d.shoulder;
  return [x * Math.cos(o.lean) - y * Math.sin(o.lean), -o.hip + x * Math.sin(o.lean) + y * Math.cos(o.lean)];
}

const frames = new Map();
export function heroFrame(id, anim, i, arms = false, res = 1) {
  const key = `${id}|${anim}|${i}|${arms}|${res}`;
  let el = frames.get(key);
  if (!el) frames.set(key, el = bake(112, 96, 56, 84, (c) => paintHero(c, id, anim, i, arms), { res }));
  return el;
}
