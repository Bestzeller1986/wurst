import { greenHell } from './w1l1.js';
import { swamp } from './w1l2.js';
import { storm } from './w1l3.js';
import { mine } from './w1l4.js';
import { fortress } from './w1l5.js';
import { factory } from './w2l1.js';
import { cold } from './w2l2.js';
import { bakery } from './w2l3.js';
import { sewer } from './w2l4.js';
import { grinder } from './w2l5.js';
import { street } from './w3l1.js';
import { market } from './w3l2.js';
import { metro } from './w3l3.js';
import { graveyard } from './w3l4.js';
import { roofs } from './w3l5.js';
import { dunes } from './w4l1.js';
import { scrapyard } from './w4l2.js';
import { mirage } from './w4l3.js';
import { pyramid } from './w4l4.js';
import { dome } from './w4l5.js';
import { trenches } from './w5l1.js';
import { fleet } from './w5l2.js';
import { rolling } from './w5l3.js';
import { bastion } from './w5l4.js';
import { kitchen } from './w5l5.js';
import { horde } from './horde.js';
import { rush } from './rush.js';
import { duel, hunt } from './modes.js';

export const LEVELS = { '1-1': greenHell, '1-2': swamp, '1-3': storm, '1-4': mine, '1-5': fortress, '2-1': factory, '2-2': cold, '2-3': bakery, '2-4': sewer, '2-5': grinder, '3-1': street, '3-2': market, '3-3': metro, '3-4': graveyard, '3-5': roofs, '4-1': dunes, '4-2': scrapyard, '4-3': mirage, '4-4': pyramid, '4-5': dome, '5-1': trenches, '5-2': fleet, '5-3': rolling, '5-4': bastion, '5-5': kitchen, horde, rush, jagd: hunt, ...duel };
/** Order and names for the menus. after: the level that has to be finished first. */
export const LEVEL_LIST = [
  { id: '1-1', name: 'Grün ist die Hölle', world: 'Welt 1: The Green Hell', after: null },
  { id: '1-2', name: 'Sumpf, Schleim und Schnitzel', world: 'Welt 1: The Green Hell', after: '1-1' },
  { id: '1-3', name: 'Blitz, Donner, Kokosnuss', world: 'Welt 1: The Green Hell', after: '1-2' },
  { id: '1-4', name: 'Unter Tage, über Kohl', world: 'Welt 1: The Green Hell', after: '1-3' },
  { id: '1-5', name: 'Schloss Schlemmerstein', world: 'Welt 1: The Green Hell', after: '1-4' },
  { id: '2-1', name: 'Fließband ins Glück', world: 'Welt 2: Industrial Nightmare', after: '1-5' },
  { id: '2-2', name: 'Eiskalt serviert', world: 'Welt 2: Industrial Nightmare', after: '2-1' },
  { id: '2-3', name: 'Vorheizen auf 300 Grad', world: 'Welt 2: Industrial Nightmare', after: '2-2' },
  { id: '2-4', name: 'Abfluss des Grauens', world: 'Welt 2: Industrial Nightmare', after: '2-3' },
  { id: '2-5', name: 'Endstation Fleischwolf', world: 'Welt 2: Industrial Nightmare', after: '2-4' },
  { id: '3-1', name: 'Fußgängerzone der Untoten', world: 'Welt 3: Zombie District', after: '2-5' },
  { id: '3-2', name: 'Haltbar bis gestern', world: 'Welt 3: Zombie District', after: '3-1' },
  { id: '3-3', name: 'Nächster Halt: Ende', world: 'Welt 3: Zombie District', after: '3-2' },
  { id: '3-4', name: 'Ruhe in Fritten', world: 'Welt 3: Zombie District', after: '3-3' },
  { id: '3-5', name: 'Einmal mit alles', world: 'Welt 3: Zombie District', after: '3-4' },
  { id: '4-1', name: 'Sand im Getriebe', world: 'Welt 4: Desert of Chaos', after: '3-5' },
  { id: '4-2', name: 'Mad Wurst: Fettstraße', world: 'Welt 4: Desert of Chaos', after: '4-1' },
  { id: '4-3', name: 'Fata Morgana', world: 'Welt 4: Desert of Chaos', after: '4-2' },
  { id: '4-4', name: 'Fluch des Tutenchsenf', world: 'Welt 4: Desert of Chaos', after: '4-3' },
  { id: '4-5', name: 'Zwei Würste, ein Brötchen', world: 'Welt 4: Desert of Chaos', after: '4-4' },
  { id: '5-1', name: 'Schützengraben à la carte', world: 'Welt 5: The Final War', after: '4-5' },
  { id: '5-2', name: 'Luftwurst-Geschwader', world: 'Welt 5: The Final War', after: '5-1' },
  { id: '5-3', name: 'Panzer, Paprika, Pannen', world: 'Welt 5: The Final War', after: '5-2' },
  { id: '5-4', name: 'Burg Fritterstein', world: 'Welt 5: The Final War', after: '5-3' },
  { id: '5-5', name: 'Das Letzte Gericht', world: 'Welt 5: The Final War', after: '5-4' },
];
export const levelOpen = (save, id) => { const l = LEVEL_LIST.find((x) => x.id === id); return !!l && (!l.after || !!save.best[l.after]); };
