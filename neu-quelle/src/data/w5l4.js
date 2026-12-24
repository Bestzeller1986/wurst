// World 5, level 4: Castle Fritterstein. All the old bosses wait on the roof.
import { Grid } from '../game/grid.js';

export function bastion() {
  const g = new Grid(246, 46);
  const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  const steps = (...list) => list.forEach(([x, y, w = 4]) => g.fill(x, y, w, 1, '='));
  const vat = (x0, x1, y) => { g.ground(x0, x1, y + 2, 'R'); put('slime', x0, y, { w: x1 - x0, h: 2 }); };
  // Under fire in front of the walls.
  g.ground(0, 22, 38, 'R').ground(22, 28, 35, 'R').ground(28, 58, 32, 'R'); put('rosen', 13, 38); put('barrel', 17, 38); steps([9, 35], [14, 32], [6, 29, 5]); put('chest', 8, 29, { weapon: 'schrot', secret: 1 }); put('scrap', 11, 34); put('scrap', 16, 31);
  put('strike', 30, 24, { w: 20, at: 30 }); put('rosen', 38, 32); put('spargel', 49, 32); put('panzer', 45, 32); put('heart', 41, 31); put('scrap', 33, 31); put('scrap', 53, 31);
  // Up the kitchen flue.
  put('wind', 58, 10, { w: 4 }); g.ground(58, 62, 34, 'R'); put('scrap', 60, 28); put('scrap', 60, 22); put('scrap', 60, 17); steps([53, 14, 4]); put('chest', 54, 14, { weapon: 'flamme', secret: 2 });
  g.ground(62, 88, 19, 'R'); put('check', 65, 19); put('spargel', 81, 19); put('rosen', 73, 19); put('sani', 85, 19); put('paprika', 78, 8); steps([69, 16], [76, 14]); put('scrap', 71, 15); put('scrap', 78, 13);
  g.ground(88, 94, 22, 'R').ground(94, 126, 25, 'R').fill(99, 14, 21, 4, 'R'); put('check', 95, 25); put('stalak', 103, 18); put('jet', 108, 25, { at: 0 }); put('jet', 112, 25, { at: 80 }); put('stalak', 117, 18); put('rosen', 105, 25); put('rosen', 122, 25); put('heart', 110, 24); put('lamp', 101, 20); put('lamp', 115, 20);
  // Hot fat, poured from above.
  vat(126, 144, 27); steps([126, 25, 2], [135, 25, 3], [142, 25, 2]); put('sinker', 130, 27, { w: 3 }); put('mirage', 138, 24, { w: 4, at: 0 }); put('paprika', 135, 14); put('scrap', 131, 23); put('scrap', 136, 24);

  g.ground(144, 172, 25, 'R'); put('check', 146, 25); steps([151, 22], [161, 22]);
  put('arena', 147, 25, { to: 169, waves: [['rosen', 'rosen', 'spargel', 'paprika'], ['panzer', 'panzer'], ['koloss', 'sani', 'rosen']] });
  g.ground(172, 186, 28, 'R'); steps([170, 22, 3], [174, 19], [180, 16, 5]); put('chest', 182, 16, { weapon: 'rakete', secret: 3 }); put('scrap', 175, 18); put('scrap', 180, 15); put('heart', 175, 27); put('heart', 182, 27); put('barrel', 179, 28);

  // Class reunion.
  g.ground(186, 246, 28, 'R').ground(240, 246, 4, 'R'); put('check', 188, 28); steps([199, 25, 5], [210, 22, 6], [221, 25, 5]); put('lamp', 196, 20); put('lamp', 213, 17); put('lamp', 232, 20);
  const guests = [
    { wolf: true, life: 0.42, share: 0.35, name: 'FLEISCHWOLF, GENERALÜBERHOLT', title: 'Klassentreffen, erster Gast.', end: 'Und das war erst die Vorspeise.' },
    { spit: true, life: 0.42, share: 0.35, name: 'DÖNERMINATOR, AUFGEWÄRMT', title: 'Er sagte ja, er kommt wieder.', end: 'Einer sitzt noch am Tisch.' },
    { king: true, mad: 1, life: 0.42, share: 0.35, name: 'KÖNIG ROTKOHL IM EXIL', title: 'Er will seinen Thron zurück.', end: 'Klassentreffen vorbei. Einer fehlt noch: der Koch.' },
  ];
  put('boss', 226, 28, { from: 192, to: 240, ...guests[0] });
  return { id: '5-4', name: 'Burg Fritterstein', world: 'The Final War', theme: 'bastion', grid: g, things, start: { x: 4, y: 38 }, par: 340, secrets: 3, zones: [[98, 121, 0.4]], rush: guests };
}
