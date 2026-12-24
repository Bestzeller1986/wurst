// World 3, level 3: the underground. When the lamps blink, get off the rails.
import { Grid } from '../game/grid.js';

export function metro() {
  const g = new Grid(262, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2, 'R'); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const train = (x, w, y, at) => { put('train', x, y, { w, at }); };

  // Down the stairs.
  g.ground(0, 20, 28, 'R').ground(20, 26, 31, 'R'); put('sign', 14, 28, { text: 'train' }); put('zombie', 11, 28); put('ratte', 17, 28); put('ratte', 23, 31); steps([9, 25], [14, 22], [6, 19, 5]); put('chest', 8, 19, { weapon: 'tesla', secret: 1 }); put('scrap', 11, 24); put('scrap', 16, 21);
  // Platform one: boards above the rails.
  g.ground(26, 58, 34, 'R'); train(26, 32, 34, 0); steps([28, 31], [34, 30], [40, 31], [46, 30], [52, 31]); put('zombie', 36, 34); put('zombie', 46, 34); put('pizza', 47, 30); put('scrap', 30, 33); put('scrap', 38, 33); put('scrap', 44, 33); put('scrap', 36, 28); put('heart', 42, 30);
  g.ground(58, 80, 31, 'R').fill(61, 21, 16, 3, 'R'); put('check', 60, 31); put('zombie', 67, 31); put('pizza', 73, 31); put('ratte', 70, 31); put('stalak', 65, 24); put('stalak', 71, 24); put('lamp', 63, 26); put('lamp', 74, 26); put('barrel', 69, 31);
  g.ground(80, 86, 28, 'R').ground(86, 100, 25, 'R'); steps([78, 25, 3], [77, 24, 2]); put('chest', 63, 21, { weapon: 'sniper', secret: 2 }); put('scrap', 73, 20); put('scrap', 68, 20); put('burger', 93, 25); put('zombie', 97, 25);
  // The flooded tunnel.
  vat(100, 118, 27); steps([101, 25, 3], [106, 24, 3], [111, 25, 3], [115, 26, 3]); put('knobi', 107, 15); put('moskito', 113, 17); put('scrap', 107, 22);

  g.ground(118, 146, 25, 'R'); put('check', 120, 25); steps([125, 22], [135, 22]); put('lamp', 128, 17); put('lamp', 138, 17);
  put('arena', 121, 25, { to: 143, waves: [['ratte', 'ratte', 'ratte', 'zombie'], ['pizza', 'pizza', 'zombie'], ['burger', 'zombie', 'ratte', 'ratte']] });
  // Two lines at once. In between there is a rest.
  g.ground(146, 152, 28, 'R').ground(152, 176, 32, 'R').ground(176, 184, 30, 'R').ground(184, 210, 32, 'R'); train(152, 24, 32, 130); train(184, 26, 32, 330); steps([154, 29], [160, 28], [166, 29], [172, 30, 3], [186, 29], [192, 28], [198, 29], [204, 28]); put('check', 178, 30); put('zombie', 164, 32); put('pizza', 181, 30); put('zombie', 196, 32); put('geist', 170, 22); put('geist', 200, 21); put('heart', 180, 29); put('scrap', 156, 31); put('scrap', 162, 31); put('scrap', 190, 31); put('scrap', 197, 31); put('scrap', 194, 27);
  steps([150, 25, 3], [155, 23], [161, 21, 6]); put('chest', 165, 21, { weapon: 'granat', secret: 3 }); put('scrap', 157, 22); put('scrap', 163, 20);
  g.ground(210, 262, 26, 'R'); put('check', 212, 26); put('zombie', 217, 26); put('barrel', 219, 26); steps([230, 23], [239, 23]); put('lamp', 232, 18); put('lamp', 242, 18);
  put('arena', 224, 26, { to: 248, waves: [['zombie', 'zombie', 'pizza', 'geist'], ['griller', 'ratte', 'ratte', 'ratte']] }); put('goal', 255, 26);
  return { id: '3-3', name: 'Nächster Halt: Ende', world: 'Zombie District', theme: 'metro', grid: g, things, start: { x: 4, y: 28 }, par: 290, secrets: 3, zones: [[27, 57, 0.25], [60, 78, 0.35], [153, 209, 0.25]] };
}
