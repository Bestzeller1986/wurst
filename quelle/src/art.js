// Everything about how the heroes look. One unit is one tile; the origin is between the feet, up is negative.
import { ITEM } from './items.js';

export const INK = '#2a1f3d';
const SKIN = '#f3b98a';
const LINE = 0.07;
const TAU = Math.PI * 2;

const COLORS = {
  bruce: { main: '#e2483d', dark: '#a82c2a' },
  bob: { main: '#3f7fd1', dark: '#285799' },
  sausage: { main: '#d8693f', dark: '#a84626' },
};

const REST = { t: 0, run: 0, moving: false, air: false, vy: 0, flying: false, charge: false, punch: 0, dazed: false, dumb: false };

function shape(c, fill, path, line = LINE) {
  c.beginPath();
  path(c);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (line) { c.strokeStyle = INK; c.lineWidth = line; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
}
const oval = (c, fill, x, y, rx, ry = rx, line = LINE, turn = 0) => shape(c, fill, () => c.ellipse(x, y, rx, ry, turn, 0, TAU), line);
const box = (c, fill, x, y, w, h, r, line = LINE) => shape(c, fill, () => c.roundRect(x, y, w, h, r), line);

/** A limb: outlined thick line through the points. */
function limb(c, color, width, points) {
  for (const [style, w] of [[INK, width + LINE * 2], [color, width]]) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.strokeStyle = style; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke();
  }
}

function legs(c, p, { hip, spread, width, color, shoe }) {
  for (const side of [-1, 1]) {
    const swing = p.air ? side * 0.16 : p.moving ? Math.sin(p.run + (side > 0 ? Math.PI : 0)) * 0.26 : 0;
    const lift = p.moving && !p.air ? Math.max(0, Math.cos(p.run + (side > 0 ? Math.PI : 0))) * 0.12 : p.air ? 0.08 : 0;
    const x = side * spread;
    limb(c, color, width, [[x, hip], [x + swing, -0.12 - lift]]);
    oval(c, shoe, x + swing + 0.06, -0.09 - lift, 0.15, 0.09);
  }
}

function eye(c, x, y, r, px, py, pr = r * 0.45) {
  oval(c, '#fff', x, y, r, r, Math.min(LINE * 0.8, r * 0.45));
  oval(c, INK, x + px, y + py, pr, pr, 0);
}

function bruce(c, p, col) {
  legs(c, p, { hip: -0.5, spread: 0.14, width: 0.17, color: '#37406b', shoe: '#fff4dc' });
  const swing = p.moving ? Math.sin(p.run) * 0.22 : 0;
  limb(c, SKIN, 0.16, [[-0.24, -0.82], [-0.38 - swing * 0.3, -0.6], [-0.26 + swing, -0.46]]);
  // A broad chest on narrow hips.
  shape(c, col.main, () => { c.moveTo(-0.36, -0.94); c.lineTo(0.36, -0.94); c.lineTo(0.2, -0.42); c.lineTo(-0.2, -0.42); c.closePath(); });
  shape(c, '#ffd34d', () => { c.moveTo(0.1, -0.88); c.lineTo(-0.06, -0.66); c.lineTo(0.05, -0.66); c.lineTo(-0.03, -0.48); c.lineTo(0.18, -0.72); c.lineTo(0.06, -0.72); c.closePath(); }, LINE * 0.5);
  if (p.punch > 0) {
    limb(c, SKIN, 0.2, [[0.24, -0.8], [0.72, -0.78]]);
    oval(c, SKIN, 0.86, -0.78, 0.19, 0.18);
  } else {
    limb(c, SKIN, 0.17, [[0.26, -0.82], [0.42, -0.62], [0.36 - swing, -0.48]]);
    oval(c, SKIN, 0.37 - swing, -0.46, 0.11);
  }
  // Square jaw, quiff, one confident eyebrow.
  box(c, SKIN, -0.24, -1.42, 0.52, 0.5, [0.14, 0.14, 0.2, 0.2]);
  shape(c, '#4a2b1c', () => { c.moveTo(-0.28, -1.18); c.lineTo(-0.28, -1.44); c.quadraticCurveTo(0.0, -1.62, 0.36, -1.52); c.quadraticCurveTo(0.34, -1.32, 0.06, -1.32); c.lineTo(-0.14, -1.3); c.lineTo(-0.16, -1.16); c.closePath(); });
  eye(c, 0.0, -1.19, 0.085, 0.03, 0, 0.042);
  eye(c, 0.2, -1.19, 0.085, 0.03, 0, 0.042);
  shape(c, null, () => { c.moveTo(0.12, -1.29); c.lineTo(0.27, -1.34); }, LINE * 0.7);
  shape(c, '#fff', () => { c.moveTo(0.0, -1.07); c.quadraticCurveTo(0.14, -1.05, 0.24, -1.09); c.quadraticCurveTo(0.18, -0.96, 0.08, -0.98); c.closePath(); }, LINE * 0.4);
  return { x: 0.02, y: -1.42, w: 0.6, eyes: [0.11, -1.2, 0.36], lip: [0.13, -1.09], back: [-0.3, -0.9] };
}

