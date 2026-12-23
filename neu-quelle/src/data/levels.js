import { greenHell } from './w1l1.js';
import { swamp } from './w1l2.js';
import { storm } from './w1l3.js';
import { mine } from './w1l4.js';
import { fortress } from './w1l5.js';
import { factory } from './w2l1.js';
import { horde } from './horde.js';
import { rush } from './rush.js';

export const LEVELS = { '1-1': greenHell, '1-2': swamp, '1-3': storm, '1-4': mine, '1-5': fortress, '2-1': factory, horde, rush };
/** Order and names for the menus. after: the level that has to be finished first. */
export const LEVEL_LIST = [
  { id: '1-1', name: 'Grün ist die Hölle', world: 'Welt 1: The Green Hell', after: null },
  { id: '1-2', name: 'Sumpf, Schleim und Schnitzel', world: 'Welt 1: The Green Hell', after: '1-1' },
  { id: '1-3', name: 'Blitz, Donner, Kokosnuss', world: 'Welt 1: The Green Hell', after: '1-2' },
  { id: '1-4', name: 'Unter Tage, über Kohl', world: 'Welt 1: The Green Hell', after: '1-3' },
  { id: '1-5', name: 'Schloss Schlemmerstein', world: 'Welt 1: The Green Hell', after: '1-4' },
  { id: '2-1', name: 'Fließband ins Glück', world: 'Welt 2: Industrial Nightmare', after: '1-5' },
];
export const levelOpen = (save, id) => { const l = LEVEL_LIST.find((x) => x.id === id); return !!l && (!l.after || !!save.best[l.after]); };
