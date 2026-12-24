// Boss rush: one arena, all bosses in a row, against the clock.
import { Grid } from '../game/grid.js';

/** One entry per round. mad: the boss starts in this mood instead of a calm one, and life says how much of his usual life he brings. */
export const ROUNDS = [
  { life: 0.8 },
  { king: true, life: 0.8 },
  { mad: 1, life: 0.9, name: 'AUFGEWÄRMTER BROKKO', title: 'Schmeckt noch schlimmer als beim ersten Mal.', end: 'Den Rest nimmt keiner mehr mit nach Hause.' },
  { wolf: true, life: 0.8, name: 'FLEISCHWOLF 2999', title: 'Das Vorjahresmodell. Kein bisschen leiser.', end: 'Garantie: nie gehabt.' },
  { spit: true, life: 0.8, name: 'DÖNERMINATOR TO GO', title: 'Eingewickelt, aber wütend.', end: 'Zum Mitnehmen, bitte.' },
  { worm: true, life: 0.8, name: 'WURMFORTSATZ II', title: 'Nachgewachsen.', end: 'Diesmal richtig entfernt.' },
  { tofu: true, life: 0.8, name: 'INSTANT-TOFU', title: 'Nur noch heißes Wasser drauf.', end: 'Abgegossen.' },
  { king: true, mad: 1, life: 1, name: 'KÖNIG SÜSSSAUER', title: 'Diesmal persönlich.', end: 'Alle Bosse weggeputzt. Teller leer!' },
];
/** What lies in the chest after each round. */
export const GIFTS = ['schrot', 'sturm', 'tesla', 'granat', 'sturm', 'rakete', 'tesla'];

export function rush() {
  const g = new Grid(62, 32); const things = [];
  const put = (kind, x, y, more = {}) => things.push({ kind, x, y, ...more });
  g.ground(0, 62, 26, 'R').ground(0, 5, 6, 'R').ground(57, 62, 6, 'R');
  g.fill(14, 23, 6, 1, '=').fill(28, 20, 6, 1, '=').fill(42, 23, 6, 1, '=');
  put('lamp', 11, 19); put('lamp', 31, 16); put('lamp', 51, 19);
  put('boss', 42, 26, { from: 5, to: 57, ...ROUNDS[0] });
  return { id: 'rush', name: 'Boss-Rennen', world: 'Acht Gänge, keine Pause', theme: 'siege', rush: ROUNDS, grid: g, things, start: { x: 9, y: 26 }, par: 0, secrets: 0, zones: [] };
}
