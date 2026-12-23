// World 2, level 1: the sausage factory. Conveyor belts, presses, hot cheese and a coffee machine with a temper.
import { Grid } from '../game/grid.js';

export function factory() {
  const g = new Grid(262, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  /** way: 1 carries to the right, -1 to the left. */
  const belt = (x, y, w, way) => put('belt', x, y, { w, way });
  const press = (x, y, at) => put('press', x, y, { at });

  // The loading ramp.
  g.ground(0, 24, 34, 'R'); put('sign', 7, 34, { text: 'belt' }); put('gob', 14, 34); put('kaffee', 20, 34); put('barrel', 17, 34);
  steps([11, 31], [16, 28], [8, 25, 5]); put('chest', 10, 25, { weapon: 'tesla', secret: 1 }); put('scrap', 13, 30); put('scrap', 18, 27);
  // Over the cheese vat.
  g.ground(24, 42, 38); put('slime', 24, 36, { w: 18, h: 2 }); belt(25, 34, 6, 1); belt(33, 33, 6, 1); put('drohne', 34, 25); put('scrap', 28, 32); put('scrap', 36, 31);

  // The press hall.
  g.ground(42, 68, 34, 'R').fill(47, 25, 19, 2, 'R'); put('check', 44, 34); put('sign', 46, 34, { text: 'press' });
  press(51, 34, 0); press(56, 34, 50); press(61, 34, 100); put('gob', 53, 34); put('mixer', 65, 34); put('heart', 58, 33); put('lamp', 53, 29); put('lamp', 59, 29);
  g.ground(68, 74, 31, 'R').ground(74, 80, 28, 'R').ground(80, 100, 25, 'R'); steps([66, 28, 3]); put('scrap', 67, 27); put('chest', 49, 25, { weapon: 'sturm', secret: 2 }); put('scrap', 62, 24); put('scrap', 55, 24);
  // Against the belt.
  belt(83, 25, 9, -1); put('deckel', 95, 25); put('drohne', 88, 17); put('kaffee', 98, 25); put('barrel', 96, 25); steps([84, 22], [90, 20]); put('scrap', 85, 21); put('scrap', 91, 19);

  // The long vat, with a saw and a press in the way.
  g.ground(100, 124, 29); put('slime', 100, 27, { w: 24, h: 2 }); belt(101, 25, 5, 1); belt(108, 24, 5, 1); belt(115, 24, 6, 1); put('saw', 106.6, 18, { dx: 0, dy: 9, time: 140 }); press(118, 24, 20); put('drohne', 111, 15); put('moskito', 119, 17);
  steps([106, 26, 2], [113, 26, 2], [121, 26, 3]); // ways out of the cheese
  g.ground(124, 152, 24, 'R'); put('check', 126, 24); steps([131, 21], [141, 21]); put('lamp', 134, 16); put('lamp', 144, 16);
  put('arena', 127, 24, { to: 149, waves: [['gob', 'gob', 'mixer'], ['drohne', 'drohne', 'kaffee'], ['mixer', 'mixer', 'deckel', 'banane']] });

  // Down to the ovens.
  g.ground(152, 158, 27, 'R').ground(158, 164, 30, 'R').ground(164, 190, 33, 'R').fill(166, 24, 22, 2, 'R'); put('check', 165, 33);
  put('jet', 170, 33, { at: 0 }); put('jet', 175, 33, { at: 60 }); put('jet', 180, 33, { at: 120 }); put('kaffee', 184, 33); put('gob', 173, 33); put('mixer', 178, 33); put('lamp', 172, 28); put('lamp', 180, 28); put('heart', 177, 32);
  steps([156, 24], [161, 22]); put('chest', 185, 24, { weapon: 'rakete', secret: 3 }); put('scrap', 172, 23); put('scrap', 179, 23);
  // Up the packing line, belt by belt.
  g.ground(190, 208, 36); put('slime', 190, 34, { w: 18, h: 2 }); belt(191, 31, 5, 1); belt(198, 29, 5, 1); belt(204, 27, 4, 1); steps([196, 32, 2], [203, 31, 2]); put('drohne', 199, 21); put('drohne', 206, 19);
  g.ground(208, 262, 27, 'R'); put('check', 210, 27); press(216, 27, 0); press(220, 27, 75); put('banane', 224, 27); put('kaffee', 227, 27); put('barrel', 225, 27);

  // Dispatch.
  steps([234, 24], [243, 24]); put('lamp', 236, 19); put('lamp', 246, 19);
  put('arena', 230, 27, { to: 252, waves: [['mixer', 'mixer', 'drohne'], ['griller', 'drohne', 'kaffee']] }); put('goal', 257, 27);
  return { id: '2-1', name: 'Fließband ins Glück', world: 'Industrial Nightmare', theme: 'factory', grid: g, things, start: { x: 4, y: 34 }, par: 300, secrets: 3, zones: [[48, 66, 0.35], [167, 187, 0.4]] };
}
