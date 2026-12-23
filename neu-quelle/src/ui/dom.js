// Small helpers for building pages.
export function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v; else if (k.startsWith('on')) node.addEventListener(k.slice(2), v); else if (k === 'style') node.style.cssText = v; else if (v === true) node.setAttribute(k, ''); else if (v !== false && v !== null && v !== undefined) node.setAttribute(k, v);
  }
  for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) node.append(kid);
  return node;
}
export function picture(source, label) {
  const c = document.createElement('canvas');
  c.width = source.width; c.height = source.height; c.className = 'pix';
  if (source.getContext) c.getContext('2d').drawImage(source, 0, 0);
  if (label) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); } else c.setAttribute('aria-hidden', 'true');
  return c;
}
/** The same picture without its empty border. top: keep only the upper part, for portraits. */
export function trim(source, top = 1) {
  const { width: w, height: h } = source;
  const copy = document.createElement('canvas'); copy.width = w; copy.height = h;
  const q = copy.getContext('2d', { willReadFrequently: true }); q.drawImage(source, 0, 0);
  const d = q.getImageData(0, 0, w, h).data;
  let x0 = w; let x1 = 0; let y0 = h; let y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const c = document.createElement('canvas');
  c.width = Math.max(1, x1 - x0 + 1); c.height = Math.max(1, Math.round((y1 - y0 + 1) * top));
  c.getContext('2d').drawImage(source, -x0, -y0);
  return c;
}
export const bar = (part, color) => el('div', { class: 'bar' }, el('i', { style: `width:${Math.round(Math.max(0, Math.min(1, part)) * 100)}%${color ? `;--c:${color}` : ''}` }));
export const nr = (n) => Math.round(n).toLocaleString('de-DE');
export const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
