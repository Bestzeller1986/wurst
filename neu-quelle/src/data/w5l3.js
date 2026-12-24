// World 5, level 3: inside the rolling fortress. Mind the machinery.
import { Grid } from '../game/grid.js';

export function rolling() {
  const g = new Grid(264, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2, 'R'); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const belt = (x, y, w, way) => put('belt', x, y, { w, way });

  // In through the exhaust.
  g.ground(0, 24, 34, 'R'); put('rosen', 13, 34); put('rosen', 19, 34); put('barrel', 16, 34); steps([10, 31], [15, 28], [7, 25, 5]); put('chest', 9, 25, { weapon: 'tesla', secret: 1 }); put('scrap', 12, 30); put('scrap', 17, 27);
  vat(24, 42, 35); steps([24, 34, 1], [33, 33, 2], [40, 34, 2]); belt(26, 33, 6, 1); belt(36, 33, 4, -1); put('paprika', 34, 23); put('scrap', 29, 31); put('scrap', 37, 31);
  // The hammers of the engine.
  g.ground(42, 74, 33, 'R').fill(47, 22, 21, 3, 'R'); put('check', 44, 33); put('press', 51, 33, { at: 0 }); put('press', 58, 33, { at: 75 }); put('jet', 64, 33, { at: 0 }); put('rosen', 70, 33); put('heart', 55, 32); put('lamp', 49, 27); put('lamp', 66, 27); put('scrap', 61, 32);
  g.ground(74, 80, 30, 'R').ground(80, 86, 27, 'R').ground(86, 110, 24, 'R'); steps([71, 27, 3], [68, 25, 2]); put('chest', 49, 22, { weapon: 'sturm', secret: 2 }); put('scrap', 63, 21); put('scrap', 57, 21); put('sign', 89, 24, { text: 'medic' }); put('panzer', 99, 24); put('sani', 105, 24); put('barrel', 94, 24); steps([93, 21], [99, 19]); put('scrap', 95, 20); put('scrap', 101, 18);
  // The oil pan.
  vat(110, 132, 26); steps([110, 25, 2], [121, 24, 3], [130, 25, 2]); put('mover', 112, 24, { w: 4, dx: 4, dy: 0, time: 140 }); put('sinker', 126, 26, { w: 3 }); put('knobi', 119, 14); put('paprika', 126, 14); put('scrap', 117, 21); put('scrap', 122, 23);

  g.ground(132, 162, 24, 'R'); put('check', 134, 24); steps([139, 21], [149, 21]); put('lamp', 142, 16); put('lamp', 152, 16);
  put('arena', 135, 24, { to: 159, waves: [['rosen', 'rosen', 'ratte', 'ratte'], ['spargel', 'spargel', 'rosen'], ['panzer', 'sani', 'rosen', 'rosen']] });
  // Gearbox.
  g.ground(162, 168, 27, 'R').ground(168, 200, 30, 'R').fill(174, 20, 18, 3, 'R'); put('check', 170, 30); put('bounce', 172, 30); put('saw', 177, 29.4, { dx: 4, dy: 0, time: 90 }); put('press', 187, 30, { at: 40 }); belt(191, 30, 6, -1); put('rosen', 198, 30); put('heart', 184, 29); put('lamp', 176, 25); put('lamp', 189, 25); put('chest', 189, 20, { weapon: 'rakete', secret: 3 }); put('scrap', 178, 19); put('scrap', 183, 19);
  g.ground(200, 206, 27, 'R').ground(206, 218, 24, 'R'); put('spargel', 211, 24); put('scrap', 203, 26);
  // Loaded, and fired out of the front.
  put('cannon', 215, 24, { to: [235, 25], time: 64 }); put('scrap', 221, 15); put('scrap', 226, 14);
  g.ground(231, 264, 25, 'R'); put('check', 234, 25); steps([242, 22], [250, 22]); put('lamp', 244, 17); put('lamp', 253, 17);
  put('arena', 237, 25, { to: 258, waves: [['panzer', 'rosen', 'rosen', 'paprika'], ['koloss', 'rosen', 'rosen']] }); put('goal', 261, 25);
  return { id: '5-3', name: 'Panzer, Paprika, Pannen', world: 'The Final War', theme: 'tank', grid: g, things, start: { x: 4, y: 34 }, par: 310, secrets: 3, zones: [[46, 69, 0.35], [173, 193, 0.35]] };
}
