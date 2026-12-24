// World 4, level 2: the scrapyard road. Trucks have right of way.
import { Grid } from '../game/grid.js';

export function scrapyard() {
  const g = new Grid(264, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2, 'R'); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  // The gate of the scrapyard.
  g.ground(0, 26, 32, 'R'); put('sign', 9, 32, { text: 'truck' }); put('raser', 17, 32); put('ratte', 21, 32); put('ratte', 23, 32); put('barrel', 13, 32); put('scrap', 12, 31); put('scrap', 20, 31);
  // First crossing.
  g.ground(26, 62, 34, 'R'); put('train', 26, 34, { w: 36, at: 0 }); steps([28, 31], [34, 29], [40, 31], [46, 29], [52, 31], [58, 31, 3]); put('skorpion', 37, 34); put('ratte', 48, 34); put('ratte', 51, 34); put('mumie', 47, 29); put('scrap', 30, 33); put('scrap', 42, 33); put('scrap', 54, 33); put('heart', 48, 28); steps([38, 26, 3], [43, 23, 3], [47, 21, 5]); put('chest', 50, 21, { weapon: 'sturm', secret: 1 }); put('scrap', 44, 22);
  // The scrap presses, still in business.
  g.ground(62, 92, 31, 'R').fill(68, 21, 16, 3, 'R'); put('check', 64, 31); put('press', 71, 31, { at: 0 }); put('press', 77, 31, { at: 75 }); put('raser', 87, 31); put('skorpion', 81, 31); put('heart', 74, 30); put('lamp', 74, 26); put('lamp', 82, 26);
  g.ground(92, 98, 28, 'R').ground(98, 112, 25, 'R'); steps([90, 25, 3], [86, 23, 3]); put('chest', 70, 21, { weapon: 'tesla', secret: 2 }); put('scrap', 80, 20); put('scrap', 75, 20); put('burger', 106, 25); put('ratte', 109, 25);
  // A lake of old oil.
  vat(112, 138, 27); put('mover', 114, 25, { w: 5, dx: 5, dy: 0, time: 170 }); steps([112, 26, 2], [125, 25, 3]); put('mover', 129, 25, { w: 4, dx: 4, dy: 0, time: 150 }); steps([136, 25, 2]); put('moskito', 120, 15); put('moskito', 131, 16); put('scrap', 120, 22); put('scrap', 126, 23); put('scrap', 133, 22);

  g.ground(138, 168, 25, 'R'); put('check', 140, 25); steps([145, 22], [155, 22]); put('lamp', 148, 17); put('lamp', 158, 17);
  put('arena', 141, 25, { to: 164, waves: [['ratte', 'ratte', 'raser'], ['raser', 'skorpion', 'skorpion'], ['raser', 'mumie', 'geier', 'ratte']] });
  // Second crossing, then the saw mill.
  g.ground(168, 174, 28, 'R').ground(174, 198, 32, 'R'); put('train', 174, 32, { w: 24, at: 200 }); steps([176, 29], [182, 27], [188, 29], [193, 29, 3]); put('raser', 185, 32); put('geier', 184, 18); put('scrap', 178, 31); put('scrap', 190, 31); put('scrap', 184, 25);
  g.ground(198, 226, 30, 'R').fill(203, 20, 17, 3, 'R'); put('check', 200, 30); put('sign', 202, 30, { text: 'saw' }); put('saw', 205, 29.4, { dx: 4, dy: 0, time: 90 }); put('jet', 213, 30, { at: 0 }); put('jet', 217, 30, { at: 80 }); put('mumie', 222, 30); put('lamp', 210, 25); put('heart', 211, 29);
  g.ground(226, 232, 27, 'R').ground(232, 264, 24, 'R'); steps([225, 24, 3], [221, 22, 3]); put('chest', 205, 20, { weapon: 'rakete', secret: 3 }); put('scrap', 215, 19); put('scrap', 210, 19); put('check', 234, 24); put('barrel', 236, 24); steps([242, 21], [250, 21]); put('lamp', 244, 16); put('lamp', 253, 16);
  put('arena', 237, 24, { to: 257, waves: [['raser', 'skorpion', 'ratte', 'ratte'], ['griller', 'raser', 'geier']] }); put('goal', 260, 24);
  return { id: '4-2', name: 'Mad Wurst: Fettstraße', world: 'Desert of Chaos', theme: 'yard', grid: g, things, start: { x: 4, y: 32 }, par: 300, secrets: 3, zones: [[67, 85, 0.3], [202, 221, 0.35]] };
}
