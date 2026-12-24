import { T, move, blocked } from './grid.js';
import { HEROES } from '../data/heroes.js';
import { tuned, WEAPONS } from '../data/weapons.js';
import { fireGun, throwIt, feed, explode, ring, shoot } from './shots.js';
import { gustAt, BALL } from './world.js';
import { shoulderOf, muzzle } from './hold.js';
import { spawnPoint } from './modes.js';

const GRAVITY = 0.62;
export const FUEL = 600; // ten seconds of flight

/** loadout: {guns: [ids], melee: id, ups: {weapon: {dmg, mag, ...}}} */
export function newPlayer(world, heroId, loadout, slot) {
  const hero = { id: heroId, ...HEROES[heroId] };
  const guns = [...loadout.guns];
  // The sausage never leaves without mustard. The others have to earn their own weapon first; it takes the last place.
  if (hero.signature && !guns.includes(hero.signature)) { if (heroId === 'sausage') guns.unshift(hero.signature); else if (loadout.own) guns.push(hero.signature); }
  const spot = world.level.spawns?.[slot % world.level.spawns.length]; const at = spot ? { x: (spot[0] + 0.5) * T - slot * 18, y: spot[1] * T } : world.checkpoint;
  return {
    isHero: true, id: world.nextId++, slot, hero, x: at.x + slot * 18, y: at.y, vx: 0, vy: 0, w: hero.w, h: hero.h, face: 1, ground: false, wall: 0,
    hp: hero.hp, maxHp: hero.hp, safe: 60, hurt: 0, dead: false, wait: 0, warp: 0, hits: 0, name: loadout.name ?? '',
    guns, gun: 0, melee: loadout.melee ?? 'faust', ups: loadout.ups ?? {}, ammo: {}, cool: 0, reload: 0, kick: 0, spin: 0,
    swing: 0, swingLen: 1, swingHit: null, aim: 0, jumps: 0, coyote: 0, buffer: 0, held: {}, fuel: FUEL, flying: false,
    slide: 0, slideCool: 0, special: 0, specialCool: 0, oven: 0, dash: 0, stride: 0, kit: [...guns], toss: loadout.toss ?? 'gurke', bombs: 1, bombTime: 0, throwing: 0, slow: 0, frags: 0, lost: 0, points: 0, home: { x: at.x, y: at.y },
  };
}

export function respawn(world, p) {
  const at = spawnPoint(world, p); p.dead = false; p.hp = p.maxHp; p.x = at.x + (world.level.spawns ? 0 : p.slot * 18); p.y = at.y; p.slow = 0;
  if (world.level.versus) { p.guns = [...p.kit]; p.gun = 0; p.ammo = {}; p.bombs = 1; p.bombTime = 0; }
  p.vx = p.vy = 0; p.safe = 110; p.reload = 0; p.fuel = FUEL; p.special = p.dash = p.oven = p.slide = 0; p.shell = null; p.h = p.hero.h;
  p.home = { x: p.x, y: p.y };
  for (const s of world.shots) if (s.side === 'foe') s.life = 0;
  world.emit('poof', p.x, p.y - 24);
}

export const gunOf = (p) => tuned(p.guns[p.gun], p.ups[p.guns[p.gun]]);
export const meleeOf = (p) => tuned(p.melee, p.ups[p.melee]);
export const tossOf = (p) => tuned(p.toss, p.ups[p.toss]);
export const maxBombs = (p) => WEAPONS[p.toss].uses + 1;
/** Ticks until the next thing to throw is ready. */
export const REFILL = 540;
export const ammoOf = (p) => p.ammo[p.guns[p.gun]] ?? gunOf(p).mag;

function aimAngle(world, p, input) {
  if (input.aim !== undefined && input.aim !== null) { p.face = Math.cos(input.aim) >= 0 ? 1 : -1; return input.aim; }
  const up = input.y < -0.45; const down = input.y > 0.45;
  const side = Math.abs(input.x ?? 0) > 0.3;
  let a = 0;
  if (up) a = side ? -Math.PI / 4 : -Math.PI / 2;
  else if (down && !p.ground) a = side ? Math.PI / 4 : Math.PI / 2;
  if (p.face < 0) a = Math.PI - a;
  if (!input.auto) return a;
  // On touch screens the gun helps a little with finding the target.
  const [sx, sy] = shoulderOf(p);
  let best = null; let least = 1;
  for (const f of world.targets('hero', p.id)) {
    const dx = f.x - sx; const dy = f.y - f.h / 2 - sy; const d = Math.hypot(dx, dy);
    const turn = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - a), Math.cos(Math.atan2(dy, dx) - a)));
    if (d > 420 || turn > world.ease.aim || !world.grid.clear(sx, sy, f.x, f.y - f.h / 2)) continue;
    const cost = turn * 0.6 + d / 900;
    if (cost < least) { least = cost; best = Math.atan2(dy, dx); }
  }
  return best ?? a;
}

