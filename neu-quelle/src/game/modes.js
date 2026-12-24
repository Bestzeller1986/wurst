// The rules of the Battle Arena and of the High Score Challenge. Only the host runs them.
import { T } from './grid.js';
import { FOES } from '../data/foes.js';
import { CRATES, GUESTS, DUEL, HUNT } from '../data/modes.js';
import { newFoe } from './foes.js';

/** What a hit is worth between heroes. They have far less life than a boss, and guns that were made for bosses. */
export const FAIR = 0.36;
export const timeLeft = (world) => Math.max(0, (world.level.limit ?? 0) - world.tick);
/** Everybody starts the arena with the same weapons and without upgrades. Only what belongs to the figure stays. */
export const fairKit = (kit) => ({ ...kit, guns: ['pistole'], melee: 'schlaeger', toss: 'gurke', own: true, ups: {} });

/** Most knockouts first; of two with the same number, the one who went down less often. */
export const ranking = (world) => [...world.players].sort((a, b) => (world.level.versus ? b.frags - a.frags || a.lost - b.lost : b.points - a.points));
export const winners = (world) => { const list = ranking(world); return list.filter((p) => (world.level.versus ? p.frags === list[0].frags && p.lost === list[0].lost : p.points === list[0].points)); };

/** The place farthest away from everybody else. */
export function spawnPoint(world, p) {
  const { spawns } = world.level; if (!spawns) return world.checkpoint;
  let best = spawns[p.slot % spawns.length]; let most = -1;
  for (const s of spawns) { const d = Math.min(9999, ...world.players.filter((q) => q !== p && !q.dead).map((q) => Math.hypot(q.x - (s[0] + 0.5) * T, (q.y - s[1] * T) * 1.5))); if (d > most) { most = d; best = s; } }
  return { x: (best[0] + 0.5) * T, y: best[1] * T };
}

/** A hero hits a hero. */
export function duelHit(world, f, dmg, opt, dir) {
  if (f.safe > 0 || f.oven > 0 || world.outro || world.done) return null;
  f.hp -= Math.max(1, Math.round(dmg * FAIR * (Math.sqrt(f.hero.armor ?? 1))));
  if (opt.by && opt.by !== f.id) { f.lastBy = opt.by; f.lastAt = world.tick; }
  if (opt.slow || opt.stun) f.slow = Math.max(f.slow ?? 0, Math.min(90, opt.slow ?? opt.stun));
  if ((opt.push ?? 3) >= 4) { f.vx = (dir * Math.min(9, opt.push)) / Math.sqrt(f.hero.weight); f.vy = Math.min(f.vy, -(opt.up ?? 2)); f.hurt = 8; f.hits++; } else f.hurt = Math.max(f.hurt, 7);
  if (world.tick - (f.criedAt ?? -99) > 12) { f.criedAt = world.tick; world.emit('ouch', f.x, f.y - f.h / 2, { hero: f.hero.id, dmg }); }
  if (f.hp > 0) return null;
  f.hp = 0; f.dead = true; f.wait = 110; f.lost++; world.deaths++;
  world.emit('death', f.x, f.y - f.h / 2, { hero: f.hero.id });
  const by = world.players.find((p) => p.id === f.lastBy && world.tick - f.lastAt < 300); f.lastBy = null;
  if (by) { by.frags++; world.kills++; }
  world.emit('frag', f.x, f.y - f.h - 14, { by: by?.slot ?? null, who: f.slot });
  return null;
}

const finish = (world) => { if (world.outro) return; world.outro = 210; for (const s of world.shots) s.life = 0; for (const f of world.foes) f.dead = true; world.emit('timeup', 0, 0); };

/** Crates and hearts come back a while after somebody took them. */
function restock(world) {
  const { level } = world;
  world.pads ??= [...level.crates.map(([x, y], i) => ({ x, y, kind: 'gun', t: 180 + i * 90, every: 600 })), ...level.hearts.map(([x, y]) => ({ x, y, kind: 'heart', t: 600, every: 900 }))];
  for (const pad of world.pads) {
    if (pad.item && world.pickups.includes(pad.item)) continue;
    if (pad.item) { pad.item = null; pad.t = pad.every; }
    if (--pad.t > 0) continue;
    pad.item = { id: world.nextId++, kind: pad.kind, x: (pad.x + 0.5) * T, y: pad.y * T - 12, vx: 0, vy: 0, w: 16, h: 14, fixed: true, open: false, weapon: pad.kind === 'gun' ? CRATES[Math.floor(world.random() * CRATES.length)] : undefined };
    world.pickups.push(pad.item); world.emit('poof', pad.item.x, pad.item.y);
  }
}

export function updateMode(world) {
  const { level } = world; if (!level.mode || world.outro) return;
  restock(world);
  if (level.mode === 'duel') {
    if (world.players.some((p) => p.frags >= DUEL.goal) || timeLeft(world) === 0 || (world.crew > 1 && world.players.filter((p) => !p.away).length < 2)) finish(world);
    return;
  }
  if (timeLeft(world) === 0) { finish(world); return; }
  if (timeLeft(world) === HUNT.last) world.emit('double', 0, 0);
  if (world.tick % 420 === 200) {
    const free = level.gold.filter(([x, y]) => world.players.every((p) => Math.hypot(p.x - x * T, p.y - y * T) > 200) && !world.pickups.some((q) => q.kind === 'gold' && Math.abs(q.x - (x + 0.5) * T) < 5));
    if (free.length) { const [x, y] = free[Math.floor(world.random() * free.length)]; world.pickups.push({ id: world.nextId++, kind: 'gold', x: (x + 0.5) * T, y: y * T - 14, vx: 0, vy: 0, w: 16, h: 14, fixed: true, open: false }); }
  }
  if (world.tick % 24 || world.tick < 60) return;
  const sec = world.tick / 60; const most = Math.min(15, 3 + Math.floor(sec / 18) + (world.crew - 1) * 2);
  if (world.foes.length >= most) return;
  const pool = GUESTS.filter(([kind, from]) => sec >= from && (!FOES[kind].elite || !world.foes.some((f) => f.kind === kind)));
  const [kind] = pool[Math.floor(world.random() * pool.length)];
  // They arrive where nobody is standing, but not out of reach either.
  let x = 0; for (let i = 0; i < 12; i++) { x = (6 + world.random() * (world.grid.w - 12)) * T; const p = world.nearestPlayer(x, level.floor * T); if (!p || (Math.abs(p.x - x) > 190 && Math.abs(p.x - x) < 640)) break; }
  const f = world.toughen(newFoe(world.nextId++, kind, x, FOES[kind].fly ? level.floor * T - 150 : level.floor * T)); f.active = f.seen = true; f.stun = 25; world.foes.push(f); world.emit('poof', x, f.y - 20);
}
/** Points for a hero and for the team. */
export function reward(world, by, n) {
  const gain = Math.round(n * (world.level.mode === 'hunt' && timeLeft(world) <= HUNT.last ? 2 : 1)); world.score += gain;
  const p = by ? world.players.find((q) => q.id === by) : world.players.length === 1 ? world.players[0] : null; if (p) p.points += gain;
}
