// World 2, level 3: the big bakery. Ovens that breathe fire, biscuits that crumble and toasters with a grudge.
import { Grid } from '../game/grid.js';

export function bakery() {
  const g = new Grid(262, 50);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const biscuits = (...list) => list.forEach(([x, y]) => put('twig', x, y, { w: 2 }));
  const ovens = (y, ...list) => list.forEach(([x, at]) => put('jet', x, y, { at }));

  // The flour store.
  g.ground(0, 26, 36, 'R'); put('sign', 7, 36, { text: 'cookie' }); put('gob', 13, 36); put('toast', 21, 36); put('barrel', 17, 36); steps([11, 33], [16, 30], [8, 27, 5]); put('chest', 10, 27, { weapon: 'flamme', secret: 1 }); put('scrap', 13, 32); put('scrap', 18, 29);
  vat(26, 40, 37); biscuits([27, 35], [30, 34], [33, 34], [36, 35]); put('moskito', 33, 26); put('scrap', 31, 32); put('scrap', 34, 32); steps([39, 36, 1]);

  // Oven one.
  g.ground(40, 66, 35, 'R').fill(45, 25, 18, 3, 'R'); put('check', 42, 35); ovens(35, [47, 0], [52, 60], [57, 120]); put('gob', 50, 35); put('toast', 61, 35); put('heart', 55, 34); put('lamp', 49, 30); put('lamp', 59, 30);
  g.ground(66, 72, 32, 'R').ground(72, 78, 29, 'R'); steps([64, 28, 3], [68, 29, 3]); put('chest', 47, 25, { weapon: 'schrot', secret: 2 }); put('scrap', 60, 24); put('scrap', 53, 24);
  // Up the bread racks.
  g.ground(78, 98, 26, 'R'); put('mixer', 84, 26); put('toast', 93, 26); put('drohne', 88, 17); steps([82, 23], [88, 21]); put('scrap', 83, 22); put('scrap', 89, 20); put('barrel', 91, 26);
  // A tray rides over the hot jam.
  vat(98, 128, 29); put('mover', 99, 26, { w: 4, dx: 9, dy: 0, time: 230 }); steps([113, 25, 4], [105, 28, 2], [111, 28, 2]); biscuits([118, 24], [121, 24], [124, 25]); put('moskito', 108, 17); put('drohne', 120, 15); put('heart', 115, 24); put('scrap', 119, 22); put('scrap', 122, 22); steps([126, 28, 2], [118, 28, 2]);

  g.ground(128, 156, 25, 'R'); put('check', 130, 25); steps([135, 22], [145, 22]); put('lamp', 138, 17); put('lamp', 148, 17);
  put('arena', 131, 25, { to: 153, waves: [['gob', 'gob', 'toast'], ['drohne', 'toast', 'mixer'], ['toast', 'toast', 'gob', 'gob']] });

  // The long oven, with a grating to stand on above the flames.
  g.ground(156, 162, 28, 'R').ground(162, 168, 31, 'R').ground(168, 200, 34, 'R').fill(172, 23, 24, 3, 'R'); put('check', 170, 34); ovens(34, [176, 0], [181, 45], [186, 90], [191, 135]); steps([178, 31, 3], [183, 31, 3], [188, 31, 3]); put('kaffee', 184, 34); put('gob', 179, 34); put('toast', 196, 34); put('heart', 189, 30); put('lamp', 175, 28); put('lamp', 194, 28);
  steps([160, 25], [166, 23]); put('chest', 193, 23, { weapon: 'rakete', secret: 3 }); put('scrap', 176, 22); put('scrap', 184, 22);
  vat(200, 220, 36); biscuits([201, 33], [204, 32], [211, 30], [214, 29]); steps([207, 31, 3], [217, 28, 3], [203, 35, 2], [209, 35, 2], [215, 35, 2]); put('drohne', 210, 22); put('scrap', 212, 28);
  g.ground(220, 262, 28, 'R'); put('check', 222, 28); put('barrel', 225, 28); steps([233, 25], [242, 25]); put('lamp', 235, 20); put('lamp', 245, 20);
  put('arena', 228, 28, { to: 250, waves: [['toast', 'mixer', 'gob', 'gob'], ['griller', 'toast', 'drohne']] }); put('goal', 256, 28);
  return { id: '2-3', name: 'Vorheizen auf 300 Grad', world: 'Industrial Nightmare', theme: 'furnace', grid: g, things, start: { x: 4, y: 36 }, par: 300, secrets: 3, zones: [[46, 62, 0.35], [173, 195, 0.35]] };
}
