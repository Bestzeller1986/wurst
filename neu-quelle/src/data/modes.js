// Places for playing against each other (Battle Arena) and for the High Score Challenge.
import { Grid } from '../game/grid.js';

export const DUEL = { limit: 180 * 60, goal: 10 }; // three minutes, or ten knockouts
export const HUNT = { limit: 180 * 60, last: 30 * 60 }; // three minutes, the last thirty seconds count double

/** The weapons that lie around in the arena. Everybody starts with the same small pistol. */
export const CRATES = ['schrot', 'mp', 'sturm', 'granat', 'rakete', 'flamme', 'tesla', 'ente', 'sniper'];

const FLOOR = 26;
/** A closed room: floor, two walls, and planks one can jump through. planks: [x, y, width] */
function room(id, w, theme, soil, planks) {
  const g = new Grid(w, FLOOR + 6); const things = [];
  if (soil) g.ground(0, w, FLOOR); else g.fill(0, FLOOR, w, 6, 'R');
  g.fill(0, 0, 4, FLOOR, soil ? '#' : 'R').fill(w - 4, 0, 4, FLOOR, soil ? '#' : 'R');
  for (const [x, y, n] of planks) g.fill(x, y, n, 1, '=');
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  return { g, put, level: { id, theme, grid: g, things, start: { x: Math.floor(w / 2), y: FLOOR }, par: 0, secrets: 0, zones: [], floor: FLOOR } };
}

const duels = [
  { name: 'Schrottkessel', text: 'Fässer, Sofas, blaue Flecken.', make() {
    const { g, put, level } = room('duell-1', 56, 'yard', false, [[8, 23, 8], [40, 23, 8], [22, 23, 12], [14, 20, 8], [34, 20, 8], [23, 17, 10]]);
    g.fill(27, FLOOR - 1, 2, 1, 'R');
    for (const x of [11, 44, 19, 36]) put('barrel', x, FLOOR);
    put('bounce', 6, FLOOR); put('bounce', 49, FLOOR); for (const x of [16, 39]) put('lamp', x, 13);
    return { ...level, crates: [[28, 17], [11, 23], [44, 23]], hearts: [[28, 23]], spawns: [[7, FLOOR], [48, FLOOR], [18, 20], [37, 20]] };
  } },
  { name: 'Großküche', text: 'Vorsicht, heiß und fettig.', make() {
    const { g, put, level } = room('duell-2', 56, 'kitchen', false, [[4, 23, 7], [45, 23, 7], [16, 23, 8], [32, 23, 8], [10, 20, 7], [39, 20, 7], [20, 20, 16], [15, 17, 6], [35, 17, 6]]);
    g.fill(12, FLOOR - 1, 3, 1, 'R').fill(41, FLOOR - 1, 3, 1, 'R');
    put('jet', 21, FLOOR, { at: 0 }); put('jet', 34, FLOOR, { at: 90 }); put('bounce', 27, FLOOR); put('bounce', 28, FLOOR);
    put('barrel', 24, 20); put('barrel', 31, 20);
    return { ...level, crates: [[28, 20], [18, 17], [37, 17]], hearts: [[7, 23], [48, 23]], spawns: [[6, FLOOR], [49, FLOOR], [13, 20], [42, 20]] };
  } },
  { name: 'Fallobstwiese', text: 'Von oben kommt nichts Gutes.', make() {
    const { put, level } = room('duell-3', 60, 'front', true, [[9, 23, 7], [44, 23, 7], [19, 23, 6], [35, 23, 6], [14, 20, 6], [40, 20, 6], [25, 20, 10], [18, 17, 7], [35, 17, 7]]);
    put('wind', 5, 12, { w: 3 }); put('wind', 52, 12, { w: 3 }); put('strike', 18, FLOOR, { w: 24, at: 40 });
    put('barrel', 12, FLOOR); put('barrel', 47, FLOOR);
    return { ...level, crates: [[30, 20], [21, 17], [38, 17]], hearts: [[30, FLOOR]], spawns: [[10, FLOOR], [49, FLOOR], [16, 20], [43, 20]] };
  } },
];
export const DUELS = duels.map((d, i) => ({ id: `duell-${i + 1}`, name: d.name, text: d.text }));
export const duel = Object.fromEntries(duels.map((d, i) => [`duell-${i + 1}`, () => ({ ...d.make(), name: d.name, world: d.text, versus: true, mode: 'duel', limit: DUEL.limit })]));

/** Who comes to the High Score Challenge, and after how many seconds. */
export const GUESTS = [['gob', 0], ['zwiebel', 0], ['moskito', 12], ['banane', 20], ['knobi', 25], ['kroete', 35], ['brumm', 45], ['deckel', 50], ['kuerbis', 60], ['keiler', 80], ['kokos', 90], ['griller', 110]];
export function hunt() {
  const { put, level } = room('jagd', 72, 'roofs', false, [[8, 23, 8], [56, 23, 8], [20, 23, 9], [43, 23, 9], [31, 23, 10], [14, 20, 8], [50, 20, 8], [26, 20, 7], [39, 20, 7], [32, 17, 8], [18, 17, 7], [47, 17, 7]]);
  put('bounce', 6, FLOOR); put('bounce', 65, FLOOR); for (const x of [17, 54]) put('barrel', x, FLOOR); for (const x of [30, 41]) put('lamp', x, 13);
  return { ...level, name: 'High Score Challenge', world: 'Drei Minuten. Alles zählt.', mode: 'hunt', limit: HUNT.limit, crates: [[36, 17], [12, 23], [59, 23]], hearts: [[36, 23]], gold: [[21, 17], [50, 17], [29, 20], [42, 20], [10, FLOOR], [61, FLOOR], [36, FLOOR], [24, 23], [47, 23]], kinds: GUESTS.map(([k]) => k) };
}
