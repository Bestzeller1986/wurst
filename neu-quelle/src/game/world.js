// One running level: everything that lives, moves and explodes. Knows nothing about drawing or the browser,
// so the same code can later run on the host of a multiplayer room.
import { T, move } from './grid.js';
import { LEVELS } from '../data/levels.js';
import { wave, toughness, prize } from '../data/horde.js';
import { GIFTS } from '../data/rush.js';
import { EASE } from '../data/ease.js';
import { FOES } from '../data/foes.js';
import { updateShots, explode } from './shots.js';
import { newPlayer, updatePlayer, respawn } from './player.js';
import { newFoe, updateFoe } from './foes.js';
import { newBoss, updateBoss } from './boss.js';
import { updateMode, duelHit, reward } from './modes.js';

export const GRAVITY = 0.62;

/** Everything one can stand on that moves. Runs on every device alike. */
export function moveGround(world) {
  for (const m of world.movers) {
    let { x, y } = m;
    if (m.belt) continue; // stands still, only its surface runs
    if (m.cart) {
      // Off it goes a moment after somebody got in. Empty, it rolls back to where it came from.
      const riders = world.players.some((p) => !p.dead && p.x > m.x - 8 && p.x < m.x + m.w + 8 && p.y > m.y - 110 && p.y < m.y + 5);
      m.idle = riders ? 0 : m.idle + 1; m.wait = riders ? m.wait + 1 : 0;
      if (m.idle > 150) m.going = false; else if (m.wait > 45) m.going = true;
      const to = m.going ? Math.min(m.x0 + m.dx, m.x + 2.5) : m.idle > 150 ? Math.max(m.x0, m.x - 7) : m.x;
      if (!world.guest && to !== m.x && world.tick % 16 === 0) world.emit('rail2', m.x + m.w / 2, m.y + 22);
      m.vx = to - m.x; m.vy = 0; m.x = to;
      continue;
    }
    if (m.mirage) { const [on] = mirageAt(m, world.tick); m.y = on ? m.y0 : 1e6; m.vx = m.vy = 0; continue; }
    if (m.brittle) {
      // A twig breaks a moment after the first step and has grown back after a while.
      if (m.t > 0) m.t++; else if (world.players.some((p) => !p.dead && p.ground && Math.abs(p.x - m.x - m.w / 2) < (m.w + p.w) / 2 && Math.abs(p.y - m.y) < 5)) { m.t = 1; if (!world.guest) world.emit('crack', m.x + m.w / 2, m.y); }
      if (m.t === 42) { if (!world.guest) world.emit('snap', m.x + m.w / 2, m.y); m.y = 1e6; }
      if (m.t > 230) { m.t = 0; m.y = m.y0; }
      continue;
    }
    if (m.sinks) {
      const heavy = world.players.some((p) => !p.dead && Math.abs(p.x - m.x - m.w / 2) < (m.w + p.w) / 2 && Math.abs(p.y - m.y) < 5 && p.vy >= 0);
      y = heavy ? Math.min(m.y0 + 62, m.y + 0.75) : Math.max(m.y0, m.y - 0.9);
    } else { const s = (1 - Math.cos((world.tick / m.time) * Math.PI)) / 2; x = m.x0 + m.dx * s; y = m.y0 + m.dy * s; }
    m.vx = x - m.x; m.vy = y - m.y; m.x = x; m.y = y;
  }
}

/** Where a saw is, and what a jet of fire does (0 nothing, 1 it hisses, 2 it burns). The clock alone decides, so all devices agree. */
export const sawAt = (q, tick) => { const s = (1 - Math.cos((tick / q.time) * Math.PI)) / 2; return [q.x + q.dx * s, q.y + q.dy * s]; };
export const jetAt = (q, tick) => { const t = (tick + q.at) % 180; return t < 70 ? 0 : t < 105 ? 1 : 2; };

/** The night train: when it warns (ticks so far) and where its rear end is while it passes. */
export const TRAIN = 320;
export const trainAt = (q, tick) => { const t = (tick + q.at) % 520; if (t < 110) return { x: null, warn: t + 1 }; const x = q.x - TRAIN + (t - 110) * 12; return { x: x < q.x + q.w ? x : null, warn: 0 }; };
/** A mirage: is it there right now, and how soon does that change (1 far off, 0 now)? */
export const mirageAt = (m, tick) => { const t = (tick + m.at) % 300; return t < 200 ? [true, Math.min(1, (200 - t) / 50)] : [false, Math.min(1, (300 - t) / 40)]; };
/** Artillery: where the next shell of a zone comes down, and how far along it is (it lands at 110 of 150). */
export const LANDS = 110;
export const strikeAt = (q, tick) => { const n = Math.floor((tick + q.at) / 150); return { x: q.x + (((n * 7919 + q.at * 31 + 13) % 997) / 997) * q.w, t: (tick + q.at) % 150 }; };
/** Nobody asked the hero whether they want to be a cannonball. */
export const BALL = 0.34;
/** A sandstorm that comes and goes: how hard it pushes right now. */
export const gustAt = (q, tick) => { const t = (tick + q.at) % 420; return t < 200 ? 0 : t < 250 ? (t - 200) / 50 : t < 380 ? 1 : (420 - t) / 40; };
/** How far a press is down (0 to 1), and whether it can crush right now. */
export const pressAt = (q, tick) => { const t = (tick + q.at) % 150; return t < 70 ? 0 : t < 98 ? 0.06 : t < 104 ? (t - 97) / 7 : t < 124 ? 1 : 1 - (t - 124) / 26; };
export const PRESS = 104;