/** Whoever climbs into a cannon is a passenger until the next floor. Returns true while that lasts. */
function ride(world, p) {
  if (!p.shell) {
    if (p.reloadShell > 0) { p.reloadShell--; return false; }
    const c = world.cannons.find((q) => Math.abs(p.x - q.x) < 17 && p.y > q.y - 26 && p.y <= q.y + 3 && p.vy >= 0); if (!c) return false;
    p.shell = { c, t: -30 }; p.slide = p.dash = 0; p.h = p.hero.h; p.flying = false; world.emit('loaded', p.x, p.y);
  }
  const { shell } = p; const { c } = shell; p.safe = Math.max(p.safe, 3); shell.t++;
  if (shell.t < 0) { p.x = c.x; p.y = c.y; p.vx = p.vy = 0; p.ground = true; return true; }
  if (shell.t === 0) { p.vy = c.vy; c.t = 16; world.shakeBy(8); world.emit('cannon', c.x, c.y - 40); p.face = Math.sign(c.vx) || 1; }
  p.vx = c.vx; p.vy += BALL; p.rising = false; if (world.tick % 3 === 0) world.emit('trail', p.x, p.y - 26);
  move(world.grid, p, world.movers);
  if ((shell.t > 1 && p.ground) || p.wall || shell.t > 260) { p.shell = null; p.reloadShell = 50; p.jumps = 0; p.vx *= 0.3; if (p.ground) world.emit('land', p.x, p.y, { hard: true }); }
  return true;
}

