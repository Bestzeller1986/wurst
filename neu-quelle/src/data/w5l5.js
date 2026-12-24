// World 5, level 5: the last kitchen. General Tofu is waiting.
import { Grid } from '../game/grid.js';

export function kitchen() {
  const g = new Grid(232, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2, 'R'); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  g.ground(0, 24, 34, 'R'); put('rosen', 13, 34); put('rosen', 20, 34); put('barrel', 17, 34); steps([10, 31], [15, 28], [7, 25, 5]); put('chest', 9, 25, { weapon: 'sturm', secret: 1 }); put('scrap', 12, 30); put('scrap', 17, 27);
  // The biggest pot of soup in the world.
  vat(24, 48, 35); steps([24, 34, 1], [31, 33, 3], [40, 32, 3], [46, 34, 2]); put('sinker', 27, 35, { w: 3 }); put('mirage', 35, 32, { w: 4, at: 0 }); put('sinker', 44, 34, { w: 2 }); put('paprika', 37, 21); put('scrap', 32, 32); put('scrap', 41, 31);
  g.ground(48, 76, 33, 'R').fill(53, 23, 18, 3, 'R'); put('check', 50, 33); put('jet', 57, 33, { at: 0 }); put('press', 62, 33, { at: 40 }); put('jet', 67, 33, { at: 90 }); put('rosen', 70, 33); put('heart', 60, 32); put('lamp', 55, 28); put('lamp', 68, 28); put('bounce', 72, 33); put('chest', 55, 23, { weapon: 'granat', secret: 2 }); put('scrap', 66, 22); put('scrap', 61, 22);
  g.ground(76, 82, 30, 'R').ground(82, 88, 27, 'R').ground(88, 112, 24, 'R'); put('sani', 107, 24); put('spargel', 104, 24); put('panzer', 98, 24); put('paprika', 100, 13); steps([92, 21], [98, 19]); put('scrap', 93, 20); put('scrap', 99, 18);
  // One last ride.
  put('cannon', 110, 24, { to: [134, 26], time: 70 }); put('scrap', 117, 13); put('scrap', 123, 13);
  g.ground(129, 158, 26, 'R'); put('check', 133, 26); steps([140, 23], [149, 23]); put('lamp', 143, 18); put('lamp', 152, 18);
  put('arena', 136, 26, { to: 156, waves: [['rosen', 'rosen', 'spargel', 'spargel'], ['koloss', 'griller']] });
  g.ground(158, 172, 29, 'R'); steps([156, 23, 3], [160, 20], [166, 17, 5]); put('chest', 168, 17, { weapon: 'rakete', secret: 3 }); put('scrap', 161, 19); put('scrap', 166, 16); put('heart', 161, 28); put('heart', 169, 28); put('barrel', 165, 29);

  // The kitchen of all kitchens.
  g.ground(172, 232, 29, 'R').ground(226, 232, 4, 'R'); put('check', 174, 29); steps([184, 26, 5], [195, 23, 6], [206, 26, 5]); put('lamp', 181, 21); put('lamp', 198, 18); put('lamp', 216, 21);
  const courses = [
    { tofu: true, life: 0.75, share: 0.4, end: 'Moment. Da bewegt sich noch was.' },
    { tofu: true, titan: true, mad: 1, life: 0.95, name: 'TOFU, EXTRA FEST', title: 'Jetzt in Vollpanzerung. Schmeckt immer noch nach nichts.', end: 'Endlich gewürzt! Welt 5 gehört dir. Alle Welten gehören dir!' },
  ];
  put('boss', 212, 29, { from: 178, to: 226, ...courses[0] });
  return { id: '5-5', name: 'Das Letzte Gericht', world: 'The Final War', theme: 'kitchen', grid: g, things, start: { x: 4, y: 34 }, par: 320, secrets: 3, zones: [[52, 72, 0.3]], rush: courses, finale: true };
}
