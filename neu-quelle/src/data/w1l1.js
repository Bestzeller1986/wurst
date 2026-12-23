// World 1, level 1. Coordinates are tiles; y counts from the top.
import { Grid } from '../game/grid.js';

export function greenHell() {
  const g = new Grid(300, 40);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });

  // The forest edge, with a way up into the treetops.
  g.ground(0, 2, 8).ground(2, 22, 28).ground(22, 30, 27).ground(30, 38, 25).ground(38, 50, 27);
  g.fill(13, 25, 4, 1, '=').fill(18, 22, 4, 1, '=').fill(23, 19, 4, 1, '=').fill(28, 16, 8, 1, '=');
  put('chest', 33, 16, { weapon: 'mp', secret: 1 });
  put('gob', 19, 28); put('gob', 27, 27); put('gob', 34, 25); put('gob', 36, 25); put('pilz', 42, 27); put('brumm', 33, 21); put('gob', 46, 27);
  put('barrel', 35, 25); put('scrap', 15, 24); put('scrap', 20, 21); put('scrap', 25, 18);
  put('sign', 7, 28, { text: 'move' }); put('sign', 12, 28, { text: 'shoot' }); put('sign', 24, 27, { text: 'slide' });

  // The gorge: holes, bridges and moving platforms.
  g.ground(53, 60, 27).ground(69, 80, 25).ground(80, 88, 22).ground(91, 102, 26);
  g.fill(77, 22, 3, 1, '=').fill(82, 19, 4, 1, '=');
  put('check', 55, 27); put('mover', 60, 26, { w: 3, dx: 6, dy: 0, time: 200 });
  put('kroete', 73, 25); put('gob', 71, 25); put('barrel', 75, 25); put('gob', 77, 25); put('brumm', 64, 20); put('brumm', 83, 17); put('kroete', 85, 22); put('heart', 84, 18);
  put('thorn', 81, 22, { w: 2 }); put('zwiebel', 95, 26); put('zwiebel', 98, 26); put('gob', 100, 26); put('scrap', 63, 22); put('scrap', 66, 22);

  // The cave under the hill.
  g.ground(102, 166, 12).fill(100, 13, 8, 4, '.');
  g.fill(102, 19, 14, 7, 'c').fill(113, 19, 9, 15, 'c').fill(118, 26, 32, 8, 'c').fill(145, 16, 8, 18, 'c').fill(150, 15, 16, 7, 'c');
  g.fill(108, 29, 8, 5, 'c').fill(116, 30, 2, 4, 'X').fill(116, 26, 2, 4, '#');
  g.fill(118, 23, 4, 1, '=').fill(113, 29, 4, 1, '#').fill(118, 29, 3, 1, '=');
  g.fill(126, 32, 3, 2, '#').fill(135, 31, 3, 3, '#');
  g.fill(145, 31, 4, 1, '=').fill(149, 28, 4, 1, '=').fill(145, 25, 4, 1, '=').fill(149, 22, 4, 1, '=');
  put('chest', 110, 34, { weapon: 'flamme', secret: 2 }); put('check', 120, 34); put('chest', 127, 32, { weapon: 'schrot' });
  put('gob', 108, 26); put('pflanze', 124, 34); put('stalak', 131, 26); put('pflanze', 132, 34); put('pilz', 130, 34); put('stalak', 134, 26); put('thorn', 138, 34, { w: 2 });
  put('zwiebel', 141, 34); put('zwiebel', 143, 34); put('stalak', 141, 26); put('deckel', 148, 34); put('brumm', 148, 22); put('gob', 157, 22); put('kroete', 161, 22); put('heart', 151, 21);
  put('lamp', 105, 22); put('lamp', 116, 24); put('lamp', 123, 30); put('lamp', 133, 29); put('lamp', 143, 30); put('lamp', 149, 19); put('lamp', 159, 18); put('lamp', 112, 31);

  // Ruins at the waterfall.
  g.ground(166, 181, 22).ground(181, 204, 26);
  g.fill(178, 19, 3, 3, 'R').fill(184, 23, 4, 1, 'R').fill(190, 20, 4, 1, 'R').fill(197, 17, 5, 1, 'R').ground(204, 236, 17, 'R');
  g.fill(204, 22, 6, 4, 'c');
  put('chest', 208, 26, { weapon: 'ente', secret: 3 }); put('fall', 203, 17, { w: 8, to: 26 });
  put('deckel', 172, 22); put('gob', 175, 22); put('brumm', 186, 17); put('thorn', 186, 26, { w: 3 }); put('kroete', 194, 26); put('zwiebel', 192, 20); put('gob', 199, 17); put('brumm', 201, 13);
  put('mover', 194, 25, { w: 2, dx: 0, dy: -8, time: 190 }); put('scrap', 185, 21); put('scrap', 191, 18); put('scrap', 198, 15); put('barrel', 201, 26);

  // The courtyard: gates close, three waves.
  put('check', 208, 17);
  put('arena', 214, 17, { to: 233, waves: [['gob', 'gob', 'gob', 'brumm', 'brumm'], ['keiler', 'gob', 'kroete'], ['griller', 'deckel', 'zwiebel', 'zwiebel']] });
  g.fill(219, 14, 4, 1, '=').fill(226, 14, 4, 1, '=');

  // Down to the vegetable king.
  g.ground(236, 243, 20).ground(243, 250, 23).ground(250, 300, 28).ground(296, 300, 6);
  g.fill(250, 26, 3, 2, '#');
  put('keiler', 246, 23); put('heart', 240, 19); put('check', 256, 28);
  g.fill(267, 25, 5, 1, '=').fill(286, 25, 5, 1, '=').fill(276, 22, 6, 1, '=');
  put('boss', 288, 28, { from: 262, to: 296 });

  return {
    id: '1-1', name: 'Grün ist die Hölle', world: 'The Green Hell', grid: g, things,
    start: { x: 5, y: 28 }, par: 300, secrets: 3,
    // Where it is dark: x from, x to, how dark.
    zones: [[108, 160, 0.72], [204, 210, 0.3]],
  };
}
export const LEVELS = { '1-1': greenHell };