export function updatePlayer(world, p, input) {
  const hero = p.hero;
  const pressed = (key) => input[key] && !p.held[key];
  const jump = pressed('jump'); const swap = pressed('swap'); const special = pressed('special'); const melee = pressed('melee'); const toss = pressed('toss');
  for (const key of ['safe', 'hurt', 'cool', 'specialCool', 'slideCool', 'coyote', 'buffer', 'oven', 'slow']) if (p[key] > 0) p[key]--;
  p.kick *= 0.8;
  p.held = { jump: input.jump, swap: input.swap, special: input.special, melee: input.melee, toss: input.toss };
  if (p.throwing > 0) p.throwing--;
  if (p.bombs < maxBombs(p) && ++p.bombTime >= REFILL) { p.bombs++; p.bombTime = 0; world.emit('refill', p.x, p.y); }
  const x = Math.abs(input.x ?? 0) > 0.25 ? Math.sign(input.x) * Math.min(1, Math.abs(input.x) * 1.2) : 0;
  const down = (input.y ?? 0) > 0.55;

  if (x && !p.slide && !p.dash && p.hurt < 8) p.face = Math.sign(x);
  p.aim = aimAngle(world, p, input);

  if (world.cannons.length && ride(world, p)) { useWeapons(world, p, input, melee, swap, toss); return; }

  // Running and sliding.
  if (p.slide > 0) {
    p.vx = p.slideDir * (4.6 + p.slide * 0.1);
    if (--p.slide === 0) { if (blocked(world.grid, p.x, p.y, p.w, hero.h)) p.slide = 1; else { p.h = hero.h; p.slideCool = 16; } }
  } else if (p.dash <= 0) {
    if (down && p.ground && Math.abs(p.vx) > 1.6 && !p.slideCool) {
      p.slide = 24; p.slideDir = Math.sign(p.vx); p.h = 26; p.safe = Math.max(p.safe, 18); world.emit('slide', p.x, p.y, { dir: p.slideDir });
    }
    const top = hero.speed * (p.special > 0 && hero.id === 'sausage' ? 1.25 : 1) * (p.slow > 0 ? 0.6 : 1);
    const want = p.hurt > 8 ? p.vx : x * top;
    const icy = p.ground && !p.on && world.grid.at(Math.floor(p.x / T), Math.floor((p.y + 4) / T)) === 'I';
    const change = icy ? 0.14 : p.ground ? 0.6 : 0.42;
    p.vx += Math.max(-change, Math.min(change, want - p.vx));
  }

  // Jumping: a little late or early still counts.
  if (p.ground) { p.coyote = 6; p.jumps = 0; }
  if (jump) p.buffer = 7;
  let drop = false;
  if (p.buffer > 0 && p.dash <= 0) {
    if (down && p.ground && p.plank) { drop = true; p.buffer = 0; p.y += 2; p.coyote = 0; } else {
      const extra = hero.tripleJump ? 2 : hero.doubleJump ? 1 : 0;
      const first = p.coyote > 0;
      if (first || p.jumps < extra) {
        if (!first) p.jumps++;
        p.vy = -hero.jump * (first ? 1 : 0.88); p.buffer = p.coyote = 0; p.rising = true;
        if (p.slide > 0 && !blocked(world.grid, p.x, p.y, p.w, hero.h)) { p.slide = 0; p.h = hero.h; }
        if (p.on) p.vx += p.on.vx;
        world.emit(first ? 'jump' : 'airjump', p.x, p.y, { hero: hero.id });
      }
    }
  }
  if (p.rising && (!input.jump || p.vy >= 0)) { if (p.vy < -4) p.vy = -4; p.rising = false; }
  p.vy = Math.min(13, p.vy + GRAVITY);
  // Slime holds on to you, but you can always jump out of it.
  p.sticky = world.inSlime(p);
  if (p.sticky) { p.vy = p.vy > 0 ? Math.min(p.vy, 1.5) : p.vy; p.vx *= 0.86; p.coyote = Math.max(p.coyote, 2); if (world.tick % 9 === 0) world.emit('blub', p.x, p.y - 10); }

  if (world.winds.length && world.inWind(p) && !down) { p.vy = Math.max(p.vy - 1.35, Math.min(p.vy, -6)); p.jumps = 0; if (p.vy < 0) p.rising = false; }

  // The sausage flies for as long as jump is held and the tank lasts.
  p.flying = false;
  if (hero.id === 'sausage') {
    if (p.ground) p.fuel = Math.min(FUEL, p.fuel + 2);
    else if (input.jump && !p.rising && p.fuel > 0) {
      p.flying = true; p.fuel--;
      const lift = (input.y ?? 0) < -0.4 ? -2.6 : down ? 2.2 : -0.7;
      p.vy += Math.max(-1.1, Math.min(0.5, lift - p.vy)) - GRAVITY * 0.2;
      if (world.tick % 5 === 0) world.emit('flap', p.x, p.y);
    }
  }

  // The meat grinder breathes in: run, or be dinner.
  const wolf = world.boss;
  if (wolf?.awake && wolf.state === 'suck' && wolf.t < 130 && !p.dead) { const step = Math.sign(wolf.x - p.x) * 1.3; if (Math.abs(wolf.x - p.x) < 460 && Math.abs(wolf.x - p.x) > 20 && !blocked(world.grid, p.x + step, p.y, p.w, p.h)) p.x += step; }

  // A sandstorm shoves everyone who stands in it.
  for (const q of world.gusts) if (!p.dead && p.x > q.x && p.x < q.x + q.w && p.y < q.y + 12) { const step = q.way * gustAt(q, world.tick) * 0.95; if (step && !blocked(world.grid, p.x + step, p.y, p.w, p.h)) p.x += step; }

  // Specials that move the hero.
  if (p.dash > 0) {
    p.dash--;
    p.safe = Math.max(p.safe, 2);
    const v = hero.id === 'bruce' ? 13 : 8.5;
    p.vx = p.face * v; if (hero.id === 'bruce') p.vy = 0;
    for (const f of world.targets('hero', p.id)) {
      if (p.dashHit.has(f.id) || Math.abs(f.x - p.x) > f.w / 2 + 26 || f.y < p.y - 66 || f.y - f.h > p.y) continue;
      p.dashHit.add(f.id);
      world.damage(f, hero.id === 'bruce' ? 70 : 85, { x: p.x - p.face * 20, push: 9, up: 5, by: p.id, blast: true });
      world.freeze = 4; world.shakeBy(7); world.emit('smash', f.x, f.y - f.h / 2);
    }
    for (let k = 0; k < 3; k++) { const tx = Math.floor((p.x + p.face * (p.w / 2 + 6)) / T); const ty = Math.floor((p.y - 4 - k * 22) / T); if (world.grid.at(tx, ty) === 'X') world.breakWall(tx, ty); }
    if (world.tick % 2 === 0) world.emit('ghost', p.x, p.y, { id: p.id });
  }

  if (p.on) { if (!p.on.belt || !blocked(world.grid, p.x + p.on.vx, p.y, p.w, p.h)) p.x += p.on.vx; if (!blocked(world.grid, p.x, p.y + p.on.vy, p.w, p.h)) p.y += p.on.vy; }
  const fell = p.vy; const was = p.ground;
  p.plank = false;
  move(world.grid, p, world.movers, drop);
  if (p.ground && !was && fell > 5) world.emit('land', p.x, p.y, { hard: fell > 11 });
  for (const b of world.bounces) if (fell > 0.5 && Math.abs(p.x - b.x) < 24 && p.y > b.y - 24 && p.y <= b.y + 2) { p.y = b.y - 24; p.vy = -17.2; p.rising = false; p.ground = false; p.jumps = 0; b.t = 14; world.emit('bounce', b.x, b.y - 20); }
  if (world.level.mode && p.y < 4 * T) { p.y = 4 * T; p.vy = Math.max(0, p.vy); } // the sky ends somewhere
  if (p.dash > 0 && p.wall) { p.dash = 0; world.shakeBy(6); world.emit('smash', p.x + p.wall * 14, p.y - 24); }
  if (p.ground && (!p.on || p.on.belt) && !p.plank && world.tick % 20 === 0 && world.grid.solidPx(p.x - 12, p.y + 4) && world.grid.solidPx(p.x + 12, p.y + 4)) p.home = { x: p.x, y: p.y };
  if (p.ground) { const before = p.stride; p.stride += Math.abs(p.vx) * 0.052; if (Math.floor(before / 4) !== Math.floor(p.stride / 4) && Math.abs(p.vx) > 1) world.emit('step', p.x, p.y); }

  useWeapons(world, p, input, melee, swap, toss);
  if (special && p.specialCool <= 0) startSpecial(world, p);
  if (p.special > 0) runSpecial(world, p);

  // Spines sting everyone who comes too close.
  if (hero.thorns && world.tick % 25 === 0) for (const f of world.targets('hero', p.id)) if (Math.abs(f.x - p.x) < f.w / 2 + 20 && Math.abs(f.y - p.y) < 40) { world.damage(f, hero.thorns, { x: p.x, push: 3, by: p.id, pierce: true }); world.emit('spark', f.x, f.y - f.h / 2, { a: 0 }); }
}

