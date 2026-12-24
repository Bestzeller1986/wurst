// World 2, level 4: the sewage plant. Drums that sink, hot steam that lifts you, and rats that hunt in packs.
import { Grid } from '../game/grid.js';

export function sewer() {
  const g = new Grid(262, 56);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const drums = (y, ...xs) => xs.forEach((x) => put('sinker', x, y, { w: 3 }));
  const steam = (x, w, top) => put('wind', x, top, { w });

  // Behind the canteen.
  g.ground(0, 24, 34, 'R'); put('sign', 8, 34, { text: 'sink' }); put('ratte', 15, 34); put('ratte', 19, 34); put('barrel', 13, 34); steps([12, 31], [17, 28], [9, 25, 5]); put('chest', 11, 25, { weapon: 'sturm', secret: 1 }); put('scrap', 14, 30); put('scrap', 19, 27);
  vat(24, 42, 35); drums(35, 25, 30, 35); steps([39, 33, 3]); put('moskito', 32, 26); put('scrap', 31, 31); put('scrap', 36, 31);

  // The big pipe. A cracked wall hides a dry corner.
  g.ground(42, 70, 33, 'R').fill(47, 20, 20, 8, 'R').fill(48, 24, 8, 4, 'c').fill(56, 24, 2, 4, 'X').fill(58, 24, 6, 4, 'c').fill(64, 24, 3, 4, 'c'); steps([68, 30, 2], [65, 28, 3]); put('check', 44, 33); put('kaffee', 58, 33); put('ratte', 51, 33); put('ratte', 53, 33); put('kroete', 63, 33); put('heart', 55, 32); put('lamp', 62, 25); put('lamp', 50, 25); put('chest', 50, 28, { weapon: 'tesla', secret: 2 }); g.fill(48, 28, 17, 1, 'R'); put('scrap', 61, 27); put('sign', 68, 33, { text: 'wind' });
  // First lift.
  steam(70, 4, 18); g.ground(70, 74, 36); g.ground(74, 98, 23, 'R'); put('scrap', 72, 30); put('scrap', 72, 25); put('mixer', 82, 23); put('ratte', 90, 23); put('ratte', 93, 23); put('barrel', 87, 23); steps([80, 20], [87, 18]); put('scrap', 81, 19); put('scrap', 88, 17); put('drohne', 90, 13);
  vat(98, 124, 25); drums(25, 99, 104); steps([109, 23, 3]); drums(25, 113, 118); steps([122, 24, 2]); put('drohne', 107, 15); put('moskito', 116, 16); put('heart', 110, 22); put('scrap', 105, 21); put('scrap', 119, 21);

  g.ground(124, 152, 24, 'R'); put('check', 126, 24); steps([131, 21], [141, 21]); put('lamp', 134, 16); put('lamp', 144, 16);
  put('arena', 127, 24, { to: 149, waves: [['ratte', 'ratte', 'ratte', 'gob'], ['kroete', 'drohne', 'kaffee'], ['ratte', 'ratte', 'mixer', 'eis']] });

  // Down into the settling tank and out again on steam.
  g.ground(152, 158, 27, 'R').ground(158, 164, 30, 'R').ground(164, 188, 34, 'R'); put('check', 166, 34); put('ratte', 173, 34); put('ratte', 176, 34); put('ratte', 179, 34); put('toast', 184, 34); put('barrel', 175, 34); put('heart', 182, 33); steps([170, 31], [177, 31]);
  g.ground(188, 193, 37); steam(188, 5, 12); steps([182, 16, 5]); put('chest', 183, 16, { weapon: 'rakete', secret: 3 }); put('scrap', 190, 30); put('scrap', 190, 24); put('scrap', 190, 18);
  g.ground(193, 206, 24, 'R'); put('check', 195, 24); put('mixer', 201, 24); vat(206, 226, 26); drums(26, 207, 212); steps([217, 25, 3]); drums(26, 221); put('drohne', 215, 16); put('moskito', 210, 17); put('scrap', 213, 22);
  g.ground(226, 262, 25, 'R'); put('check', 228, 25); put('barrel', 230, 25); steps([236, 22], [244, 22]); put('lamp', 238, 17); put('lamp', 247, 17);
  put('arena', 232, 25, { to: 252, waves: [['ratte', 'ratte', 'kroete', 'drohne'], ['griller', 'ratte', 'ratte', 'kaffee']] }); put('goal', 257, 25);
  return { id: '2-4', name: 'Abfluss des Grauens', world: 'Industrial Nightmare', theme: 'toxic', grid: g, things, start: { x: 4, y: 34 }, par: 300, secrets: 3, zones: [[46, 67, 0.4]] };
}
