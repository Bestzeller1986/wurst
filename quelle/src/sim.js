// The whole game as a pure, deterministic simulation: 60 ticks per second, all lengths in tiles.
import { HEROES, FLY_SECONDS, STUN_SECONDS } from './heroes.js';

export const TICK = 1 / 60;
const GRAVITY = 38;
const JUMP = 15.5;
const MAX_FALL = 18;
const COYOTE = 0.1;
const JUMP_BUFFER = 0.12;
const CHARGE_SPEED = 9;
const CHARGE_TIME = 0.9;
const PUNCH_TIME = 0.25;
const PUNCH_REACH = 1.3;
const STUN_REACH = 4;
const WIDTH = 0.8;
const MAX_MOVE = 0.4;

const SOLID = new Set(['#', 'B', 'd', 'D']);

export function parseLevel(rows) {
  const h = rows.length;
  const w = rows[0].length;
  const level = { w, h, tiles: [], coins: [], enemies: [], checkpoints: [], start: { x: 0.5, y: h - 1 }, flag: null };
  rows.forEach((row, y) => {
    level.tiles.push([...row.padEnd(w)].map((c, x) => {
      const at = { x: x + 0.5, y: y + 1 };
      if (c === 'S') level.start = at;
      else if (c === 'F') level.flag = at;
      else if (c === 'c') level.checkpoints.push(at);
      else if (c === 'o') level.coins.push({ x: at.x, y: y + 0.5 });
      else if (c === 'e' || c === 'f') level.enemies.push({ kind: c, x: at.x, y: at.y });
      else return c;
      return ' ';
    }));
  });
  level.coins.sort((a, b) => a.x - b.x || a.y - b.y);
  level.checkpoints.sort((a, b) => a.x - b.x);
  return level;
}

/** hero.x is the middle of the hero, hero.y its feet. */
export function createSim(level, heroId) {
  return {
    level,
    heroId,
    time: 0,
    broken: new Set(),
    coinsTaken: new Set(),
    checkpoint: -1,
    deaths: 0,
    won: false,
    events: [],
    enemies: level.enemies.map((e) => ({ kind: e.kind, x: e.x, y: e.y, homeX: e.x, homeY: e.y, dir: -1, t: 0, stun: 0, dead: false })),
    hero: newHero(level.start),
  };
}

const newHero = (at) => ({
  x: at.x, y: at.y, vx: 0, vy: 0, face: 1, ground: false,
  hp: 3, safe: 0, coyote: 0, buffer: 0, jumping: false, jumpHeld: false, powerHeld: false,
  fuel: FLY_SECONDS, flying: false, charge: 0, dazed: 0, punch: 0, wait: 0,
});

export function cloneSim(sim) {
  return {
    ...sim,
    broken: new Set(sim.broken),
    coinsTaken: new Set(sim.coinsTaken),
    events: [],
    enemies: sim.enemies.map((e) => ({ ...e })),
    hero: { ...sim.hero },
  };
}

export function tileAt(sim, x, y) {
  const { w, h, tiles } = sim.level;
  if (x < 0 || x >= w) return '#';
  if (y < 0 || y >= h) return ' ';
  const c = tiles[y][x];
  return (c === 'd' || c === 'D') && sim.broken.has(y * w + x) ? ' ' : c;
}
const solidAt = (sim, x, y) => SOLID.has(tileAt(sim, x, y));

function eachTile(x, y, h, visit) {
  const e = 1e-6;
  for (let ty = Math.floor(y - h + e); ty <= Math.floor(y - e); ty++) {
    for (let tx = Math.floor(x - WIDTH / 2 + e); tx <= Math.floor(x + WIDTH / 2 - e); tx++) {
      if (visit(tx, ty)) return true;
    }
  }
  return false;
}
const blocked = (sim, x, y, h) => eachTile(x, y, h, (tx, ty) => solidAt(sim, tx, ty));

function breakTiles(sim, x, y, h, kinds) {
  let hit = false;
  eachTile(x, y, h, (tx, ty) => {
    if (!kinds.includes(tileAt(sim, tx, ty))) return;
    // A wall falls as a whole column, so nobody gets stuck in half a hole.
    for (const dir of [-1, 1]) {
      for (let cy = dir < 0 ? ty : ty + 1; kinds.includes(tileAt(sim, tx, cy)); cy += dir) {
        sim.broken.add(cy * sim.level.w + tx);
      }
    }
    hit = true;
  });
  if (hit) sim.events.push('break');
  return hit;
}