function useWeapons(world, p, input, melee, swap, toss) {
  if (toss && p.bombs > 0 && p.throwing <= 0) {
    p.bombs--; p.throwing = 18; const [x, y] = shoulderOf(p); const front = world.grid.solidPx(x + p.face * 12, y - 6) ? 0 : 12;
    throwIt(world, p, tossOf(p), x + p.face * front, y - 6, p.aim); world.emit('lob', x, y, { weapon: p.toss });
  }
  if (swap && p.guns.length > 1) { p.gun = (p.gun + 1) % p.guns.length; p.reload = 0; p.cool = Math.max(p.cool, 8); world.emit('swap', p.x, p.y, { id: p.id }); }
  if (input.pick !== undefined && input.pick !== null && p.guns[input.pick] && input.pick !== p.gun) { p.gun = input.pick; p.reload = 0; world.emit('swap', p.x, p.y, { id: p.id }); }
  const g = gunOf(p);
  let ammo = ammoOf(p);
  if (p.reload > 0) {
    if (--p.reload <= 0) { ammo = g.mag; p.ammo[g.id] = ammo; world.emit('loaded', p.x, p.y); }
  } else if ((input.reload && ammo < g.mag) || ammo <= 0) { p.reload = p.reloadLen = Math.round(g.reload * (p.hero.reload ?? 1)); world.emit('reload', p.x, p.y); }

  const blade = meleeOf(p);
  // One button is enough: whoever stands right in front gets the melee weapon.
  const close = input.auto && input.fire && p.swing <= 0 && world.targets('hero', p.id).some((f) => !f.def?.fly && (f.x - p.x) * p.face > -8 && Math.abs(f.x - p.x) < f.w / 2 + blade.range * 0.62 && Math.abs(f.y - p.y) < 34);
  if ((melee || (blade.saw && input.melee) || close) && p.swing <= 0 && p.cool <= 4) {
    p.swing = p.swingLen = blade.rate; p.swingHit = new Set(); p.swingAim = p.aim;
    world.emit(blade.saw ? 'saw' : 'swing', p.x, p.y, { weapon: blade.id });
  }
  if (p.swing > 0) {
    p.swing--;
    const at = 1 - p.swing / p.swingLen;
    if (blade.saw || (at > 0.2 && at < 0.65)) strike(world, p, blade);
    return;
  }
  if (input.fire && p.cool <= 0 && p.reload <= 0 && ammo > 0 && !p.slide) {
    const [x, y] = muzzle(p, g.id, p.aim);
    const [sx, sy] = shoulderOf(p);
    // A barrel stuck in a wall shoots from the shoulder instead.
    // The same goes for an enemy who stands closer than the barrel is long.
    const close = world.targets('hero', p.id).some((f) => [0.15, 0.5, 0.85].some((k) => { const px = sx + (x - sx) * k; const py = sy + (y - sy) * k; return Math.abs(px - f.x) < f.w / 2 + 3 && py > f.y - f.h - 3 && py < f.y + 3; }));
    const free = !close && world.grid.clear(sx, sy, x, y) && !world.grid.solidPx(x, y);
    fireGun(world, p, g, free ? x : sx - Math.cos(p.aim) * (close ? 8 : 0), free ? y : sy, p.aim);
    p.ammo[g.id] = ammo - 1;
    p.cool = g.rate; p.kick = Math.min(9, p.kick + g.kick); p.spin++;
    if (!p.ground || g.kick > 4) p.vx -= Math.cos(p.aim) * g.kick * 0.16;
    if (!p.ground && Math.sin(p.aim) > 0.7) p.vy = Math.min(p.vy, 0.6 - g.kick * 0.25);
    world.shakeBy(g.kick * 0.55);
    world.emit('shot', x, y, { weapon: g.id, a: p.aim });
  }
}