export class World {
  constructor(levelId, seed = 7, crew = 1, ease = 'schwer') {
    this.ease = EASE[ease] ?? EASE.leicht;
    this.crew = crew; // how many play together: more heroes, tougher vegetables
    this.level = LEVELS[levelId]();
    this.grid = this.level.grid;
    this.seed = seed;
    this.tick = 0;
    this.nextId = 1;
    this.players = [];
    this.foes = [];
    this.shots = [];
    this.pickups = [];
    this.barrels = [];
    this.movers = [];
    this.thorns = [];
    this.stalaks = [];
    this.checks = [];
    this.lamps = [];
    this.falls = [];
    this.signs = [];
    this.slime = [];
    this.bounces = [];
    this.winds = []; this.gusts = []; this.strikes = []; this.cannons = []; this.hulls = [];
    this.gems = [];
    this.saws = [];
    this.jets = [];
    this.presses = [];
    this.trains = [];
    this.bolt = null;
    this.goal = null;
    this.turrets = [];
    this.clouds = [];
    this.arenas = [];
    this.boss = null;
    this.events = [];
    this.wallHp = new Map();
    this.broken = [];
    this.shake = 0;
    this.freeze = 0;
    this.slowmo = 0;
    this.score = 0;
    this.combo = 0;
    this.comboTime = 0;
    this.bestCombo = 0;
    this.kills = 0;
    this.deaths = 0;
    this.secrets = new Set();
    this.found = new Set();
    this.scrap = 0;
    this.xp = 0;
    this.bossDown = false;
    this.round = 0;
    this.lull = 0;
    this.checkpoint = { x: this.level.start.x * T, y: this.level.start.y * T };
    this.done = false;
    this.outro = 0;
    for (const t of this.level.things) this.place(t);
    for (const f of this.foes) this.toughen(f);
    if (this.boss) this.toughen(this.boss);
  }

  toughen(f) { f.hp = f.maxHp = Math.round(f.maxHp * (1 + (this.crew - 1) * (f.isBoss ? 0.75 : 0.4)) * (f.isBoss ? this.ease.boss : this.ease.foe)); return f; }

  /** Changing the difficulty in the middle of a level: everybody keeps their share of life. */
  setEase(name) {
    const old = this.ease; this.ease = EASE[name] ?? old;
    for (const f of [...this.foes, this.boss]) if (f) { const k = f.isBoss ? this.ease.boss / old.boss : this.ease.foe / old.foe; f.hp *= k; f.maxHp *= k; }
  }

