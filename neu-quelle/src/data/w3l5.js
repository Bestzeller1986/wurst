// World 3, level 5: over the roofs to the DÖNERMINATOR.
import { Grid } from '../game/grid.js';

export function roofs() {
  const g = new Grid(244, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2, 'R'); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const boards = (...list) => list.forEach(([x, y]) => put('twig', x, y, { w: 2 }));

  // The back stairs.
  g.ground(0, 24, 34, 'R'); put('sign', 7, 34, { text: 'zombie' }); put('zombie', 14, 34); put('pizza', 20, 34); put('barrel', 17, 34); steps([11, 31], [16, 28], [8, 25, 5]); put('chest', 10, 25, { weapon: 'sturm', secret: 1 }); put('scrap', 13, 30); put('scrap', 18, 27);
  // Roof to roof, over a street full of garlic sauce.
  vat(24, 40, 35); g.fill(27, 32, 5, 16, 'R'); boards([33, 31], [36, 32]); steps([38, 33, 2], [24, 34, 2], [33, 34, 2]); put('geist', 34, 23); put('scrap', 29, 31); put('scrap', 34, 29);
  g.ground(40, 66, 33, 'R').fill(45, 23, 18, 3, 'R'); put('check', 42, 33); put('stalak', 50, 26); put('jet', 54, 33, { at: 0 }); put('stalak', 58, 26); put('zombie', 51, 33); put('burger', 60, 33); put('heart', 56, 32); put('lamp', 47, 28); put('lamp', 61, 28); put('bounce', 64, 33); put('chest', 47, 23, { weapon: 'schrot', secret: 2 }); put('scrap', 59, 22); put('scrap', 53, 22);
  g.ground(66, 72, 30, 'R').ground(72, 78, 27, 'R').ground(78, 98, 24, 'R'); put('zombie', 85, 24); put('zombie', 89, 24); put('pizza', 94, 24); put('moskito', 90, 15); steps([82, 21], [88, 19]); put('scrap', 83, 20); put('scrap', 89, 18);
  vat(98, 118, 26); g.fill(101, 23, 4, 24, 'R'); put('mover', 106, 23, { w: 3, dx: 5, dy: 0, time: 180 }); steps([99, 25, 2], [105, 25, 2], [110, 25, 3], [115, 24, 3]); put('geist', 109, 14); put('moskito', 114, 15); put('scrap', 109, 20); put('heart', 103, 22);

  g.ground(118, 146, 24, 'R'); put('check', 120, 24); steps([125, 21], [135, 21]); put('lamp', 128, 16); put('lamp', 138, 16);
  put('arena', 121, 24, { to: 143, waves: [['zombie', 'zombie', 'zombie', 'pizza'], ['geist', 'geist', 'burger'], ['griller', 'zombie', 'zombie', 'pizza']] });
  g.ground(146, 152, 27, 'R').ground(152, 180, 30, 'R'); steps([150, 24], [156, 21], [162, 19, 6]); put('chest', 165, 19, { weapon: 'rakete', secret: 3 }); put('scrap', 157, 20); put('scrap', 163, 18); put('jet', 160, 30, { at: 40 }); put('zombie', 164, 30); put('jet', 168, 30, { at: 110 }); put('zombie', 173, 30); put('heart', 156, 29); put('barrel', 175, 30);

  // The biggest roof in town.
  g.ground(180, 244, 30, 'R').ground(238, 244, 4, 'R'); put('check', 182, 30); steps([195, 27, 5], [206, 24, 6], [217, 27, 5]); put('lamp', 190, 23); put('lamp', 209, 19); put('lamp', 228, 23);
  put('boss', 226, 30, { from: 188, to: 238, spit: true });
  return { id: '3-5', name: 'Einmal mit alles', world: 'Zombie District', theme: 'roofs', grid: g, things, start: { x: 4, y: 34 }, par: 300, secrets: 3, zones: [[44, 64, 0.3]] };
}
