// World 1, level 3: the treetops in a thunderstorm. Brittle branches, warm wind that carries you, and lightning.
import { Grid } from '../game/grid.js';

export function storm() {
  const g = new Grid(252, 56);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const twigs = (y, ...xs) => xs.forEach((x) => put('twig', x, y, { w: 2 }));
  const wind = (x, w, top) => put('wind', x, top, { w });

  g.ground(0, 18, 40); put('sign', 9, 40, { text: 'twig' }); put('gob', 13, 40); put('banane', 16, 40); put('scrap', 12, 39);
  twigs(39, 19, 22, 25); put('scrap', 20, 37); put('scrap', 23, 37); put('scrap', 26, 37);
  g.ground(28, 42, 38); put('kokos', 34, 38); put('gob', 38, 38); put('gob', 36, 38); put('barrel', 32, 38); put('sign', 40, 38, { text: 'wind' });
  // First ride. Whoever stays in the wind to the top finds a branch on the left.
  wind(43, 5, 15); g.fill(34, 18, 7, 1, '='); put('chest', 36, 18, { weapon: 'granat', secret: 1 }); put('scrap', 45, 33); put('scrap', 45, 30); put('scrap', 45, 22); put('scrap', 40, 17);
  g.ground(49, 67, 28); put('check', 51, 28); put('banane', 58, 28); put('moskito', 60, 21); put('kokos', 64, 28); g.fill(55, 25, 5, 1, '='); put('heart', 57, 24); put('barrel', 61, 28);

  // Branch to branch.
  twigs(27, 68, 75, 84); twigs(26, 71, 88); g.fill(78, 26, 5, 1, '='); put('brumm', 73, 20); put('moskito', 80, 19); put('banane', 80, 26); put('brumm', 87, 20); put('scrap', 72, 24); put('scrap', 85, 25); put('scrap', 89, 24);
  g.ground(91, 113, 29); put('check', 93, 29); g.fill(98, 26, 4, 1, '=').fill(105, 26, 4, 1, '=');
  put('arena', 95, 29, { to: 112, waves: [['kokos', 'gob', 'gob', 'banane'], ['kokos', 'kokos', 'moskito', 'moskito'], ['griller', 'banane', 'banane']] });

  // Second ride, past a hollow in the rock.
  wind(114, 4, 11); g.ground(118, 140, 18).fill(118, 24, 9, 4, 'c'); put('chest', 125, 28, { weapon: 'sniper', secret: 2 }); put('lamp', 122, 25);
  g.fill(126, 14, 8, 1, 'R'); put('check', 120, 18); put('deckel', 126, 18); put('kuerbis', 131, 18); put('banane', 130, 14); put('gob', 134, 18); put('kokos', 138, 18); put('heart', 128, 13);
  put('mover', 141, 19, { w: 3, dx: 8, dy: 0, time: 220 }); g.fill(153, 22, 3, 1, '='); twigs(24, 157); put('moskito', 146, 13); put('moskito', 154, 15); put('scrap', 154, 20);

  g.ground(160, 179, 26); put('check', 162, 26); put('pflanze', 166, 26); put('kokos', 170, 26); put('kokos', 174, 26); put('keiler', 176, 26); put('barrel', 168, 26); g.fill(168, 23, 5, 1, '='); put('scrap', 170, 22);
  // The long ride: two columns of wind and a rest in between.
  wind(180, 4, 13); g.fill(184, 17, 5, 1, '='); put('brumm', 186, 11); wind(190, 5, 5); g.fill(196, 8, 5, 1, '='); put('chest', 199, 8, { weapon: 'sturm', secret: 3 }); put('scrap', 182, 20); put('scrap', 192, 14); put('scrap', 192, 10); put('moskito', 193, 16);
  g.ground(196, 252, 22); put('check', 198, 22); put('deckel', 203, 22); put('banane', 206, 22); put('kuerbis', 209, 22); put('barrel', 204, 22);
  g.fill(218, 19, 4, 1, '=').fill(226, 19, 4, 1, '=');
  put('arena', 213, 22, { to: 235, waves: [['banane', 'banane', 'kokos', 'kokos'], ['deckel', 'kuerbis', 'moskito', 'moskito'], ['griller', 'banane', 'banane']] });
  put('goal', 243, 22);
  return { id: '1-3', name: 'Blitz, Donner, Kokosnuss', world: 'The Green Hell', theme: 'storm', lightning: true, grid: g, things, start: { x: 4, y: 40 }, par: 300, secrets: 3, zones: [] };
}
