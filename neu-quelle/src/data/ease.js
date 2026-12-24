/**
 * How hard the game is. hurt: share of the damage heroes take, foe and boss: share of their life, drop: chance of a heart,
 * safe: ticks without damage after a hit, slow: enemies pause every n-th tick, points: what the High Score Challenge pays, heal: what a boss regains when everyone is down.
 */
export const EASE = {
  leicht: { name: 'Leicht', points: 1, hurt: 0.35, foe: 0.6, boss: 0.4, drop: 0.25, safe: 95, slow: 4, heal: 0, aim: 1.2 },
  normal: { name: 'Normal', points: 1.5, hurt: 0.6, foe: 0.8, boss: 0.65, drop: 0.15, safe: 75, slow: 7, heal: 0.25, aim: 1 },
  schwer: { name: 'Schwer', points: 2, hurt: 1, foe: 1, boss: 1, drop: 0.09, safe: 55, slow: 0, heal: 1, aim: 0.8 },
};
