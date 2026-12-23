// World 1, level 2: the swamp at sunset. Slime instead of holes, sinking logs and mushrooms that throw you upwards.
import { Grid } from '../game/grid.js';

export function swamp() {
  const g = new Grid(252, 36);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const slime = (x0, x1, y) => { g.ground(x0, x1, y + 2); put('slime', x0, y, { w: x1 - x0, h: 2 }); };

  g.ground(0, 20, 26); slime(20, 29, 26);
  put('sign', 10, 26, { text: 'slime' }); put('gob', 14, 26); put('moskito', 19, 19); put('gob', 17, 26);
  put('sinker', 21, 26, { w: 3 }); put('sinker', 25, 26, { w: 3 }); put('scrap', 23, 22); put('scrap', 26, 22);
  g.ground(29, 44, 25); put('gob', 34, 25); put('gob', 36, 25); put('kuerbis', 40, 25); put('barrel', 38, 25); put('bounce', 43, 25);
  // Up in the crowns: the first secret.
  g.fill(46, 18, 5, 1, '=').fill(53, 16, 6, 1, '='); put('chest', 57, 16, { weapon: 'tesla', secret: 1 }); put('scrap', 48, 16); put('scrap', 55, 14); put('brumm', 52, 13);
  slime(44, 58, 26); g.fill(46, 24, 3, 1, '=').fill(50, 23, 3, 1, '=').fill(54, 24, 3, 1, '='); put('moskito', 52, 18); put('kroete', 51, 23);
  g.ground(58, 80, 26).fill(63, 19, 12, 1, 'R'); put('check', 60, 26); put('pflanze', 65, 26); put('pilz', 69, 26); put('kroete', 73, 26); put('gob', 70, 19); put('heart', 66, 18); put('barrel', 72, 26); put('bounce', 78, 26);

  // The ridge, with a hollow underneath that only opens towards the slime.
  g.ground(80, 100, 19).fill(91, 22, 9, 4, 'c'); put('chest', 92, 26, { weapon: 'rakete', secret: 2 }); put('lamp', 95, 23);
  put('deckel', 87, 19); put('zwiebel', 91, 19); put('zwiebel', 93, 19); put('brumm', 90, 13); put('kuerbis', 98, 19);
  slime(100, 124, 27); put('sinker', 101, 27, { w: 3 }); put('sinker', 106, 27, { w: 3 }); put('mover', 110, 26, { w: 3, dx: 7, dy: 0, time: 210 }); g.fill(120, 25, 3, 1, '='); put('moskito', 108, 20); put('moskito', 116, 19); put('scrap', 113, 23); put('scrap', 116, 23);

  g.ground(124, 150, 25); put('check', 126, 25); g.fill(134, 22, 4, 1, '=').fill(141, 22, 4, 1, '=');
  put('arena', 130, 25, { to: 148, waves: [['gob', 'gob', 'gob', 'moskito', 'moskito'], ['keiler', 'kuerbis'], ['griller', 'moskito', 'moskito', 'zwiebel']] });
  slime(150, 160, 26); g.fill(152, 24, 3, 1, '=').fill(156, 23, 3, 1, '=');
  g.ground(160, 170, 23).ground(170, 180, 20); put('deckel', 165, 23); put('gob', 168, 23); put('kuerbis', 174, 20); put('gob', 176, 20); put('bounce', 178, 20); put('thorn', 163, 23);
  // The tree house.
  g.fill(182, 13, 9, 1, '=').fill(193, 11, 6, 1, '='); put('gob', 187, 13); put('brumm', 190, 8); put('chest', 197, 11, { weapon: 'sturm', secret: 3 }); put('scrap', 184, 11); put('scrap', 191, 10);
  slime(180, 200, 27); for (const x of [181, 186, 191, 196]) put('sinker', x, 27, { w: 3 }); put('moskito', 188, 19); put('moskito', 195, 20); put('heart', 192, 24);
  g.ground(200, 252, 26); put('kuerbis', 207, 26); put('deckel', 211, 26); put('kroete', 214, 26); put('keiler', 219, 26); put('barrel', 209, 26); put('barrel', 222, 26);
  g.fill(203, 21, 4, 1, 'R'); put('scrap', 205, 19);
  put('check', 225, 26); g.fill(232, 23, 4, 1, '=').fill(239, 23, 4, 1, '=');
  put('arena', 228, 26, { to: 245, waves: [['griller', 'kroete', 'gob'], ['griller', 'keiler', 'moskito', 'moskito']] });
  put('goal', 248, 26);
  return { id: '1-2', name: 'Sumpf, Schleim und Schnitzel', world: 'The Green Hell', theme: 'dusk', grid: g, things, start: { x: 4, y: 26 }, par: 270, secrets: 3, zones: [[91, 99, 0.35]] };
}
