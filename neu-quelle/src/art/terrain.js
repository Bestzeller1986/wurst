// Paints the ground pixel by pixel: grass, earth, rock, ruins, cave walls and planks.
import { T } from '../game/grid.js';
import { makeCanvas } from './bake.js';
import { hash, noise, cells, rgb } from './noise.js';
import { WORKS } from './works.js';
import { growProps } from './props.js';

export const CHUNK = 12 * T;
const ramp = (list) => list.map(rgb);
const JUNGLE_EARTH = ramp(['#9a6238', '#7a4a2e', '#5b3526', '#40251f', '#2a181b', '#190f17', '#100a12']);
const JUNGLE_GRASS = ramp(['#e2f25c', '#a6da3e', '#6cb934', '#3f8c31', '#24622c', '#17402a']);
const STONE = ramp(['#a9a4c9', '#7b78a6', '#565484', '#3d3b66', '#29274a', '#1a1733', '#100d22']);
const MOSS = ramp(['#8ff0b4', '#4fc08c', '#2c8a70', '#1d5a58']);
const SAND = ramp(['#d9c79a', '#b9a47a', '#99865f', '#7a6a4e', '#564a3c', '#35302e', '#100a12']);
const DARK_WALL = ramp(['#37325c', '#2c284e', '#231f41', '#1a1733', '#120f26']);
const WOOD = ramp(['#e0aa62', '#b87a3e', '#8f5a2e', '#643b22', '#3a2118']);
const OUT = rgb('#140b16');
const DEEP = [5, 12, 24, 40, 60, 84];

/** Distance in pixels to the next pixel where mask is 0, up to about 100. */
function distances(mask, w, h) {
  const d = new Float32Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = mask[i] ? 200 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!d[i]) continue;
    let m = d[i];
    if (x) m = Math.min(m, d[i - 1] + 1);
    if (y) { m = Math.min(m, d[i - w] + 1); if (x) m = Math.min(m, d[i - w - 1] + 1.41); if (x < w - 1) m = Math.min(m, d[i - w + 1] + 1.41); }
    d[i] = m;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x;
    if (!d[i]) continue;
    let m = d[i];
    if (x < w - 1) m = Math.min(m, d[i + 1] + 1);
    if (y < h - 1) { m = Math.min(m, d[i + w] + 1); if (x) m = Math.min(m, d[i + w - 1] + 1.41); if (x < w - 1) m = Math.min(m, d[i + w + 1] + 1.41); }
    d[i] = m;
  }
  return d;
}
const steps = (list, v, x, y) => {
  // A checker pattern softens the border between two shades, as in hand-made pixel art.
  let k = 0;
  while (k < DEEP.length && v > DEEP[k]) k++;
  if (k > 0 && v - DEEP[k - 1] < 3 && (x + y) % 2) k--;
  return list[Math.min(k, list.length - 1)];
};

