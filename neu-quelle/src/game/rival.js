// Computer opponents for the Battle Arena, for whoever has nobody to play with. They only press the same buttons as a person.
import { HEROES, HERO_IDS } from '../data/heroes.js';
import { fairKit } from './modes.js';

/** late: ticks until they notice something, off: how badly they aim, fire: share of the time they shoot. */
const SKILL = { leicht: { late: 34, off: 0.34, fire: 0.3 }, normal: { late: 20, off: 0.17, fire: 0.5 }, schwer: { late: 9, off: 0.07, fire: 0.8 } };

export function addRivals(world, ease, n = 3) {
  const free = HERO_IDS.filter((id) => !world.players.some((p) => p.hero.id === id));
  for (let i = 0; i < n; i++) { const [id] = free.splice(Math.floor(world.random() * free.length), 1); world.addPlayer(id, { ...fairKit({}), name: HEROES[id].name }, world.players.length).brain = makeBrain(SKILL[ease] ?? SKILL.leicht); }
}

export function makeBrain(skill) {
  let goal = null; let off = 0; let shoot = false; let walk = 0; let press = 0; let drop = 0; let bored = 0; let swap = 0; let toss = 0;
  return (world, p) => {
    const out = { x: 0, y: 0, jump: false, fire: false, melee: false, special: false, swap: false, aim: null };
    const n = world.tick + p.slot * 7;
    if (n % skill.late === 0) {
      goal = null; let least = 1e9;
      for (const q of world.players) if (q !== p && !q.dead && !(q.safe > 30)) { const d = Math.hypot(q.x - p.x, (q.y - p.y) * 1.6); if (d < least) { least = d; goal = q; } }
      if (p.guns.length === p.kit.length && p.guns.length > 1 && world.random() < 0.08) swap = 3; toss = p.bombs > 0 && world.random() < skill.fire * 0.12 ? 3 : 0;
      off = (world.random() - 0.5) * 2 * skill.off; shoot = world.random() < skill.fire;
      // A crate or a heart nearby is more interesting than a fight.
      const want = world.pickups.filter((q) => (q.kind === 'gun' && p.guns.length === p.kit.length) || (q.kind === 'heart' && p.hp < p.maxHp * 0.6)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
      if (want && Math.hypot(want.x - p.x, want.y - p.y) < 420) walk = want; else walk = goal;
      if (world.random() < 0.12) press = 16;
    }
    if (!walk || walk.dead) return out;
    const dx = walk.x - p.x; const dy = walk.y - p.y; const near = walk === goal ? ({ nudel: 90, hack: 80, foen: 90 }[p.guns[p.gun]] ?? 130) : 6;
    if (Math.abs(dx) > near) out.x = Math.sign(dx); else if (walk === goal && Math.abs(dx) < 60 && p.guns.length > p.kit.length) out.x = -Math.sign(dx) || 1;
    // Up through the planks, down through the planks.
    if (p.ground && press <= 0) {
      if (dy < -40 && (Math.abs(dx) < 260 || n % 90 === 0)) press = 26;
      else if (dy > 40 && p.plank && Math.abs(dx) < 200) drop = 6;
      else if (p.wall) press = 26;
    }
    // Standing below something unreachable is no plan: look for another way up.
    if (dy < -40 && Math.abs(dx) < 30) bored++; else if (bored > 0) bored -= 0.5;
    if (bored > 90) { out.x = n % 240 < 120 ? 1 : -1; if (bored++ > 170) bored = 0; }
    if (drop > 0) { drop--; out.x = 0; out.y = 1; out.jump = drop < 5; } else if (press > 0) { press--; out.jump = press > 1; }
    if (swap > 0) out.swap = --swap > 0;
    if (toss > 0 && goal && Math.abs(dy) < 90 && Math.abs(dx) > 90 && Math.abs(dx) < 300) out.toss = --toss > 0;
    if (goal && !goal.dead) {
      const gx = goal.x - p.x; const gy = goal.y - goal.h / 2 - (p.y - p.h * 0.6); const d = Math.hypot(gx, gy);
      if (d < 460 && world.grid.clear(p.x, p.y - p.h * 0.6, goal.x, goal.y - goal.h / 2)) { out.aim = Math.atan2(gy, gx) + off; out.fire = shoot && d > 44; out.melee = d < 54 && n % 26 === 0; out.special = d < 170 && shoot && p.specialCool <= 0; }
    }
    return out;
  };
}
