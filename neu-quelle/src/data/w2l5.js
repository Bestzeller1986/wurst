// World 2, level 5: the heart of the factory, and the FLEISCHWOLF 3000.
import { Grid } from '../game/grid.js';

export function grinder() {
  const g = new Grid(240, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const belt = (x, y, w, way) => put('belt', x, y, { w, way });

  // Staff entrance.
  g.ground(0, 24, 34, 'R'); put('sign', 7, 34, { text: 'press' }); put('ratte', 14, 34); put('toast', 20, 34); put('barrel', 17, 34); steps([11, 31], [16, 28], [8, 25, 5]); put('chest', 10, 25, { weapon: 'sniper', secret: 1 }); put('scrap', 13, 30); put('scrap', 18, 27);
  vat(24, 40, 35); belt(25, 33, 5, 1); belt(32, 32, 5, 1); steps([30, 34, 2], [37, 33, 3]); put('drohne', 32, 24); put('scrap', 28, 31); put('scrap', 35, 30);

  // Everything at once, but politely one after the other: press, fire, ice.
  g.ground(40, 52, 33, 'R').ground(52, 62, 33, 'I').ground(62, 68, 33, 'R').fill(43, 23, 22, 3, 'R'); put('check', 41, 33); put('press', 46, 33, { at: 0 }); put('jet', 51, 33, { at: 60 }); put('stalak', 56, 26); put('stalak', 60, 26); put('gob', 49, 33); put('eis', 58, 33); put('mixer', 65, 33); put('heart', 54, 32); put('lamp', 49, 28); put('lamp', 63, 28);
  g.ground(68, 74, 30, 'R').ground(74, 80, 27, 'R').ground(80, 98, 24, 'R'); steps([66, 26, 3], [70, 28, 3]); put('chest', 45, 23, { weapon: 'schrot', secret: 2 }); put('scrap', 60, 22); put('scrap', 53, 22);
  put('kaffee', 87, 24); put('toast', 94, 24); put('ratte', 90, 24); put('drohne', 91, 15); steps([84, 21], [90, 19]); put('scrap', 85, 20); put('scrap', 91, 18);
  vat(98, 118, 26); put('twig', 99, 24, { w: 2 }); put('twig', 102, 23, { w: 2 }); steps([105, 23, 3], [101, 25, 2], [113, 25, 3]); put('sinker', 109, 26, { w: 3 }); steps([114, 23, 4]); put('moskito', 108, 15); put('scrap', 110, 21); put('heart', 106, 22);

  g.ground(118, 146, 24, 'R'); put('check', 120, 24); steps([125, 21], [135, 21]); put('lamp', 128, 16); put('lamp', 138, 16);
  put('arena', 121, 24, { to: 143, waves: [['ratte', 'ratte', 'ratte', 'eis'], ['toast', 'kaffee', 'drohne'], ['griller', 'mixer', 'ratte', 'ratte']] });
  // The last way down. Up on the pipes lies the best toy.
  g.ground(146, 152, 27, 'R').ground(152, 178, 30, 'R'); steps([150, 24], [156, 21], [162, 19, 6]); put('chest', 165, 19, { weapon: 'rakete', secret: 3 }); put('scrap', 157, 20); put('scrap', 163, 18); belt(158, 30, 8, -1); put('saw', 169, 29.7, { dx: 4, dy: 0, time: 120 }); put('deckel', 175, 30); put('heart', 156, 29); put('barrel', 173, 30);

  // The grinding hall.
  g.ground(178, 240, 30, 'R').ground(234, 240, 4, 'R'); put('check', 180, 30); steps([193, 27, 5], [203, 24, 6], [214, 27, 5]); put('lamp', 188, 23); put('lamp', 206, 19); put('lamp', 224, 23);
  put('boss', 222, 30, { from: 186, to: 234, wolf: true });
  return { id: '2-5', name: 'Endstation Fleischwolf', world: 'Industrial Nightmare', theme: 'core', grid: g, things, start: { x: 4, y: 34 }, par: 300, secrets: 3, zones: [[44, 64, 0.35]] };
}
