// World 1, level 5: the fortress of King Red Cabbage. Saws, jets of fire, and the king himself.
import { Grid } from '../game/grid.js';

export function fortress() {
  const g = new Grid(264, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const saw = (x, y, dx, dy, time) => put('saw', x, y, { dx, dy, time });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));

  // The camp in front of the walls.
  g.ground(0, 20, 34); put('sign', 7, 34, { text: 'saw' }); put('gob', 13, 34); put('banane', 16, 34); put('kuerbis', 18, 34); put('barrel', 14, 34);
  steps([11, 31], [16, 28], [8, 25, 5]); put('chest', 10, 25, { weapon: 'granat', secret: 1 }); put('scrap', 13, 30); put('scrap', 18, 27);
  // The moat.
  g.ground(20, 32, 37); put('slime', 20, 35, { w: 12, h: 2 }); steps([21, 33, 3], [25, 32, 3], [29, 33, 2]); saw(26, 31, 0, -5, 100); put('moskito', 28, 26);

  // The hall: fire from the floor.
  g.ground(32, 62, 33, 'R').fill(36, 23, 24, 2, 'R'); put('check', 34, 33); put('jet', 41, 33, { at: 0 }); put('jet', 47, 33, { at: 60 }); put('jet', 53, 33, { at: 120 });
  put('deckel', 44, 33); put('gob', 50, 33); put('gob', 51, 33); put('deckel', 57, 33); put('heart', 50, 32); put('barrel', 45, 33); put('lamp', 44, 27); put('lamp', 50, 27); put('lamp', 56, 27); put('knobi', 48, 26);
  g.ground(62, 68, 30, 'R').ground(68, 74, 27, 'R').ground(74, 94, 24, 'R'); steps([62, 25, 4]); put('chest', 38, 23, { weapon: 'sniper', secret: 2 }); put('scrap', 57, 22); put('scrap', 50, 22); put('scrap', 44, 22);
  // Saws in the floor, then saws in the air.
  saw(78, 23.7, 5, 0, 110); saw(86, 23.7, 5, 0, 90); put('kokos', 92, 24); put('banane', 84, 24); put('moskito', 88, 17); steps([79, 21], [86, 21]); put('scrap', 80, 20); put('scrap', 87, 20);
  steps([95, 24, 3], [100, 23, 3], [105, 24, 4]); saw(98.5, 14, 0, 10, 150); saw(103.5, 27, 0, -10, 150); put('brumm', 101, 16); put('moskito', 106, 17);

  g.ground(108, 134, 24, 'R'); put('check', 110, 24); steps([115, 21], [125, 21]);
  put('arena', 111, 24, { to: 132, waves: [['deckel', 'deckel', 'gob', 'gob'], ['keiler', 'moehre', 'banane'], ['griller', 'kuerbis', 'knobi', 'knobi']] });

  // Up the tower.
  g.ground(134, 146, 24, 'R').ground(146, 178, 9, 'R'); steps([134, 22, 5], [141, 20, 5], [134, 18, 5], [141, 16, 5], [134, 14, 5], [141, 12, 5]); saw(139.5, 12, 0, 8, 170); put('knobi', 138, 8); put('heart', 143, 19);
  steps([125, 12, 8]); put('chest', 127, 12, { weapon: 'rakete', secret: 3 }); put('scrap', 131, 11); put('scrap', 129, 11);
  // The battlements.
  put('check', 148, 9); put('deckel', 153, 9); put('kuerbis', 160, 9); put('jet', 157, 9, { at: 30 }); put('banane', 163, 9); put('moskito', 158, 3); put('jet', 167, 9, { at: 100 }); put('kokos', 171, 9); put('moskito', 170, 2); put('gob', 174, 9); put('barrel', 161, 9); put('thorn', 165, 9, { w: 1 });
  g.ground(178, 187, 14, 'R').ground(187, 196, 20, 'R').ground(196, 264, 28, 'R'); saw(180, 13.7, 5, 0, 100); put('zwiebel', 190, 20); put('zwiebel', 193, 20); put('heart', 192, 19); put('griller', 202, 28); put('scrap', 198, 26); put('scrap', 200, 26);

  // The throne room.
  put('check', 208, 28); g.ground(258, 264, 4, 'R'); steps([221, 25, 5], [230, 22, 6], [240, 25, 5]); put('lamp', 216, 21); put('lamp', 233, 18); put('lamp', 250, 21);
  put('boss', 246, 28, { from: 214, to: 258, king: true });
  return { id: '1-5', name: 'Schloss Schlemmerstein', world: 'The Green Hell', theme: 'siege', grid: g, things, start: { x: 4, y: 34 }, par: 330, secrets: 3, zones: [[37, 60, 0.4]] };
}