function strike(world, p, blade) {
  const [sx, sy] = shoulderOf(p);
  const reach = blade.range + 6;
  const ax = Math.cos(p.swingAim); const ay = Math.sin(p.swingAim);
  for (const f of world.targets('hero', p.id)) {
    if (p.swingHit.has(f.id)) continue;
    const cx = Math.max(f.x - f.w / 2, Math.min(f.x + f.w / 2, sx)); const cy = Math.max(f.y - f.h, Math.min(f.y, sy));
    const dx = cx - sx; const dy = cy - sy; const d = Math.hypot(dx, dy);
    if (d > reach || (d > 14 && (dx * ax + dy * ay) / d < 0.2)) continue;
    p.swingHit.add(f.id);
    const res = world.damage(f, blade.dmg * p.hero.melee, { x: p.x, push: blade.push, up: blade.saw ? 0 : 2.5, by: p.id, stun: (blade.stun ?? 0) + (blade.id === 'faust' ? 22 * blade.fxl : 0) || undefined, blast: blade.id === 'hammer' });
    if (res === 'blocked') { world.emit('clang', cx, cy); p.vx -= p.face * 3; continue; }
    world.emit('smash', cx, cy - 4, { light: blade.saw });
    if (blade.id === 'saege' && blade.fxl) feed(world, p.id, 0.35 * blade.fxl);
    if (blade.id === 'elektro' && blade.fxl) { const near = world.targets('hero', p.id).filter((q) => q !== f && !p.swingHit.has(q.id) && Math.hypot(q.x - f.x, q.y - f.y) < 130).slice(0, blade.fxl); for (const q of near) { p.swingHit.add(q.id); world.damage(q, blade.dmg * 0.7, { x: f.x, push: 2, by: p.id, stun: blade.stun, pierce: true }); world.emit('arc', cx, cy, { pts: [[cx, cy], [q.x, q.y - q.h / 2]] }); } }
    if (blade.id === 'hammer' && blade.fxl && !p.swingHit.has('quake')) { p.swingHit.add('quake'); const wide = 70 + 40 * blade.fxl; world.emit('quake', f.x, p.y); for (const q of world.targets('hero', p.id)) if (!p.swingHit.has(q.id) && Math.abs(q.x - f.x) < wide && Math.abs(q.y - p.y) < 40) { p.swingHit.add(q.id); world.damage(q, blade.dmg * 0.4, { x: p.x, push: 2, up: 6, by: p.id, blast: true }); } }
    if (!blade.saw) { world.freeze = Math.max(world.freeze, blade.dmg > 50 ? 6 : 3); world.shakeBy(blade.shake ?? 4); }
  }
  for (const b of world.barrels) if (!b.dead && Math.abs(b.x - sx) < reach && Math.abs(b.y - 14 - sy) < 40 && (b.x - sx) * ax > -10) b.fuse ??= 14;
  if (!p.swingHit.has('wall')) for (let d = 10; d <= reach; d += 12) {
    const tx = Math.floor((sx + ax * d) / T); const ty = Math.floor((sy + ay * d) / T);
    if (world.grid.at(tx, ty) === 'X') { world.hitWall(tx, ty, blade.dmg * p.hero.melee); p.swingHit.add('wall'); break; }
  }
  if (blade.deflect) for (const s of world.shots) if ((s.side === 'foe' || (world.level.versus && s.by !== p.id)) && Math.hypot(s.x - sx, s.y - sy) < reach + 12) { s.side = 'hero'; s.by = p.id; const v = Math.hypot(s.vx, s.vy) * 1.5 + 2; s.vx = ax * v; s.vy = ay * v; s.g = 0; s.dmg *= 3; s.life = 90; world.emit('clang', s.x, s.y); }
}

