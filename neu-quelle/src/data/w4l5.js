// World 4, level 5: the fighting dome. The worm lives under it.
import { Grid } from '../game/grid.js';

export function dome() {
  const g = new Grid(246, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2, 'R'); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  g.ground(0, 26, 34, 'R'); put('skorpion', 13, 34); put('raser', 21, 34); put('barrel', 17, 34); steps([10, 31], [15, 28], [7, 25, 5]); put('chest', 9, 25, { weapon: 'sturm', secret: 1 }); put('scrap', 12, 30); put('scrap', 17, 27);
  // Chili sauce, freshly boiled.
  vat(26, 48, 35); steps([26, 34, 1], [33, 33, 3], [46, 34, 2]); put('sinker', 28, 35, { w: 3 }); put('mirage', 38, 32, { w: 4, at: 0 }); steps([43, 33, 2]); put('geier', 37, 22); put('scrap', 34, 31); put('scrap', 40, 30);
  g.ground(48, 76, 33, 'R').fill(53, 23, 18, 3, 'R'); put('check', 50, 33); put('jet', 57, 33, { at: 0 }); put('press', 62, 33, { at: 40 }); put('jet', 67, 33, { at: 90 }); put('mumie', 69, 33); put('heart', 60, 32); put('lamp', 55, 28); put('lamp', 68, 28); put('bounce', 72, 33); put('chest', 55, 23, { weapon: 'schrot', secret: 2 }); put('scrap', 66, 22); put('scrap', 61, 22);
  g.ground(76, 82, 30, 'R').ground(82, 88, 27, 'R').ground(88, 110, 24, 'R'); put('kaktus', 95, 24); put('skorpion', 99, 24); put('raser', 105, 24); put('geier', 98, 13); steps([92, 21], [98, 19]); put('scrap', 93, 20); put('scrap', 99, 18);
  // The road through the fans' car park.
  g.ground(110, 116, 27, 'R').ground(116, 140, 30, 'R'); put('train', 116, 30, { w: 24, at: 100 }); steps([118, 27], [124, 25], [130, 27], [135, 27, 3]); put('skorpion', 127, 30); put('scrap', 120, 29); put('scrap', 132, 29); put('scrap', 126, 23);

  g.ground(140, 168, 27, 'R'); put('check', 142, 27); steps([147, 24], [157, 24]); put('lamp', 150, 19); put('lamp', 160, 19);
  put('arena', 143, 27, { to: 165, waves: [['skorpion', 'skorpion', 'kaktus'], ['raser', 'geier', 'geier'], ['griller', 'skorpion', 'mumie']] });
  g.ground(168, 184, 30, 'R'); steps([166, 24, 3], [171, 21], [177, 18, 5]); put('chest', 179, 18, { weapon: 'rakete', secret: 3 }); put('scrap', 172, 20); put('scrap', 177, 17); put('mumie', 176, 30); put('heart', 172, 29); put('heart', 180, 29); put('barrel', 178, 30);

  // Two sausages enter, one bun leaves.
  g.ground(184, 246, 30, 'R').ground(240, 246, 4, 'R'); put('check', 186, 30); steps([197, 27, 5], [208, 24, 6], [219, 27, 5]); put('lamp', 194, 22); put('lamp', 211, 19); put('lamp', 230, 22);
  put('boss', 226, 30, { from: 190, to: 240, worm: true });
  return { id: '4-5', name: 'Zwei Würste, ein Brötchen', world: 'Desert of Chaos', theme: 'dome', grid: g, things, start: { x: 4, y: 34 }, par: 300, secrets: 3, zones: [[52, 72, 0.3]] };
}
