// Bullets, bombs, flames and everything else that flies.
import { T } from './grid.js';

const TAU = Math.PI * 2;
const overlap = (s, b, r = s.r ?? 3) => s.x + r > b.x - b.w / 2 && s.x - r < b.x + b.w / 2 && s.y + r > b.y - b.h && s.y - r < b.y;

/** What rolls over the floor, and how far below its middle the floor is. */
const HOPS = { cube: 8.8 };
const ROLLS = { blade: 24, weed: 24, paper: 16 };
export function shoot(world, shot) {
  if (world.shots.length > 260) return null;
  const s = { id: world.nextId++, life: 90, r: 3, g: 0, t: 0, ...shot };
  world.shots.push(s);
  return s;
}

/** Hurts everything near. side: 'hero' hurts enemies, 'foe' hurts heroes; barrels hurt both. */
export function explode(world, x, y, radius, dmg, side, look = 'boom', by = null) {
  world.emit(look, x, y, { radius });
  world.shakeBy(Math.min(12, radius / 8));
  for (const f of world.targets(side === 'both' ? null : side, by)) {
    const cx = f.x;
    const cy = f.y - f.h / 2;
    const d = Math.max(0, Math.hypot(cx - x, cy - y) - Math.min(f.w, f.h) / 2);
    if (d > radius) continue;
    const k = 1 - (d / radius) * 0.55;
    const share = !f.isHero ? 1 : world.level.versus ? 0.9 : 0.4;
    world.damage(f, dmg * k * share, { x, push: 7 * k, up: 5 * k, by, blast: true });
  }
  const g = world.grid;
  for (let ty = Math.floor((y - radius * 0.7) / T); ty <= Math.floor((y + radius * 0.7) / T); ty++) {
    for (let tx = Math.floor((x - radius * 0.7) / T); tx <= Math.floor((x + radius * 0.7) / T); tx++) if (g.at(tx, ty) === 'X') world.breakWall(tx, ty);
  }
  if (world.guest) return;
  for (const b of world.barrels) if (!b.dead && Math.hypot(b.x - x, b.y - 14 - y) < radius + 12) b.fuse ??= 8;
}

function nearestFoe(world, x, y, range, by) {
  let best = null;
  let least = range;
  for (const f of world.targets('hero', by)) {
    const d = Math.hypot(f.x - x, f.y - f.h / 2 - y);
    if (d < least && world.grid.clear(x, y, f.x, f.y - f.h / 2)) { least = d; best = f; }
  }
  return best;
}

