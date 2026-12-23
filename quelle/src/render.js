import { drawHero, drawSnail, drawBee, star, INK } from './art.js';
import { tileAt } from './sim.js';
import { FLY_SECONDS } from './heroes.js';

const cache = new Map();

/** Tiles are painted once per size and then copied. */
function sprite(name, size, paint) {
  const key = `${name}:${size}`;
  if (!cache.has(key)) {
    if (cache.size > 80) cache.clear();
    const el = document.createElement('canvas');
    el.width = el.height = size;
    const c = el.getContext('2d');
    c.scale(size, size);
    paint(c);
    cache.set(key, el);
  }
  return cache.get(key);
}

const rect = (c, color, x, y, w, h) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
function frame(c, color, dark) {
  rect(c, INK, 0, 0, 1, 1);
  rect(c, dark, 0.05, 0.05, 0.9, 0.9);
  rect(c, color, 0.05, 0.05, 0.9, 0.76);
}
const line = (c, pts, w = 0.05, color = INK) => {
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
};

const PAINT = {
  soil(c) {
    rect(c, '#9c5b36', 0, 0, 1, 1);
    for (const [x, y, w] of [[0.15, 0.25, 0.2], [0.6, 0.55, 0.24], [0.25, 0.78, 0.14]]) { c.fillStyle = '#824827'; c.beginPath(); c.roundRect(x, y, w, 0.1, 0.05); c.fill(); }
  },
  grass(c) {
    PAINT.soil(c);
    rect(c, INK, 0, 0, 1, 0.4);
    rect(c, '#62b446', 0, 0.05, 1, 0.28);
    c.fillStyle = INK;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0.17 + i / 3, 0.36, 0.17, 0, Math.PI); c.fill(); }
    c.fillStyle = '#62b446';
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0.17 + i / 3, 0.32, 0.14, 0, Math.PI); c.fill(); }
    rect(c, '#97d85c', 0, 0.05, 1, 0.09);
  },
  B(c) {
    frame(c, '#f3b03c', '#c97e1e');
    rect(c, '#ffd273', 0.05, 0.05, 0.9, 0.12);
    for (const [x, y] of [[0.18, 0.3], [0.82, 0.3], [0.18, 0.68], [0.82, 0.68]]) { c.fillStyle = '#a8641a'; c.beginPath(); c.arc(x, y, 0.055, 0, 7); c.fill(); }
  },
  d(c) {
    frame(c, '#f1d3b0', '#cfa27a');
    line(c, [[0.5, 0.05], [0.4, 0.3], [0.6, 0.48], [0.45, 0.72], [0.55, 0.95]], 0.05, '#8a5a3a');
    line(c, [[0.6, 0.48], [0.86, 0.4]], 0.04, '#8a5a3a');
    line(c, [[0.4, 0.3], [0.14, 0.42]], 0.04, '#8a5a3a');
  },
  D(c) {
    frame(c, '#8d8fab', '#62647f');
    rect(c, '#adb0c9', 0.05, 0.05, 0.9, 0.1);
    line(c, [[0.05, 0.5], [0.95, 0.5]]); line(c, [[0.35, 0.05], [0.35, 0.5]]); line(c, [[0.7, 0.5], [0.7, 0.95]]);
  },
  '^'(c) {
    for (const x of [0, 0.5]) {
      c.beginPath(); c.moveTo(x + 0.03, 1); c.lineTo(x + 0.25, 0.32); c.lineTo(x + 0.47, 1); c.closePath();
      c.fillStyle = '#e6e9f5'; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.06; c.lineJoin = 'round'; c.stroke();
      line(c, [[x + 0.27, 0.5], [x + 0.36, 0.86]], 0.05, '#a3a8c4');
    }
  },
};

export function layout(width, height) {
  const tile = Math.max(8, Math.min(height / 14, width / 13));
  const portrait = height > width;
  return { tile, top: portrait ? Math.max(0, (height - 14 * tile) * 0.35) : height - 14 * tile };
}

/** camX: left edge in tiles. The hero stands left of the middle, so there is time to react. */
export const cameraFor = (x, level, columns) => Math.max(0, Math.min(level.w - columns, x - columns * 0.4));