function bob(c, p, col) {
  legs(c, p, { hip: -0.4, spread: 0.2, width: 0.2, color: '#5b4636', shoe: '#8a5a3a' });
  const lean = p.charge ? 0.3 : 0;
  c.save();
  c.translate(0, -0.4);
  c.rotate(lean);
  c.translate(0, 0.4);
  const swing = p.moving ? Math.sin(p.run) * 0.12 : 0;
  limb(c, SKIN, 0.24, [[-0.42, -0.86], [-0.52, -0.6], [-0.46 + swing, -0.36]]);
  // A barrel with a belly that the shirt does not quite cover.
  oval(c, SKIN, 0.02, -0.6, 0.46, 0.34);
  shape(c, col.main, () => { c.moveTo(-0.45, -0.58); c.quadraticCurveTo(-0.52, -1.02, -0.26, -1.06); c.lineTo(0.28, -1.06); c.quadraticCurveTo(0.56, -1.0, 0.48, -0.56); c.quadraticCurveTo(0.02, -0.42, -0.45, -0.58); });
  oval(c, INK, 0.12, -0.4, 0.03, 0.04, 0);
  limb(c, SKIN, 0.25, [[0.42, -0.86], [0.56, -0.62], [0.52 - swing, -0.38]]);
  oval(c, SKIN, 0.52 - swing, -0.34, 0.15);
  // Small head, far-apart eyes looking two ways, big jaw with one tooth.
  oval(c, SKIN, -0.16, -1.2, 0.08, 0.1);
  box(c, SKIN, -0.18, -1.44, 0.48, 0.5, [0.2, 0.2, 0.12, 0.12]);
  box(c, SKIN, -0.12, -1.14, 0.52, 0.24, 0.1);
  box(c, SKIN, -0.13, -1.24, 0.38, 0.2, 0.05, 0);
  shape(c, '#c98a3c', () => { for (const x of [-0.06, 0.04, 0.14]) { c.moveTo(x, -1.43); c.quadraticCurveTo(x - 0.02, -1.54, x + 0.07, -1.55); } }, LINE);
  eye(c, -0.02, -1.27, 0.075, -0.03, 0.02, 0.028);
  eye(c, 0.25, -1.29, 0.09, 0.035, -0.03, 0.03);
  shape(c, null, () => { c.moveTo(0.0, -1.04); c.quadraticCurveTo(0.16, -1.07, 0.32, -1.04); }, LINE * 0.6);
  box(c, '#fff', 0.19, -1.14, 0.08, 0.09, 0.01, LINE * 0.4);
  c.restore();
  return { x: 0.06, y: -1.42, w: 0.5, eyes: [0.12, -1.28, 0.44], lip: [0.15, -1.14], back: [-0.42, -1.0], lean };
}

