// World 1, level 4: under the roots. Everything here is carved out of solid rock. The middle part is a ride in a mine cart.
import { Grid } from '../game/grid.js';

export function mine() {
  const g = new Grid(266, 48);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  /** A chamber from x0 to x1 with its ceiling at top and its floor at y. */
  const room = (x0, x1, top, y) => g.fill(x0, top, x1 - x0, y - top, 'c');
  const lamps = (y, ...xs) => xs.forEach((x) => put('lamp', x, y));
  g.fill(0, 0, 266, 48, '#');

  room(2, 26, 21, 30); put('sign', 8, 30, { text: 'dig' }); put('gob', 14, 30); put('knobi', 18, 22); put('moehre', 22, 30); lamps(23, 6, 16); put('scrap', 11, 29); put('scrap', 12, 29);
  room(26, 44, 18, 27); put('stalak', 30, 18); put('stalak', 33, 18); put('kroete', 35, 27); put('thorn', 37, 27, { w: 2 }); put('pilz', 41, 27); put('knobi', 39, 19); lamps(20, 28, 36, 42);
  // The shaft up, with a crack in the wall at the bottom.
  room(44, 54, 6, 27); g.fill(45, 24, 4, 1, '=').fill(49, 21, 4, 1, '=').fill(45, 18, 4, 1, '=').fill(49, 15, 5, 1, '='); room(54, 62, 23, 27); g.fill(54, 23, 2, 4, 'X'); put('chest', 59, 27, { weapon: 'granat', secret: 1 }); lamps(24, 60); lamps(9, 48); lamps(19, 51);
  put('knobi', 47, 7); put('moskito', 51, 10); put('scrap', 47, 17); put('scrap', 51, 14);
  room(54, 74, 4, 12); put('check', 57, 12); put('deckel', 62, 12); put('gob', 64, 12); put('moehre', 66, 12); put('sign', 70, 12, { text: 'cart' }); put('heart', 60, 11); lamps(6, 58, 66, 72);

  // The ride. Two pillars reach up to the rails.
  room(74, 150, 2, 48); g.fill(98, 11, 1, 37, '#').fill(122, 11, 1, 37, '#'); g.fill(84, 2, 5, 4, '#').fill(108, 2, 6, 5, '#').fill(132, 2, 8, 4, '#');
  put('cart', 74, 12, { w: 4, dx: 72 });
  put('knobi', 86, 6); put('moskito', 93, 6); put('brumm', 103, 7); put('brumm', 106, 5); put('knobi', 111, 7); put('moskito', 118, 5); put('knobi', 134, 6); put('knobi', 137, 6); put('moskito', 142, 5); put('heart', 116, 9);
  for (let x = 80; x < 146; x += 3) if (Math.abs(x - 98) > 3 && Math.abs(x - 122) > 3) put('scrap', x, 11); put('scrap', 98, 8); put('scrap', 122, 8); lamps(8, 82, 91, 101, 111, 127, 136, 145);

  room(150, 178, 4, 12); put('check', 152, 12); g.fill(158, 9, 4, 1, '=').fill(167, 9, 4, 1, '='); lamps(6, 153, 160, 169, 176);
  put('arena', 154, 12, { to: 175, waves: [['moehre', 'moehre', 'gob', 'gob'], ['knobi', 'knobi', 'knobi', 'deckel'], ['griller', 'moehre', 'moehre']] });
  // Down again. Left at the bottom something glitters.
  room(178, 188, 4, 30); g.fill(178, 15, 4, 1, '=').fill(184, 19, 4, 1, '=').fill(178, 23, 4, 1, '=').fill(184, 26, 4, 1, '='); room(166, 178, 26, 30); put('chest', 168, 30, { weapon: 'tesla', secret: 2 }); put('moehre', 173, 30); lamps(28, 170); lamps(12, 183); lamps(21, 182); put('knobi', 183, 5); put('brumm', 184, 14);
  room(188, 216, 21, 30); put('check', 189, 30); put('pflanze', 194, 30); put('stalak', 197, 21); put('stalak', 200, 21); put('moehre', 199, 30); put('kuerbis', 205, 30); put('thorn', 202, 30, { w: 2 }); put('moehre', 210, 30); put('knobi', 208, 22); put('stalak', 212, 21); put('barrel', 206, 30); lamps(24, 192, 203, 213);
  room(216, 230, 17, 32); put('slime', 216, 30, { w: 14, h: 2 }); g.fill(218, 28, 3, 1, '=').fill(222, 26, 3, 1, '=').fill(226, 28, 3, 1, '=').fill(218, 23, 3, 1, '=').fill(222, 20, 4, 1, '='); room(230, 238, 16, 20); g.fill(228, 20, 2, 1, '='); put('chest', 235, 20, { weapon: 'rakete', secret: 3 }); put('knobi', 224, 18); put('moskito', 226, 23); lamps(18, 232); lamps(25, 221);
  room(230, 264, 22, 30); put('check', 232, 30); g.fill(239, 27, 4, 1, '=').fill(246, 27, 4, 1, '='); lamps(24, 233, 241, 249, 258);
  put('arena', 234, 30, { to: 253, waves: [['kokos', 'moehre', 'moehre', 'gob'], ['knobi', 'knobi', 'keiler'], ['griller', 'kuerbis', 'moehre']] });
  [[10, 30, 1], [24, 30, 0], [32, 27, 0], [56, 27, 1], [61, 27, 0], [73, 12, 1], [156, 12, 0], [164, 12, 1], [173, 12, 0], [167, 30, 1], [176, 30, 0], [187, 30, 1], [196, 30, 1], [207, 30, 0], [214, 30, 1], [231, 20, 0], [237, 20, 1], [236, 30, 0], [244, 30, 1], [251, 30, 0], [262, 30, 1]].forEach(([x, y, k]) => put('gem', x, y, { look: k }));
  put('goal', 258, 30);
  return { id: '1-4', name: 'Unter Tage, über Kohl', world: 'The Green Hell', theme: 'mine', grid: g, things, start: { x: 4, y: 30 }, par: 320, secrets: 3, zones: [[-20, 290, 0.5]] };
}
