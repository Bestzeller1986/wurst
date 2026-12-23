// Repeatable randomness for everything that is painted by code.
export function hash(x, y = 0, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function noise(x, y, s = 0) {
  const xi = Math.floor(x); const yi = Math.floor(y);
  const u = x - xi; const v = y - yi;
  const a = u * u * (3 - 2 * u); const b = v * v * (3 - 2 * v);
  const top = hash(xi, yi, s) * (1 - a) + hash(xi + 1, yi, s) * a;
  const low = hash(xi, yi + 1, s) * (1 - a) + hash(xi + 1, yi + 1, s) * a;
  return top * (1 - b) + low * b;
}
/** Cells like dried mud or cobbles: [distance to the edge, cell number, offset x, offset y from the cell centre]. */
export function cells(x, y, size, s = 0) {
  const cx = Math.floor(x / size); const cy = Math.floor(y / size);
  let d1 = 1e9; let d2 = 1e9; let id = 0; let ox = 0; let oy = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const px = (cx + i + 0.15 + hash(cx + i, cy + j, s) * 0.7) * size;
    const py = (cy + j + 0.15 + hash(cx + i, cy + j, s + 9) * 0.7) * size;
    const d = Math.hypot(x - px, y - py);
    if (d < d1) { d2 = d1; d1 = d; id = hash(cx + i, cy + j, s + 5); ox = x - px; oy = y - py; } else if (d < d2) d2 = d;
  }
  return [d2 - d1, id, ox, oy];
}
export const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
