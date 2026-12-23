// Weapons point right, the grip of the rear hand is the origin. fore is where the front hand holds.
import { bake, box, poly, oval, line, flat, dot, limb, joint, cel, light, dark } from './bake.js';
import { bodyOf } from './heroes.js';

const STEEL = '#8d96a8';
const GUN = '#4a5164';
const WOOD = '#a8622f';
const YELLOW = '#ffc61a';

export const ART = {
  pistole: { fore: [3, 0], muzzle: [16, -4], paint(c) { poly(c, '#6b3d28', [[-3, -2], [3, -2], [1, 6], [-5, 6]], 1); box(c, STEEL, -4, -7, 19, 5, 1, 1.5); flat(c, '#2b3040', 6, -5, 7, 1); box(c, GUN, 3, -3, 5, 3, 1, 1); } },
  mp: { fore: [13, 1], muzzle: [25, -4], paint(c) { box(c, GUN, -5, -8, 24, 7, 1, 2); poly(c, '#d8311f', [[6, -1], [11, -1], [9, 11], [4, 11]], 1.5); poly(c, '#2f3442', [[-3, -2], [2, -2], [0, 6], [-5, 6]], 1); box(c, STEEL, 18, -6, 7, 3, 0, 1); line(c, '#2f3442', 2, [[-5, -5], [-12, -5], [-12, 1]]); flat(c, YELLOW, -2, -6, 5, 1.4); } },
  schrot: { fore: [16, 0], muzzle: [33, -4], paint(c) { poly(c, WOOD, [[-14, -3], [-2, -6], [0, 0], [-14, 5]], 2); box(c, STEEL, -3, -8, 36, 3.4, 0, 1); box(c, STEEL, -3, -5, 36, 3.4, 0, 1); box(c, WOOD, 11, -4, 11, 5, 2, 1.5); box(c, GUN, -4, -8, 9, 8, 1, 2); } },
  sturm: { fore: [18, 0], muzzle: [35, -5], paint(c) { poly(c, '#4d5f3c', [[-15, -6], [-4, -7], [-4, 0], [-15, 4]], 2); box(c, '#5f7549', -5, -9, 23, 8, 1, 2); poly(c, GUN, [[5, -1], [11, -1], [14, 10], [8, 11]], 1.5); poly(c, '#33402a', [[-3, -1], [1, -1], [-1, 7], [-5, 7]], 1); box(c, '#4d5f3c', 16, -7, 9, 5, 1, 1.5); box(c, STEEL, 24, -6, 11, 2.6, 0, 1); box(c, GUN, 0, -13, 10, 4, 1, 1); dot(c, '#ff4b3a', 9, -11, 1); } },
  sniper: { fore: [18, -1], muzzle: [47, -5], paint(c) { poly(c, '#6b4a7a', [[-17, -5], [-3, -7], [-3, 1], [-9, 1], [-17, 5]], 2); box(c, '#7c5a8c', -4, -8, 24, 7, 1, 2); box(c, STEEL, 19, -6.4, 27, 2.8, 0, 1); box(c, GUN, 43, -7.6, 5, 5, 1, 1); box(c, GUN, -1, -14, 17, 4.4, 2, 1.5); dot(c, '#6be0ff', 15.6, -11.8, 1.7); line(c, GUN, 2, [[4, -10], [4, -8]]); line(c, GUN, 2, [[11, -10], [11, -8]]); poly(c, '#4a3354', [[-2, -1], [2, -1], [0, 7], [-4, 7]], 1); } },
  granat: { fore: [16, 1], muzzle: [28, -5], paint(c) { poly(c, WOOD, [[-14, -4], [-3, -6], [-3, 1], [-14, 4]], 2); oval(c, '#b98a4a', 5, -3, 8.5, 8, 0, 3); for (const [x, y] of [[2, -7], [8, -2], [4, 1]]) dot(c, '#7a5528', x, y, 1.1); box(c, '#5f7549', 11, -10, 17, 10, 2, 2.5); box(c, GUN, 25, -11.5, 4, 13, 1, 1.5); } },
  rakete: { fore: [14, 2], muzzle: [31, -7], paint(c) { box(c, '#b98a55', -20, -14, 50, 13, 1, 3); flat(c, '#e7d3a4', -20, -9.6, 50, 2.6); box(c, '#d8311f', 4, -13, 10, 4, 0, 1); box(c, GUN, 27, -16, 5, 17, 1, 2); box(c, GUN, -22, -15.6, 4, 16, 1, 2); poly(c, GUN, [[-3, -1], [2, -1], [0, 7], [-5, 7]], 1); line(c, '#2b1a14', 1, [[-14, -4], [-9, -4]]); } },
  flamme: { fore: [16, 0], muzzle: [36, -4], paint(c) { oval(c, '#d8311f', -7, 1, 9, 6, 0, 3); box(c, GUN, -4, -8, 22, 7, 2, 2); line(c, '#e0a03c', 2.4, [[-6, -4], [2, -11], [14, -10], [18, -5]]); box(c, STEEL, 17, -7, 17, 5, 1, 1.5); poly(c, '#d98324', [[33, -10], [39, -11], [39, 2], [33, 1]], 1.5); dot(c, '#6bd0ff', 37, 3, 1.4); flat(c, YELLOW, -10, -1, 7, 2); } },
  tesla: { fore: [15, 1], muzzle: [28, -7], paint(c) { box(c, '#c9ccd6', -7, -13, 23, 14, 3, 3); flat(c, '#2b3040', -4, -13.6, 7, 2); flat(c, '#2b3040', 6, -13.6, 7, 2); box(c, '#d98a3c', -3, -17, 5, 5, 1, 1); box(c, '#d8311f', 12, -8, 3, 5, 0, 1); for (const x of [18, 22, 26]) line(c, '#e0a03c', 2, [[x, -11], [x, -3]]); line(c, STEEL, 2, [[15, -7], [28, -7]]); dot(c, '#7fe8ff', 28.5, -7, 2.6); poly(c, GUN, [[-3, 0], [2, 0], [0, 8], [-5, 8]], 1); } },
  ente: { fore: [15, 1], muzzle: [27, -9], paint(c) { box(c, '#4aa8d8', -9, -9, 26, 9, 3, 3); for (const x of [-5, 1, 7]) oval(c, '#e8f7ff', x, -10, 3.4, 2.6, 0, 1); oval(c, '#ffd52e', 17, -8, 7, 5.6, 0, 2); oval(c, '#ffd52e', 21, -15, 4.8, 4.6, 0, 1.5); poly(c, '#f07818', [[24.5, -16], [31, -14.4], [24.5, -12.4]], 1); dot(c, '#1c1020', 22, -16, 1.1); poly(c, '#2f6f94', [[-3, -1], [2, -1], [0, 7], [-5, 7]], 1); } },
  senfkanone: {
    fore: [15, 2], muzzle: [36, -5], paint(c, spin = 0) {
      cel(c, YELLOW, () => c.roundRect(-15, -19, 17, 21, 4), 4, 1); box(c, '#d8311f', -13, -12, 13, 7, 0, 1.5); poly(c, YELLOW, [[-10, -19], [-3, -19], [-6, -26]], 1.5);
      box(c, GUN, 0, -10, 14, 11, 2, 2.5);
      for (const k of [0, 1, 2]) { const y = -8.5 + ((k * 3.2 + spin * 1.6) % 9.6); box(c, k % 2 ? STEEL : light(STEEL), 13, y, 21, 2.6, 0, 1); }
      box(c, '#e0a03c', 30, -11, 4, 13, 1, 1.5); line(c, YELLOW, 1.6, [[35, -4], [37, -1]]);
    },
  },
  faust: { fore: null, paint() {} },
  schlaeger: { melee: true, paint(c) { poly(c, '#c98a4a', [[-5, -1.6], [12, -2], [30, -4.4], [35, -3], [35, 3], [30, 4.4], [12, 2], [-5, 1.6]], 2.5); line(c, '#d8311f', 1.4, [[0, -1.6], [0, 1.6]]); line(c, '#d8311f', 1.4, [[3, -1.7], [3, 1.7]]); line(c, STEEL, 1.4, [[26, -6], [27, 5]]); line(c, STEEL, 1.4, [[31, -6], [30, 6]]); } },
  hammer: { melee: true, paint(c) { box(c, WOOD, -6, -1.8, 38, 3.6, 1, 1.4); box(c, STEEL, 27, -12, 13, 24, 2, 4); flat(c, light(STEEL), 28, -11, 2, 21); flat(c, YELLOW, 27.6, -2, 12, 3.6); } },
  saege: { melee: true, paint(c, spin = 0) { box(c, '#e2582f', -8, -8, 20, 15, 3, 3); line(c, '#2f3442', 2.6, [[-5, -9], [2, -13], [10, -9]]); poly(c, STEEL, [[12, -5], [37, -4], [41, 0], [37, 4], [12, 5]], 2); for (let k = 0; k < 8; k++) { const x = 13 + ((k * 3.4 + spin * 1.7) % 27); poly(c, '#dfe5f0', [[x, -5], [x + 2, -7.6], [x + 3, -4.6]], 0, 0.6); poly(c, '#dfe5f0', [[x, 5], [x + 2, 7.6], [x + 3, 4.6]], 0, 0.6); } flat(c, WHITE, -4, -2, 8, 3); } },
  elektro: { melee: true, paint(c) { box(c, '#2f3442', -6, -2.4, 14, 4.8, 1, 1.4); box(c, YELLOW, 8, -1.8, 19, 3.6, 1, 1.4); for (const x of [11, 16, 21]) line(c, '#1c1020', 1.6, [[x, -1.6], [x + 2, 1.6]]); line(c, STEEL, 2, [[27, -1], [30, -5], [36, -5]]); line(c, STEEL, 2, [[27, 1], [30, 5], [36, 5]]); dot(c, '#7fe8ff', 36, -5, 1.8); dot(c, '#7fe8ff', 36, 5, 1.8); } },
};
const WHITE = '#fff6e0';
export const muzzleOf = (id) => ART[id].muzzle ?? [30, 0];

