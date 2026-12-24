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
  foen: { fore: [10, 1], muzzle: [25, -7], paint(c) { oval(c, '#ff5a8a', 3, -7, 10, 8.5, 0, 3); box(c, '#ff5a8a', 6, -12, 14, 10, 2, 2.5); box(c, '#2f3442', 18, -13.5, 6, 13, 1, 1.5); poly(c, '#c43a68', [[-3, -2], [4, -2], [2, 8], [-4, 8]], 1.5); dot(c, '#ffe27a', 1, -8, 3); for (const y of [-10, -7, -4]) line(c, '#ffd0e0', 1, [[8, y], [15, y]]); line(c, '#2f3442', 2, [[-2, 8], [-8, 12], [-14, 9]]); } },
  ziegel: { fore: [15, 1], muzzle: [30, -6], paint(c) { poly(c, WOOD, [[-14, -4], [-3, -7], [-3, 1], [-14, 4]], 2); box(c, YELLOW, -4, -11, 28, 11, 1, 3); for (const x of [0, 9, 18]) poly(c, '#1c1020', [[x, -11], [x + 4, -11], [x, 0], [x - 4, 0]], 0, 0); box(c, '#b8462e', 3, -17, 12, 7, 1, 2); line(c, '#e08a6a', 1, [[4, -14], [14, -14]]); box(c, GUN, 23, -13, 6, 14, 1, 2); poly(c, GUN, [[-3, -1], [2, -1], [0, 7], [-5, 7]], 1); } },
  hack: { fore: [14, 2], muzzle: [31, -6], paint(c) { box(c, STEEL, -6, -11, 24, 12, 4, 3); poly(c, STEEL, [[-1, -11], [11, -11], [15, -21], [-5, -21]], 2.5); oval(c, '#e0607a', 5, -21, 9, 4, 0, 1.5); for (const [x, y] of [[0, -22], [6, -23], [9, -20]]) dot(c, '#ffb0b8', x, y, 1.3); box(c, GUN, 17, -13, 5, 16, 1, 2); oval(c, '#d85068', 26, -5, 5, 6, 0, 2); for (const y of [-8, -5, -2]) dot(c, '#5a1a2a', 28, y, 1.2); line(c, WOOD, 3, [[-6, -5], [-13, -5], [-13, 3]]); } },
  nudel: { fore: null, muzzle: [16, -4], paint(c) { box(c, WOOD, -7, -4, 16, 6, 2, 2); line(c, '#3a2418', 1.4, [[-4, -4], [-4, 2]]); line(c, '#3a2418', 1.4, [[0, -4], [0, 2]]); for (const [k, col] of [[0, '#f0c84a'], [3, '#ffe28a'], [-3, '#e0b03a']]) line(c, col, 2.6, [[8, -1], [14, -6 + k], [20, -1 + k], [17, 6 + k], [10, 5], [13, -1]]); dot(c, '#d8311f', 9, -1, 3); } },
  schrauber: { fore: [13, 1], muzzle: [29, -4], paint(c) { box(c, '#3aa0c8', -6, -11, 22, 11, 3, 3); flat(c, '#a0e4f4', -3, -10, 12, 2); box(c, GUN, 15, -9, 7, 8, 1, 1.5); poly(c, STEEL, [[21, -7], [30, -5.6], [30, -3.4], [21, -2]], 1.5); poly(c, '#24607a', [[-3, -1], [4, -1], [3, 9], [-4, 9]], 1.5); box(c, '#e0a03c', -6, 8, 11, 5, 1, 1.5); dot(c, '#8aff9a', 11, -5, 1.7); line(c, '#d8311f', 1.6, [[-6, -7], [-11, -12], [-4, -16], [3, -11]]); } },
  sterne: { fore: null, muzzle: [12, -3], paint(c) { for (const [x, y, k] of [[4, -5, 0.4], [9, 1, 0], [12, -9, 0.8]]) { c.save(); c.translate(x, y); c.rotate(k); poly(c, k ? '#6a4ab0' : '#8a68d8', [[0, -9], [2.4, -2.4], [9, 0], [2.4, 2.4], [0, 9], [-2.4, 2.4], [-9, 0], [-2.4, -2.4]], 1.5); dot(c, '#e8c0ff', 0, 0, 1.6); c.restore(); } } },
  kaktus: { fore: [15, 1], muzzle: [28, -8], paint(c) { box(c, '#c4683a', -8, -12, 20, 13, 3, 3); flat(c, '#ffb070', -6, -10, 15, 2); oval(c, '#5a9a3a', 18, -7, 8, 7, 0, 3); for (const [x, y] of [[14, -10], [19, -12], [22, -6], [17, -3], [21, -9]]) line(c, '#f4ffd8', 1.1, [[x, y], [x + 2.6, y - 2.4]]); oval(c, '#ff6aa8', 19, -15, 3.4, 2.6, 0, 1); poly(c, '#7a3a20', [[-4, 0], [2, 0], [0, 8], [-6, 8]], 1); line(c, WOOD, 3, [[-8, -6], [-15, -4]]); } },
  suppe: { fore: [15, 2], muzzle: [30, -8], paint(c) { oval(c, '#8d96a8', 0, -7, 12, 10, 0, 4); box(c, light(STEEL), -10, -19, 20, 4, 2, 1.5); dot(c, '#2b1a14', 0, -21, 2.4); box(c, '#d8311f', 9, -12, 16, 9, 1, 2.5); box(c, GUN, 24, -14, 5, 13, 1, 2); flat(c, '#e8eef8', -7, -11, 3, 7); poly(c, GUN, [[-3, 1], [2, 1], [0, 8], [-5, 8]], 1); line(c, '#c8d2e0', 1.4, [[3, -21], [6, -26], [2, -28]]); } },
  gurke: { fore: null, paint(c) { c.save(); c.translate(6, -6); c.rotate(-0.5); oval(c, '#6a9a2e', 0, 0, 14, 7, 0, 3); for (const [x, y] of [[-7, -2], [-2, 2], [3, -2], [8, 1]]) dot(c, '#b8d86a', x, y, 1.4); box(c, GUN, 11, -4, 5, 8, 1, 1.5); line(c, YELLOW, 1.8, [[16, -2], [20, -6], [22, -2], [17, 1]]); c.restore(); } },
  ketchup: { fore: null, paint(c) { box(c, '#d8311f', -2, -14, 14, 20, 4, 3); box(c, '#fff6e0', -2, -8, 14, 8, 0, 1); dot(c, '#d8311f', 5, -4, 2.6); poly(c, '#d8311f', [[1, -14], [9, -14], [7, -22], [3, -22]], 1.5); poly(c, '#fff6e0', [[3, -22], [7, -22], [12, -28], [8, -29]], 1); dot(c, '#ffb01e', 11, -29, 3.6); dot(c, '#fff2a0', 11, -29, 1.8); } },
  kaese: { fore: null, paint(c) { poly(c, '#ffd23a', [[-8, 5], [22, 5], [22, -6], [-8, 1]], 3); poly(c, '#ffe88a', [[-8, 1], [22, -6], [8, -13]], 1.5); for (const [x, y, k] of [[2, 2, 2], [12, 0, 2.8], [18, 3, 1.4], [9, -8, 1.8]]) dot(c, '#c48a1a', x, y, k); for (const x of [0, 9, 17]) line(c, '#a8d840', 1.6, [[x, -13], [x + 3, -17], [x - 1, -21], [x + 2, -25]]); } },
  boeller: { fore: null, paint(c) { oval(c, '#d89a4a', 6, -4, 13, 9.5, 0, 4); line(c, '#8a5a24', 1.6, [[-1, -9], [4, -4]]); line(c, '#8a5a24', 1.6, [[5, -11], [11, -5]]); for (const [x, y] of [[-3, -3], [8, 0], [14, -4], [2, 1]]) dot(c, '#fff0c0', x, y, 1.1); line(c, '#2f3442', 1.8, [[12, -12], [17, -18]]); dot(c, '#ffb01e', 18, -20, 3); dot(c, '#fff', 18, -20, 1.3); } },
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