function sausage(c, p, col) {
  const wob = Math.sin(p.t * 9) * 0.05;
  if (p.air) {
    for (const s of [-1, 1]) limb(c, col.dark, 0.05, [[s * 0.1, -0.36], [s * 0.16 + wob * 2, -0.2], [s * 0.1 - wob * 3, -0.04]]);
  } else legs(c, p, { hip: -0.36, spread: 0.12, width: 0.05, color: col.dark, shoe: '#fff4dc' });
  // Thin arms: flapping like mad in flight.
  const flap = p.flying ? Math.sin(p.t * 42) * 0.38 : p.moving ? Math.sin(p.run) * 0.12 : 0.1 + wob;
  limb(c, col.dark, 0.05, [[-0.2, -0.66], [-0.42, -0.66 + flap * 0.4], [-0.6, -0.62 + flap]]);
  // The bent sausage itself with its two tied ends.
  c.save();
  c.rotate(p.flying ? 0.22 : wob * 0.6);
  shape(c, col.dark, () => { c.moveTo(-0.13, -1.22); c.lineTo(-0.34, -1.36); c.lineTo(-0.12, -1.42); c.closePath(); });
  shape(c, col.dark, () => { c.moveTo(0.02, -0.28); c.lineTo(-0.16, -0.14); c.lineTo(0.14, -0.14); c.closePath(); });
  shape(c, col.main, () => {
    c.moveTo(-0.2, -1.2); c.bezierCurveTo(-0.16, -1.42, 0.18, -1.4, 0.26, -1.16);
    c.bezierCurveTo(0.4, -0.86, 0.38, -0.5, 0.2, -0.3); c.bezierCurveTo(0.08, -0.18, -0.18, -0.24, -0.18, -0.44);
    c.bezierCurveTo(-0.08, -0.72, -0.1, -0.92, -0.2, -1.2);
  });
  c.globalAlpha = 0.45;
  shape(c, null, () => { c.moveTo(0.23, -0.62); c.quadraticCurveTo(0.24, -0.48, 0.14, -0.38); }, 0);
  c.strokeStyle = '#ffe3b8'; c.lineWidth = 0.07;
  c.beginPath(); c.moveTo(0.27, -0.72); c.quadraticCurveTo(0.27, -0.5, 0.17, -0.38); c.stroke();
  c.globalAlpha = 1;
  // Bulging cross-eyes. In flight both look backwards.
  const look = p.flying ? [-0.08, -0.08] : p.dumb ? [Math.sin(p.t * 25) * 0.08, Math.cos(p.t * 25) * 0.08] : [0.07, -0.07];
  eye(c, -0.02, -1.08, 0.16, look[0], 0.02, 0.055);
  eye(c, 0.28, -1.04, 0.13, look[1], -0.02, 0.05);
  shape(c, '#7a2331', () => { c.moveTo(0.0, -0.84); c.quadraticCurveTo(0.18, -0.68, 0.32, -0.84); c.closePath(); });
  shape(c, '#ff8fa3', () => { c.moveTo(0.1, -0.78); c.lineTo(0.13, -0.58 + wob); c.quadraticCurveTo(0.2, -0.5 + wob, 0.26, -0.58 + wob); c.lineTo(0.25, -0.79); }, LINE * 0.8);
  c.restore();
  limb(c, col.dark, 0.05, [[0.26, -0.62], [0.46, -0.62 + flap * 0.4], [0.64, -0.58 + flap]]);
  return { x: 0.04, y: -1.3, w: 0.44, eyes: [0.13, -1.06, 0.5], lip: [0.15, -0.88], back: [-0.14, -0.86], lean: p.flying ? 0.22 : 0, pivot: 0 };
}