const cache = new Map();
/** Weapon only, for pickups and the arsenal. */
export function weaponSprite(id, res = 1) {
  const key = `${id}|${res}`;
  if (!cache.has(key)) cache.set(key, bake(80, 52, 28, 32, (c) => {
    if (id === 'faust') { oval(c, '#d8311f', 10, -4, 11, 10, 0, 4); box(c, '#f4f4ec', -7, -10, 8, 13, 1, 2); oval(c, '#d8311f', 6, 0, 5, 4, 0.4, 2); } else ART[id].paint(c);
  }, { res }));
  return cache.get(key);
}

export const ANGLES = 32;
/** Both arms holding the weapon. The shoulder is the origin; step is the aim direction in 1/32 turns. */
export function armedSprite(hero, id, step, spin = 0, pull = 0) {
  const key = `${hero}|${id}|${step}|${spin}|${pull}`;
  if (cache.has(key)) return cache.get(key);
  const d = bodyOf(hero);
  const art = ART[id];
  const el = bake(144, 144, 72, 72, (c) => {
    const a = (step / ANGLES) * Math.PI * 2;
    c.rotate(a);
    const g = [Math.max(9, d.arm + 7) - pull, id === 'senfkanone' ? 11 : 5];
    const arm = (from, to, shade) => {
      const l = Math.max(8, Math.hypot(to[0] - from[0], to[1] - from[1]) / 2 + 0.8);
      limb(c, shade ? dark(d.skin, 0.25) : d.skin, d.arm, [from, joint(from, to, l, -1), to]);
    };
    const hand = (p) => oval(c, d.glove ?? light(d.skin, 0.08), p[0], p[1], d.arm * 0.58 + 0.9, d.arm * 0.55 + 0.9, 0, 1);
    if (art.fore) arm([-6, 1], [g[0] + art.fore[0], g[1] + art.fore[1]], true);
    if (id === 'faust') { arm([-6, 1], [9, 6], true); hand([9, 6]); }
    c.save(); c.translate(g[0], g[1]); if (art.melee) c.rotate(0); art.paint(c, spin); c.restore();
    if (art.fore) hand([g[0] + art.fore[0], g[1] + art.fore[1]]);
    const near = id === 'faust' ? [14 - pull, 3] : g;
    arm([0, 0], near, false);
    hand(near);
    if (art.melee) hand([g[0] - 5, g[1] + 1]);
  });
  cache.set(key, el);
  return el;
}
