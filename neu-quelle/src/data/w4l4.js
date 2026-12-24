// World 4, level 4: inside the pyramid. The pharaoh of mustard does not like visitors.
import { Grid } from '../game/grid.js';

export function pyramid() {
  const g = new Grid(270, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2, 'R'); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const press = (x, y, at) => put('press', x, y, { at });

  g.ground(0, 24, 34, 'R'); put('sign', 8, 34, { text: 'mummy' }); put('mumie', 16, 34); put('skorpion', 21, 34); put('barrel', 12, 34); put('scrap', 14, 33); put('scrap', 19, 33);
  // The hall of the squashing stones.
  g.ground(24, 60, 34, 'R').fill(26, 24, 32, 3, 'R'); press(32, 34, 0); press(39, 34, 75); put('stalak', 45, 27); put('stalak', 50, 27); put('mumie', 48, 34); put('mumie', 55, 34); put('heart', 43, 33); for (const x of [29, 36, 42, 53]) put('lamp', x, 29); put('scrap', 36, 33); put('scrap', 46, 33); steps([22, 31, 2], [20, 28, 3], [23, 26, 2]); put('chest', 52, 24, { weapon: 'schrot', secret: 1 }); put('scrap', 34, 23); put('scrap', 44, 23);
  // A chamber with a crack in the wall.
  g.ground(60, 92, 33, 'R').fill(64, 22, 21, 7, 'R').fill(65, 24, 8, 4, 'c').fill(73, 24, 2, 4, 'X').fill(75, 24, 10, 4, 'c'); steps([85, 28, 3], [88, 30, 2]); put('check', 62, 33); put('mumie', 69, 33); put('skorpion', 74, 33); put('skorpion', 79, 33); put('jet', 83, 33, { at: 0 }); put('heart', 72, 32); put('lamp', 79, 25); put('lamp', 67, 25); put('chest', 67, 28, { weapon: 'tesla', secret: 2 }); put('scrap', 78, 27); put('scrap', 82, 27);
  g.ground(92, 98, 30, 'R').ground(98, 118, 27, 'R'); put('raser', 108, 27); put('kaktus', 113, 27); put('barrel', 104, 27); steps([103, 24], [110, 22]); put('scrap', 105, 23); put('scrap', 112, 21);
  // Mustard, extra hot.
  vat(118, 142, 29); put('sinker', 119, 29, { w: 3 }); put('sinker', 124, 29, { w: 3 }); steps([129, 27, 3]); put('sinker', 134, 29, { w: 3 }); steps([139, 27, 3], [118, 28, 1]); put('knobi', 127, 18); put('knobi', 136, 17); put('heart', 130, 26); put('scrap', 125, 25); put('scrap', 135, 25);

  g.ground(142, 170, 27, 'R'); put('check', 144, 27); steps([149, 24], [159, 24]); put('lamp', 152, 19); put('lamp', 162, 19);
  put('arena', 145, 27, { to: 167, waves: [['mumie', 'mumie', 'skorpion'], ['skorpion', 'skorpion', 'knobi', 'knobi'], ['mumie', 'mumie', 'raser', 'skorpion']] });
  // Saw and fire: the pharaoh's kitchen.
  g.ground(170, 200, 30, 'R').fill(177, 20, 16, 3, 'R'); put('check', 172, 30); put('bounce', 175, 30); put('saw', 181, 29.4, { dx: 4, dy: 0, time: 90 }); put('jet', 189, 30, { at: 0 }); put('jet', 193, 30, { at: 80 }); put('mumie', 197, 30); put('heart', 187, 29); put('lamp', 180, 25); put('lamp', 190, 25); put('chest', 190, 20, { weapon: 'rakete', secret: 3 }); put('scrap', 180, 19); put('scrap', 185, 19);
  g.ground(200, 206, 27, 'R').ground(206, 228, 24, 'R'); put('burger', 214, 24); put('mumie', 211, 24); put('mumie', 222, 24); steps([210, 21], [217, 19]); put('scrap', 212, 20); put('scrap', 219, 18); put('geist', 218, 14);
  vat(228, 240, 26); steps([228, 25, 1], [238, 25, 2]); put('mirage', 231, 23, { w: 4, at: 0 }); steps([236, 24, 2]);
  g.ground(240, 270, 24, 'R'); put('check', 242, 24); put('barrel', 244, 24); steps([250, 21], [257, 21]); put('lamp', 252, 16); put('lamp', 260, 16);
  put('arena', 245, 24, { to: 264, waves: [['mumie', 'mumie', 'mumie', 'skorpion'], ['griller', 'mumie', 'knobi', 'knobi']] }); put('goal', 267, 24);
  return { id: '4-4', name: 'Fluch des Tutenchsenf', world: 'Desert of Chaos', theme: 'pyramid', grid: g, things, start: { x: 4, y: 34 }, par: 310, secrets: 3, zones: [[26, 58, 0.45], [64, 86, 0.45], [176, 194, 0.4]] };
}
