// Survival: one clearing at night, waves without end.
import { Grid } from '../game/grid.js';

/** What may come, from which wave on, and how much of the wave's budget it uses up. */
const POOL = [['gob', 1, 1], ['zwiebel', 2, 1], ['moskito', 2, 2], ['brumm', 3, 2], ['kroete', 3, 2], ['deckel', 4, 3], ['banane', 3, 2], ['kokos', 4, 3], ['kuerbis', 4, 3], ['keiler', 5, 5], ['knobi', 3, 2], ['moehre', 5, 3], ['griller', 7, 7]];
const PRIZES = ['schrot', 'mp', 'flamme', 'tesla', 'rakete', 'sturm', 'ente'];

export function horde() {
  const g = new Grid(68, 32); const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  g.ground(0, 68, 26);
  g.fill(12, 22, 8, 1, '=').fill(48, 22, 8, 1, '=').fill(29, 21, 10, 1, 'R').fill(20, 17, 7, 1, '=').fill(41, 17, 7, 1, '=');
  put('bounce', 24, 26); put('bounce', 43, 26); put('lamp', 34, 24); put('lamp', 15, 20); put('lamp', 52, 20);
  put('arena', 6, 26, { to: 62, endless: true, waves: [POOL.map(([kind]) => kind)] });
  return { id: 'horde', name: 'Überleben', world: 'Die Nacht der lebenden Beilagen', theme: 'night', survival: true, grid: g, things, start: { x: 33, y: 26 }, par: 0, secrets: 0, zones: [[-9, 99, 0.12]] };
}

/** The enemies of wave n (from 1). */
export function wave(n, random) {
  let budget = 3 + Math.round(n * 1.7); const list = []; const open = POOL.filter(([, from]) => n >= from);
  // Every fifth wave a cook comes along.
  if (n % 5 === 0) { list.push('griller'); budget -= 5; }
  while (budget > 0 && list.length < 13) {
    const fits = open.filter(([, , cost]) => cost <= budget); const [kind, , cost] = fits[Math.floor(random() * fits.length)];
    list.push(kind); budget -= cost;
  }
  return list;
}
/** Later waves are tougher, and at some point nobody wins any more. */
export const toughness = (n) => (1 + (n - 1) * 0.06) * (n > 12 ? 1.08 ** (n - 12) : 1);
/** A weapon for the rest of the round after every third wave. */
export const prize = (n, owned) => (n % 3 ? null : PRIZES.find((id) => !owned.includes(id)) ?? null);
