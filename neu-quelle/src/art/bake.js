// Turns vector drawings into crisp pixel sprites: nearest sampling, hard edges, rim light, dark outline.
const SS = 3;
const scratch = document.createElement('canvas');
const sctx = scratch.getContext('2d', { willReadFrequently: true });

export function makeCanvas(w, h) {
  const el = document.createElement('canvas');
  el.width = Math.max(1, Math.round(w));
  el.height = Math.max(1, Math.round(h));
  return el;
}

/** draw(c) paints in sprite pixels with the origin at ox, oy. res > 1 gives a finer version for menus. */
export function bake(w, h, ox, oy, draw, { outline = '#160d1a', shade = 0.24, res = 1 } = {}) {
  const W = Math.round(w * res);
  const H = Math.round(h * res);
  scratch.width = W * SS;
  scratch.height = H * SS;
  sctx.setTransform(SS * res, 0, 0, SS * res, ox * res * SS, oy * res * SS);
  sctx.lineCap = sctx.lineJoin = 'round';
  draw(sctx);
  const src = new Uint32Array(sctx.getImageData(0, 0, W * SS, H * SS).data.buffer);
  const el = makeCanvas(W, H);
  const c = el.getContext('2d');
  const image = c.createImageData(W, H);
  const out = image.data;
  const solid = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = src[(y * SS + 1) * W * SS + x * SS + 1];
      const a = p >>> 24;
      if (a < 120) continue;
      const i = y * W + x;
      solid[i] = a > 235 ? 1 : 2;
      out[i * 4] = p & 255; out[i * 4 + 1] = (p >> 8) & 255; out[i * 4 + 2] = (p >> 16) & 255; out[i * 4 + 3] = a > 235 ? 255 : a;
    }
  }
  const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && solid[y * W + x] === 1;
  const ring = Math.max(1, Math.round(res));
  if (shade) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (solid[i] !== 1) continue;
      let k = 0;
      if (!at(x, y - ring) || !at(x - ring, y - ring)) k += 1;
      if (!at(x, y + ring) || !at(x + ring, y)) k -= 1;
      if (!k && !at(x, y + ring * 2)) k -= 0.5;
      if (!k) continue;
      const f = 1 + k * shade;
      for (let j = 0; j < 3; j++) out[i * 4 + j] = Math.min(255, out[i * 4 + j] * f + (k > 0 ? 10 : 0));
    }
  }
  if (outline) {
    const [r, g, b] = [1, 3, 5].map((k) => parseInt(outline.slice(k, k + 2), 16));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (solid[i]) continue;
      if (at(x - ring, y) || at(x + ring, y) || at(x, y - ring) || at(x, y + ring)) {
        out[i * 4] = r; out[i * 4 + 1] = g; out[i * 4 + 2] = b; out[i * 4 + 3] = 255;
      }
    }
  }
  c.putImageData(image, 0, 0);
  el.ox = ox * res;
  el.oy = oy * res;
  return el;
}

/** A solid-coloured copy, for hit flashes and silhouettes. */
export function tinted(el, color) {
  const copy = makeCanvas(el.width, el.height);
  const c = copy.getContext('2d');
  c.drawImage(el, 0, 0);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = color;
  c.fillRect(0, 0, el.width, el.height);
  copy.ox = el.ox; copy.oy = el.oy;
  return copy;
}

export function mix(a, b, t) {
  const p = (s, i) => parseInt(s.slice(i, i + 2), 16);
  return `#${[1, 3, 5].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0')).join('')}`;
}
export const dark = (c, t = 0.35) => mix(c, '#1a0c2a', t);
export const light = (c, t = 0.3) => mix(c, '#fff3d0', t);

// Cel-shaded building blocks. d is how far the shadow reaches in from the lower right.
export function cel(c, color, path, d = 2, line = 0) {
  c.beginPath(); path(c); c.fillStyle = dark(color); c.fill();
  c.save();
  c.clip();
  c.translate(-d * 0.7, -d);
  c.beginPath(); path(c); c.fillStyle = color; c.fill();
  c.restore();
  if (line) { c.beginPath(); path(c); c.strokeStyle = dark(color, 0.75); c.lineWidth = line; c.stroke(); }
}
export const oval = (c, color, x, y, rx, ry = rx, turn = 0, d = 2, line = 0.9) => cel(c, color, () => c.ellipse(x, y, rx, ry, turn, 0, 7), d, line);
export const box = (c, color, x, y, w, h, r = 1, d = 1.5, line = 0.9) => cel(c, color, () => c.roundRect(x, y, w, h, r), d, line);
export const poly = (c, color, pts, d = 1.5, line = 0.9) => cel(c, color, () => { pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }, d, line);
export function flat(c, color, x, y, w, h) { c.fillStyle = color; c.fillRect(x, y, w, h); }
export function dot(c, color, x, y, r, ry = r) { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); }
export function line(c, color, w, pts) {
  c.strokeStyle = color; c.lineWidth = w;
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
}
/** A shaded limb through the points. */
export function limb(c, color, w, pts) {
  line(c, dark(color, 0.75), w + 1.6, pts);
  line(c, dark(color), w, pts);
  line(c, color, w * 0.66, pts.map(([x, y]) => [x - w * 0.13, y - w * 0.13]));
}
/** The knee or elbow between a and b for two bones of length l. bend picks the side. */
export function joint(a, b, l, bend) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.max(0.01, Math.hypot(dx, dy));
  const h = Math.sqrt(Math.max(0, l * l - (d * d) / 4));
  return [(a[0] + b[0]) / 2 + (dy / d) * h * bend, (a[1] + b[1]) / 2 - (dx / d) * h * bend];
}
