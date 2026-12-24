// The jungle behind the action: sky, mountains, waterfalls and four depths of trees, each moving at its own speed.
import { makeCanvas } from './bake.js';
import { hash, noise, rgb } from './noise.js';
import { DESERT } from './desert.js';
import { WAR } from './war.js';
import { WORKS } from './works.js';
import { CITY } from './city.js';
import { STRIPS, SMOG, FILL, DUSTY } from './factory.js';

const W = 1024;
/** Paints a strip that repeats without a seam, then removes soft edges. */
function paintStrip(h, draw, shade = 0) {
  const el = makeCanvas(W, h);
  const c = el.getContext('2d', { willReadFrequently: true });
  c.lineCap = c.lineJoin = 'round';
  for (const off of [-W, 0, W]) { c.save(); c.translate(off, 0); draw(c); c.restore(); }
  const image = c.getImageData(0, 0, W, h);
  const d = image.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
  if (shade) for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; const f = 1 + (hash(x >> 1, y >> 1, 4) - 0.5) * shade; for (let j = 0; j < 3; j++) d[i + j] *= f; }
  // A fresh canvas: the one above lives in slow memory because its pixels were read.
  const clean = makeCanvas(W, h);
  clean.getContext('2d').putImageData(image, 0, 0);
  return clean;
}
const blob = (c, color, x, y, r, n, s, size = 0.34) => { c.fillStyle = color; for (let i = 0; i < n; i++) { const a = hash(i, s) * 7; const d = Math.sqrt(hash(i, s, 2)) * r; c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.72, r * size, r * size * 0.62, a, 0, 7); c.fill(); } };
/** A cloud of leaves lit from the upper left. */
const crown = (c, [deep, mid, lit, top], x, y, r, s) => {
  blob(c, deep, x, y + r * 0.16, r, 26, s, 0.4);
  blob(c, mid, x - r * 0.08, y - r * 0.12, r * 0.8, 24, s + 1, 0.3);
  blob(c, lit, x - r * 0.2, y - r * 0.34, r * 0.55, 20, s + 2, 0.2);
  if (top) blob(c, top, x - r * 0.28, y - r * 0.5, r * 0.36, 16, s + 3, 0.12);
};
/** Ragged dark leaves along the upper edge, so that the edge is never seen as a line. */
const roof = (c, color, s) => { c.fillStyle = color; c.fillRect(0, 0, W, 12); for (let i = 0; i < 46; i++) { const x = i * 22.3; const r = 13 + hash(i, s) * 16; c.beginPath(); c.ellipse(x, 8, r, r * 0.8, 0, 0, 7); c.fill(); } };
const trunk = (c, [deep, mid, lit], x, y0, y1, w, s) => {
  const lean = (hash(s, 1) - 0.5) * 40;
  const shape = (l, r) => { c.beginPath(); c.moveTo(x + lean - w * l, y0); c.quadraticCurveTo(x - w * l * 0.7, (y0 + y1) / 2, x - w * l * 2.1, y1); c.lineTo(x + w * r * 2.1, y1); c.quadraticCurveTo(x + w * r * 0.7, (y0 + y1) / 2, x + lean + w * r, y0); c.fill(); };
  c.fillStyle = deep; shape(0.5, 0.5); c.fillStyle = mid; shape(0.5, 0.12); c.fillStyle = lit; shape(0.5, -0.3);
  c.strokeStyle = deep; c.lineWidth = Math.max(1, w * 0.05);
  for (let i = 0; i < 7; i++) { const y = y0 + (y1 - y0) * hash(i, s, 3); const o = (hash(i, s, 4) - 0.6) * w * 0.6; c.beginPath(); c.moveTo(x + o + lean * 0.4, y); c.quadraticCurveTo(x + o + 3, y + 14, x + o - 1, y + 34); c.stroke(); }
};
const vine = (c, color, x, y, dx, sag, leaves) => { c.strokeStyle = color; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dx / 2, y + sag * 2, x + dx, y); c.stroke(); c.fillStyle = leaves; for (let i = 1; i < 12; i++) { const t = i / 12; const yy = y + 4 * sag * t * (1 - t); c.beginPath(); c.ellipse(x + dx * t, yy + 3, 2.2, 5, 0.3, 0, 7); c.fill(); } };