const HATS = {
  kappe(c) {
    shape(c, '#2fa39a', () => { c.moveTo(-0.5, 0.06); c.quadraticCurveTo(-0.46, -0.52, 0.04, -0.5); c.quadraticCurveTo(0.46, -0.46, 0.5, 0.06); c.closePath(); });
    shape(c, '#1d766f', () => { c.moveTo(0.1, 0.08); c.quadraticCurveTo(0.6, -0.12, 0.98, 0.1); c.quadraticCurveTo(0.6, 0.18, 0.1, 0.08); });
  },
  party(c) {
    shape(c, '#ffd34d', () => { c.moveTo(-0.38, 0.06); c.lineTo(0.02, -0.95); c.lineTo(0.42, 0.06); c.closePath(); });
    for (const [x, y, f] of [[-0.12, -0.12, '#e2483d'], [0.16, -0.22, '#3f7fd1'], [0, -0.5, '#e2483d']]) oval(c, f, x, y, 0.08, 0.08, 0);
    oval(c, '#f277a8', 0.02, -0.98, 0.14);
  },
  koch(c) {
    for (const [x, y] of [[-0.32, -0.52], [0.34, -0.52], [0.02, -0.68]]) oval(c, '#fff', x, y, 0.3, 0.28);
    box(c, '#fff', -0.4, -0.5, 0.82, 0.56, 0.08);
    box(c, '#fff', -0.34, -0.56, 0.7, 0.24, 0.1, 0);
  },
  propeller(c, t) {
    shape(c, '#e2483d', () => { c.moveTo(-0.5, 0.06); c.quadraticCurveTo(-0.44, -0.5, 0, -0.5); c.quadraticCurveTo(0.44, -0.5, 0.5, 0.06); c.closePath(); });
    shape(c, '#ffd34d', () => { c.moveTo(-0.17, 0.06); c.quadraticCurveTo(-0.14, -0.44, 0, -0.5); c.quadraticCurveTo(0.14, -0.44, 0.17, 0.06); c.closePath(); });
    shape(c, null, () => { c.moveTo(0, -0.5); c.lineTo(0, -0.72); });
    const w = Math.cos(t * 14) * 0.5;
    oval(c, '#3f7fd1', w / 2, -0.74, Math.abs(w / 2) + 0.02, 0.07);
    oval(c, '#3f7fd1', -w / 2, -0.74, Math.abs(w / 2) + 0.02, 0.07);
  },
  krone(c) {
    shape(c, '#ffc93c', () => { c.moveTo(-0.46, 0.06); c.lineTo(-0.54, -0.56); c.lineTo(-0.24, -0.28); c.lineTo(0, -0.7); c.lineTo(0.24, -0.28); c.lineTo(0.54, -0.56); c.lineTo(0.46, 0.06); c.closePath(); });
    oval(c, '#e2483d', 0, -0.14, 0.1, 0.1);
  },
};

/** look: {color, hat, extra} with item ids or null. */
export function drawHero(c, heroId, look, pose = {}) {
  const p = { ...REST, ...pose };
  const col = look?.color ? ITEM[look.color] : COLORS[heroId];
  c.save();
  if (look?.extra === 'umhang') {
    const back = { bruce: [-0.22, -0.92], bob: [-0.3, -1.02], sausage: [-0.08, -0.84] }[heroId];
    const wave = Math.sin(p.t * 8) * 0.08;
    const pull = p.moving || p.air ? 0.5 : 0.14;
    const lift = p.air ? -Math.max(-0.3, Math.min(0.4, p.vy * 0.04)) : 0;
    shape(c, '#8a2be2', () => {
      c.moveTo(back[0] + 0.24, back[1]); c.lineTo(back[0] - 0.04, back[1]);
      c.quadraticCurveTo(back[0] - pull * 0.6, back[1] + 0.3, back[0] - pull - 0.16, -0.18 - (p.moving ? 0.16 : 0) + lift + wave);
      c.lineTo(back[0] + 0.12, -0.2 + lift * 0.5 - wave); c.closePath();
    });
  }
  const head = { bruce, bob, sausage }[heroId](c, p, col);
  if (head.lean) {
    const py = heroId === 'bob' ? -0.4 : 0;
    c.translate(0, py); c.rotate(head.lean); c.translate(0, -py);
  }
  if (look?.extra === 'brille') {
    const [x, y, w] = head.eyes;
    box(c, INK, x - w * 0.55, y - 0.09, w * 0.5, 0.19, [0.03, 0.03, 0.08, 0.08], LINE * 0.6);
    box(c, INK, x + w * 0.05, y - 0.09, w * 0.5, 0.19, [0.03, 0.03, 0.08, 0.08], LINE * 0.6);
    shape(c, null, () => { c.moveTo(x - w * 0.8, y - 0.06); c.lineTo(x + w * 0.5, y - 0.06); });
    c.strokeStyle = '#ffffffaa'; c.lineWidth = 0.03;
    c.beginPath(); c.moveTo(x - w * 0.42, y - 0.04); c.lineTo(x - w * 0.3, y + 0.03); c.moveTo(x + w * 0.18, y - 0.04); c.lineTo(x + w * 0.3, y + 0.03); c.stroke();
  }
  if (look?.extra === 'bart') {
    const [x, y] = head.lip;
    shape(c, '#3b2417', () => {
      c.moveTo(x, y - 0.03); c.quadraticCurveTo(x + 0.14, y - 0.12, x + 0.32, y - 0.06); c.quadraticCurveTo(x + 0.18, y + 0.08, x, y + 0.03);
      c.quadraticCurveTo(x - 0.18, y + 0.08, x - 0.32, y - 0.06); c.quadraticCurveTo(x - 0.14, y - 0.12, x, y - 0.03);
    }, LINE * 0.5);
  }
  if (look?.hat) {
    c.save();
    c.translate(head.x, head.y);
    c.scale(head.w, head.w);
    HATS[look.hat](c, p.t);
    c.restore();
  }
  if (p.dazed) {
    for (let i = 0; i < 3; i++) {
      const a = p.t * 6 + (i * TAU) / 3;
      star(c, Math.cos(a) * 0.42, -1.68 + Math.sin(a) * 0.1, 0.1);
    }
  }
  c.restore();
}

