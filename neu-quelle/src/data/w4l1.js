// World 4, level 1: dunes, sandstorms and a cactus that is not a cactus.
import { Grid } from '../game/grid.js';

export function dunes() {
  const g = new Grid(254, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  const carpets = (y, ...xs) => xs.forEach((x) => put('sinker', x, y, { w: 3 }));

  // Up and down the first dunes.
  g.ground(0, 26, 34).ground(26, 32, 32).ground(32, 40, 30).ground(40, 46, 32).ground(46, 56, 34); put('sign', 7, 34, { text: 'cactus' }); put('skorpion', 15, 34); put('kaktus', 21, 34); put('barrel', 24, 34); put('skorpion', 36, 30); put('skorpion', 50, 34); put('scrap', 29, 31); put('scrap', 35, 28); put('scrap', 43, 31);
  put('bounce', 38, 30); steps([40, 20, 6]); put('chest', 44, 20, { weapon: 'mp', secret: 1 }); put('scrap', 38, 23);
  // Quicksand.
  vat(56, 78, 35); steps([56, 34, 2], [59, 33, 3], [65, 33, 4], [71, 33, 3], [76, 34, 2]); put('geier', 67, 21); put('scrap', 60, 32); put('scrap', 67, 30); put('heart', 72, 32);

  // The first sandstorm.
  g.ground(78, 108, 34); put('check', 80, 34); put('sign', 82, 34, { text: 'gust' }); put('gust', 84, 34, { w: 22, way: -1, at: 0 }); put('skorpion', 89, 34); put('kaktus', 95, 34); put('skorpion', 101, 34); put('barrel', 98, 34); steps([88, 31], [93, 28], [98, 25, 5]); put('chest', 101, 25, { weapon: 'schrot', secret: 2 }); put('scrap', 90, 30); put('scrap', 95, 27); put('heart', 105, 33);
  g.ground(108, 114, 31).ground(114, 120, 28).ground(120, 150, 26); put('geier', 112, 18); put('scrap', 111, 30); put('scrap', 117, 27);
  put('check', 122, 26); steps([127, 23], [138, 23]); put('arena', 123, 26, { to: 146, waves: [['skorpion', 'skorpion', 'gob', 'gob'], ['geier', 'geier', 'skorpion'], ['raser', 'skorpion', 'skorpion']] });

  // Carpets with a weak battery.
  put('sign', 147, 26, { text: 'carpet' }); vat(150, 172, 28); carpets(28, 151, 156); steps([161, 26, 3]); carpets(28, 165); steps([169, 26, 3], [150, 27, 1]); put('geier', 160, 14); put('scrap', 157, 24); put('scrap', 162, 24); put('heart', 162, 25);
  // The buried temple.
  g.ground(172, 206, 26).fill(180, 16, 18, 3, 'R'); put('check', 174, 26); put('stalak', 183, 19); put('stalak', 192, 19); put('skorpion', 182, 26); put('mumie', 188, 26); put('kaktus', 195, 26); put('raser', 202, 26); put('lamp', 186, 21); put('lamp', 195, 21); put('heart', 190, 25); steps([174, 23], [176, 20, 2], [177, 17, 2]); put('chest', 195, 16, { weapon: 'granat', secret: 3 }); put('scrap', 184, 15); put('scrap', 190, 15);
  g.ground(206, 212, 24).ground(212, 254, 23); put('gust', 206, 24, { w: 9, way: 1, at: 200 }); put('check', 216, 23); steps([225, 20], [234, 20]); put('barrel', 218, 23);
  put('arena', 220, 23, { to: 242, waves: [['skorpion', 'skorpion', 'geier', 'kaktus'], ['griller', 'skorpion', 'geier']] }); put('goal', 248, 23);
  return { id: '4-1', name: 'Sand im Getriebe', world: 'Desert of Chaos', theme: 'dunes', grid: g, things, start: { x: 4, y: 34 }, par: 290, secrets: 3, zones: [[180, 198, 0.35]] };
}