  /** Boss rush: a breather after a boss, unless he was the last. */
  nextRound() {
    if (!this.level.rush || this.round >= this.level.rush.length - 1) return false;
    const b = this.boss; const middle = (b.from + b.to) / 2; this.lull = 330;
    for (const p of this.players) if (!p.dead) p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.4));
    for (let i = 0; i < 3; i++) this.drop('heart', middle + (i - 1) * 40, b.floor - 120);
    this.pickups = this.pickups.filter((q) => q.kind !== 'chest');
    this.pickups.push({ id: this.nextId++, kind: 'chest', x: middle, y: b.floor, vx: 0, vy: 0, weapon: GIFTS[this.round], loan: true, w: 16, h: 14, fixed: true, open: false }); this.emit('poof', middle, b.floor - 16);
    return true;
  }
  /** Puts the boss of the given round into the arena. */
  summon(round) {
    const { from, to, floor, homeX } = this.boss; this.round = round;
    this.boss = this.toughen(newBoss(this.boss.id, homeX, floor, from, to, this.level.rush[round]));
  }

  /** The same seed always gives the same sequence. */
  random() {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  emit(type, x, y, more) { this.events.push({ type, x, y, ...more }); }
  shakeBy(n) { this.shake = Math.min(16, Math.max(this.shake, n)); }

  place(t) {
    const x = (t.x + 0.5) * T;
    const y = t.y * T;
    const id = this.nextId++;
    if (FOES[t.kind]) this.foes.push(newFoe(id, t.kind, x, y));
    else if (t.kind === 'boss') this.boss = newBoss(id, x, y, t.from * T, t.to * T, t);
    else if (t.kind === 'mover') this.movers.push({ id, x: t.x * T, y, x0: t.x * T, y0: y, w: t.w * T, dx: t.dx * T, dy: t.dy * T, time: t.time, vx: 0, vy: 0 });
    else if (t.kind === 'sinker') this.movers.push({ id, x: t.x * T, y, x0: t.x * T, y0: y, w: t.w * T, vx: 0, vy: 0, sinks: true });
    else if (t.kind === 'twig') this.movers.push({ id, x: t.x * T, y, x0: t.x * T, y0: y, w: t.w * T, vx: 0, vy: 0, brittle: true, t: 0 });
    else if (t.kind === 'cart') this.movers.push({ id, x: t.x * T, y, x0: t.x * T, y0: y, w: t.w * T, dx: t.dx * T, vx: 0, vy: 0, cart: true, going: false, idle: 0, wait: 0 });
    else if (t.kind === 'saw') this.saws.push({ x, y, dx: t.dx * T, dy: t.dy * T, time: t.time });
    else if (t.kind === 'belt') this.movers.push({ id, x: t.x * T, y, x0: t.x * T, y0: y, w: t.w * T, vx: t.way * 1.5, vy: 0, belt: true });
    else if (t.kind === 'train') this.trains.push({ x: t.x * T, y, w: t.w * T, at: t.at ?? 0 });
    else if (t.kind === 'press') this.presses.push({ x, y, at: t.at });
    else if (t.kind === 'jet') this.jets.push({ x, y, at: t.at });
    else if (t.kind === 'gem') this.gems.push({ x, y, look: t.look });
    else if (t.kind === 'mirage') this.movers.push({ id, x: t.x * T, y, y0: y, w: t.w * T, vx: 0, vy: 0, mirage: true, at: t.at });
    else if (t.kind === 'gust') this.gusts.push({ x: t.x * T, y, w: t.w * T, way: t.way, at: t.at ?? 0 });
    else if (t.kind === 'strike') this.strikes.push({ x: t.x * T, y, w: t.w * T, at: t.at ?? 0 });
    else if (t.kind === 'cannon') { const n = t.time ?? 70; const dx = (t.to[0] + 0.5) * T - x; const dy = t.to[1] * T - y; this.cannons.push({ x, y, vx: dx / n, vy: (dy - (BALL * n * (n + 1)) / 2) / n, t: 0 }); }
    else if (t.kind === 'hull') this.hulls.push({ x: t.x * T, y, w: t.w * T, look: t.look ?? 0 });
    else if (t.kind === 'wind') this.winds.push({ x: t.x * T, y, w: t.w * T });
    else if (t.kind === 'slime') this.slime.push({ x: t.x * T, y: y + 10, w: t.w * T, h: t.h * T - 10 });
    else if (t.kind === 'bounce') this.bounces.push({ x, y, t: 0 });
    else if (t.kind === 'goal') this.goal = { x, y };
    else if (t.kind === 'thorn') this.thorns.push({ x: t.x * T, y, w: t.w * T });
    else if (t.kind === 'stalak') this.stalaks.push({ id, x, y, vy: 0, state: 'hang', t: 0 });
    else if (t.kind === 'check') this.checks.push({ x, y, on: false });
    else if (t.kind === 'barrel') this.barrels.push({ id, x, y, dead: false });
    else if (t.kind === 'lamp') this.lamps.push({ x, y });
    else if (t.kind === 'fall') this.falls.push({ x: t.x * T, y, w: t.w * T, h: (t.to - t.y) * T });
    else if (t.kind === 'sign') this.signs.push({ x, y, text: t.text });
    else if (t.kind === 'arena') this.arenas.push({ from: t.x * T, to: t.to * T, y, waves: t.waves, endless: !!t.endless, wave: -1, state: 'wait' });
    else this.pickups.push({ id, kind: t.kind, x, y: t.kind === 'chest' ? y : y - 6, vx: 0, vy: 0, weapon: t.weapon, secret: t.secret, w: 16, h: 14, fixed: true, open: false });
  }

  addPlayer(hero, loadout, slot = 0) {
    const p = newPlayer(this, hero, loadout, slot);
    // In the arena the thin ones get something and the big ones give something.
    if (this.level.versus) p.hp = p.maxHp = Math.round((p.maxHp + 130) / 2);
    this.players.push(p);
    return p;
  }

  /** by: whoever attacks. In the arena everybody else is a target. */
  targets(side, by) {
    if (side === 'hero' && this.level.versus) return this.players.filter((p) => !p.dead && p.id !== by);
    const foes = side === 'foe' ? [] : this.foes.filter((f) => !f.dead && f.active && f.state !== 'dig');
    if (side !== 'foe' && this.boss?.awake && !this.boss.dead) foes.push(this.boss);
    if (side === 'hero') return foes;
    return foes.concat(this.players.filter((p) => !p.dead));
  }
  nearestPlayer(x, y) {
    let best = null;
    let least = Infinity;
    for (const p of this.players) { const d = Math.hypot(p.x - x, p.y - y); if (!p.dead && d < least) { least = d; best = p; } }
    return best;
  }

  /** opt: {x: where it came from, push, up, by, shot, blast, pierce, slow, burn, stun}. Returns 'blocked' if a shield stopped it. */
  damage(f, dmg, opt = {}) {
    if (f.dead) return null;
    if (this.guest) return f.kind === 'deckel' && !opt.pierce && !opt.blast && !opt.burn && f.stun <= 0 && f.state !== 'after' && (Math.sign(f.x - (opt.x ?? f.x)) || 1) === -f.face ? 'blocked' : null; // the host decides
    const dir = Math.sign(f.x - (opt.x ?? f.x)) || 1;
    if (f.isHero && this.level.versus) return duelHit(this, f, dmg, opt, dir);
    if (f.isHero) {
      if (f.safe > 0 || f.oven > 0 || this.done || this.outro) return null;
      f.hp -= Math.max(1, Math.round(dmg * this.ease.hurt * (f.hero.armor ?? 1)));
      f.safe = this.ease.safe; f.hurt = 14; f.hits++;
      f.vx = (dir * (opt.push ?? 3)) / Math.sqrt(f.hero.weight); f.vy = Math.min(f.vy, -(opt.up ?? 3));
      this.shakeBy(5);
      this.emit('ouch', f.x, f.y - f.h / 2, { hero: f.hero.id, dmg });
      if (f.hp <= 0) { f.hp = 0; f.dead = true; f.wait = 100; this.deaths++; this.combo = 0; this.score = Math.max(0, this.score - 500); this.emit('death', f.x, f.y - f.h / 2, { hero: f.hero.id }); }
      return null;
    }
    if (f.kind === 'deckel' && !opt.pierce && !opt.blast && !opt.burn && f.stun <= 0 && f.state !== 'after' && dir === -f.face) {
      f.vx += dir * 0.6;
      // The lid holds for a while. Then the arm gets tired.
      f.guard = (f.guard ?? 0) + Math.max(10, dmg);
      if (f.guard > 110) { f.guard = 0; f.stun = 85; f.state = 'after'; f.t = 40; this.emit('clang', f.x, f.y - 30); this.emit('warn', f.x, f.y - 58, { text: 'Deckel runter!' }); }
      return 'blocked';
    }
    if (f.invulnerable) return 'blocked';
    f.hp -= dmg;
    // Under constant fire it blinks instead of staying white.
    if (this.tick - (f.flashAt ?? -99) > 9) { f.flash = 3; f.flashAt = this.tick; }
    f.seen = true;
    if (opt.slow) f.slow = Math.max(f.slow ?? 0, opt.slow);
    if (opt.burn) f.burn = Math.max(f.burn ?? 0, opt.burn);
    if (opt.stun) f.stun = Math.max(f.stun ?? 0, opt.stun);
    if (!f.isBoss && !f.rooted) {
      const k = f.heavy ? 0.12 : 1;
      f.vx += dir * (opt.push ?? 1) * k;
      if (opt.up && !f.heavy) f.vy -= opt.up;
    }
    f.pain = (f.pain ?? 0) + dmg;
    if (f.hp <= 0) this.defeat(f, opt);
    return null;
  }

  defeat(f, opt = {}) {
    // The undead fall over first. A second hit, or a good explosion, is final.
    if (f.def.undead && !f.risen && !opt.blast && !opt.fuse) { f.risen = true; f.hp = Math.round(f.maxHp * 0.4); f.state = 'down'; f.t = 150; f.stun = 0; f.dead = false; this.emit('fall', f.x, f.y - 10); return; }
    f.dead = true;
    if (f.isBoss) return;
    this.kills++;
    this.combo++;
    this.comboTime = 200;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    reward(this, opt.by, f.def.score * (1 + Math.min(20, this.combo - 1) * 0.1));
    this.xp += f.def.xp;
    this.freeze = Math.max(this.freeze, f.elite ? 9 : 3);
    this.shakeBy(f.elite ? 10 : 3);
    this.emit('kill', f.x, f.y - f.h / 2, { kind: f.kind, dir: Math.sign(f.x - (opt.x ?? f.x)) || 1, blast: !!opt.blast });
    for (let i = 0; i < f.def.scrap; i++) this.drop('scrap', f.x, f.y - f.h / 2);
    if (this.random() < (f.elite ? 1 : this.ease.drop)) this.drop('heart', f.x, f.y - f.h / 2);
    if (f.kind === 'zwiebel' && !opt.fuse) explode(this, f.x, f.y - 14, 62, f.def.dmg, 'both');
  }
  drop(kind, x, y) {
    this.pickups.push({ id: this.nextId++, kind, x, y, vx: (this.random() - 0.5) * 5, vy: -3 - this.random() * 4, w: 12, h: 12, t: 0 });
  }

  hitWall(tx, ty, dmg) {
    if (this.guest) return;
    const key = ty * this.grid.w + tx;
    const hp = (this.wallHp.get(key) ?? 60) - dmg;
    this.wallHp.set(key, hp);
    this.emit('chip', (tx + 0.5) * T, (ty + 0.5) * T);
    if (hp <= 0) this.breakWall(tx, ty);
  }
  breakWall(tx, ty) {
    if (this.guest || this.grid.at(tx, ty) !== 'X') return;
    this.grid.cells[ty][tx] = 'c';
    this.broken.push(tx, ty);
    this.emit('crumble', (tx + 0.5) * T, (ty + 0.5) * T, { tx, ty });
    for (const [x, y] of [[tx + 1, ty], [tx - 1, ty], [tx, ty + 1], [tx, ty - 1]]) this.breakWall(x, y);
  }

  step(inputs) {
    this.events = [];
    if (this.level.versus) this.freeze = 0; // nobody else should have to wait for a good hit
    if (this.shake > 0) this.shake = Math.max(0, this.shake - 0.6);
    if (this.freeze > 0) { this.freeze--; return; }
    this.tick++;
    if (this.slowmo > 0) this.slowmo--;
    if (this.comboTime > 0 && --this.comboTime === 0) this.combo = 0;
    const foesRun = !(this.slowmo > 0) || this.tick % 3 === 0;
    const awake = !this.ease.slow || this.tick % this.ease.slow !== 0;

    moveGround(this);
    this.players.forEach((p, i) => {
      if (p.away) return;
      // In survival the fallen come back with the next wave.
      if (p.dead && this.level.survival && !p.revive) return;
      if (p.dead) { if (--p.wait <= 0) { respawn(this, p); p.warp++; p.revive = false; } return; }
      const from = this.events.length;
      updatePlayer(this, p, (p.brain && !this.outro ? p.brain(this, p) : inputs[i]) ?? {});
      // In a shared game everybody sees and hears their own actions at once, not a second time from the host.
      for (let k = from; k < this.events.length; k++) this.events[k].own = p.slot;
      if (p.y > this.grid.h * T + 40) { p.safe = 0; this.damage(p, 20 / (p.hero.armor ?? 1)); if (!p.dead) { p.x = p.home.x; p.y = p.home.y; p.vx = p.vy = 0; p.safe = 90; p.warp++; p.shell = null; this.emit('poof', p.x, p.y - 20); } }
    });
    if (foesRun) {
      if (awake) for (const f of this.foes) if (!f.dead) updateFoe(this, f);
      if (awake && this.boss) updateBoss(this, this.boss);
      if (this.lull > 0 && --this.lull === 0) { this.summon(this.round + 1); this.emit('poof', this.boss.x, this.boss.floor - 60); this.shakeBy(10); }
      this.updateTraps();
      this.updateSlime();
      this.updateBlades();
      this.updateStrikes();
      if (this.level.lightning) this.updateBolt();
      this.updateClouds();
    }
    for (const t of this.turrets) this.updateTurret(t);
    this.turrets = this.turrets.filter((t) => t.life > 0);
    updateShots(this);
    this.updateBarrels();
    this.updatePickups();
    this.updateArenas();
    updateMode(this);
    this.foes = this.foes.filter((f) => !f.dead);

    for (const c of this.checks) {
      if (c.on) continue;
      if (this.players.some((p) => !p.dead && Math.abs(p.x - c.x) < 26 && Math.abs(p.y - c.y) < 60)) {
        c.on = true;
        this.checkpoint = { x: c.x, y: c.y };
        for (const p of this.players) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * 0.5);
        this.emit('check', c.x, c.y);
      }
    }
    const g = this.goal;
    if (g && !this.outro && this.arenas.every((a) => a.state === 'done') && this.players.some((p) => !p.dead && Math.abs(p.x - g.x) < 40 && Math.abs(p.y - g.y) < 60)) { this.outro = 200; this.score += 4000; this.xp += 200; for (const s of this.shots) if (s.side === 'foe') s.life = 0; this.emit('goal', g.x, g.y - 40); }
    if (this.outro && this.level.finale && this.tick % 13 === 0) { const p = this.players[0]; this.emit('firework', p.x + (this.random() - 0.5) * 560, p.y - 90 - this.random() * 170, { look: Math.floor(this.random() * 5) }); }
    if (this.outro && --this.outro === 1) { this.done = true; this.emit('done', 0, 0); }
  }

  updateTraps() {
    for (const s of this.stalaks) {
      if (s.state === 'hang' && this.players.some((p) => !p.dead && Math.abs(p.x - s.x) < 42 && p.y > s.y && p.y - s.y < 260)) { s.state = 'shake'; s.t = 26; this.emit('creak', s.x, s.y); }
      else if (s.state === 'shake' && --s.t <= 0) s.state = 'fall';
      else if (s.state === 'fall') {
        s.vy += GRAVITY; s.y += s.vy;
        for (const f of this.targets(null)) if (Math.abs(f.x - s.x) < f.w / 2 + 9 && s.y + 40 > f.y - f.h && s.y < f.y) this.damage(f, f.isHero ? 22 : 90, { x: s.x - 1, push: 2 });
        if (this.grid.solidPx(s.x, s.y + 40)) { s.state = 'gone'; this.emit('crumble', s.x, s.y + 24); this.shakeBy(5); }
      }
    }
    for (const t of this.thorns) for (const f of this.targets(null)) {
      if (f.isHero && f.x + f.w / 2 > t.x + 4 && f.x - f.w / 2 < t.x + t.w - 4 && f.y > t.y - 13 && f.y < t.y + 6 && f.safe <= 0) { this.damage(f, 14, { x: f.x - f.face, push: 2, up: 9 }); f.vy = -9; }
    }
  }
  updateBlades() {
    for (const q of this.saws) { const [x, y] = sawAt(q, this.tick); for (const p of this.targets('foe')) if (Math.hypot(p.x - x, Math.max(p.y - p.h, Math.min(p.y, y)) - y) < 17 + p.w * 0.35) this.damage(p, 16, { x, push: 5, up: 6 }); }
    for (const q of this.trains) {
      const { x, warn } = trainAt(q, this.tick);
      if (warn && warn % 30 === 29) this.emit('bell', q.x + q.w / 2, q.y - 60);
      if (x === null) continue;
      if (trainAt(q, this.tick - 1).x === null) this.emit('horn', q.x, q.y - 40);
      const inside = (b) => b.x > Math.max(q.x, x) && b.x < Math.min(q.x + q.w, x + TRAIN) && b.y > q.y - 58 && b.y - b.h < q.y;
      for (const p of this.targets('foe')) if (inside(p)) this.damage(p, 24, { x: p.x - 20, push: 11, up: 9 });
      for (const f of this.foes) if (!f.dead && !f.def.airy && inside(f)) this.damage(f, 90, { x: f.x - 20, push: 9, blast: true });
    }
    for (const q of this.presses) {
      const k = pressAt(q, this.tick); const before = pressAt(q, this.tick - 1); const low = q.y - PRESS * (1 - k);
      if (k > 0 && before === 0) this.emit('creak', q.x, q.y - 80);
      if (k === 1 && before < 1) { this.emit('press', q.x, q.y); this.shakeBy(3); }
      if (k > before && k > 0.1) for (const f of this.targets(null)) if (Math.abs(f.x - q.x) < 26 + f.w / 2 && f.y > low - 20 && f.y - f.h < low) this.damage(f, f.isHero ? 26 : 90, { x: q.x, push: 7, up: 2, blast: true });
    }
    for (const q of this.jets) {
      const k = jetAt(q, this.tick);
      if (k === 2 && this.tick % 6 === 0) this.emit('burn', q.x, q.y - 12);
      if (k === 2) for (const f of this.targets(null)) if (Math.abs(f.x - q.x) < 13 + f.w / 2 && f.y > q.y - 84 && f.y - f.h < q.y && (f.isHero || this.tick % 20 === 0)) this.damage(f, f.isHero ? 15 : 12, { x: f.x - (Math.sign(f.vx) || 1), push: 3, up: 4 });
    }
  }
  updateStrikes() {
    for (const q of this.strikes) {
      const { x, t } = strikeAt(q, this.tick); if (t !== LANDS && t !== 62) continue;
      const p = this.nearestPlayer(x, q.y); const y = this.grid.floorBelow(x, q.y); if (!p || y === null || Math.abs(p.x - x) > 620) continue;
      if (t === 62) this.emit('whistle', x, y - 200); else explode(this, x, y - 6, 46, 42, 'both');
    }
  }
  updateSlime() {
    if (this.tick % 30) return;
    for (const p of this.targets('foe')) if (this.inSlime(p)) { this.damage(p, 6, { push: 0, up: 0 }); p.safe = Math.min(p.safe, 20); }
  }
  /** Lightning announces its spot for a good second. It does not care whom it hits. */
  updateBolt() {
    if (this.outro) return;
    const b = this.bolt;
    if (!b) {
      if (this.tick % 400) return;
      const alive = this.players.filter((p) => !p.dead); if (!alive.length) return;
      const p = alive[Math.floor(this.random() * alive.length)]; const x = p.x + (this.random() - 0.5) * 240; const y = this.grid.floorBelow(x, p.y - 60);
      if (y !== null && y - p.y < 130) this.bolt = { x, y, t: 75 };
      return;
    }
    if (b.t % 8 === 0) this.emit('charge', b.x, b.y);
    if (--b.t > 0) return;
    this.bolt = null; this.shakeBy(9); this.emit('bolt', b.x, b.y);
    for (const f of this.targets(null)) if (Math.abs(f.x - b.x) < 30 + f.w / 2 && f.y > b.y - 260 && f.y - f.h < b.y + 4) this.damage(f, f.isHero ? 20 : 80, { x: b.x, push: 5, up: 5, blast: true });
  }
  inWind(p) { return this.winds.find((w) => p.x > w.x && p.x < w.x + w.w && p.y > w.y); }
  inSlime(p) { return this.slime.some((s) => p.x > s.x && p.x < s.x + s.w && p.y > s.y + 6 && p.y < s.y + s.h + 30); }
  updateClouds() {
    for (const c of this.clouds) {
      c.life--;
      if (this.tick % 20) continue;
      for (const p of this.targets('foe')) if (Math.abs(p.x - c.x) < c.w / 2 + 8 && p.y > c.y - c.h && p.y - p.h < c.y) this.damage(p, c.dmg, { push: 0, up: 0 });
    }
    this.clouds = this.clouds.filter((c) => c.life > 0);
  }
  updateBarrels() {
    for (const b of this.barrels) if (!b.dead && b.fuse !== undefined && --b.fuse <= 0) { b.dead = true; explode(this, b.x, b.y - 14, 88, 90, 'both'); }
  }
  updateTurret(t) {
    t.life--;
    t.vy = Math.min(12, t.vy + GRAVITY); t.vx *= 0.8;
    move(this.grid, t, this.movers);
    if (t.cool > 0) t.cool--;
    let best = null; let least = 330;
    for (const f of this.targets('hero', t.by)) { const d = Math.hypot(f.x - t.x, f.y - t.y); if (d < least && this.grid.clear(t.x, t.y - 20, f.x, f.y - f.h / 2)) { least = d; best = f; } }
    if (!best) return;
    t.face = Math.sign(best.x - t.x) || 1;
    if (t.cool > 0) return;
    t.cool = 11;
    const a = Math.atan2(best.y - best.h / 2 - (t.y - 20), best.x - t.x) + (this.random() - 0.5) * 0.1;
    this.shots.push({ id: this.nextId++, side: 'hero', by: t.by, kind: 'toast', x: t.x + t.face * 10, y: t.y - 20, vx: Math.cos(a) * 10, vy: Math.sin(a) * 10, dmg: 12, life: 45, r: 5, g: 0, t: 0, push: 2 });
    this.emit('toast', t.x, t.y - 22);
    if (t.life === 0) this.emit('poof', t.x, t.y - 12);
  }
  updatePickups() {
    for (const q of this.pickups) {
      if (!q.fixed) {
        q.t++;
        const p = q.t > 24 ? this.nearestPlayer(q.x, q.y) : null;
        const d = p ? Math.hypot(p.x - q.x, p.y - 24 - q.y) : 999;
        if (d < 95 && (q.kind === 'scrap' || p.hp < p.maxHp)) { q.x += ((p.x - q.x) / d) * 7; q.y += ((p.y - 24 - q.y) / d) * 7; } else { q.vy = Math.min(10, q.vy + 0.45); q.vx *= q.ground ? 0.8 : 0.98; move(this.grid, q, this.movers); }
        if (q.y > this.grid.h * T + 60) q.gone = true;
      }
      for (const p of this.players) {
        if (p.dead || q.gone || q.open) continue;
        const reach = q.kind === 'chest' ? 26 : 20;
        if (Math.abs(p.x - q.x) > reach + 4 || q.y < p.y - p.h - 12 || q.y > p.y + 12) continue;
        if (q.kind === 'gun') { const at = p.kit.length; p.guns = [...p.kit, q.weapon]; p.gun = at; p.reload = 0; delete p.ammo[q.weapon]; this.emit('gun', q.x, q.y, { weapon: q.weapon, who: p.slot }); q.gone = true; }
        else if (q.kind === 'gold') { reward(this, p.id, 500); this.comboTime = 200; this.emit('gold', q.x, q.y); q.gone = true; }
        else if (q.kind === 'scrap') { this.scrap += q.fixed ? 5 : 1; this.score += 10; p.points += 10; this.emit('scrap', q.x, q.y); q.gone = true; }
        else if (q.kind === 'heart') { if (p.hp >= p.maxHp) continue; p.hp = Math.min(p.maxHp, p.hp + 35); this.emit('heal', q.x, q.y); q.gone = true; }
        else if (q.kind === 'chest') {
          q.open = true;
          if (!q.loan) this.found.add(q.weapon);
          for (const who of this.players) if (!who.guns.includes(q.weapon)) { who.guns.push(q.weapon); who.gun = who.guns.length - 1; who.reload = 0; }
          if (q.secret) { this.secrets.add(q.secret); this.score += 1500; this.xp += 60; }
          for (let i = 0; i < 8; i++) this.drop('scrap', q.x, q.y - 16);
          this.emit('chest', q.x, q.y, { weapon: q.weapon, secret: !!q.secret });
        }
      }
    }
    this.pickups = this.pickups.filter((q) => !q.gone);
  }

  /** A big fight needs everybody. Whoever dawdles for eight seconds is fetched. */
  gather(place, alive, from, to, y) {
    const there = alive.filter((p) => p.x > from + 40 && p.x < to - 30 && p.y <= y + 4);
    if (!there.length || there.length === alive.length) { place.late = 0; return; }
    place.late = (place.late ?? 0) + 1;
    if (place.late === 40) this.emit('warn', there[0].x, there[0].y - 80, { text: 'Warte auf die anderen' });
    if (place.late < 480) return;
    place.late = 0;
    for (const p of alive) if (!there.includes(p)) { p.x = there[0].x; p.y = there[0].y - 2; p.vx = p.vy = 0; p.safe = 90; p.warp++; this.emit('poof', p.x, p.y - 20); }
  }
  /** A breather between two waves: friends come back, something to eat, now and then a weapon for this round. */
  rest(a) {
    a.t = 130; const middle = (a.from + a.to) / 2;
    this.score += a.wave * 200; this.xp += 10 + a.wave * 3;
    for (const p of this.players) { if (p.dead && !p.away) { p.revive = true; p.wait = 1; } else if (!p.dead) p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.15)); }
    this.drop('heart', middle, a.y - 150); if (a.wave % 2 === 0) this.drop('heart', middle + 30, a.y - 150);
    this.pickups = this.pickups.filter((q) => q.kind !== 'chest');
    const weapon = prize(a.wave, this.players[0].guns);
    if (weapon) { this.pickups.push({ id: this.nextId++, kind: 'chest', x: middle, y: a.y, vx: 0, vy: 0, weapon, loan: true, w: 16, h: 14, fixed: true, open: false }); this.emit('poof', middle, a.y - 16); }
  }
  updateArenas() {
    for (const a of this.arenas) {
      if (a.state === 'done') continue;
      if (a.state === 'wait') {
        const inside = this.players.filter((p) => !p.dead);
        this.gather(a, inside, a.from, a.to, a.y);
        if (inside.length && inside.every((p) => p.x > a.from + 40 && p.x < a.to - 30 && p.y <= a.y + 4)) { a.state = 'fight'; a.wave = 0; a.t = 50; this.emit('gate', a.from, a.y); }
        continue;
      }
      if (a.endless && this.players.every((p) => p.dead)) { a.state = 'done'; this.outro = 130; continue; }
      if (this.players.every((p) => p.dead)) { a.state = 'wait'; for (const f of this.foes) if (f.arena === a) f.dead = true; continue; }
      // Nobody leaves while the waves last.
      for (const f of [...this.players, ...this.foes.filter((q) => q.arena === a)]) f.x = Math.max(a.from + f.w / 2 + 6, Math.min(a.to - f.w / 2 - 6, f.x));
      if (this.foes.some((f) => f.arena === a && !f.dead)) continue;
      if (a.t > 0) {
        if (--a.t > 0) continue;
        if (!a.endless && a.wave >= a.waves.length) { a.state = 'done'; this.emit('gate', a.to, a.y); this.drop('heart', (a.from + a.to) / 2, a.y - 60); this.score += 1000; continue; }
        (a.endless ? wave(a.wave + 1, () => this.random()) : a.waves[a.wave]).forEach((kind, i) => {
          const x = i % 2 ? a.to - 40 - i * 14 : a.from + 40 + i * 14;
          const f = this.toughen(newFoe(this.nextId++, kind, x, FOES[kind].fly ? a.y - 130 : a.y));
          if (a.endless) f.hp = f.maxHp = Math.round(f.maxHp * toughness(a.wave + 1));
          f.arena = a; f.active = f.seen = true; f.stun = 30;
          this.foes.push(f);
          this.emit('poof', x, f.y - 20);
        });
        a.wave++;
        if (a.endless) this.emit('wave', 0, 0, { n: a.wave });
      } else { a.t = 55; if (a.endless) this.rest(a); }
    }
  }
}