export function star(c, x, y, r, fill = '#ffd34d') {
  shape(c, fill, () => {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const d = i % 2 ? r * 0.5 : r;
      c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    c.closePath();
  }, LINE * 0.5);
}

export function drawSnail(c, t, stunned) {
  const s = stunned ? 0 : Math.sin(t * 6) * 0.03;
  shape(c, '#f4e3a1', () => { c.moveTo(-0.44, 0); c.lineTo(0.46 + s, 0); c.quadraticCurveTo(0.56, -0.5, 0.36, -0.5); c.quadraticCurveTo(0.22, -0.46, 0.2, -0.2); c.lineTo(-0.3, -0.18); c.closePath(); });
  limb(c, '#f4e3a1', 0.05, [[0.34, -0.46], [0.3, -0.7]]);
  limb(c, '#f4e3a1', 0.05, [[0.42, -0.46], [0.5, -0.68]]);
  eye(c, 0.3, -0.72, 0.08, stunned ? 0 : 0.03, 0);
  eye(c, 0.5, -0.7, 0.08, stunned ? 0 : 0.03, 0);
  oval(c, '#b0508f', -0.1, -0.4, 0.34, 0.33);
  shape(c, null, () => { c.arc(-0.1, -0.4, 0.2, 0.4, 5.4); c.arc(-0.06, -0.38, 0.08, 5.4, 9); }, LINE * 0.9);
}

export function drawBee(c, t, stunned) {
  const flap = stunned ? 0.2 : Math.sin(t * 50) * 0.5;
  for (const s of [0, 0.14]) oval(c, '#e9f7ffcc', -0.1 + s, -0.72, 0.13, 0.24, LINE * 0.7, -0.5 + flap * 0.6);
  shape(c, INK, () => { c.moveTo(-0.42, -0.4); c.lineTo(-0.58, -0.36); c.lineTo(-0.42, -0.3); c.closePath(); }, LINE * 0.5);
  oval(c, '#ffc93c', 0, -0.36, 0.44, 0.3);
  c.save();
  c.beginPath(); c.ellipse(0, -0.36, 0.42, 0.28, 0, 0, TAU); c.clip();
  c.fillStyle = INK; c.fillRect(-0.26, -0.7, 0.13, 0.7); c.fillRect(-0.02, -0.7, 0.13, 0.7);
  c.restore();
  eye(c, 0.26, -0.44, 0.09, stunned ? 0 : 0.03, 0);
  shape(c, null, () => { c.moveTo(0.16, -0.58); c.lineTo(0.34, -0.52); });
}
