// World 5, level 2: the fleet. A long way down.
import { Grid } from '../game/grid.js';

export function fleet() {
  const g = new Grid(262, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const deck = (x, y, w, look = 0) => { g.fill(x, y, w, 1, 'R'); put('hull', x, y, { w, look }); };

  deck(0, 32, 24); put('sign', 7, 32, { text: 'airship' }); put('rosen', 15, 32); put('rosen', 20, 32); steps([10, 29], [15, 26], [7, 23, 5]); put('chest', 9, 23, { weapon: 'mp', secret: 1 }); put('scrap', 12, 28); put('scrap', 17, 25);
  steps([26, 31, 3]); put('scrap', 27, 30); deck(31, 30, 20, 1); put('paprika', 40, 19); put('rosen', 40, 30); put('barrel', 44, 30); put('scrap', 35, 29); put('scrap', 47, 29);
  // An updraft between two ships.
  put('sign', 48, 30, { text: 'wind' }); put('wind', 51, 14, { w: 4 }); put('scrap', 52, 25); put('scrap', 53, 20); deck(55, 20, 26); put('check', 58, 20); put('spargel', 73, 20); put('rosen', 67, 20); put('heart', 70, 19);
  steps([61, 17], [66, 14, 5]); put('chest', 69, 14, { weapon: 'sniper', secret: 2 }); put('scrap', 63, 16); put('scrap', 67, 13);
  put('cannon', 78, 20, { to: [104, 26], time: 74 }); put('paprika', 90, 8); put('scrap', 84, 12); put('scrap', 90, 11); put('scrap', 96, 13);
  deck(99, 26, 24, 2); put('sani', 117, 26); put('rosen', 111, 26); put('rosen', 114, 26);
  // Ferries between the ships.
  put('mover', 124, 26, { w: 4, dx: 6, dy: 0, time: 150 }); steps([135, 26, 3]); put('twig', 139, 25, { w: 2 }); put('twig', 142, 24, { w: 2 }); put('scrap', 131, 23); put('scrap', 136, 25); put('scrap', 142, 22);
  deck(145, 25, 30, 1); put('check', 147, 25); steps([153, 22], [163, 22]);
  put('arena', 148, 25, { to: 172, waves: [['rosen', 'rosen', 'paprika'], ['paprika', 'paprika', 'spargel'], ['panzer', 'paprika', 'rosen', 'sani']] });

  put('sinker', 177, 25, { w: 3 }); steps([182, 24, 3]); put('sinker', 187, 24, { w: 3 }); put('paprika', 184, 13); put('scrap', 178, 22); put('scrap', 183, 23); put('scrap', 188, 21);
  deck(192, 23, 26, 2); put('check', 194, 23); put('spargel', 210, 23); put('panzer', 205, 23); put('heart', 199, 22); put('bounce', 197, 23); steps([199, 13, 5], [206, 12, 5]); put('chest', 209, 12, { weapon: 'rakete', secret: 3 }); put('scrap', 197, 16); put('scrap', 201, 12);
  put('cannon', 215, 23, { to: [236, 25], time: 66 }); put('scrap', 222, 13); put('scrap', 227, 13);
  deck(231, 25, 31); put('check', 235, 25); steps([243, 22], [250, 22]);
  put('arena', 238, 25, { to: 257, waves: [['paprika', 'paprika', 'rosen', 'rosen'], ['griller', 'spargel', 'paprika']] }); put('goal', 259, 25);
  return { id: '5-2', name: 'Luftwurst-Geschwader', world: 'The Final War', theme: 'fleet', grid: g, things, start: { x: 4, y: 32 }, par: 300, secrets: 3, zones: [] };
}