function moveX(sim, dx, h) {
  const hero = sim.hero;
  const n = Math.max(1, Math.ceil(Math.abs(dx) / MAX_MOVE));
  for (let i = 0; i < n; i++) {
    const x = hero.x + dx / n;
    if (hero.charge > 0) breakTiles(sim, x, hero.y, h, 'dD');
    if (blocked(sim, x, hero.y, h)) {
      hero.x = dx > 0
        ? Math.floor(x + WIDTH / 2) - WIDTH / 2
        : Math.floor(x - WIDTH / 2) + 1 + WIDTH / 2;
      hero.vx = 0;
      return true;
    }
    hero.x = x;
  }
  return false;
}

function moveY(sim, dy, h) {
  const hero = sim.hero;
  hero.ground = false;
  const n = Math.max(1, Math.ceil(Math.abs(dy) / MAX_MOVE));
  for (let i = 0; i < n; i++) {
    let y = hero.y + dy / n;
    if (y - h < 0) { y = h; hero.vy = Math.max(0, hero.vy); }
    if (blocked(sim, hero.x, y, h)) {
      if (dy > 0) { hero.y = Math.floor(y - 1e-6); hero.ground = true; } else hero.y = Math.floor(y - h) + 1 + h;
      hero.vy = 0;
      return;
    }
    hero.y = y;
  }
}

function respawn(sim) {
  const cp = sim.level.checkpoints[sim.checkpoint];
  sim.deaths++;
  sim.hero = newHero(cp ?? sim.level.start);
  sim.hero.safe = 1.5;
  sim.hero.wait = 0.4;
  sim.events.push('fall');
}

function hurt(sim) {
  const hero = sim.hero;
  if (hero.safe > 0) return;
  hero.hp--;
  hero.safe = 1.5;
  sim.events.push('hurt');
  if (hero.hp <= 0) respawn(sim);
}

const defeat = (sim, enemy) => { enemy.dead = true; sim.events.push('defeat'); };

function moveEnemies(sim) {
  for (const e of sim.enemies) {
    if (e.dead) continue;
    if (e.stun > 0) { e.stun -= TICK; continue; }
    e.t += TICK;
    if (e.kind === 'f') {
      const x = e.homeX + Math.sin(e.t * 0.9) * 2;
      e.dir = Math.cos(e.t * 0.9) < 0 ? -1 : 1;
      e.x = x;
      e.y = e.homeY + Math.sin(e.t * 2.3) * 0.5;
      continue;
    }
    const x = e.x + e.dir * 1.5 * TICK;
    const ahead = Math.floor(x + e.dir * 0.4);
    const foot = Math.round(e.y);
    const spike = tileAt(sim, ahead, foot - 1) === '^';
    if (Math.abs(x - e.homeX) > 3 || spike || solidAt(sim, ahead, foot - 1) || !solidAt(sim, ahead, foot)) {
      e.dir = Math.sign(e.homeX - e.x) || -e.dir;
      if (Math.abs(x - e.homeX) <= 3) e.dir = x > e.x ? -1 : 1;
    } else e.x = x;
  }
}

function usePower(sim, pressed, held, h) {
  const { hero, heroId } = sim;
  hero.flying = false;
  if (heroId === 'bruce') {
    if (pressed && hero.punch <= -0.1) { hero.punch = PUNCH_TIME; sim.events.push('punch'); }
    if (hero.punch > 0) {
      for (const reach of [0.5, 0.9]) breakTiles(sim, hero.x + hero.face * reach, hero.y, h, 'd');
      for (const e of sim.enemies) {
        const d = (e.x - hero.x) * hero.face;
        if (!e.dead && d > -0.3 && d < PUNCH_REACH && Math.abs(e.y - hero.y) < 1.4) defeat(sim, e);
      }
    }
    hero.punch = Math.max(-0.1, hero.punch - TICK);
  } else if (heroId === 'bob') {
    if (pressed && hero.charge <= -0.4) { hero.charge = CHARGE_TIME; sim.events.push('charge'); }
    if (hero.charge > -0.4) hero.charge = Math.max(-0.4, hero.charge - TICK);
  } else {
    if (hero.ground) {
      hero.fuel = Math.min(FLY_SECONDS, hero.fuel + TICK);
      if (pressed) {
        sim.events.push('stun');
        hero.dumb = 0.6;
        for (const e of sim.enemies) {
          if (!e.dead && Math.hypot(e.x - hero.x, e.y - hero.y) <= STUN_REACH) e.stun = STUN_SECONDS;
        }
      }
    } else if (held && hero.fuel > 0) {
      hero.flying = true;
      hero.fuel = Math.max(0, hero.fuel - TICK);
      if (hero.fuel < 1e-9) hero.fuel = 0;
    }
    if (hero.dumb > 0) hero.dumb -= TICK;
  }
}

