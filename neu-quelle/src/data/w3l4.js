// World 3, level 4: the graveyard. Coffins make bad boats, and the wind here comes from below.
import { Grid } from '../game/grid.js';

export function graveyard() {
  const g = new Grid(258, 56);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2, 'R'); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const mud = (x0, x1, y) => { g.ground(x0, x1, y + 2); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const coffins = (y, ...xs) => xs.forEach((x) => put('sinker', x, y, { w: 3 }));
  const draught = (x, w, top) => put('wind', x, top, { w });

  // The gate.
  g.ground(0, 26, 34); put('sign', 8, 34, { text: 'coffin' }); put('zombie', 14, 34); put('zombie', 19, 34); put('moehre', 23, 34); steps([12, 31], [17, 28], [9, 25, 5]); put('chest', 11, 25, { weapon: 'flamme', secret: 1 }); put('scrap', 14, 30); put('scrap', 19, 27);
  mud(26, 44, 35); coffins(35, 27, 32, 37); steps([41, 33, 3]); put('geist', 34, 25); put('scrap', 33, 31); put('scrap', 38, 31);
  // The crypt. Behind the cracked wall someone still keeps a gun.
  g.ground(44, 70, 33).fill(47, 22, 21, 7, 'R').fill(48, 24, 8, 4, 'c').fill(56, 24, 2, 4, 'X').fill(58, 24, 10, 4, 'c'); steps([68, 28, 3], [71, 30, 1]); put('check', 45, 33); put('zombie', 52, 33); put('zombie', 57, 33); put('geist', 62, 31); put('kroete', 65, 33); put('heart', 55, 32); put('lamp', 62, 25); put('lamp', 50, 25); put('chest', 50, 28, { weapon: 'tesla', secret: 2 }); put('scrap', 61, 27); put('sign', 67, 33, { text: 'wind' });
  draught(70, 4, 18); g.ground(70, 74, 36); g.ground(74, 98, 23); put('scrap', 72, 29); put('scrap', 72, 24); put('burger', 84, 23); put('zombie', 90, 23); put('zombie', 94, 23); put('barrel', 88, 23); steps([80, 20], [87, 18]); put('scrap', 81, 19); put('scrap', 88, 17); put('geist', 91, 14);
  mud(98, 122, 25); coffins(25, 99, 104); steps([109, 23, 3]); coffins(25, 113); steps([118, 23, 3]); put('knobi', 107, 14); put('geist', 115, 15); put('heart', 110, 22); put('scrap', 105, 21); put('scrap', 114, 21);

  g.ground(122, 150, 23); put('check', 124, 23); steps([129, 20], [139, 20]); put('lamp', 132, 15); put('lamp', 142, 15);
  put('arena', 125, 23, { to: 147, waves: [['zombie', 'zombie', 'zombie', 'geist'], ['geist', 'geist', 'moehre'], ['burger', 'pizza', 'zombie', 'zombie']] });
  // Open graves, then a long ride on the draught.
  g.ground(150, 156, 26).ground(156, 182, 29); put('check', 158, 29); put('moehre', 163, 29); put('zombie', 166, 29); put('zombie', 169, 29); put('moehre', 173, 29); put('burger', 177, 29); put('thorn', 171, 29, { w: 1 }); put('heart', 174, 28); steps([162, 26], [170, 26]); put('scrap', 164, 25); put('scrap', 172, 25);
  g.ground(182, 187, 33); draught(182, 5, 10); steps([176, 14, 5]); put('chest', 177, 14, { weapon: 'rakete', secret: 3 }); put('scrap', 184, 26); put('scrap', 184, 20); put('scrap', 184, 15);
  g.ground(187, 202, 20); put('check', 189, 20); put('pizza', 195, 20); put('zombie', 199, 20); mud(202, 222, 22); coffins(22, 203, 208); steps([213, 20, 3]); coffins(22, 217); put('geist', 211, 11); put('knobi', 206, 10); put('scrap', 209, 18);
  g.ground(222, 258, 21); put('check', 224, 21); put('barrel', 226, 21); steps([232, 18], [240, 18]); put('lamp', 234, 13); put('lamp', 243, 13);
  put('arena', 228, 21, { to: 248, waves: [['zombie', 'zombie', 'geist', 'pizza'], ['griller', 'zombie', 'zombie', 'geist']] }); put('goal', 253, 21);
  return { id: '3-4', name: 'Ruhe in Fritten', world: 'Zombie District', theme: 'grave', grid: g, things, start: { x: 4, y: 34 }, par: 300, secrets: 3, zones: [[46, 69, 0.45]] };
}
