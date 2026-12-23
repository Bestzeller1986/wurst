// Plays the real simulation to find a way to the flag. Never uses the power and accepts no damage.
import { createSim, step, cloneSim } from '../src/sim.js';

const HOLD = 6;
const MOVES = [
  { right: true }, { right: true, jump: true }, { jump: true }, {}, { left: true }, { left: true, jump: true },
];

/** Best-first by progress. Returns the inputs, one per tick, so a test can replay them. */
export function solve(level, heroId, { limit = 60000 } = {}) {
  const root = createSim(level, heroId);
  for (let i = 0; i < 20; i++) step(root, {});
  const buckets = [];
  const seen = new Set();
  const goal = level.flag.x;
  let best = 0;
  let top = 0;
  const push = (sim, parent, move) => {
    const h = sim.hero;
    const key = [Math.round(h.x * 3), Math.round(h.y * 3), Math.round(h.vx / 2), Math.round(h.vy / 3), h.ground, h.jumpHeld, Math.floor(sim.time / 0.4)].join();
    if (seen.has(key)) return;
    seen.add(key);
    const score = Math.max(0, Math.round((h.x - sim.time * 0.5) * 2) + 400);
    (buckets[score] ??= []).push({ sim, parent, move });
    top = Math.max(top, score);
    best = Math.max(best, h.x);
  };
  push(root, null, {});
  for (let n = 0; n < limit; n++) {
    while (top >= 0 && !buckets[top]?.length) top--;
    if (top < 0) break;
    const node = buckets[top].pop();
    for (const move of MOVES) {
      const sim = cloneSim(node.sim);
      let bad = false;
      for (let i = 0; i < HOLD && !sim.won && !bad; i++) {
        step(sim, move);
        bad = sim.hero.hp < 3 || sim.deaths > 0;
      }
      if (bad) continue;
      if (sim.won) {
        const moves = [move];
        for (let p = node; p.parent; p = p.parent) moves.unshift(p.move);
        const inputs = Array(20).fill({}).concat(moves.flatMap((m) => Array(HOLD).fill(m)));
        return { ok: true, ticks: inputs.length, reachedX: goal, inputs };
      }
      push(sim, node, move);
    }
  }
  return { ok: false, ticks: 0, reachedX: Math.round(best), inputs: [] };
}
