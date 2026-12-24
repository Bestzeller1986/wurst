// World 3, level 1: the shopping street. The undead fall over, and get up again.
import { Grid } from '../game/grid.js';

export function street() {
  const g = new Grid(256, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2, 'R'); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const boards = (...list) => list.forEach(([x, y]) => put('twig', x, y, { w: 2 }));

  // Closing time.
  g.ground(0, 30, 34, 'R'); put('sign', 7, 34, { text: 'zombie' }); put('zombie', 14, 34); put('zombie', 21, 34); put('zombie', 26, 34); put('barrel', 18, 34); steps([11, 31], [16, 28], [8, 25, 5]); put('chest', 10, 25, { weapon: 'schrot', secret: 1 }); put('scrap', 13, 30); put('scrap', 18, 27);
  // The burst sewer in the road.
  vat(30, 44, 35); boards([31, 33], [34, 32], [37, 32], [40, 33]); steps([43, 34, 1]); put('moskito', 37, 24); put('scrap', 35, 30); put('scrap', 38, 30);

  // Under the falling signs.
  g.ground(44, 72, 33, 'R').fill(50, 23, 18, 3, 'R'); put('check', 46, 33); put('stalak', 54, 26); put('stalak', 59, 26); put('stalak', 64, 26); put('zombie', 56, 33); put('zombie', 61, 33); put('zombie', 68, 33); put('heart', 59, 32); put('lamp', 52, 28); put('lamp', 66, 28); put('bounce', 69, 33);
  put('chest', 52, 23, { weapon: 'mp', secret: 2 }); put('scrap', 64, 22); put('scrap', 57, 22);
  // Up over the parked cars and the ground floor roofs.
  g.ground(72, 78, 30, 'R').ground(78, 84, 27, 'R').ground(84, 104, 24, 'R'); put('burger', 94, 24); put('zombie', 90, 24); put('zombie', 100, 24); put('barrel', 98, 24); steps([87, 21], [94, 19]); put('scrap', 88, 20); put('scrap', 95, 18); put('brumm', 92, 14);
  vat(104, 126, 26); steps([105, 24, 4], [111, 23, 3], [121, 24, 4], [109, 25, 2], [118, 25, 2]); boards([115, 22], [118, 22]); put('moskito', 113, 15); put('moskito', 121, 16); put('heart', 112, 22); put('scrap', 116, 20);

  g.ground(126, 156, 24, 'R'); put('check', 128, 24); steps([133, 21], [143, 21]); put('lamp', 136, 16); put('lamp', 146, 16);
  put('arena', 129, 24, { to: 152, waves: [['zombie', 'zombie', 'zombie'], ['zombie', 'zombie', 'burger'], ['zombie', 'zombie', 'moskito', 'moskito', 'pizza']] });
  // The subway stairs, a short look below.
  g.ground(156, 161, 27, 'R').ground(161, 166, 30, 'R').ground(166, 194, 33, 'R').fill(170, 23, 20, 3, 'R'); put('check', 168, 33); put('zombie', 175, 33); put('zombie', 178, 33); put('pizza', 186, 33); put('zombie', 190, 33); put('stalak', 174, 26); put('stalak', 181, 26); put('heart', 180, 32); put('lamp', 172, 28); put('lamp', 187, 28); steps([159, 24], [165, 23, 4]); put('chest', 188, 23, { weapon: 'granat', secret: 3 }); put('scrap', 175, 22); put('scrap', 182, 22);
  g.ground(194, 200, 30, 'R').ground(200, 206, 27, 'R').ground(206, 256, 24, 'R'); put('burger', 212, 24); put('zombie', 209, 24); put('barrel', 215, 24); put('check', 218, 24); steps([227, 21], [236, 21]); put('lamp', 229, 16); put('lamp', 239, 16);
  put('arena', 222, 24, { to: 244, waves: [['zombie', 'zombie', 'pizza'], ['griller', 'zombie', 'zombie', 'zombie']] }); put('goal', 250, 24);
  return { id: '3-1', name: 'Fußgängerzone der Untoten', world: 'Zombie District', theme: 'street', grid: g, things, start: { x: 4, y: 34 }, par: 290, secrets: 3, zones: [[50, 68, 0.3], [169, 191, 0.4]] };
}