function background(c, w, h, tile, top, cam) {
  const base = top + 12 * tile;
  const sky = c.createLinearGradient(0, 0, 0, base);
  sky.addColorStop(0, '#49b6e8');
  sky.addColorStop(0.75, '#c9efef');
  sky.addColorStop(1, '#fff3c4');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  c.fillStyle = '#fff8d6';
  c.beginPath(); c.arc(w * 0.78, top + tile * 2.6, tile * 1.1, 0, 7); c.fill();
  c.fillStyle = '#ffffff';
  for (let i = -1; i < w / tile / 7 + 2; i++) {
    const off = (cam * 0.12) % 7;
    const x = (i * 7 - off) * tile;
    const n = i + Math.floor((cam * 0.12) / 7);
    const y = top + (1.6 + (((n * 37) % 5) + 5) % 5 * 0.6) * tile;
    c.beginPath();
    c.ellipse(x, y, tile * 1.3, tile * 0.36, 0, 0, 7); c.ellipse(x - tile * 0.35, y - tile * 0.3, tile * 0.55, tile * 0.45, 0, 0, 7); c.ellipse(x + tile * 0.4, y - tile * 0.2, tile * 0.45, tile * 0.36, 0, 0, 7);
    c.fill();
  }
  const hills = (color, speed, height, step, wide) => {
    c.fillStyle = color;
    const off = (cam * speed) % step;
    const first = Math.floor((cam * speed) / step);
    for (let i = -1; i < w / tile / step + 2; i++) {
      const tall = height * (0.75 + 0.25 * Math.sin((i + first) * 2.1));
      c.beginPath(); c.ellipse((i * step - off) * tile, base + tile * 0.6, wide * tile, tall * tile, 0, Math.PI, 0); c.fill();
    }
  };
  hills('#a5dcb4', 0.2, 5.5, 9, 7);
  hills('#7cc98a', 0.4, 3.4, 6, 4.8);
  // Holes in the ground open into the dark.
  const pit = c.createLinearGradient(0, base, 0, base + 2 * tile);
  pit.addColorStop(0, '#4c8f7a');
  pit.addColorStop(1, INK);
  c.fillStyle = pit;
  c.fillRect(0, base, w, 2 * tile);
  if (base + 2 * tile < h) { c.fillStyle = '#9c5b36'; c.fillRect(0, top + 14 * tile - 1, w, h); }
}

function coin(c, t, i, taken) {
  const wide = Math.abs(Math.cos(t * 3 + i * 0.5)) * 0.24 + 0.05;
  c.globalAlpha = taken ? 0.35 : 1;
  c.beginPath(); c.ellipse(0, 0, wide, 0.29, 0, 0, 7);
  c.fillStyle = taken ? '#cfd6e4' : '#ffd034'; c.fill();
  c.strokeStyle = INK; c.lineWidth = 0.07; c.stroke();
  if (wide > 0.16) { c.beginPath(); c.ellipse(0, 0, wide * 0.5, 0.15, 0, 0, 7); c.strokeStyle = taken ? '#9aa3b8' : '#c98a10'; c.lineWidth = 0.06; c.stroke(); }
  c.globalAlpha = 1;
}

