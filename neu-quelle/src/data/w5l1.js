// World 5, level 1: the trenches. The vegetables have brought artillery.
import { Grid } from '../game/grid.js';

export function trenches() {
  const g = new Grid(262, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const pallets = (y, ...xs) => xs.forEach((x) => put('sinker', x, y, { w: 3 }));

  // The first trench.
  g.ground(0, 24, 34).ground(24, 46, 37).ground(46, 58, 34); put('rosen', 14, 34); put('barrel', 18, 34); put('sign', 21, 34, { text: 'strike' }); put('strike', 25, 28, { w: 19, at: 0 }); put('rosen', 34, 37); put('rosen', 41, 37); put('heart', 38, 36); put('scrap', 28, 36); put('scrap', 44, 36); put('scrap', 52, 33); put('rosen', 53, 34);
  steps([10, 31], [15, 28], [7, 25, 5]); put('chest', 9, 25, { weapon: 'schrot', secret: 1 }); put('scrap', 12, 30); put('scrap', 17, 27);
  // Mud. Nobody knows how deep.
  vat(58, 80, 35); steps([58, 34, 1], [67, 33, 3], [78, 34, 2]); pallets(35, 61, 72); put('paprika', 69, 22); put('scrap', 63, 31); put('scrap', 68, 32); put('scrap', 74, 31);
  g.ground(80, 112, 33); put('check', 82, 33); put('sign', 84, 33, { text: 'sniper' }); put('spargel', 97, 33); put('rosen', 92, 33); put('panzer', 107, 33); put('heart', 95, 32); put('barrel', 101, 33); put('bounce', 88, 33); steps([90, 23, 5], [97, 22, 5]); put('chest', 100, 22, { weapon: 'mp', secret: 2 }); put('scrap', 88, 27); put('scrap', 92, 22);
  g.ground(112, 118, 30).ground(118, 124, 27).ground(124, 142, 25); put('scrap', 115, 29); put('scrap', 121, 26); put('rosen', 129, 25); put('sani', 134, 25);
  // The fastest way over no man's land.
  put('sign', 137, 25, { text: 'cannon' }); put('cannon', 140, 25, { to: [166, 24], time: 76 }); put('paprika', 153, 13); put('scrap', 147, 17); put('scrap', 152, 14); put('scrap', 158, 15);

  g.ground(161, 192, 24); put('check', 168, 24); steps([174, 21], [184, 21]);
  put('arena', 169, 24, { to: 190, waves: [['rosen', 'rosen', 'rosen'], ['spargel', 'rosen', 'paprika'], ['panzer', 'rosen', 'sani']] });
  // Their supply road.
  put('sign', 193, 27, { text: 'tank' }); g.ground(192, 198, 27).ground(198, 224, 31); put('train', 198, 31, { w: 26, at: 160 }); steps([200, 28], [206, 26], [212, 28], [218, 28, 3]); put('rosen', 209, 31); put('scrap', 202, 30); put('scrap', 215, 30); put('scrap', 208, 25); put('heart', 208, 25);
  steps([203, 23, 3], [207, 20, 6]); put('chest', 210, 20, { weapon: 'granat', secret: 3 }); put('scrap', 204, 22);
  g.ground(224, 230, 28).ground(230, 262, 25); put('check', 232, 25); put('barrel', 234, 25); steps([240, 22], [248, 22]);
  put('arena', 235, 25, { to: 256, waves: [['rosen', 'spargel', 'rosen', 'paprika'], ['koloss', 'sani']] }); put('goal', 259, 25);
  return { id: '5-1', name: 'Schützengraben à la carte', world: 'The Final War', theme: 'front', grid: g, things, start: { x: 4, y: 34 }, par: 310, secrets: 3, zones: [] };
}