// At sunset every colour is pulled towards violet shadows and orange light, by brightness.
const EVENING = ['#150f2a', '#37204c', '#74305a', '#c05444', '#f09a4c', '#ffe4a8'].map(rgb);
const MIDNIGHT = ['#080a1a', '#12183a', '#1e3260', '#2c5c86', '#5aa0b4', '#d0f0e4'].map(rgb);
const TEMPEST = ['#0c161e', '#1a3038', '#2f5254', '#54807a', '#92b4a2', '#e4ecd4'].map(rgb);
const EMBER = ['#0e0a14', '#2a1420', '#54202a', '#8a3428', '#cc6a34', '#ffc878'].map(rgb);
const graded = (EVENING, keep = 0.16) => (r, g, b) => { const v = Math.min(4.999, ((r * 0.3 + g * 0.6 + b * 0.1) / 255) * 5.6); const k = Math.floor(v); const t = v - k; return [r, g, b].map((q, i) => (EVENING[k][i] * (1 - t) + EVENING[k + 1][i] * t) * (1 - keep) + q * keep); };

export function makeBackdrop(theme) {
  const face = WORKS[theme]; const dusk = theme === 'dusk'; const night = theme === 'night'; const storm = theme === 'storm'; const siege = theme === 'siege'; const evening = graded(face?.grade ? face.grade.map(rgb) : night ? MIDNIGHT : storm ? TEMPEST : siege ? EMBER : EVENING, face?.keep); const set = CITY[face?.town] ?? DESERT[face?.town] ?? WAR[face?.town] ?? STRIPS;
  const strip = (h, draw, shade) => { const el = paintStrip(h, draw, shade); if (dusk || night || storm || siege || face?.grade) { const c = el.getContext('2d'); const im = c.getImageData(0, 0, W, h); const d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const q = evening(d[i], d[i + 1], d[i + 2]); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } const clean = makeCanvas(W, h); clean.getContext('2d').putImageData(im, 0, 0); return clean; } return el; };
  const tone = (hex) => (dusk || night || storm || siege || face?.grade ? `rgb(${evening(...rgb(hex)).map(Math.round).join()})` : hex);
  const works = !!face; const open = face?.town === 'front' || face?.town === 'fleet'; // nothing but sky up there
  const [low, middle, close] = (works ? face.fill ?? FILL : ['#2f7a6c', '#17494a', '#0f2e33']).map(tone);
  const sky = makeCanvas(8, 480);
  const s = sky.getContext('2d');
  const tones = (works ? face.sky ?? SMOG : siege ? ['#160c1c', '#301428', '#5a1c30', '#8c2c30', '#c04a30', '#ee8440', '#ffc06a'] : storm ? ['#141e2a', '#1e2e3a', '#2e444c', '#46625f', '#688478', '#94a88c', '#c4cca4'] : night ? ['#070b22', '#0c1434', '#142450', '#1e3a6c', '#2c5a88', '#4484a0', '#7ab4bc'] : dusk ? ['#2a1f52', '#54285f', '#983a5c', '#d8644a', '#f59a4a', '#ffcc76', '#fff0b8'] : ['#1f6f8c', '#2c8a98', '#4aa89c', '#7cc49a', '#b4dc98', '#e4eda0', '#fff2b0']).map(rgb);
  for (let y = 0; y < 480; y++) for (let x = 0; x < 8; x++) {
    const v = (y / 480) * (tones.length - 1); const k = Math.min(tones.length - 2, Math.floor(v));
    // Ordered dots instead of a smooth gradient.
    const [a, b] = [tones[k], tones[k + 1]];
    const t = Math.round((v - k) * 4 + ([0, 2, 3, 1][(x % 2) + (y % 2) * 2] - 1.5) * 0.32) / 4;
    s.fillStyle = `rgb(${a.map((q, i) => Math.round(q + (b[i] - q) * Math.max(0, Math.min(1, t)))).join()})`;
    s.fillRect(x, y, 1, 1);
  }

  const clouds = strip(200, (c) => { for (let i = 0; i < 6; i++) { const x = i * 170 + hash(i, 1) * 80; const y = 50 + hash(i, 2) * 90; for (const [col, dy, k] of [['#a8dcb8', 8, 1], ['#dff2c4', 0, 0.9], ['#fffbe0', -6, 0.62]]) { c.fillStyle = col; for (let j = 0; j < 9; j++) { const a = j - 4; c.beginPath(); c.ellipse(x + a * 13 * k, y + dy, 20 * k, (17 - Math.abs(a) * 2.6) * k, 0, 0, 7); c.fill(); } } } });

  const peaks = strip(420, works ? set.peaks : (c) => {
    for (const [base, amp, far, near, seed] of [[110, 120, '#6fb5a6', '#86c6a8', 3], [190, 90, '#4f9a90', '#66ad94', 6]]) {
      for (let x = 0; x < W; x++) {
        const n = Math.sin((x / W) * Math.PI * 4 + seed) * 0.32 + Math.sin((x / W) * Math.PI * 10 + seed * 2) * 0.18 + Math.sin((x / W) * Math.PI * 26 + seed) * 0.06;
        const top = Math.round(base - n * amp);
        const slope = Math.cos((x / W) * Math.PI * 10 + seed * 2) + Math.cos((x / W) * Math.PI * 26 + seed);
        c.fillStyle = slope > 0 ? near : far; c.fillRect(x, top, 1, 420 - top);
        c.fillStyle = '#3f8a78'; c.fillRect(x, top + 26 + Math.round(noise(x * 0.12, seed) * 40), 1, 5 + Math.round(noise(x * 0.3, seed, 2) * 30));
        c.fillStyle = '#b8e0a8'; c.fillRect(x, top, 1, 2);
      }
    }
    for (const [x, y, w] of [[250, 150, 13], [770, 128, 19]]) { c.fillStyle = '#d8f4ea'; c.fillRect(x, y, w, 270); c.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) c.fillRect(x + 2 + i * (w / 3), y, 2, 270); c.fillStyle = '#a4dcd4'; c.fillRect(x + w - 3, y, 2, 270); }
  });

  const far = strip(420, works ? set.far : (c) => {
    c.fillStyle = '#2f7a6c'; c.fillRect(0, 170, W, 260);
    for (let i = 0; i < 13; i++) trunk(c, ['#23635c', '#357a6c', '#4a917a'], i * 79 + hash(i, 9) * 30, 60, 420, 11, i);
    for (let i = 0; i < 26; i++) crown(c, ['#2a7266', '#3a8c70', '#5aa87a', '#86c888'], i * 40 + hash(i, 5) * 20, 60 + hash(i, 6) * 80, 38 + hash(i, 7) * 22, i * 11);
  }, 0.05);

  const mid = strip(520, works ? set.mid : (c) => {
    for (let i = 0; i < 8; i++) trunk(c, ['#143f3e', '#1f5a4c', '#33775a'], i * 128 + hash(i, 19) * 50, -10, 520, 23 + hash(i, 2) * 12, i + 40);
    for (let i = 0; i < 8; i++) vine(c, '#1a4a40', i * 128, 60 + hash(i, 3) * 40, 128, 26 + hash(i, 4) * 26, '#2f7a50');
    for (let i = 0; i < 22; i++) crown(c, ['#17494a', '#206150', '#38855a', '#66ae62'], i * 47 + hash(i, 25) * 20, 6 + hash(i, 26) * 46, 46 + hash(i, 27) * 22, i * 13 + 5);
    c.fillStyle = '#17494a'; c.fillRect(0, 400, W, 120);
    for (let i = 0; i < 26; i++) crown(c, ['#17494a', '#1f6150', '#327c56'], i * 40 + hash(i, 35) * 20, 390 + hash(i, 36) * 40, 40 + hash(i, 37) * 18, i * 17 + 9);
    roof(c, '#17494a', 81);
  }, 0.07);

  const near = strip(620, works ? set.near : (c) => {
    for (const [x, w] of [[110, 58], [420, 44], [690, 72], [930, 38]]) {
      trunk(c, ['#0f2430', '#1b3b3c', '#2f5a48'], x, -20, 620, w, x);
      for (let j = 0; j < 5; j++) { const y = 80 + j * 96 + hash(j, x) * 40; const side = j % 2 ? 1 : -1; c.fillStyle = '#0f2430'; c.beginPath(); c.ellipse(x + side * w * 0.5, y, w * 0.42, 7, 0, 0, 7); c.fill(); c.fillStyle = '#2f5a4e'; c.beginPath(); c.ellipse(x + side * w * 0.5, y - 3, w * 0.4, 6, 0, 0, 7); c.fill(); c.fillStyle = '#4a8060'; c.beginPath(); c.ellipse(x + side * w * 0.5 - 2, y - 5, w * 0.28, 3, 0, 0, 7); c.fill(); }
    }
    vine(c, '#12302f', 110, 40, 310, 60, '#2a6a44'); vine(c, '#12302f', 420, 70, 270, 44, '#2a6a44'); vine(c, '#12302f', 690, 30, 240, 66, '#2a6a44');
    for (let i = 0; i < 20; i++) crown(c, ['#0f2e33', '#17463c', '#2c6e42', '#5a9c46'], i * 52 + hash(i, 45) * 26, -6 + hash(i, 46) * 34, 50 + hash(i, 47) * 24, i * 19 + 3);
    for (let i = 0; i < 26; i++) crown(c, ['#0f2e33', '#16423a', '#265f40'], i * 40 + hash(i, 55) * 20, 600 - hash(i, 56) * 44, 38 + hash(i, 57) * 20, i * 23 + 7);
    roof(c, '#0f2e33', 82);
  }, 0.08);

  const front = strip(150, works ? set.front : (c) => {
    for (let i = 0; i < 9; i++) { const x = i * 114 + hash(i, 61) * 60; const n = 7; for (let j = 0; j < n; j++) { const a = Math.PI * (0.16 + (j / (n - 1)) * 0.68) + 0.1; const l = 56 + hash(i, j, 62) * 50; c.fillStyle = j % 2 ? '#08161c' : '#0c2023'; c.beginPath(); c.moveTo(x, -8); c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 13, Math.sin(a) * l * 0.4, x + Math.cos(a) * l, Math.sin(a) * l); c.quadraticCurveTo(x + Math.cos(a) * l * 0.4 - 13, Math.sin(a) * l * 0.6, x, -8); c.fill(); } }
  });

  const ray = makeCanvas(150, 420);
  const r = ray.getContext('2d');
  const g = r.createLinearGradient(0, 0, 0, 420); g.addColorStop(0, 'rgba(255,240,170,.34)'); g.addColorStop(1, 'rgba(255,240,170,0)');
  r.fillStyle = g; r.beginPath(); r.moveTo(110, 0); r.lineTo(148, 0); r.lineTo(64, 420); r.lineTo(0, 420); r.fill();
  const mistColor = works ? face.mist ?? DUSTY : siege ? 'rgba(230,90,50' : storm ? 'rgba(170,205,200' : night ? 'rgba(110,190,220' : dusk ? 'rgba(255,150,90' : 'rgba(214,240,180';
  const haze = makeCanvas(1, 200);
  const h = haze.getContext('2d'); const q = h.createLinearGradient(0, 0, 0, 200); q.addColorStop(0, `${mistColor},0)`); q.addColorStop(1, `${mistColor},.55)`); h.fillStyle = q; h.fillRect(0, 0, 1, 200);

  /** cam: left upper corner of the view in level pixels. */
  return {
    behind(c, cam, vw, vh, t) {
      c.drawImage(sky, 0, 0, 8, 480, 0, 0, vw, vh);
      // Repeat the dithered strip instead of stretching it sideways.
      c.fillStyle = 'rgba(255,250,200,.5)';
      const sx = vw * 0.68 - cam.x * 0.008; const sy = vh * 0.3 - (cam.y - 380) * 0.04;
      for (const [rad, a] of [[92, 0.12], [64, 0.18], [42, 0.3], [27, 1]]) { c.globalAlpha = a; c.fillStyle = a === 1 ? '#fffbe0' : '#fff3b0'; c.beginPath(); c.arc(Math.round(sx), Math.round(sy), rad, 0, 7); c.fill(); }
      c.globalAlpha = 1;
      const lay = (el, px, py, y0, drift = 0) => { let x = -(((cam.x * px + drift) % W) + W) % W; const y = Math.round(y0 - (cam.y - 430) * py); for (x = Math.round(x); x < vw; x += W) c.drawImage(el, x, y); return y + el.height; };
      const mist = (y, a) => { c.globalAlpha = a; c.drawImage(haze, 0, y, vw, 200); c.globalAlpha = 1; };
      lay(clouds, 0.03, 0.03, -10, t * 0.06);
      lay(peaks, 0.07, 0.07, vh * 0.2);
      mist(vh * 0.55 - (cam.y - 430) * 0.08, 0.75);
      let end = lay(far, 0.18, 0.16, vh * 0.32); c.fillStyle = low; if (end < vh) c.fillRect(0, end, vw, vh);
      mist(vh * 0.62 - (cam.y - 430) * 0.2, 0.5);
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) { const x = ((i * 260 - cam.x * 0.25) % 1040 + 1040) % 1040 - 160; c.globalAlpha = 0.42 + Math.sin(t * 0.011 + i * 2) * 0.24; c.drawImage(ray, x, 0, 150, vh); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      end = lay(mid, 0.36, 0.3, -34); c.fillStyle = middle; if (end > 520 && !open) c.fillRect(0, 0, vw, end - 518); if (end < vh) c.fillRect(0, end - 2, vw, vh);
      mist(vh * 0.72 - (cam.y - 430) * 0.3, 0.3);
      end = lay(near, 0.6, 0.52, -60); c.fillStyle = close; if (end > 620 && !open) c.fillRect(0, 0, vw, end - 618); if (end < vh) c.fillRect(0, end - 2, vw, vh);
    },
    front(c, cam, vw) { let x = -(((cam.x * 1.35) % W) + W) % W; const y = Math.round(-46 - (cam.y - 380) * 0.5); if (y > -150) for (x = Math.round(x); x < vw; x += W) c.drawImage(front, x, Math.min(-30, y)); },
  };
}
