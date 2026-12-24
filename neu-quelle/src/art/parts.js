// Eyes and legs, shared by all enemies.
import { oval, dot, limb, joint, dark } from './bake.js';

export const INK = '#1c1020';
export const WHITE = '#fff6e0';
export const eye = (c, x, y, r, px = 1, py = 0, iris = INK, pr = r * 0.5) => { dot(c, INK, x, y, r + 0.9); dot(c, WHITE, x, y, r); dot(c, iris, x + px, y + py, pr); };
export const legPair = (c, p, moving, { hip, w, len, stride, color, shoe }) => {
  for (const [q, shade] of [[p + Math.PI, 0.3], [p, 0]]) {
    const foot = moving ? [Math.cos(q) * stride, -Math.max(0, Math.sin(q)) * 6] : [shade ? -5 : 5, 0];
    const from = [shade ? -3 : 3, -hip];
    const to = [foot[0], foot[1] - 3];
    limb(c, dark(color, shade), w, [from, joint(from, to, Math.max(len, Math.hypot(to[0] - from[0], to[1] - from[1]) / 2 + 0.2), 1), to]);
    oval(c, dark(shoe, shade), foot[0] + 2, foot[1] - 2.4, w * 0.9 + 1.5, 2.8, 0, 1);
  }
};