function startSpecial(world, p) {
  const id = p.hero.id;
  p.specialCool = Math.round(p.hero.cooldown * 60);
  world.emit('special', p.x, p.y - p.h / 2, { hero: id });
  if (id === 'sausage') { p.special = 170; p.safe = Math.max(p.safe, 40); }
  if (id === 'bruce') { p.dash = 15; p.dashHit = new Set(); }
  if (id === 'bob') { p.dash = 46; p.dashHit = new Set(); }
  if (id === 'manni') { p.vy = -8; p.special = 200; p.slam = true; }
  if (id === 'nick') { if (world.level.versus) { for (const q of world.targets('hero', p.id)) q.slow = 180; } else world.slowmo = 180; }
  if (id === 'schraube') { world.turrets.push({ id: world.nextId++, x: p.x + p.face * 22, y: p.y - 10, vx: p.face * 2, vy: -4, w: 18, h: 22, life: 600, cool: 25, face: p.face, by: p.id }); }
  if (id === 'nebel') {
    explode(world, p.x, p.y - 26, 60, 40, 'hero', 'shadow', p.id);
    let to = p.x;
    for (let d = 8; d <= 170; d += 8) if (!blocked(world.grid, p.x + p.face * d, p.y - 1, p.w, p.h)) to = p.x + p.face * d;
    p.x = to; p.vy = -2; p.safe = Math.max(p.safe, 35);
    explode(world, p.x, p.y - 26, 78, 65, 'hero', 'shadow', p.id);
  }
  if (id === 'kalle') { p.special = 18; ring(world, p.x, p.y - 28, 24, 10, { kind: 'needle', side: 'hero', by: p.id, dmg: 24, life: 34, push: 4 }); world.shakeBy(6); }
  if (id === 'uschi') { p.oven = p.special = 240; }
}

function runSpecial(world, p) {
  p.special--;
  if (p.hero.id === 'sausage') {
    const a = p.special * 0.55;
    if (p.special % 2 === 0) for (const k of [0, Math.PI]) shoot(world, { kind: 'mustard', side: 'hero', by: p.id, dmg: 13, x: p.x + Math.cos(a + k) * 14, y: p.y - 26 + Math.sin(a + k) * 10, vx: Math.cos(a + k) * 9, vy: Math.sin(a + k) * 7, g: 0.14, r: 5, life: 46, slow: 120, push: 2 });
    if (p.special % 8 === 0) world.emit('whirl', p.x, p.y - 26);
  }
  if (p.hero.id === 'manni' && p.slam) {
    p.vy += 0.5;
    if (p.ground && p.special < 192) {
      p.slam = false; p.special = 0;
      world.shakeBy(14); world.freeze = 5; world.emit('quake', p.x, p.y);
      for (const f of world.targets('hero', p.id)) if (Math.abs(f.x - p.x) < 210 && Math.abs(f.y - p.y) < 70) world.damage(f, 75, { x: p.x, push: 4, up: 9, stun: 80, by: p.id, blast: true });
    }
  }
}