/** The hero pulls the trigger. */
export function fireGun(world, p, w, x, y, a) {
  const base = { side: 'hero', by: p.id, dmg: w.dmg, weapon: w.id };
  const spread = () => (world.random() - 0.5) * 2 * (w.spread + (p.hero.id === 'kalle' ? 0.05 : 0));
  const go = (speed, more) => { const b = a + spread(); return shoot(world, { ...base, x, y, vx: Math.cos(b) * speed, vy: Math.sin(b) * speed, ...more }); };
  if (w.kind === 'bullet') {
    for (let i = 0; i < (w.pellets ?? 1); i++) { const v = w.speed * (w.pellets ? 0.8 + world.random() * 0.35 : 1); go(v, { kind: 'bullet', life: Math.round(w.range / v), push: w.push ?? 2 }); }
  } else if (w.kind === 'mustard') go(w.speed, { kind: 'mustard', life: Math.round(w.range / w.speed) + 12, g: 0.13, r: 4, slow: w.slow, push: 1 });
  else if (w.kind === 'grenade') go(w.speed, { kind: 'potato', life: 85, g: 0.32, r: 5, radius: w.radius, bounce: true });
  else if (w.kind === 'rocket') go(w.speed, { kind: 'rocket', life: Math.round(w.range / w.speed), r: 6, radius: w.radius, accel: 1.05 });
  else if (w.kind === 'duck') go(w.speed, { kind: 'duck', life: 170, r: 7, radius: w.radius, homing: 0.085 });
  else if (w.kind === 'flame') go(w.speed * (0.8 + world.random() * 0.4), { kind: 'flame', life: Math.round(w.range / w.speed), r: 8, pierce: true, burn: w.burn, hitBy: new Set(), push: 0.3 });
  else if (w.kind === 'rail') {
    const dx = Math.cos(a); const dy = Math.sin(a);
    let d = 0;
    while (d < w.range && !world.grid.solidPx(x + dx * d, y + dy * d)) d += 6;
    for (const f of world.targets('hero', p.id)) {
      const along = (f.x - x) * dx + (f.y - f.h / 2 - y) * dy;
      const off = Math.abs((f.x - x) * dy - (f.y - f.h / 2 - y) * dx);
      if (along > 0 && along < d + 10 && off < Math.min(f.w, f.h) / 2 + 5) world.damage(f, w.dmg, { x, push: w.push, by: p.id, pierce: true });
    }
    for (const b of world.barrels) { const along = (b.x - x) * dx + (b.y - 14 - y) * dy; if (!b.dead && along > 0 && along < d && Math.abs((b.x - x) * dy - (b.y - 14 - y) * dx) < 16) b.fuse ??= 1; }
    world.emit('rail', x, y, { x2: x + dx * d, y2: y + dy * d });
  } else if (w.kind === 'arc') {
    const pts = [[x, y]];
    const done = new Set();
    let from = [x, y];
    for (let i = 0; i < 4; i++) {
      let best = null; let least = i ? 130 : w.range;
      for (const f of world.targets('hero', p.id)) {
        if (done.has(f.id)) continue;
        const tx = f.x - from[0]; const ty = f.y - f.h / 2 - from[1]; const dist = Math.hypot(tx, ty);
        const turn = Math.abs(Math.atan2(Math.sin(Math.atan2(ty, tx) - a), Math.cos(Math.atan2(ty, tx) - a)));
        if (dist < least && (i || turn < 0.75) && world.grid.clear(from[0], from[1], f.x, f.y - f.h / 2)) { least = dist; best = f; }
      }
      if (!best) break;
      done.add(best.id);
      from = [best.x, best.y - best.h / 2];
      pts.push(from);
      world.damage(best, w.dmg * (1 - i * 0.15), { x, push: 1, by: p.id, stun: 14, pierce: true });
    }
    if (pts.length === 1) pts.push([x + Math.cos(a) * w.range * 0.55, y + Math.sin(a) * w.range * 0.55]);
    world.emit('arc', x, y, { pts });
  }
}

