// The level as a grid of tiles, and how bodies move through it.
export const T = 24;
const SOLID = new Set(['#', 'R', 'X', 'I']);

export class Grid {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.cells = Array.from({ length: h }, () => Array(w).fill('.'));
  }
  fill(x, y, w, h, c) {
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.cells[j][i] = c;
    return this;
  }
  ground(x0, x1, y, c = '#') { return this.fill(x0, y, x1 - x0, this.h - y, c); }
  at(x, y) {
    if (x < 0 || x >= this.w) return '#';
    if (y < 0 || y >= this.h) return '.';
    return this.cells[y][x];
  }
  solid(x, y) { return SOLID.has(this.at(x, y)); }
  solidPx(px, py) { return this.solid(Math.floor(px / T), Math.floor(py / T)); }
  /** Is the straight line between two points free of walls? */
  clear(x0, y0, x1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 10);
    for (let i = 1; i < n; i++) if (this.solidPx(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n)) return false;
    return true;
  }
  /** y of the first floor at or below a point. */
  floorBelow(px, py) {
    const x = Math.floor(px / T);
    for (let y = Math.max(0, Math.floor(py / T)); y < this.h; y++) if (this.solid(x, y)) return y * T;
    return null;
  }
}

const hits = (grid, x, y, w, h) => {
  const e = 0.01;
  for (let ty = Math.floor((y - h + e) / T); ty <= Math.floor((y - e) / T); ty++) {
    for (let tx = Math.floor((x - w / 2 + e) / T); tx <= Math.floor((x + w / 2 - e) / T); tx++) if (grid.solid(tx, ty)) return true;
  }
  return false;
};
export const blocked = hits;

/** Moves a body {x, y (feet), w, h, vx, vy}. Sets ground and wall. platforms: moving things to stand on. */
export function move(grid, b, platforms = [], drop = false) {
  b.wall = 0;
  let n = Math.max(1, Math.ceil(Math.abs(b.vx) / 8));
  for (let i = 0; i < n; i++) {
    const x = b.x + b.vx / n;
    if (hits(grid, x, b.y, b.w, b.h)) {
      // Small ledges are climbed without a jump.
      b.wall = Math.sign(b.vx);
      b.x = b.vx > 0 ? Math.floor((x + b.w / 2) / T) * T - b.w / 2 : Math.ceil((x - b.w / 2) / T) * T + b.w / 2;
      b.vx = 0;
      break;
    }
    b.x = x;
  }
  b.ground = false;
  b.on = null;
  n = Math.max(1, Math.ceil(Math.abs(b.vy) / 8));
  const step = b.vy / n;
  for (let i = 0; i < n; i++) {
    const y = b.y + step;
    if (hits(grid, b.x, y, b.w, b.h)) {
      if (step > 0) { b.y = Math.floor(y / T) * T; b.ground = true; b.on = platforms.find((p) => p.belt && p.y === b.y && b.x > p.x && b.x < p.x + p.w) ?? null; } else b.y = Math.ceil((y - b.h) / T) * T + b.h;
      b.vy = 0;
      return;
    }
    if (step >= 0 && !drop) {
      const row = Math.floor(y / T);
      if (b.y <= row * T + 0.01 && y >= row * T) {
        for (let tx = Math.floor((b.x - b.w / 2 + 2) / T); tx <= Math.floor((b.x + b.w / 2 - 2) / T); tx++) {
          if (grid.at(tx, row) === '=') { b.y = row * T; b.vy = 0; b.ground = true; b.plank = true; return; }
        }
      }
      for (const p of platforms) {
        if (b.x + b.w / 2 > p.x && b.x - b.w / 2 < p.x + p.w && b.y <= p.y + 3 && y >= p.y) { b.y = p.y; b.vy = 0; b.ground = true; b.on = p; return; }
      }
    }
    b.y = y;
  }
}