/** view: {width, height, look, oldCoins: Set, alpha, prevX, prevY, particles, time, moveTime} in CSS pixels. */
export function render(c, sim, view) {
  const { width: w, height: h } = view;
  const { level, hero } = sim;
  const { tile, top } = layout(w, h);
  const columns = w / tile;
  const hx = view.prevX + (hero.x - view.prevX) * view.alpha;
  const hy = view.prevY + (hero.y - view.prevY) * view.alpha;
  const cam = cameraFor(hx, level, columns);
  background(c, w, h, tile, top, cam);

  const from = Math.max(0, Math.floor(cam));
  const to = Math.min(level.w - 1, Math.ceil(cam + columns));
  const ratio = c.getTransform().a;
  const size = Math.ceil(tile * ratio);
  const px = (x) => Math.round((x - cam) * tile * ratio) / ratio;
  const py = (y) => Math.round((top + y * tile) * ratio) / ratio;
  const at = (x, y, paint, flip = 1) => {
    c.save(); c.translate((x - cam) * tile, top + y * tile); c.scale(tile * flip, tile); paint(); c.restore();
  };

  for (let x = from; x <= to; x++) {
    for (let y = 0; y < level.h; y++) {
      const t = tileAt(sim, x, y);
      if (t === ' ') continue;
      const name = t === '#' ? (y === 0 || level.tiles[y - 1][x] === '#' ? 'soil' : 'grass') : t;
      c.drawImage(sprite(name, size, PAINT[name]), px(x), py(y), tile + 0.5, tile + 0.5);
      if (t !== '#') continue;
      const edge = tile * 0.07;
      c.fillStyle = INK;
      if (y < level.h - 1 && level.tiles[y + 1][x] !== '#') c.fillRect(px(x), py(y + 1) - edge, tile + 0.5, edge);
      if (x > 0 && level.tiles[y][x - 1] !== '#') c.fillRect(px(x), py(y), edge, tile);
      if (x < level.w - 1 && level.tiles[y][x + 1] !== '#') c.fillRect(px(x + 1) - edge, py(y), edge, tile);
    }
  }
  const seen = (x) => x > cam - 3 && x < cam + columns + 3;

  level.checkpoints.forEach((p, i) => seen(p.x) && at(p.x, p.y, () => {
    const on = i <= sim.checkpoint;
    line(c, [[0, 0], [0, -1.7]], 0.16); line(c, [[0, 0], [0, -1.7]], 0.07, '#fff4dc');
    const wave = on ? Math.sin(view.time * 6) * 0.06 : 0;
    c.beginPath(); c.moveTo(0.04, -1.68); c.lineTo(0.8, -1.44 + wave); c.lineTo(0.04, -1.14); c.closePath();
    c.fillStyle = on ? '#62b446' : '#cfd6e4'; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.07; c.stroke();
  }));
  if (level.flag && seen(level.flag.x)) at(level.flag.x, level.flag.y, () => {
    line(c, [[0, 0], [0, -4]], 0.2); line(c, [[0, 0], [0, -4]], 0.1, '#fff4dc');
    for (let k = 0; k < 12; k++) {
      const [i, j] = [k % 4, Math.floor(k / 4)];
      const wave = Math.sin(view.time * 5 - i) * 0.07 * i;
      rect(c, (i + j) % 2 ? INK : '#fff', 0.06 + i * 0.36, -3.9 + j * 0.36 + wave, 0.37, 0.37);
    }
    star(c, 0, -4.1, 0.28);
  });

  level.coins.forEach((p, i) => {
    if (seen(p.x) && !sim.coinsTaken.has(i)) at(p.x, p.y + Math.sin(view.time * 3 + p.x) * 0.05, () => coin(c, view.time, i, view.oldCoins.has(i)));
  });
  for (const e of sim.enemies) {
    if (e.dead || !seen(e.x)) continue;
    at(e.x, e.y, () => (e.kind === 'f' ? drawBee : drawSnail)(c, view.time + e.homeX, e.stun > 0), e.dir);
    if (e.stun > 0) at(e.x, e.y, () => { for (let i = 0; i < 3; i++) star(c, Math.cos(view.time * 5 + i * 2.1) * 0.4, -1.1 + Math.sin(view.time * 5 + i * 2.1) * 0.1, 0.12); });
  }

  if (!(hero.safe > 0 && Math.floor(view.time * 12) % 2)) {
    at(hx, hy, () => drawHero(c, sim.heroId, view.look, {
      t: view.time, run: view.moveTime * 14, moving: Math.abs(hero.vx) > 0.6, air: !hero.ground, vy: hero.vy, flying: hero.flying,
      charge: hero.charge > 0, punch: hero.punch, dazed: hero.dazed > 0, dumb: hero.dumb > 0,
    }), hero.face);
  }
  if (hero.dumb > 0) at(hx, hy - 0.8, () => {
    c.beginPath(); c.arc(0, 0, 4 * (1 - hero.dumb / 0.6), 0, 7); c.strokeStyle = `rgba(242,119,168,${hero.dumb / 0.6})`; c.lineWidth = 0.18; c.stroke();
  });
  if (sim.heroId === 'sausage' && (hero.flying || hero.fuel < FLY_SECONDS)) at(hx, hy - (view.look?.hat ? 2.1 : 1.75), () => {
    const share = hero.fuel / FLY_SECONDS;
    c.fillStyle = INK; c.beginPath(); c.roundRect(-0.7, -0.13, 1.4, 0.26, 0.13); c.fill();
    if (share > 0.02) { c.fillStyle = share < 0.25 ? '#e2483d' : '#ffd034'; c.beginPath(); c.roundRect(-0.64, -0.07, 1.28 * share, 0.14, 0.07); c.fill(); }
  });
  for (const p of view.particles) if (seen(p.x)) at(p.x, p.y, () => {
    c.globalAlpha = Math.min(1, p.life * 3); c.rotate(p.turn); rect(c, p.color, -p.size / 2, -p.size / 2, p.size, p.size);
  });
}
