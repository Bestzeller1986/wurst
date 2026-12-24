import { T, move, blocked } from './grid.js';
import { FOES } from '../data/foes.js';
import { shoot, explode } from './shots.js';

const GRAVITY = 0.62;

export function newFoe(id, kind, x, y) {
  const def = FOES[kind];
  return { id, kind, def, x, y, homeX: x, homeY: y, vx: 0, vy: 0, w: def.w, h: def.h, hp: def.hp, maxHp: def.hp, face: -1, ground: false, state: 'idle', t: 0, clock: (id * 37) % 100, active: false, seen: false, flash: 0, stun: 0, slow: 0, burn: 0, heavy: def.heavy, rooted: def.rooted, elite: def.elite, stride: 0 };
}

const set = (f, state, t = 0) => { f.state = state; f.t = t; };
const touch = (world, f, dmg = f.def.dmg, grow = 0) => {
  for (const p of world.targets('foe')) if (Math.abs(p.x - f.x) < (p.w + f.w) / 2 + grow && p.y > f.y - f.h && p.y - p.h < f.y) world.damage(p, dmg, { x: f.x, push: f.heavy ? 8 : 4, up: f.heavy ? 5 : 3 });
};
/** Would the next step lead over an edge? */
const edge = (world, f, dir) => !world.grid.solidPx(f.x + dir * (f.w / 2 + 6), f.y + 8) && !world.grid.solidPx(f.x + dir * (f.w / 2 + 6), f.y + 8 + T * 2);

export function updateFoe(world, f) {
  const p = world.nearestPlayer(f.x, f.y);
  if (!p) { f.vx *= 0.8; if (!f.def.fly) { f.vy = Math.min(12, f.vy + GRAVITY); move(world.grid, f, world.movers); } return; }
  const dx = p.x - f.x; const dy = p.y - f.y; const far = Math.abs(dx);
  if (!f.active) { if (far < 430 && Math.abs(dy) < 330) f.active = true; else return; }
  f.clock++;
  if (f.flash > 0) f.flash--;
  if (f.burn > 0) { f.burn--; if (f.burn % 15 === 0) { world.damage(f, 5, { push: 0, pierce: true }); world.emit('burn', f.x, f.y - f.h / 2); if (f.dead) return; } }
  if (f.slow > 0) { f.slow--; if (f.clock % 2) { settle(world, f); return; } }
  if (f.stun > 0) { f.stun--; f.vx *= 0.85; settle(world, f); return; }
  if (!f.seen && far < 330 && Math.abs(dy) < 150) { f.seen = true; if (f.kind !== 'pilz') world.emit('alert', f.x, f.y - f.h - 8); }
  AI[f.kind](world, f, p, dx, dy, far);
  if (!f.dead) settle(world, f);
}

function settle(world, f) {
  if (f.def.fly) {
    f.x += f.vx; f.y += f.vy;
    if (!f.def.airy && world.grid.solidPx(f.x, f.y - f.h / 2)) { f.x -= f.vx; f.y -= f.vy; f.vx *= -0.6; f.vy = -1.5; }
    return;
  }
  f.vy = Math.min(12, f.vy + GRAVITY);
  move(world.grid, f, world.movers, f.kind === 'burger' && f.state === 'strike' && f.deep > f.y + 20); // a burger falls through planks onto its victim
  if (f.on?.belt && !blocked(world.grid, f.x + f.on.vx, f.y, f.w, f.h)) f.x += f.on.vx;
  f.stride += Math.abs(f.vx) * 0.09;
  if (f.y > world.grid.h * T + 80) f.dead = true;
}
const walk = (f, want, change = 0.25) => { f.vx += Math.max(-change, Math.min(change, want - f.vx)); };