export function updateShots(world) {
  for (const s of world.shots) {
    // Slow motion slows everything that is not the heroes'.
    if (s.side === 'foe' && world.slowmo > 0 && world.tick % 3) continue;
    if (s.side === 'foe' && world.ease.slow && world.tick % world.ease.slow === 0) continue;
    s.t++;
    if (--s.life <= 0) { finish(world, s, false); continue; }
    if (s.homing) {
      const f = nearestFoe(world, s.x, s.y, 380, s.by);
      if (f) {
        const want = Math.atan2(f.y - f.h / 2 - s.y, f.x - s.x);
        const now = Math.atan2(s.vy, s.vx);
        const turn = Math.atan2(Math.sin(want - now), Math.cos(want - now));
        const v = Math.min(7.5, Math.hypot(s.vx, s.vy) + 0.06);
        const b = now + Math.max(-s.homing, Math.min(s.homing, turn));
        s.vx = Math.cos(b) * v; s.vy = Math.sin(b) * v;
      }
    }
    if (s.accel && Math.hypot(s.vx, s.vy) < 14) { s.vx *= s.accel; s.vy *= s.accel; }
    if (s.kind === 'flame') { s.vx *= 0.96; s.vy = s.vy * 0.96 - 0.05; s.r += 0.35; }
    s.vy += s.g;
    if (s.back) s.vx += s.back;
    const n = Math.max(1, Math.ceil(Math.hypot(s.vx, s.vy) / 7));
    for (let i = 0; i < n && s.life > 0; i++) {
      const px = s.x; const py = s.y;
      s.x += s.vx / n; s.y += s.vy / n;
      if (s.kind === 'wave' || ROLLS[s.kind]) {
        const floor = world.grid.solidPx(s.x, s.y + (ROLLS[s.kind] ?? 4));
        if (!floor || world.grid.solidPx(s.x, s.y - 8)) { s.life = 0; break; }
      } else if (HOPS[s.kind] && s.vy > 0 && world.grid.solidPx(s.x, s.y + s.r)) { s.y = Math.floor((s.y + s.r) / T) * T - s.r; s.vy = -HOPS[s.kind]; if (!world.guest) world.emit('dust', s.x, s.y + s.r); if (hitThings(world, s)) break; break;
      } else if (!s.ghost && world.grid.solidPx(s.x, s.y)) {
        const tx = Math.floor(s.x / T); const ty = Math.floor(s.y / T);
        if (s.bounce && s.t < 80) {
          if (world.grid.solidPx(px, s.y)) { s.vy *= -0.5; s.vx *= 0.75; if (Math.abs(s.vy) < 1) s.vy = 0; } else s.vx *= -0.5;
          s.x = px; s.y = py;
          break;
        }
        if (world.grid.at(tx, ty) === 'X' && s.side === 'hero') world.hitWall(tx, ty, s.dmg);
        s.x = px; s.y = py;
        if (s.kind === 'flame') { s.vx *= 0.3; s.vy *= 0.3; break; }
        finish(world, s, true);
        break;
      }
      if (hitThings(world, s)) break;
    }
  }
  world.shots = world.shots.filter((s) => s.life > 0);
}

function hitThings(world, s) {
  if (s.side === 'hero') {
    for (const b of world.barrels) if (!b.dead && overlap(s, { x: b.x, y: b.y, w: 22, h: 30 })) { b.fuse ??= s.kind === 'flame' ? 20 : 1; if (!s.pierce) { finish(world, s, true); return true; } }
  }
  for (const f of world.targets(s.side, s.by)) {
    if (!overlap(s, f)) continue;
    if (s.pierce) { if (s.hitBy?.has(f.id)) continue; s.hitBy?.add(f.id); }
    if (f.isHero) {
      if (f.oven > 0) { s.side = 'hero'; s.by = f.id; s.vx *= -1.3; s.vy *= -1; s.dmg *= 3; s.life = Math.max(s.life, 60); world.emit('clang', s.x, s.y); return true; }
      if (f.safe > 0) continue;
      if (!world.level.versus) world.damage(f, s.direct ?? s.dmg, { x: s.x - s.vx, push: 3 }); else if (!s.radius) world.damage(f, s.dmg, { x: s.x - s.vx * 4, push: s.push ?? 2, by: s.by, slow: s.slow });
    } else if (!s.radius) {
      const blocked = world.damage(f, s.dmg, { x: s.x - s.vx * 4, push: s.push, by: s.by, slow: s.slow, burn: s.burn, shot: true });
      if (blocked === 'blocked') { s.life = 0; world.emit('clang', s.x, s.y); return true; }
    }
    if (!s.pierce) { finish(world, s, true, f); return true; }
  }
  return false;
}

function finish(world, s, hit, target = null) {
  s.life = 0;
  if (s.radius) explode(world, s.x, s.y, s.radius, s.dmg, s.side, s.kind === 'duck' ? 'quack' : s.kind === 'cabbage' ? 'purple' : s.kind === 'floret' ? 'veg' : s.kind === 'pumpkin' ? 'mash' : 'boom', s.by);
  else if (hit) world.emit(s.kind === 'mustard' ? 'splat' : s.kind === 'acid' ? 'acidsplat' : s.kind === 'coffee' ? 'coffee' : 'spark', s.x, s.y, { a: Math.atan2(-s.vy, -s.vx), flesh: !!target });
}

export const ring = (world, x, y, n, speed, more) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU; shoot(world, { x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, ...more }); } };
