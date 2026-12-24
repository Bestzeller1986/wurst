// World 4, level 3: the canyon. Half of the floor is only imagined.
import { Grid } from '../game/grid.js';

export function mirage() {
  const g = new Grid(264, 56);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const mirages = (...list) => list.forEach(([x, y, at]) => put('mirage', x, y, { w: 4, at }));

  g.ground(0, 26, 40); put('skorpion', 13, 40); put('geier', 18, 29); put('barrel', 16, 40); put('sign', 21, 40, { text: 'mirage' }); steps([9, 37], [14, 34], [6, 31, 5]); put('chest', 8, 31, { weapon: 'sniper', secret: 1 }); put('scrap', 11, 36); put('scrap', 16, 33);
  // The first mirages. Below them there is only sand.
  vat(26, 52, 41); steps([26, 40, 1], [36, 40, 3], [50, 40, 2]); mirages([28, 38, 0], [33, 37, 230], [39, 38, 160]); steps([44, 38, 4]); put('scrap', 30, 36); put('scrap', 36, 35); put('scrap', 43, 36); put('geier', 40, 26);

  g.ground(52, 77, 39); put('check', 54, 39); put('gust', 56, 39, { w: 18, way: 1, at: 100 }); put('kaktus', 62, 39); put('skorpion', 66, 39); put('mumie', 71, 39); put('heart', 67, 38); put('scrap', 60, 38); put('scrap', 69, 38);
  // The chimney.
  g.ground(77, 81, 42); put('wind', 77, 14, { w: 4 }); steps([72, 18, 5]); put('chest', 73, 18, { weapon: 'flamme', secret: 2 }); put('scrap', 79, 34); put('scrap', 79, 28); put('scrap', 79, 20);
  g.ground(81, 106, 27); put('raser', 90, 27); put('kaktus', 97, 27); put('skorpion', 101, 27); put('barrel', 94, 27); steps([86, 24], [93, 22]); put('scrap', 88, 23); put('scrap', 95, 21); put('geier', 98, 15);
  vat(106, 134, 29); steps([106, 28, 2], [121, 26, 3], [132, 28, 2], [114, 28, 3]); mirages([109, 26, 0], [115, 25, 230]); mirages([127, 26, 60]); put('knobi', 113, 16); put('geier', 126, 15); put('heart', 122, 25); put('scrap', 111, 24); put('scrap', 117, 23); put('scrap', 129, 24);

  g.ground(134, 162, 27); put('check', 136, 27); steps([141, 24], [151, 24]);
  put('arena', 137, 27, { to: 159, waves: [['skorpion', 'skorpion', 'geier'], ['raser', 'geier', 'skorpion'], ['mumie', 'mumie', 'kaktus', 'geier']] });
  g.ground(162, 168, 30).ground(168, 194, 33).fill(172, 22, 16, 4, 'R'); put('check', 169, 33); put('gust', 170, 33, { w: 22, way: -1, at: 0 }); put('stalak', 176, 26); put('stalak', 183, 26); put('skorpion', 177, 33); put('mumie', 182, 33); put('raser', 190, 33); put('lamp', 179, 28); put('heart', 186, 32);
  g.ground(194, 200, 30).ground(200, 210, 27); steps([191, 27, 3], [187, 25, 3]); put('chest', 174, 22, { weapon: 'granat', secret: 3 }); put('scrap', 184, 21); put('scrap', 179, 21); put('burger', 206, 27);
  // The long gap. Carpet, plank, mirage.
  vat(210, 232, 29); put('sinker', 211, 29, { w: 3 }); steps([216, 27, 3]); mirages([221, 26, 40]); steps([227, 27, 3], [210, 28, 1]); put('geier', 220, 14); put('scrap', 218, 25); put('scrap', 223, 24);
  g.ground(232, 264, 27); put('check', 234, 27); put('barrel', 236, 27); steps([242, 24], [250, 24]);
  put('arena', 237, 27, { to: 257, waves: [['raser', 'geier', 'geier', 'skorpion'], ['griller', 'mumie', 'skorpion']] }); put('goal', 260, 27);
  return { id: '4-3', name: 'Fata Morgana', world: 'Desert of Chaos', theme: 'canyon', grid: g, things, start: { x: 4, y: 40 }, par: 300, secrets: 3, zones: [[171, 189, 0.3]] };
}