const DUSK = { grass: ramp(['#f0dc6a', '#b8b03c', '#7c8c38', '#4c6638', '#2c4636', '#1a2c2e']), earth: ramp(['#8a6058', '#64444c', '#4a3242', '#332438', '#22192c', '#181022', '#0e0a16']) };
const NIGHT = { grass: ramp(['#8ce0c0', '#4aa898', '#2c7a7c', '#205864', '#183c50', '#10263a']), earth: ramp(['#5a6488', '#424a6c', '#303654', '#22263f', '#171a2e', '#0f1120', '#090a14']) };
const STORM = { grass: ramp(['#b4dc8c', '#6cae6c', '#3f8260', '#2a6054', '#1d4448', '#142e38']), earth: ramp(['#7a7266', '#5a5450', '#443f42', '#302d35', '#211f29', '#17161f', '#0e0e15']) };
const SIEGE = { grass: ramp(['#c8a05a', '#8a6a3c', '#5c4a34', '#40362e', '#2c2628', '#1e1a20']), earth: ramp(['#6e4a48', '#523638', '#3c282e', '#2a1c24', '#1e141c', '#140e16', '#0c0810']), brick: ramp(['#c0a8a8', '#94808a', '#70606e', '#524656', '#3a3242', '#26202e', '#120e18']) };
const MINE = { rock: ramp(['#a8d8c8', '#64a098', '#417478', '#2b505e', '#1d3648', '#132434', '#0a1420']), wall: ramp(['#43305c', '#34264c', '#281e3e', '#1c1630', '#130f22']) };
const FACTORY = { earth: ramp(['#8a8478', '#68665f', '#4c4d4e', '#36393f', '#25282f', '#181a21', '#0d0f15']), rock: ramp(['#9aa8ac', '#74848a', '#546268', '#3c484f', '#29323a', '#1a2028', '#0d1016']), plate: ramp(['#b8c4c0', '#8a9c9c', '#677c80', '#4c6067', '#36464f', '#232f38', '#111820']), wall: ramp(['#2f4148', '#26353d', '#1d2a32', '#151f27', '#0e151c']), grate: ramp(['#d8dcc8', '#98a4a0', '#6a7878', '#47545a', '#29333a']), warn: ramp(['#ffd23a', '#d89a1c', '#23222a', '#15141b']) };
const ICE = ramp(['#ffffff', '#d4f6ff', '#9adcf4', '#62b4dc', '#3a86b8']);
// Pavement, checked floor, platform edge and flat roof: a top layer, then stones or tiles.
const DESERT = { grass: ramp(['#fff0b0', '#f0cc7c', '#d8a45a', '#b87c48', '#8c563a', '#663a30']), earth: ramp(['#c88a54', '#a86c46', '#86503a', '#663a32', '#4a2a2c', '#331c24', '#20121a']) };
const REDROCK = { grass: ramp(['#ffdca0', '#ecaa6c', '#cc7c4e', '#a45640', '#783a36', '#54282e']), earth: ramp(['#b86848', '#96503e', '#743c36', '#562c30', '#3e2028', '#2a1620', '#1a0e18']) };
const TRENCH = { grass: ramp(['#c8ac74', '#94784e', '#6c553e', '#4e3c34', '#382a2a', '#261c22']), earth: ramp(['#8a6850', '#694c40', '#4e3834', '#3a292c', '#2a1e24', '#1d151c', '#120d14']) };
const TOWN = {
  fleet: { body: ramp(['#b8c8cc', '#8ca0ac', '#687e90', '#4a5e74', '#344458', '#222e40', '#121a28']), w: 48, h: 12, top: ramp(['#f0d098', '#c89458', '#94643c', '#5e3e30']) },
  tank: { body: ramp(['#a8a468', '#848252', '#646442', '#484a36', '#32362a', '#20241e', '#101410']), w: 48, h: T, top: ramp(['#ffd23a', '#d89a1c', '#23222a', '#15141b']) },
  bastion: { body: ramp(['#b89aa0', '#927684', '#705a6c', '#524056', '#3a2c42', '#261c2e', '#140e1a']), w: 36, h: T, top: ramp(['#ecd0b8', '#b89a94', '#846a74', '#5c485a']) },
  kitchen: { body: ramp(['#c07860', '#965048', '#70383c', '#502630', '#381a26', '#24101c', '#140810']), w: 24, h: T, top: ramp(['#fff0d8', '#d8b8a0', '#38202c', '#241420']) },
  yard: { body: ramp(['#c08a5c', '#9a6448', '#764a3e', '#583636', '#3e262c', '#281a22', '#160e16']), w: 48, h: T, top: ramp(['#e0b888', '#54464e', '#403640', '#2e2630']) },
  pyramid: { body: ramp(['#f0d088', '#cca45c', '#a47c48', '#7c583a', '#583c30', '#3a2628', '#20161c']), w: 48, h: T, top: ramp(['#fff0a8', '#e8bc4c', '#b88430', '#7c5228']) },
  dome: { body: ramp(['#b87860', '#945448', '#703c3e', '#502a34', '#381e2a', '#261420', '#160c16']), w: 24, h: 12, top: ramp(['#ffd890', '#e0a460', '#b87848', '#8a5040']) },
  street: { body: ramp(['#8a86a6', '#6a668a', '#504c6e', '#3a3654', '#28253e', '#1a182c', '#0e0c1a']), w: 48, h: T, top: ramp(['#c8c4dc', '#3a384c', '#2a283a', '#f0e8c8']) },
  market: { body: ramp(['#b0c0b0', '#8ea49c', '#6c8684', '#4e6668', '#364a50', '#223036', '#10181e']), w: 36, h: T, top: ramp(['#f4f4e4', '#c8d4c8', '#b03a34', '#7a2428']) },
  metro: { body: ramp(['#b4c4d0', '#8aa0b4', '#667e98', '#48607a', '#30445c', '#1e2c40', '#0e1524']), w: 16, h: 12, top: ramp(['#ffe27a', '#e0b030', '#a87a20', '#8a96a8']) },
  roofs: { body: ramp(['#a07a86', '#805a6c', '#624256', '#483042', '#322030', '#201420', '#120a14']), w: 24, h: 12, top: ramp(['#e0b8a8', '#a88088', '#7a5a68', '#54404e']) },
};
function slab(town, gx, y, u, depth, wob) {
  const S = TOWN[town];
  if (u <= 8) {
    if (u === 8) return OUT;
    if (town === 'street') return u <= 2 ? S.top[0] : (((gx % 64) + 64) % 64) < 34 && u > 3 && u < 7 ? S.top[3] : S.top[noise(gx * 0.3, u, 9) > 0.6 ? 2 : 1];
    if (town === 'market' || town === 'kitchen') { const s = (Math.floor(gx / 12) % 2 + 2) % 2; return u <= 1 ? S.top[0] : S.top[(s ? 0 : 2) + (u > 5 ? 1 : 0)]; }
    if (town === 'tank') return u <= 1 ? [232, 226, 176] : S.top[((((gx + u) % 20) + 20) % 20 < 10 ? 0 : 2) + (u > 5 ? 1 : 0)];
    if (town === 'metro') return u <= 1 ? S.top[0] : u < 5 ? S.top[(((gx % 8) + 8) % 8) < 5 ? 0 : 2] : S.top[3];
    return S.top[Math.min(3, Math.floor(u / 2.4) + (hash(gx, u, 6) > 0.72 ? 1 : 0))];
  }
  const row = Math.floor(y / S.h); const bx = gx + (row % 2) * (S.w / 2); const id = hash(Math.floor(bx / S.w), row, 5); const lx = ((bx % S.w) + S.w) % S.w; const ly = y % S.h;
  let k = 1.6 + id * 1.5; if (lx < 1 || ly < 1) k = 4.4; else if (lx === 1 || ly === 1) k -= 1;
  if (S.w > 20 && id > 0.6 && Math.abs(lx - S.w / 2 + Math.sin(y * 0.7) * 3 + (wob - 0.5) * 9) < 0.9) k = 4.6;
  if (noise(gx * 0.05, y * 0.05, 33) > 0.68) k += 1; // damp patches
  k += (depth > 34 ? 1 : 0) + (depth > 58 ? 1 : 0) + (depth > 82 ? 1 : 0);
  return S.body[Math.max(0, Math.min(6, Math.floor(k)))];
}
/** Riveted steel plates with rust, and a yellow and black edge where one can walk. */
function plate(gx, y, u, depth, wob) {
  const row = Math.floor(y / T); const bx = gx + (row % 2) * 36; const id = hash(Math.floor(bx / 72), row, 2);
  const lx = ((bx % 72) + 72) % 72; const ly = y % T; const P = FACTORY.plate;
  if (u > 1 && u <= 7) { const s = (((gx + u) % 22) + 22) % 22 < 11; return FACTORY.warn[(s ? 0 : 2) + (u > 5 || noise(gx * 0.22, u, 5) > 0.76 ? 1 : 0)]; }
  if (u === 8) return OUT;
  let k = 2 + Math.floor(id * 1.8); if (lx < 1 || ly < 1) k = 5; else if (lx === 1 || ly === 1) k -= 1; else if (lx > 69 || ly > T - 3) k += 1;
  const rx = Math.min(lx, 72 - lx); const ry = Math.min(ly, T - ly);
  if (rx >= 4 && rx <= 6 && ry >= 4 && ry <= 6) k = rx === 4 || ry === 4 ? 0 : 4;
  k += (depth > 34 ? 1 : 0) + (depth > 62 ? 1 : 0) + (depth > 88 ? 1 : 0);
  const rust = noise(gx * 0.05, y * 0.11, 23) + wob * 0.22;
  if (rust > 0.86 && depth < 60 && k < 5) return [[150, 84, 48], [112, 60, 42], [78, 44, 38], [54, 34, 34], [40, 28, 30]][Math.min(4, k)];
  return P[Math.max(0, Math.min(6, k))];
}
export function paintChunk(grid, n, theme) {
  const face = WORKS[theme]; const works = !!face && !face.soil; const town = face?.town; const [tr, tg, tb] = WORKS[theme]?.tint ?? [1, 1, 1]; const PLANK = works ? FACTORY.grate : WOOD;
  const BRICK = theme === 'siege' || town === 'grave' ? SIEGE.brick : SAND;
  const ROCK = works ? FACTORY.rock : theme === 'mine' ? MINE.rock : STONE; const WALL = works ? FACTORY.wall : theme === 'mine' ? MINE.wall : DARK_WALL;
  const [GRASS, EARTH] = works ? [JUNGLE_GRASS, FACTORY.earth] : theme === 'dusk' ? [DUSK.grass, DUSK.earth] : theme === 'siege' ? [SIEGE.grass, SIEGE.earth] : theme === 'storm' ? [STORM.grass, STORM.earth] : town === 'dunes' ? [DESERT.grass, DESERT.earth] : town === 'canyon' ? [REDROCK.grass, REDROCK.earth] : town === 'front' ? [TRENCH.grass, TRENCH.earth] : theme === 'night' || town === 'grave' ? [NIGHT.grass, NIGHT.earth] : [JUNGLE_GRASS, JUNGLE_EARTH];
  const M = 60;
  const W = CHUNK + M * 2;
  const H = grid.h * T;
  const x0 = n * CHUNK - M;
  const tile = (px, py) => grid.at(Math.floor(px / T), Math.floor(py / T));
  const isSolid = (c) => c === '#' || c === 'R' || c === 'I';
  const mask = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) mask[y * W + x] = isSolid(tile(x0 + x, y)) ? 1 : 0;
  const inside = distances(mask, W, H);
  const inverse = mask.map((v) => 1 - v);
  const outside = distances(inverse, W, H);
  // Rock where a cave is close by.
  const rocky = new Map();
  const nearCave = (tx, ty) => {
    const key = ty * grid.w + tx;
    if (!rocky.has(key)) {
      let yes = false;
      for (let j = -3; j <= 3 && !yes; j++) for (let i = -3; i <= 3 && !yes; i++) yes = grid.at(tx + i, ty + j) === 'c' || grid.at(tx + i, ty + j) === 'X';
      rocky.set(key, yes);
    }
    return rocky.get(key);
  };
  const el = makeCanvas(CHUNK, H);
  const c = el.getContext('2d');
  const image = c.createImageData(CHUNK, H);
  const out = image.data;
  const up = new Uint16Array(W).fill(99);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const m = y * W + x;
    up[x] = mask[m] ? Math.min(999, up[x] + 1) : 0;
    if (x < M || x >= W - M) continue;
    if (inside[m] > 96) { const q = (y * CHUNK + x - M) * 4; const deep = EARTH[6]; out[q] = deep[0]; out[q + 1] = deep[1]; out[q + 2] = deep[2]; out[q + 3] = 255; continue; }
    if (!mask[m] && tile(x0 + x, y) === '.') continue;
    const gx = x0 + x;
    const i = (y * CHUNK + x - M) * 4;
    let col = null;
    let f = 1;
    const wob = noise(gx * 0.16, y * 0.16, 3);
    if (mask[m]) {
      const u = up[x];
      const bite = u > 9 ? wob * 4.5 - 0.6 : 0;
      const depth = inside[m] - bite;
      const kind = tile(gx, y);
      const jx = Math.floor((gx + (noise(gx * 0.06, y * 0.06, 8) - 0.5) * 40) / T);
      const rock = kind === '#' && nearCave(jx, Math.floor((y + (wob - 0.5) * 30) / T));
      if (depth <= 0) col = null;
      else if (depth <= 1.3 && u > 1) col = OUT;
      else if (kind === 'I' && u <= 13 + wob * 6) { const s = noise(gx * 0.09 + y * 0.09, 1, 61); col = u <= 2 ? ICE[0] : ICE[Math.min(4, 1 + Math.floor(u / 6) + (s > 0.6 && s < 0.68 ? -1 : 0) + (hash(gx, y, 4) > 0.93 ? 1 : 0))]; }
      else if (works && town && kind !== '#') col = slab(town, gx, y, u, depth, wob);
      else if ((kind === 'R' || kind === 'I') && works) col = plate(gx, y, u, depth, wob);
      else if (kind === 'R') {
        const row = Math.floor(y / 12); const bx = gx + (row % 2) * 12;
        const id = hash(Math.floor(bx / 24), row, 2);
        const lx = ((bx % 24) + 24) % 24; const ly = y % 12;
        const mortar = lx < 1 || ly < 1 || (id > 0.8 && Math.abs(lx - 12 - wob * 6 + ly * 0.5) < 0.8);
        let k = 1 + Math.floor(id * 2.6) + (ly > 9 || lx > 21 ? 1 : 0) - (ly === 1 || lx === 1 ? 1 : 0);
        k += depth > 34 ? 1 : 0; k += depth > 62 ? 1 : 0; k += depth > 90 ? 1 : 0;
        if (noise(gx * 0.4, y * 0.4, 12) > 0.82) k++;
        col = mortar ? BRICK[depth > 50 ? 6 : 5] : BRICK[Math.max(0, Math.min(6, k))];
      } else if (rock) {
        const [edge, id, ox, oy] = cells(gx, y, 21, 4);
        let k = depth + (id - 0.5) * 14 + (noise(gx * 0.3, y * 0.3, 6) - 0.5) * 6;
        if (edge < 1.5) k += 26; else if (oy < -3 && ox < 2) k -= 9;
        col = steps(ROCK, k, gx, y);
      } else {
        const k = depth + (noise(gx * 0.09, y * 0.13, 5) - 0.5) * 16;
        col = steps(EARTH, k, gx, y);
        if (works && (Math.abs(((gx % 96) + 96) % 96) < 2 || y % 48 < 2) && depth > 2 && depth < 80) col = EARTH[Math.min(6, 4 + (depth > 40 ? 1 : 0))];
        const [, id, ox, oy] = cells(gx, y, 30, 7);
        const r = 3 + id * 14; const d = Math.hypot(ox, oy * 1.35);
        if (id < (works ? 0.12 : 0.34) && depth > 8 && d < r) { const s = d > r - 1.2 ? 4 : ox + oy < -r * 0.35 ? 1 : ox + oy > r * 0.5 ? 3 : 2; col = steps(ROCK, DEEP[Math.min(5, s)] - 2 + (depth > 45 ? 20 : 0), gx, y); f = 0.95; }
        else if (depth < 70 && Math.abs(noise(gx * 0.05, y * 0.02, 15) - 0.5) < 0.012) col = EARTH[Math.min(6, 3 + (depth > 26 ? 1 : 0))];
      }
      if (!works && (col && col !== OUT || u <= 1)) {
        // Something green grows on everything that sees the sky.
        const above = u <= 14 ? grid.at(Math.floor(gx / T), Math.floor((y - u) / T)) : '#';
        const list = rock ? MOSS : GRASS;
        const full = kind === 'R' ? 2.5 : rock ? 2 : 5;
        const limit = full + noise(gx * 0.36, 1, 21) * full * 1.35 + (hash(gx, 3) > 0.78 ? 2.5 : 0);
        if (above !== '#' && above !== 'R' && above !== 'X' && !(kind === 'R' && noise(gx * 0.05, 0, 31) < 0.3)) {
          if (u <= limit) col = list[Math.min(list.length - 1, Math.floor(((u - 1) / limit) * (list.length - 1) + (hash(gx, u) > 0.8 ? 1 : 0)))];
          else if (u <= limit + 1.6) { col = OUT; }
        }
      }
    }
    if (!col) {
      const here = tile(gx, y);
      const jy = y + (noise(gx * 0.07, y * 0.07, 19) - 0.5) * 34;
      const back = tile(gx + (noise(gx * 0.07, y * 0.07, 18) - 0.5) * 34, jy);
      if (here === 'c' || here === 'X' || ((here === '=' || mask[m]) && nearCave(Math.floor(gx / T), Math.floor(y / T))) || (here === '=' && back === 'c')) {
        const open = here !== 'X' && back === '.' ;
        if (!open || mask[m]) {
          const [edge, id, ox, oy] = cells(gx, y * 1.15, 34, 14);
          let k = 1 + id * 1.8 + (oy < -7 && ox < 3 ? -0.8 : 0) + (edge < 2 ? 1.5 : 0);
          const o = outside[m];
          if (o < 7) k += 2; else if (o < 15) k += 1;
          col = WALL[Math.max(0, Math.min(4, Math.floor(k + ((gx + y) % 2) * 0.35)))];
        }
      }
    }
    if (tile(gx, y) === '=' ) {
      const ly = y % T; const id = hash(Math.floor(gx / 17), 5);
      const lx = ((gx % 17) + 17) % 17;
      const ty = Math.floor(y / T); const tx = Math.floor(gx / T);
      if (ly < 9) {
        const k = ly === 0 ? 0 : ly < 5 ? 1 + (noise(gx * 0.12, ly * 0.8, 41) > 0.6 ? 1 : 0) : ly < 7 ? 3 : 4;
        col = lx < 1 || ly === 8 ? OUT : PLANK[Math.min(4, k + (id > 0.7 ? 1 : 0))];
        if (ly < 4 && (lx === 3 || lx === 13) && ly === 2) col = OUT;
      } else {
        const left = grid.at(tx - 1, ty) !== '='; const right = grid.at(tx + 1, ty) !== '=';
        const px = left ? (gx % T) - 6 : right ? T - 6 - (gx % T) : 99;
        if ((left || right) && px >= 0 && px < 11 - (ly - 9) * 0.8 && ly < 21) col = px < 1 || px > 9.4 - (ly - 9) * 0.8 ? OUT : PLANK[3];
      }
    }
    if (!col) continue;
    out[i] = col[0] * f * tr; out[i + 1] = col[1] * f * tg; out[i + 2] = col[2] * f * tb; out[i + 3] = 255;
  }
  c.putImageData(image, 0, 0);
  growProps(c, grid, n * CHUNK, CHUNK, nearCave, theme);
  return el;
}

/** A cracked block that can be smashed. */
export function crackedBlock() {
  const el = makeCanvas(T, T);
  const c = el.getContext('2d');
  const image = c.createImageData(T, T);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const [edge, id, ox, oy] = cells(x + 3, y + 5, 11, 77);
    const k = edge < 1.4 ? 5 : 1 + Math.floor(id * 2) + (oy < -1 && ox < 1 ? -1 : 0);
    const col = x < 1 || y < 1 || x > T - 2 || y > T - 2 ? OUT : STONE[Math.max(0, k)];
    image.data.set([col[0], col[1], col[2] * 0.86, 255], (y * T + x) * 4);
  }
  c.putImageData(image, 0, 0);
  return el;
}
