// World 2, level 2: the cold store. Slippery ice, icicles that let go, and an ice lolly that bites back.
import { Grid } from '../game/grid.js';

export function cold() {
  const g = new Grid(258, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const icicles = (y, ...xs) => xs.forEach((x) => put('stalak', x, y));

  // Through the cold door: first some ice without any danger.
  g.ground(0, 12, 34, 'R').ground(12, 27, 34, 'I').ground(27, 32, 34, 'R'); put('sign', 7, 34, { text: 'ice' }); put('gob', 18, 34); put('eis', 28, 34); put('scrap', 14, 33); put('scrap', 22, 33); put('barrel', 30, 34);
  steps([12, 31], [17, 28], [9, 25, 5]); put('chest', 11, 25, { weapon: 'sniper', secret: 1 }); put('scrap', 14, 30); put('scrap', 19, 27);
  vat(32, 46, 35); g.fill(33, 33, 4, 1, 'I').fill(39, 32, 4, 1, 'I'); steps([44, 33, 2]); put('drohne', 40, 25); put('scrap', 35, 32); put('scrap', 41, 31);

  // The hanging corridor.
  g.ground(46, 52, 33, 'R').ground(52, 72, 33, 'I').ground(72, 78, 33, 'R').fill(50, 23, 24, 3, 'R'); put('check', 48, 33); icicles(26, 55, 60, 65, 70); put('gob', 58, 33); put('eis', 67, 33); put('heart', 62, 32); put('lamp', 53, 28); put('lamp', 73, 28);
  g.ground(78, 84, 30, 'R').ground(84, 90, 27, 'R').ground(90, 108, 24, 'I'); steps([75, 26, 3], [79, 27, 3]); put('chest', 52, 23, { weapon: 'tesla', secret: 2 }); put('scrap', 70, 22); put('scrap', 62, 22); put('scrap', 57, 22);
  put('mixer', 95, 24); put('eis', 103, 24); put('moskito', 99, 16); steps([94, 21], [100, 19]); put('scrap', 95, 20); put('scrap', 101, 18);

  // Floes over the slush.
  vat(108, 132, 26); for (const [x, y] of [[109, 24], [115, 23], [121, 24], [127, 24]]) g.fill(x, y, 4, 1, 'I'); steps([113, 25, 2], [119, 25, 2], [125, 25, 2]); put('drohne', 118, 15); put('moskito', 124, 16); put('scrap', 117, 21); put('scrap', 123, 22); put('heart', 129, 22);
  g.ground(132, 136, 24, 'R').ground(136, 154, 24, 'I').ground(154, 162, 24, 'R'); put('check', 134, 24); steps([139, 21], [148, 21]); put('lamp', 141, 16); put('lamp', 150, 16);
  put('arena', 136, 24, { to: 158, waves: [['gob', 'gob', 'eis'], ['drohne', 'mixer', 'eis'], ['eis', 'eis', 'deckel', 'gob']] });

  // Down the ice chute into the deep freeze.
  g.ground(162, 167, 27, 'I').ground(167, 172, 30, 'I').ground(172, 178, 33, 'R').ground(178, 200, 33, 'I').fill(176, 23, 22, 3, 'R'); put('check', 174, 33); icicles(26, 181, 187, 193); put('eis', 184, 33); put('mixer', 190, 33); put('gob', 196, 33); put('heart', 188, 32); put('lamp', 178, 28); put('lamp', 196, 28);
  steps([164, 24], [170, 23]); put('chest', 195, 23, { weapon: 'granat', secret: 3 }); put('scrap', 180, 22); put('scrap', 186, 22);
  vat(200, 216, 34); g.fill(201, 32, 4, 1, 'I').fill(207, 30, 4, 1, 'I').fill(212, 28, 3, 1, 'I'); steps([205, 33, 2], [211, 33, 2]); put('drohne', 208, 22);
  g.ground(216, 224, 27, 'R').ground(224, 246, 27, 'I').ground(246, 258, 27, 'R'); put('check', 218, 27); put('barrel', 221, 27); steps([229, 24], [238, 24]); put('lamp', 231, 19); put('lamp', 240, 19);
  put('arena', 225, 27, { to: 247, waves: [['eis', 'eis', 'drohne'], ['griller', 'eis', 'gob', 'gob']] }); put('goal', 252, 27);
  return { id: '2-2', name: 'Eiskalt serviert', world: 'Industrial Nightmare', theme: 'frost', grid: g, things, start: { x: 4, y: 34 }, par: 290, secrets: 3, zones: [[52, 73, 0.25], [177, 197, 0.3]] };
}