const AI = {
  gob(world, f, p, dx, dy, far) {
    f.t--;
    if (f.state === 'ready') { walk(f, 0, 0.5); if (f.t <= 0) { set(f, 'strike', 14); f.vx = f.face * 5.5; world.emit('swing', f.x, f.y, {}); } return; }
    if (f.state === 'strike') { f.vx *= 0.88; touch(world, { ...f, x: f.x + f.face * 16 }, f.def.dmg, 6); if (f.t <= 0) set(f, 'after', 34); return; }
    if (f.state === 'after') { walk(f, 0); if (f.t <= 0) set(f, 'walk'); return; }
    if (!f.seen) { if (f.clock % 160 < 80) { f.face = f.clock % 320 < 160 ? 1 : -1; walk(f, edge(world, f, f.face) ? 0 : f.face * 0.6); } else walk(f, 0); return; }
    f.face = Math.sign(dx) || 1;
    if (far < 58 && Math.abs(dy) < 40 && f.ground) { set(f, 'ready', 20); return; }
    if (f.ground && (f.wall || (dy < -60 && far < 90 && f.clock % 70 === 0))) f.vy = -9.6;
    walk(f, f.ground && edge(world, f, f.face) && dy < 40 ? 0 : f.face * f.def.speed * (0.9 + (f.id % 5) * 0.09));
  },
  kroete(world, f, p, dx, dy, far) {
    f.t--; f.face = Math.sign(dx) || 1; touch(world, f, 8);
    if (f.state === 'ready') { if (f.t <= 0) {
      set(f, 'strike', 12);
      const time = Math.max(26, Math.min(60, far / 5.5));
      shoot(world, { kind: 'acid', side: 'foe', dmg: f.def.dmg, x: f.x + f.face * 16, y: f.y - 18, vx: dx / time, vy: (dy - 4) / time - 0.11 * time, g: 0.22, r: 5, life: 150 });
      world.emit('spit', f.x + f.face * 16, f.y - 18);
    } return; }
    if (f.state === 'strike') { if (f.t <= 0) set(f, 'idle', 60 + (f.id % 4) * 10); return; }
    if (f.ground) { f.vx *= 0.7; if (far < 300 && f.t <= 0) set(f, 'ready', 30); else if (f.clock % 95 === 0 && f.seen) { const d = far < 110 ? -f.face : f.face; if (!edge(world, { ...f, w: f.w + 90 }, d)) { f.vy = -6.6; f.vx = d * 2.6; } } }
  },
  brumm(world, f, p, dx, dy, far) {
    f.t--; f.face = Math.sign(dx) || 1; touch(world, f);
    if (f.state === 'ready') { f.vx *= 0.85; f.vy *= 0.85; if (f.t <= 0) { const d = Math.hypot(dx, dy - 20) || 1; f.vx = (dx / d) * 7; f.vy = ((dy - 20) / d) * 7; set(f, 'strike', 30); world.emit('buzz', f.x, f.y); } return; }
    if (f.state === 'strike') { if (f.t <= 0) set(f, 'idle', 70 + (f.id % 5) * 8); return; }
    const tx = f.seen ? p.x - f.face * 110 : f.homeX + Math.sin(f.clock * 0.02) * 60;
    const ty = f.seen ? p.y - 120 + Math.sin(f.clock * 0.07) * 18 : f.homeY + Math.sin(f.clock * 0.05) * 12;
    f.vx += Math.max(-0.12, Math.min(0.12, (tx - f.x) * 0.01 - f.vx * 0.08)); f.vy += Math.max(-0.14, Math.min(0.14, (ty - f.y) * 0.012 - f.vy * 0.08));
    if (f.seen && f.t <= 0 && Math.hypot(dx, dy) < 230) set(f, 'ready', 24);
  },
  zwiebel(world, f, p, dx, dy, far) {
    f.t--;
    if (f.state === 'fuse') { walk(f, 0, 0.3); if (f.t % 8 === 0) world.emit('beep', f.x, f.y); if (f.t <= 0) { world.defeat(f, { fuse: true, blast: true }); explode(world, f.x, f.y - 14, 74, f.def.dmg / 0.4, 'both'); } return; }
    if (!f.seen) { f.vx *= 0.8; return; }
    f.face = Math.sign(dx) || 1;
    if (far < 44 && Math.abs(dy) < 50) { set(f, 'fuse', 34); f.vy = -4; return; }
    if (f.ground && f.wall) f.vy = -10;
    walk(f, f.ground && edge(world, f, f.face) && dy < 30 ? 0 : f.face * f.def.speed, 0.2);
  },
  deckel(world, f, p, dx, dy, far) {
    f.t--;
    if (f.state === 'ready') { walk(f, 0, 0.4); if (f.t <= 0) { set(f, 'strike', 16); f.vx = f.face * 7; world.emit('swing', f.x, f.y, {}); } return; }
    if (f.state === 'strike') { f.vx *= 0.92; touch(world, f, f.def.dmg, 14); if (f.t <= 0) set(f, 'after', 52); return; }
    if (f.state === 'after') { walk(f, 0); if (f.t <= 0) set(f, 'walk', 24); return; }
    // Turning around with a heavy lid takes time. That is the gap to use.
    const want = Math.sign(dx) || 1;
    if (want !== f.face) { f.turn = (f.turn ?? 0) + 1; walk(f, 0); if (f.turn > 42) { f.face = want; f.turn = 0; } return; }
    f.turn = 0;
    if (!f.seen) { walk(f, 0); return; }
    if (far < 74 && Math.abs(dy) < 44 && f.t <= 0) { set(f, 'ready', 24); return; }
    walk(f, f.ground && edge(world, f, f.face) ? 0 : f.face * f.def.speed);
  },
  keiler(world, f, p, dx, dy, far) {
    f.t--;
    if (f.state === 'strike') {
      f.vx += f.face * 0.35; f.vx = Math.max(-f.def.speed, Math.min(f.def.speed, f.vx)); touch(world, f, f.def.dmg);
      if (f.clock % 6 === 0) world.emit('dust', f.x - f.face * 26, f.y);
      if (f.wall || edge(world, f, f.face)) { f.vx = -f.face * 3; f.vy = -4; f.stun = f.wall ? 75 : 20; world.shakeBy(f.wall ? 9 : 2); world.emit('smash', f.x + f.face * 28, f.y - 20); set(f, 'idle', 40); } else if (f.t <= 0) set(f, 'idle', 46);
      return;
    }
    if (f.state === 'ready') { f.vx = -f.face * 0.4; if (f.clock % 8 === 0) world.emit('dust', f.x + f.face * 10, f.y); if (f.t <= 0) set(f, 'strike', 90); return; }
    walk(f, 0, 0.35); touch(world, f, 12);
    if (!f.seen) return;
    f.face = Math.sign(dx) || 1;
    if (f.t <= 0 && Math.abs(dy) < 90) { set(f, 'ready', 38); world.emit('snort', f.x, f.y - 26); }
  },
  pflanze(world, f, p, dx, dy, far) {
    f.t--; f.vx = 0;
    if (f.state === 'ready') { if (f.t <= 0) { set(f, 'strike', 14); world.emit('chomp', f.x + f.face * 24, f.y - 32); } return; }
    if (f.state === 'strike') { for (const q of world.targets('foe')) if ((q.x - f.x) * f.face > -14 && Math.abs(q.x - f.x) < 56 && q.y > f.y - 62 && q.y - q.h < f.y - 4) world.damage(q, f.def.dmg, { x: f.x, push: 6 }); if (f.t <= 0) set(f, 'idle', 48); return; }
    f.face = Math.sign(dx) || 1;
    if (far < 66 && Math.abs(dy) < 60 && f.t <= 0) set(f, 'ready', 19);
  },
  pilz(world, f, p, dx, dy, far) {
    f.t--; f.vx = 0;
    if (f.state === 'ready') { if (f.t <= 0) { set(f, 'strike', 40); world.clouds.push({ kind: 'spore', x: f.x, y: f.y, w: 130, h: 60, life: 200, dmg: f.def.dmg }); world.emit('puff', f.x, f.y - 30); } return; }
    if (f.state === 'strike') { if (f.t <= 0) set(f, 'idle', 170); return; }
    if (far < 84 && Math.abs(dy) < 60 && f.t <= 0) set(f, 'ready', 28);
  },
  moskito(world, f, p, dx, dy) {
    f.t--; f.face = Math.sign(dx) || 1;
    if (f.state === 'ready') {
      f.vx *= 0.85; f.vy *= 0.85;
      if (f.t <= 0) { set(f, 'strike', 27); }
      return;
    }
    if (f.state === 'strike') {
      if (f.t % 9 === 0) { const a = Math.atan2(dy - 26, dx) + (world.random() - 0.5) * 0.12; shoot(world, { kind: 'sting', side: 'foe', dmg: f.def.dmg, x: f.x + f.face * 14, y: f.y - 10, vx: Math.cos(a) * 5.6, vy: Math.sin(a) * 5.6, r: 3, life: 80 }); f.vx = -f.face * 1.6; world.emit('sting', f.x, f.y - 10); }
      if (f.t <= 0) set(f, 'idle', 95 + (f.id % 5) * 9);
      return;
    }
    const tx = f.seen ? p.x - f.face * 175 : f.homeX + Math.sin(f.clock * 0.02) * 50; const ty = f.seen ? p.y - 90 + Math.sin(f.clock * 0.05 + f.id) * 34 : f.homeY + Math.sin(f.clock * 0.05) * 14;
    f.vx += Math.max(-0.1, Math.min(0.1, (tx - f.x) * 0.01 - f.vx * 0.07)); f.vy += Math.max(-0.11, Math.min(0.11, (ty - f.y) * 0.012 - f.vy * 0.08));
    if (f.seen && f.t <= 0 && Math.hypot(dx, dy) < 290 && world.grid.clear(f.x, f.y - 10, p.x, p.y - 26)) set(f, 'ready', 26);
  },
  kuerbis(world, f, p, dx, dy, far) {
    f.t--; f.face = Math.sign(dx) || 1; touch(world, f, 10);
    if (f.state === 'ready') {
      walk(f, 0);
      if (f.t <= 0) { set(f, 'strike', 16); const time = Math.max(38, Math.min(74, far / 5)); shoot(world, { kind: 'pumpkin', side: 'foe', dmg: f.def.dmg / 0.4, direct: f.def.dmg, radius: 50, x: f.x + f.face * 6, y: f.y - 46, vx: dx / time, vy: (dy + 30) / time - 0.14 * time, g: 0.28, r: 7, life: 150 }); f.vx = -f.face * 2; world.emit('toss', f.x, f.y - 46); }
      return;
    }
    if (f.state === 'strike') { if (f.t <= 0) set(f, 'idle', 88 + (f.id % 4) * 12); return; }
    const dir = far < 120 ? -f.face : f.face;
    walk(f, f.seen && (far < 120 || far > 300) && f.ground && !edge(world, f, dir) ? dir * f.def.speed : 0);
    if (f.seen && f.t <= 0 && far < 360) set(f, 'ready', 36);
  },
  banane(world, f, p, dx, dy, far) {
    f.t--; touch(world, f, 8);
    if (f.state === 'ready') {
      walk(f, 0, 0.5);
      if (f.t <= 0) { set(f, 'strike', 18); shoot(world, { kind: 'peel', side: 'foe', dmg: f.def.dmg, x: f.x + f.face * 14, y: f.y - 24, vx: f.face * 7.4, vy: Math.max(-1.6, Math.min(1.6, (dy + 4) / 45)), back: -f.face * 0.13, r: 7, life: 112 }); world.emit('toss', f.x, f.y - 24); }
      return;
    }
    if (f.state === 'strike') { if (f.t <= 0) set(f, 'idle', 95 + (f.id % 5) * 8); return; }
    f.face = Math.sign(dx) || 1;
    if (f.seen && f.t <= 0 && far < 250 && Math.abs(dy) < 90) { set(f, 'ready', 24); return; }
    const dir = far < 130 ? -f.face : far > 210 ? f.face : 0;
    walk(f, f.seen && dir && !(f.ground && edge(world, f, dir)) ? dir * f.def.speed : 0);
    if (f.ground && f.seen && far < 80 && f.clock % 60 === 0 && !edge(world, { ...f, w: f.w + 120 }, -f.face)) { f.vy = -7.5; f.vx = -f.face * 4; }
  },
  kokos(world, f, p, dx, dy, far) {
    f.t--;
    if (f.state === 'ready') { walk(f, 0, 0.5); f.vx = -f.face * 0.4; if (f.t <= 0) { set(f, 'strike', 95); f.vx = f.face * 6; world.emit('roll', f.x, f.y); } return; }
    if (f.state === 'strike') {
      if (f.wall) { f.face = -f.face; world.emit('clang', f.x - f.face * 16, f.y - 14); }
      if (f.ground && edge(world, f, f.face)) f.face = -f.face;
      f.vx = f.face * 6; touch(world, f);
      if (f.clock % 5 === 0 && f.ground) world.emit('dust', f.x, f.y);
      if (f.t <= 0) set(f, 'after', 70); return;
    }
    // Dizzy: the best moment to hit back.
    if (f.state === 'after') { walk(f, 0, 0.3); if (f.t <= 0) set(f, 'idle', 40); return; }
    f.face = Math.sign(dx) || 1; touch(world, f, 8);
    if (f.seen && f.t <= 0 && far < 260 && Math.abs(dy) < 60 && f.ground) { set(f, 'ready', 32); return; }
    walk(f, f.seen && !(f.ground && edge(world, f, f.face)) ? f.face * f.def.speed : 0);
  },
  moehre(world, f, p, dx, dy, far) {
    f.t--;
    if (f.state === 'idle') { f.state = 'dig'; f.t = 40; }
    if (f.state === 'dig') {
      f.face = Math.sign(dx) || 1; f.vx = 0;
      if (far < 330 && Math.abs(dy) < 130 && f.ground) {
        if (far > 10 && !edge(world, f, f.face)) f.vx = f.face * Math.min(f.def.speed, far / 6);
        if (Math.abs(f.vx) > 0.5 && f.clock % 6 === 0) world.emit('dust', f.x, f.y);
        if (f.t <= 0 && far < 26 && Math.abs(dy) < 70) { set(f, 'ready', 34); world.emit('creak', f.x, f.y - 4); }
      }
      return;
    }
    if (f.state === 'ready') { f.vx = 0; if (f.clock % 5 === 0) world.emit('dust', f.x, f.y); if (f.t <= 0) { set(f, 'strike', 26); f.vy = -8.6; world.emit('root', f.x, f.y); } return; }
    if (f.state === 'strike') { touch(world, f); if (f.t <= 0) set(f, 'after', 110); return; }
    walk(f, 0); touch(world, f, 8); if (f.t <= 0) { set(f, 'dig', 70); world.emit('root', f.x, f.y); }
  },
  knobi(world, f, p, dx, dy, far) {
    f.t--; f.face = Math.sign(dx) || 1;
    if (f.state === 'idle' && !f.awake) { f.vx = f.vy = 0; if (far < 190 && dy > -20) { f.awake = true; set(f, 'ready', 18); world.emit('buzz', f.x, f.y); } return; }
    if (f.state === 'ready') { f.vx *= 0.8; f.vy *= 0.8; if (f.t <= 0) { set(f, 'strike', 54); f.dive = f.face; f.deep = Math.max(1.5, Math.min(7, (dy - 14) / 17)); } return; }
    if (f.state === 'strike') { f.face = f.dive; f.vx = f.dive * f.def.speed; f.vy = f.deep * Math.cos((1 - f.t / 54) * Math.PI); touch(world, f); if (f.t <= 0) { set(f, 'idle', 60 + (f.id % 5) * 9); f.vy *= 0.2; } return; }
    f.vx += Math.max(-0.14, Math.min(0.14, (p.x - f.face * 120 - f.x) * 0.01 - f.vx * 0.07)); f.vy += Math.max(-0.14, Math.min(0.14, (p.y - 130 + Math.sin(f.clock * 0.06) * 14 - f.y) * 0.014 - f.vy * 0.09));
    if (f.t <= 0 && far < 230 && dy > 20 && dy < 230) set(f, 'ready', 18);
  },
  /** Hovers above the hero and drops cans. The can beeps before it falls. */
  drohne(world, f, p, dx, dy, far) {
    f.t--; f.face = Math.sign(dx) || 1;
    if (f.state === 'ready') { f.vx *= 0.8; f.vy *= 0.8; if (f.t % 8 === 0) world.emit('beep', f.x, f.y); if (f.t <= 0) { set(f, 'strike', 12); shoot(world, { kind: 'can', side: 'foe', dmg: f.def.dmg / 0.4, direct: f.def.dmg, radius: 44, x: f.x, y: f.y + 6, vx: 0, vy: 1, g: 0.2, r: 6, life: 150 }); f.vy = -2; } return; }
    if (f.state === 'strike') { if (f.t <= 0) set(f, 'idle', 80 + (f.id % 5) * 9); return; }
    const tx = f.seen ? p.x + p.vx * 14 : f.homeX + Math.sin(f.clock * 0.02) * 70; const ty = f.seen ? p.y - 150 + Math.sin(f.clock * 0.05 + f.id) * 12 : f.homeY;
    f.vx += Math.max(-0.13, Math.min(0.13, (tx - f.x) * 0.012 - f.vx * 0.09)); f.vy += Math.max(-0.12, Math.min(0.12, (ty - f.y) * 0.012 - f.vy * 0.08));
    if (f.seen && f.t <= 0 && far < 34 && dy > 60 && world.grid.clear(f.x, f.y, p.x, p.y - 20)) set(f, 'ready', 24);
  },
  /** Bolted to the floor. Builds up steam, then pours hot coffee in a high arc. */
  kaffee(world, f, p, dx, dy, far) {
    f.t--; f.vx = 0; f.face = Math.sign(dx) || 1;
    if (f.state === 'ready') { if (f.clock % 6 === 0) world.emit('dust', f.x, f.y - 52); if (f.t <= 0) set(f, 'strike', 40); return; }
    if (f.state === 'strike') {
      if (f.t % 8 === 0) { const time = Math.max(34, Math.min(66, far / 5)); shoot(world, { kind: 'coffee', side: 'foe', dmg: f.def.dmg, x: f.x + f.face * 18, y: f.y - 34, vx: (dx - f.face * 18) / time + (world.random() - 0.5) * 0.7, vy: (dy + 14) / time - 0.12 * time, g: 0.24, r: 4, life: 130 }); if (f.t % 16 === 0) world.emit('spit', f.x + f.face * 18, f.y - 34); }
      if (f.t <= 0) set(f, 'idle', 110 + (f.id % 4) * 10); return;
    }
    if (f.seen && f.t <= 0 && far < 320 && Math.abs(dy) < 150) set(f, 'ready', 40);
  },
  /** Whirls across the floor until the cable is at its end. Then he is dizzy. */
  mixer(world, f, p, dx, dy, far) {
    f.t--;
    if (f.state === 'ready') { walk(f, 0, 0.5); if (f.t <= 0) set(f, 'strike', 84); return; }
    if (f.state === 'strike') {
      if (f.wall || (f.ground && edge(world, f, f.face))) f.face = -f.face;
      walk(f, f.face * 3.7, 0.3); touch(world, f, f.def.dmg, 10); if (f.t % 10 === 0) world.emit('whirl', f.x, f.y - 16);
      if (f.t <= 0) { set(f, 'idle', 60); f.stun = 70; world.emit('creak', f.x, f.y - 20); } return;
    }
    f.face = Math.sign(dx) || 1; touch(world, f, 8);
    if (f.seen && f.t <= 0 && far < 190 && Math.abs(dy) < 60 && f.ground) { set(f, 'ready', 30); world.emit('buzz', f.x, f.y - 20); return; }
    walk(f, f.seen && !(f.ground && edge(world, f, f.face)) ? f.face * f.def.speed : 0);
  },
  /** Keeps its distance and throws three splinters. */
  eis(world, f, p, dx, dy, far) {
    f.t--; f.face = Math.sign(dx) || 1; touch(world, f, 7);
    if (f.state === 'ready') { walk(f, 0, 0.3); if (f.t <= 0) { set(f, 'strike', 16); const a = Math.atan2(dy + 4, dx); for (const k of [-0.2, 0, 0.2]) shoot(world, { kind: 'shard', side: 'foe', dmg: f.def.dmg, x: f.x + f.face * 14, y: f.y - 30, vx: Math.cos(a + k) * 4.8, vy: Math.sin(a + k) * 4.8, r: 4, life: 90 }); f.vx = -f.face * 1.8; world.emit('sting', f.x, f.y - 30); } return; }
    if (f.state === 'strike') { if (f.t <= 0) set(f, 'idle', 100 + (f.id % 5) * 9); return; }
    if (f.seen && f.t <= 0 && far < 270 && Math.abs(dy) < 120 && world.grid.clear(f.x, f.y - 30, p.x, p.y - 26)) { set(f, 'ready', 30); return; }
    const dir = far < 120 ? -f.face : far > 220 ? f.face : 0; walk(f, f.seen && dir && !(f.ground && edge(world, f, dir)) ? dir * f.def.speed : 0, 0.12);
  },
  /** Two slices, high up and down again: one on the hero, one behind. */
  toast(world, f, p, dx, dy, far) {
    f.t--; f.face = Math.sign(dx) || 1; touch(world, f, 8);
    if (f.state === 'ready') { walk(f, 0); if (f.t <= 0) { set(f, 'strike', 18); for (const k of [0, 62]) { const time = 58 + k * 0.2; shoot(world, { kind: 'slice', side: 'foe', dmg: f.def.dmg, x: f.x, y: f.y - 36, vx: (dx + f.face * k) / time, vy: (dy + 20) / time - 0.13 * time, g: 0.26, r: 7, life: 160 }); } f.vy = -3; world.emit('toss', f.x, f.y - 36); } return; }
    if (f.state === 'strike') { if (f.t <= 0) set(f, 'idle', 100 + (f.id % 4) * 12); return; }
    if (f.seen && f.t <= 0 && far < 340) { set(f, 'ready', 34); return; }
    const dir = far < 100 ? -f.face : f.face; walk(f, f.seen && (far < 100 || far > 260) && !(f.ground && edge(world, f, dir)) ? dir * f.def.speed : 0);
  },
  /** Small, fast, rarely alone. */
  ratte(world, f, p, dx, dy, far) {
    f.t--;
    if (f.state === 'ready') { walk(f, 0, 0.6); if (f.t <= 0) { set(f, 'strike', 34); f.vy = -6.4; f.vx = f.face * 5; world.emit('buzz', f.x, f.y); } return; }
    if (f.state === 'strike') { touch(world, f); if (f.ground && f.t < 28) { f.vx *= 0.8; if (f.t <= 0) set(f, 'after', 34); } else if (f.t <= -40) set(f, 'after', 34); return; }
    if (f.state === 'after') { walk(f, 0, 0.4); if (f.t <= 0) set(f, 'walk', 20); return; }
    f.face = Math.sign(dx) || 1; if (!f.seen) { walk(f, 0); return; }
    if (far < 96 && f.t <= 0 && Math.abs(dy) < 60 && f.ground) { set(f, 'ready', 16); return; }
    if (f.ground && f.wall) f.vy = -9;
    walk(f, f.ground && edge(world, f, f.face) && dy < 40 ? 0 : f.face * f.def.speed * (0.8 + (f.id % 4) * 0.08));
  },
  /** Slow and stubborn. Falls over, and gets up once more unless someone finishes the job (see World.defeat). */
  zombie(world, f, p, dx, dy, far) {
    f.t--;
    if (f.state === 'down') { f.vx *= 0.8; if (f.t < 40 && f.t % 8 === 0) world.emit('dust', f.x, f.y); if (f.t <= 0) { set(f, 'walk', 20); f.vy = -4; world.emit('groan', f.x, f.y - 30); } return; }
    if (f.state === 'ready') { walk(f, 0, 0.4); if (f.t <= 0) { set(f, 'strike', 20); f.vx = f.face * 4.4; world.emit('chomp', f.x + f.face * 16, f.y - 28); } return; }
    if (f.state === 'strike') { f.vx *= 0.9; touch(world, { ...f, x: f.x + f.face * 12 }, f.def.dmg, 4); if (f.t <= 0) set(f, 'walk', 50); return; }
    f.face = Math.sign(dx) || 1; if (!f.seen) { walk(f, 0); return; }
    if (far < 52 && Math.abs(dy) < 44 && f.t <= 0 && f.ground) { set(f, 'ready', 28); return; }
    if (f.ground && f.wall && f.clock % 50 === 0) f.vy = -9.4;
    walk(f, f.ground && edge(world, f, f.face) && dy < 40 ? 0 : f.face * f.def.speed * (0.8 + (f.id % 5) * 0.12) * (Math.sin(f.clock * 0.12) > -0.6 ? 1 : 0.2), 0.15);
  },
  /** Floats through walls, but only while nobody looks at it. */
  geist(world, f, p, dx, dy, far) {
    f.t--; f.face = Math.sign(dx) || 1; const watched = world.players.some((q) => !q.dead && Math.abs(q.x - f.x) < 330 && Math.sign(f.x - q.x) === q.face);
    if (f.state === 'ready') { f.vx *= 0.8; f.vy *= 0.8; if (f.t <= 0) { const d = Math.hypot(dx, dy - 20) || 1; f.vx = (dx / d) * 5; f.vy = ((dy - 20) / d) * 5; set(f, 'strike', 34); world.emit('groan', f.x, f.y - 20); } return; }
    if (f.state === 'strike') { touch(world, f); if (f.t <= 0) set(f, 'idle', 80 + (f.id % 5) * 9); return; }
    if (!f.seen) { f.vx = 0; f.vy = Math.sin(f.clock * 0.05) * 0.3; return; }
    const speed = watched ? 0.35 : f.def.speed; const d = Math.hypot(dx, dy - 26) || 1;
    f.vx += ((dx / d) * speed - f.vx) * 0.08; f.vy += (((dy - 26) / d) * speed + Math.sin(f.clock * 0.08) * 0.35 - f.vy) * 0.08;
    if (f.t <= 0 && far < 120 && Math.abs(dy) < 90) set(f, 'ready', 26);
  },
  /** Jumps back and forth and throws salami, one low and one high. */
  pizza(world, f, p, dx, dy, far) {
    f.t--; f.face = Math.sign(dx) || 1; touch(world, f, 7);
    if (f.state === 'ready') { walk(f, 0, 0.5); if (f.t <= 0) { set(f, 'strike', 16); const a = Math.atan2(dy + 4, dx); for (const k of [-0.09, 0.13]) shoot(world, { kind: 'salami', side: 'foe', dmg: f.def.dmg, x: f.x + f.face * 14, y: f.y - 26, vx: Math.cos(a + k) * 5.4, vy: Math.sin(a + k) * 5.4, r: 5, life: 90 }); world.emit('toss', f.x, f.y - 26); } return; }
    if (f.state === 'strike') { if (f.t <= 0) set(f, 'idle', 90 + (f.id % 5) * 9); return; }
    if (!f.seen) return;
    if (f.t <= 0 && f.ground && far < 280 && Math.abs(dy) < 120) { set(f, 'ready', 26); return; }
    if (f.ground && f.clock % 80 === 0) { const d = far < 140 ? -f.face : f.face; if (!edge(world, { ...f, w: f.w + 130 }, d)) { f.vy = -9; f.vx = d * 3.4; } }
    if (f.ground) walk(f, far > 210 && !edge(world, f, f.face) ? f.face * f.def.speed : 0, 0.2);
  },
  /** Jumps high and comes down hard. The landing hurts nearby. */
  burger(world, f, p, dx, dy, far) {
    f.t--; if (f.state !== 'strike') f.face = Math.sign(dx) || 1; touch(world, f, 9);
    if (f.state === 'ready') { walk(f, 0, 0.5); if (f.t <= 0) { set(f, 'strike', 120); f.vy = -12.4; f.ground = false; f.jump = Math.max(-4.6, Math.min(4.6, dx / 40)); world.emit('leap', f.x, f.y); } return; }
    if (f.state === 'strike') {
      if (f.t < 114 && f.ground) { f.vx = 0; set(f, 'after', 62); world.emit('smash', f.x, f.y); world.emit('quake', f.x, f.y); world.shakeBy(6); for (const q of world.targets('foe')) if (Math.abs(q.x - f.x) < 66 && Math.abs(q.y - f.y) < 26) world.damage(q, f.def.dmg, { x: f.x, push: 6, up: 6 }); return; }
      f.vx = f.jump; f.deep = p.y; if (f.t <= 0) set(f, 'after', 30); return;
    }
    if (f.state === 'after') { walk(f, 0); if (f.t <= 0) set(f, 'idle', 60); return; }
    if (f.seen && f.t <= 0 && f.ground && far < 230 && Math.abs(dy) < 130) { set(f, 'ready', 34); return; }
    walk(f, f.seen && !(f.ground && edge(world, f, f.face)) ? f.face * f.def.speed : 0);
  },
  /** Scuttles up and stings over its own back. */
  skorpion(world, f, p, dx, dy, far) {
    f.t--;
    if (f.state === 'ready') { walk(f, 0, 0.4); if (f.t <= 0) { set(f, 'strike', 18); f.vx = f.face * 3; world.emit('sting', f.x + f.face * 20, f.y - 20); } return; }
    if (f.state === 'strike') { f.vx *= 0.88; touch(world, { ...f, h: 44, x: f.x + f.face * 18 }, f.def.dmg, 6); if (f.t <= 0) set(f, 'after', 46); return; }
    if (f.state === 'after') { walk(f, 0, 0.3); touch(world, f, 6); if (f.t <= 0) set(f, 'walk', 0); return; }
    f.face = Math.sign(dx) || 1; touch(world, f, 6); if (!f.seen) { walk(f, 0); return; }
    if (far < 70 && Math.abs(dy) < 56 && f.t <= 0 && f.ground) { set(f, 'ready', 26); return; }
    if (f.ground && f.wall) f.vy = -9;
    walk(f, f.ground && edge(world, f, f.face) && dy < 40 ? 0 : f.face * f.def.speed * (0.85 + (f.id % 4) * 0.1));
  },
  /** Looks like any other cactus. Until it doesn't. */
  kaktus(world, f, p, dx, dy, far) {
    f.t--; f.vx = 0; f.face = Math.sign(dx) || 1; touch(world, f, 7);
    if (f.state === 'ready') { if (f.t <= 0) { set(f, 'strike', 16); for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.02 + i * 0.16); shoot(world, { kind: 'spine', side: 'foe', dmg: f.def.dmg, x: f.x + Math.cos(a) * 12, y: f.y - 28 + Math.sin(a) * 10, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4, r: 4, life: 80 }); } world.emit('sting', f.x, f.y - 30); } return; }
    if (f.state === 'strike') { if (f.t <= 0) set(f, 'idle', 104 + (f.id % 4) * 10); return; }
    if (f.seen && far < 190 && Math.abs(dy) < 130 && f.t <= 0) set(f, 'ready', 34);
  },
  /** Circles, dives, and sticks in the sand with its beak. */
  geier(world, f, p, dx, dy, far) {
    f.t--;
    if (f.state === 'ready') { f.face = Math.sign(dx) || 1; f.vx *= 0.8; f.vy = -0.5; if (f.t <= 0) { const d = Math.hypot(dx, dy - 10) || 1; f.vx = (dx / d) * f.def.speed; f.vy = Math.max(2.4, ((dy - 10) / d) * f.def.speed); set(f, 'strike', 64); world.emit('buzz', f.x, f.y); } return; }
    if (f.state === 'strike') { touch(world, f); if (world.grid.solidPx(f.x + f.vx, f.y + f.vy + 6)) { f.vx = f.vy = 0; f.stun = 60; set(f, 'after', 26); world.emit('smash', f.x, f.y); } else if (f.t <= 0) set(f, 'idle', 60); return; }
    if (f.state === 'after') { f.vx *= 0.8; f.vy = -1.6; if (f.t <= 0) set(f, 'idle', 80 + (f.id % 5) * 10); return; }
    f.face = Math.sign(dx) || 1; const tx = f.seen ? p.x + Math.cos(f.clock * 0.026 + f.id) * 120 : f.homeX + Math.sin(f.clock * 0.02) * 60; const ty = f.seen ? p.y - 150 + Math.sin(f.clock * 0.05) * 14 : f.homeY;
    f.vx += Math.max(-0.14, Math.min(0.14, (tx - f.x) * 0.01 - f.vx * 0.08)); f.vy += Math.max(-0.14, Math.min(0.14, (ty - f.y) * 0.012 - f.vy * 0.09));
    if (f.seen && f.t <= 0 && dy > 70 && far < 180 && world.grid.clear(f.x, f.y, p.x, p.y - 20)) set(f, 'ready', 30);
  },
  /** Sends a roll of toilet paper over the floor. Three-ply. */
  mumie(world, f, p, dx, dy, far) {
    f.t--; f.face = Math.sign(dx) || 1; touch(world, f, 8);
    if (f.state === 'ready') { walk(f, 0, 0.3); if (f.t <= 0) { set(f, 'strike', 18); shoot(world, { kind: 'paper', side: 'foe', dmg: f.def.dmg, x: f.x + f.face * 18, y: f.y - 13, vx: f.face * 3.7, vy: 0, r: 9, life: 110 }); world.emit('toss', f.x, f.y - 20); } return; }
    if (f.state === 'strike') { if (f.t <= 0) set(f, 'idle', 110 + (f.id % 4) * 12); return; }
    if (f.seen && f.t <= 0 && far < 270 && Math.abs(dy) < 60 && f.ground) { set(f, 'ready', 34); if (f.id % 2) world.emit('groan', f.x, f.y - 30); return; }
    walk(f, f.seen && !(f.ground && edge(world, f, f.face)) ? f.face * f.def.speed * (Math.sin(f.clock * 0.1) > -0.5 ? 1 : 0.3) : 0, 0.15);
  },
  /** Full throttle in one direction. Never heard of brakes. */
  raser(world, f, p, dx, dy, far) {
    f.t--;
    if (f.state === 'ready') { walk(f, 0, 0.4); if (f.t % 9 === 0) world.emit('dust', f.x - f.face * 24, f.y); if (f.t <= 0) { set(f, 'strike', 80); world.emit('charge', f.x, f.y); } return; }
    if (f.state === 'strike') { walk(f, f.face * f.def.speed, 0.4); touch(world, f, f.def.dmg, 2); if (f.t % 8 === 0) world.emit('dust', f.x - f.face * 26, f.y); if (f.wall) { f.vx = -f.face * 2; f.vy = -4; set(f, 'after', 30); f.stun = 60; world.emit('smash', f.x + f.face * 24, f.y - 16); } else if (f.t <= 0 || (f.ground && edge(world, f, f.face))) { f.vx = 0; set(f, 'after', 60); } return; }
    if (f.state === 'after') { walk(f, 0, 0.3); touch(world, f, 6); if (f.t <= 0) set(f, 'idle', 30); return; }
    f.face = Math.sign(dx) || 1; touch(world, f, 6); walk(f, f.seen && far > 230 && !(f.ground && edge(world, f, f.face)) ? f.face * 1.8 : 0, 0.3);
    if (f.seen && f.t <= 0 && f.ground && far < 280 && Math.abs(dy) < 50) { set(f, 'ready', 38); world.emit('charge', f.x, f.y); }
  },
  /** Three peas, then under the helmet. Nothing gets through that helmet. */
  rosen(world, f, p, dx, dy, far) {
    f.t--; f.invulnerable = f.state === 'after' && f.t > 0; if (f.state !== 'after') f.face = Math.sign(dx) || 1;
    if (f.state === 'ready') { walk(f, 0, 0.4); if (f.t <= 0) set(f, 'strike', 25); return; }
    if (f.state === 'strike') { walk(f, 0, 0.4); if (f.t % 8 === 0) { shoot(world, { kind: 'pea', side: 'foe', dmg: f.def.dmg, x: f.x + f.face * 18, y: f.y - 15, vx: f.face * 5, vy: Math.max(-1.6, Math.min(1.6, dy / 60)), r: 4, life: 80 }); world.emit('sting', f.x + f.face * 18, f.y - 15); } if (f.t <= 0) set(f, 'after', 48); return; }
    if (f.state === 'after') { walk(f, 0, 0.4); if (f.t <= 0) set(f, 'walk', 50 + (f.id % 5) * 9); return; }
    touch(world, f, 6); if (!f.seen) { walk(f, 0); return; }
    if (f.t <= 0 && f.ground && far < 240 && Math.abs(dy) < 80) { set(f, 'ready', 26); return; }
    if (f.ground && f.wall) f.vy = -9; const dir = far < 90 ? -f.face : f.face;
    walk(f, (far > 170 || far < 90) && !(f.ground && edge(world, f, dir)) ? dir * f.def.speed * (0.85 + (f.id % 4) * 0.1) : 0);
  },
  /** The red line shows where he aims. A blink before the shot he stops following. */
  spargel(world, f, p, dx, dy, far) {
    f.t--; f.face = Math.sign(dx) || 1; touch(world, f, 7);
    if (f.state === 'ready') { walk(f, 0, 0.4); if (f.t > 17) f.aim = Math.atan2(dy + 20, dx - f.face * 34); if (f.t <= 0) { const a = f.aim ?? 0; set(f, 'strike', 14); shoot(world, { kind: 'bullet', side: 'foe', dmg: f.def.dmg, x: f.x + f.face * 34, y: f.y - 43, vx: Math.cos(a) * 14, vy: Math.sin(a) * 14, r: 4, life: 60 }); f.vx = -f.face * 1.6; world.emit('rifle', f.x + f.face * 40, f.y - 43); } return; }
    if (f.state === 'strike') { f.vx *= 0.8; if (f.t <= 0) set(f, 'idle', 104 + (f.id % 5) * 11); return; }
    if (f.seen && f.t <= 0 && f.ground && far < 390 && far > 40 && Math.abs(dy) < 170 && world.grid.clear(f.x, f.y - 43, p.x, p.y - 26)) { set(f, 'ready', 58); return; }
    const dir = far < 150 ? -f.face : far > 330 ? f.face : 0; walk(f, f.seen && dir && !(f.ground && edge(world, f, dir)) ? dir * f.def.speed : 0, 0.12);
  },
  /** Flies over and drops seeds all the way. */
  paprika(world, f, p, dx, dy, far) {
    f.t--;
    if (f.state === 'ready') { f.face = Math.sign(dx) || 1; f.vx = -f.face * 0.5; f.vy *= 0.85; if (f.t <= 0) { set(f, 'strike', 74); f.dive = f.face; world.emit('buzz', f.x, f.y); } return; }
    if (f.state === 'strike') { f.face = f.dive; f.vx += (f.dive * f.def.speed - f.vx) * 0.2; f.vy *= 0.9; if (f.t % 12 === 0) { shoot(world, { kind: 'seed', side: 'foe', dmg: f.def.dmg, x: f.x + f.face * 16, y: f.y, vx: f.dive * 1.6, vy: 2.6, g: 0.1, r: 4, life: 90 }); world.emit('sting', f.x, f.y); } touch(world, f, 7); if (f.t <= 0) set(f, 'idle', 80 + (f.id % 5) * 9); return; }
    f.face = Math.sign(dx) || 1; const tx = f.seen ? p.x - f.face * 150 : f.homeX + Math.sin(f.clock * 0.02) * 60; const ty = f.seen ? p.y - 135 + Math.sin(f.clock * 0.05 + f.id) * 10 : f.homeY + Math.sin(f.clock * 0.05) * 10;
    f.vx += Math.max(-0.12, Math.min(0.12, (tx - f.x) * 0.01 - f.vx * 0.08)); f.vy += Math.max(-0.13, Math.min(0.13, (ty - f.y) * 0.012 - f.vy * 0.08));
    if (f.seen && f.t <= 0 && dy > 60 && far < 240) set(f, 'ready', 26);
  },
  /** Slow, thick, and in no hurry. The shell can be seen coming. */
  panzer(world, f, p, dx, dy, far) {
    f.t--; touch(world, f, 10);
    if (f.state === 'ready') { walk(f, 0, 0.2); if (f.t % 8 === 0) world.emit('charge', f.x + f.face * 46, f.y - 45); if (f.t <= 0) { set(f, 'strike', 16); const lob = dy < -50 ? 1 : 0; const time = Math.max(40, Math.min(76, far / 5)); shoot(world, { kind: 'shell', side: 'foe', dmg: f.def.dmg / 0.4, direct: f.def.dmg, radius: 42, x: f.x + f.face * 48, y: f.y - (lob ? 45 : 24), vx: lob ? (dx - f.face * 48) / time : f.face * 4.4, vy: lob ? (dy + 20) / time - 0.13 * time : 0, g: lob ? 0.26 : 0, r: 7, life: 130 }); f.vx = -f.face * 2.4; world.emit('cannon', f.x + f.face * 52, f.y - 45); world.shakeBy(4); } return; }
    if (f.state === 'strike') { f.vx *= 0.85; if (f.t <= 0) set(f, 'idle', 108 + (f.id % 4) * 12); return; }
    const want = Math.sign(dx) || 1; if (want !== f.face) { f.turn = (f.turn ?? 0) + 1; walk(f, 0); if (f.turn > 50) { f.face = want; f.turn = 0; } return; } f.turn = 0;
    if (f.seen && f.t <= 0 && f.ground && far < 380 && Math.abs(dy) < 150) { set(f, 'ready', 46); return; }
    walk(f, f.seen && far > 170 && !(f.ground && edge(world, f, f.face)) ? f.face * f.def.speed : 0, 0.1);
  },
  /** Patches up the others and keeps out of the way. First on everybody's list. */
  sani(world, f, p, dx, dy, far) {
    f.t--; f.face = Math.sign(dx) || 1; const sick = world.foes.filter((q) => q !== f && !q.dead && q.hp < q.maxHp && Math.hypot(q.x - f.x, q.y - f.y) < 210);
    if (f.state === 'ready') { walk(f, 0, 0.4); if (f.t <= 0) { set(f, 'strike', 20); if (sick.length) for (const q of sick) { q.hp = Math.min(q.maxHp, q.hp + q.maxHp * 0.22); world.emit('patch', q.x, q.y - q.h); } else { const a = Math.atan2(dy + 4, dx); shoot(world, { kind: 'syringe', side: 'foe', dmg: f.def.dmg, x: f.x + f.face * 18, y: f.y - 24, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, r: 4, life: 85 }); world.emit('toss', f.x, f.y - 24); } } return; }
    if (f.state === 'strike') { walk(f, 0, 0.4); if (f.t <= 0) set(f, 'idle', 90 + (f.id % 4) * 10); return; }
    if (f.seen && f.t <= 0 && f.ground && (sick.length || far < 260 && Math.abs(dy) < 110)) { set(f, 'ready', 34); return; }
    const dir = far < 170 ? -f.face : far > 300 ? f.face : 0; walk(f, f.seen && dir && !(f.ground && edge(world, f, dir)) ? dir * f.def.speed : 0);
  },
  /** As big as a house, and about as quick. Both fists on the floor send a wave each way. */
  koloss(world, f, p, dx, dy, far) {
    f.t--; if (f.state !== 'strike') touch(world, f, 11);
    if (f.state === 'ready') { walk(f, 0, 0.3); if (f.t <= 0) { set(f, 'strike', 24); if (f.long) { const time = Math.max(44, Math.min(76, far / 5)); for (const k of [0, 70]) shoot(world, { kind: 'cabbage', side: 'foe', dmg: 40, direct: 15, radius: 44, x: f.x + f.face * 30, y: f.y - 110, vx: (dx + f.face * k - f.face * 30) / time, vy: (dy + 90) / time - 0.14 * time, g: 0.28, r: 9, life: 150 }); world.emit('toss', f.x, f.y - 110); } else { for (const dir of [-1, 1]) shoot(world, { kind: 'wave', side: 'foe', dmg: 15, x: f.x + dir * 50, y: f.y - 3, vx: dir * 4.4, vy: 0, r: 9, life: 90, pierce: true, hitBy: new Set() }); for (const q of world.targets('foe')) if (Math.abs(q.x - f.x - f.face * 44) < 52 && q.y > f.y - 60 && q.y - q.h < f.y) world.damage(q, f.def.dmg, { x: f.x, push: 9, up: 7 }); world.emit('quake', f.x + f.face * 40, f.y); world.shakeBy(10); } } return; }
    if (f.state === 'strike') { f.vx *= 0.7; if (f.t <= 0) set(f, 'after', 62); return; }
    if (f.state === 'after') { walk(f, 0); if (f.t <= 0) set(f, 'idle', 34); return; }
    f.face = Math.sign(dx) || 1; if (f.seen && f.t <= 0 && f.ground && far < 360) { f.long = far > 170 || dy < -70; set(f, 'ready', 46); world.emit('grunt', f.x, f.y - 90); return; }
    walk(f, f.seen && far > 90 && !(f.ground && edge(world, f, f.face)) ? f.face * f.def.speed : 0, 0.12);
  },
  griller(world, f, p, dx, dy, far) {
    f.t--; touch(world, f, 10);
    if (f.state === 'ready') { walk(f, 0, 0.3); if (f.t <= 0) set(f, 'strike', 95); return; }
    if (f.state === 'strike') {
      walk(f, f.face * 0.35);
      if (f.t % 3 === 0) { const a = Math.sin(f.t * 0.12) * 0.3 - 0.05; shoot(world, { kind: 'flame', side: 'foe', dmg: f.def.dmg, x: f.x + f.face * 50, y: f.y - 36, vx: f.face * Math.cos(a) * 6.4, vy: Math.sin(a) * 6.4, r: 8, life: 27, pierce: true }); }
      if (f.t % 12 === 0) world.emit('flameloop', f.x, f.y);
      if (f.t <= 0) set(f, 'idle', 85);
      return;
    }
    f.face = Math.sign(dx) || 1;
    walk(f, far > 110 && !(f.ground && edge(world, f, f.face)) ? f.face * f.def.speed : 0);
    if (far < 200 && f.t <= 0 && Math.abs(dy) < 110) { set(f, 'ready', 44); world.emit('alert', f.x, f.y - 84); }
    if (far > 200 && f.t <= -80) { set(f, 'idle', 60); for (const v of [4, 6]) shoot(world, { kind: 'steak', side: 'foe', dmg: 14, x: f.x, y: f.y - 50, vx: f.face * v, vy: -7, g: 0.3, r: 6, life: 120 }); }
  },
};