export function step(sim, input) {
  sim.events = [];
  if (sim.won) return;
  sim.time += TICK;
  moveEnemies(sim);
  const hero = sim.hero;
  const { run, h } = HEROES[sim.heroId];
  if (hero.safe > 0) hero.safe -= TICK;

  const jumpPressed = input.jump && !hero.jumpHeld;
  const powerPressed = input.power && !hero.powerHeld;
  hero.jumpHeld = !!input.jump;
  hero.powerHeld = !!input.power;
  if (hero.wait > 0) { hero.wait -= TICK; return; }

  let want = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (hero.dazed > 0) { hero.dazed -= TICK; want = 0; }
  if (want && !(hero.charge > 0)) hero.face = want;
  usePower(sim, powerPressed && !(hero.dazed > 0), !!input.power, h);

  if (hero.charge > 0) hero.vx = hero.face * CHARGE_SPEED;
  else {
    const target = want * run;
    const change = (hero.ground ? 60 : 40) * TICK;
    hero.vx += Math.max(-change, Math.min(change, target - hero.vx));
  }

  hero.coyote = hero.ground ? COYOTE : hero.coyote - TICK;
  hero.buffer = jumpPressed ? JUMP_BUFFER : hero.buffer - TICK;
  if (hero.buffer > 0 && hero.coyote > 0 && !(hero.dazed > 0)) {
    hero.vy = -JUMP;
    hero.jumping = true;
    hero.coyote = 0;
    hero.buffer = 0;
    sim.events.push('jump');
  }
  if (hero.jumping && !input.jump && hero.vy < -5) hero.vy = -5;
  if (hero.vy >= 0) hero.jumping = false;

  if (hero.flying) hero.vy += Math.max(-70 * TICK, Math.min(70 * TICK, -3.5 - hero.vy));
  else hero.vy = Math.min(MAX_FALL, hero.vy + GRAVITY * TICK);

  const charging = hero.charge > 0;
  if (moveX(sim, hero.vx * TICK, h) && charging) {
    hero.charge = 0;
    hero.dazed = 0.6;
    sim.events.push('bonk');
  }
  const falling = hero.vy > 0;
  moveY(sim, hero.vy * TICK, h);

  if (hero.y - h > sim.level.h) return respawn(sim);
  touch(sim, h, falling);
}

function touch(sim, h, falling) {
  const { hero, level } = sim;
  level.coins.forEach((c, i) => {
    if (sim.coinsTaken.has(i)) return;
    if (Math.abs(c.x - hero.x) < 0.75 && c.y > hero.y - h - 0.35 && c.y < hero.y + 0.35) {
      sim.coinsTaken.add(i);
      sim.events.push('coin');
    }
  });
  level.checkpoints.forEach((c, i) => {
    if (i > sim.checkpoint && Math.abs(c.x - hero.x) < 0.8 && hero.y <= c.y + 0.1) {
      sim.checkpoint = i;
      hero.hp = 3;
      sim.events.push('checkpoint');
    }
  });
  for (const e of sim.enemies) {
    if (e.dead || Math.abs(e.x - hero.x) > 0.75 || hero.y < e.y - 0.8 || hero.y - h > e.y) continue;
    if (hero.charge > 0) defeat(sim, e);
    else if (falling && hero.y < e.y - 0.25) {
      defeat(sim, e);
      hero.vy = -10;
      hero.ground = false;
    } else if (!(e.stun > 0)) { hurt(sim); if (sim.hero !== hero) return; }
  }
  // Spikes are a little smaller than their tile, so near misses are fair.
  const spiked = eachTile(hero.x, hero.y, h, (tx, ty) => tileAt(sim, tx, ty) === '^'
    && hero.y > ty + 0.4 && hero.x + WIDTH / 2 > tx + 0.2 && hero.x - WIDTH / 2 < tx + 0.8);
  if (spiked) { hurt(sim); if (sim.hero !== hero) return; }
  if (level.flag && Math.abs(level.flag.x - hero.x) < 0.7 && hero.y <= level.flag.y + 0.1) {
    sim.won = true;
    sim.events.push('win');
  }
}
