// World 3, level 2: the supermarket. Milk ghosts, a checkout that runs backwards, and a ride in a shopping trolley.
import { Grid } from '../game/grid.js';

export function market() {
  const g = new Grid(266, 48);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2, 'R'); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const belt = (x, y, w, way) => put('belt', x, y, { w, way });

  // The entrance: fruit and vegetables, no longer fresh.
  g.ground(0, 26, 34, 'R'); put('sign', 7, 34, { text: 'ghost' }); put('zombie', 15, 34); put('geist', 21, 28); put('barrel', 18, 34); put('gob', 23, 34); steps([11, 31], [16, 28], [8, 25, 5]); put('chest', 10, 25, { weapon: 'sturm', secret: 1 }); put('scrap', 13, 30); put('scrap', 18, 27);
  vat(26, 42, 35); belt(27, 33, 6, 1); belt(35, 33, 5, -1); steps([33, 34, 2], [40, 34, 2]); put('geist', 37, 26); put('scrap', 30, 31); put('scrap', 37, 31);
  // Dairy aisle, with neon tubes that have had enough.
  g.ground(42, 68, 33, 'R').fill(47, 23, 18, 3, 'R'); put('check', 44, 33); put('stalak', 52, 26); put('stalak', 57, 26); put('stalak', 62, 26); put('zombie', 53, 33); put('geist', 58, 29); put('zombie', 64, 33); put('heart', 55, 32); put('lamp', 49, 28); put('lamp', 60, 28);
  g.ground(68, 74, 30, 'R').ground(74, 80, 27, 'R').ground(80, 100, 25, 'R'); steps([66, 26, 3], [70, 28, 3]); put('chest', 49, 23, { weapon: 'flamme', secret: 2 }); put('scrap', 60, 22); put('scrap', 54, 22);
  put('burger', 88, 25); put('zombie', 84, 25); put('check', 92, 25); put('sign', 96, 25, { text: 'trolley' }); put('heart', 94, 24);

  // The trolley ride through the warehouse. Two pillars reach up to the rails.
  g.fill(118, 24, 1, 24, 'R').fill(140, 24, 1, 24, 'R'); put('cart', 100, 25, { w: 4, dx: 58 });
  put('geist', 110, 19); put('knobi', 122, 15); put('moskito', 129, 17); put('geist', 134, 19); put('knobi', 146, 15); put('moskito', 152, 17); put('heart', 130, 22);
  for (let x = 105; x < 158; x += 3) if (Math.abs(x - 118) > 3 && Math.abs(x - 140) > 3) put('scrap', x, 24); put('scrap', 118, 21); put('scrap', 140, 21);
  g.ground(162, 190, 25, 'R'); put('check', 164, 25); steps([169, 22], [179, 22]); put('lamp', 172, 17); put('lamp', 182, 17);
  put('arena', 165, 25, { to: 187, waves: [['zombie', 'zombie', 'geist'], ['geist', 'geist', 'pizza'], ['burger', 'zombie', 'zombie', 'geist']] });

  // Meat counter and checkout, against the belt.
  g.ground(190, 196, 28, 'R').ground(196, 222, 31, 'R').fill(200, 21, 18, 3, 'R'); belt(202, 31, 10, -1); put('check', 198, 31); put('zombie', 208, 31); put('kaffee', 215, 31); put('zombie', 218, 31); put('stalak', 206, 24); put('stalak', 213, 24); put('heart', 210, 30); put('lamp', 203, 26); put('lamp', 216, 26); steps([194, 25], [197, 23, 3]); put('chest', 215, 21, { weapon: 'rakete', secret: 3 }); put('scrap', 204, 20); put('scrap', 210, 20);
  g.ground(222, 228, 28, 'R').ground(228, 266, 25, 'R'); put('check', 230, 25); put('barrel', 232, 25); steps([238, 22], [247, 22]); put('lamp', 240, 17); put('lamp', 250, 17);
  put('arena', 233, 25, { to: 255, waves: [['zombie', 'geist', 'pizza', 'zombie'], ['griller', 'geist', 'zombie']] }); put('goal', 260, 25);
  return { id: '3-2', name: 'Haltbar bis gestern', world: 'Zombie District', theme: 'market', grid: g, things, start: { x: 4, y: 34 }, par: 300, secrets: 3, zones: [[46, 66, 0.35], [199, 219, 0.35]] };
}
