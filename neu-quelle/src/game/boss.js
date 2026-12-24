// The Brokkolossus: three phases, five attacks and very bad breath.
import { move } from './grid.js';
import { BOSS, KING, WOLF, SPIT, WORM, TOFU } from '../data/foes.js';
import { shoot } from './shots.js';
import { newFoe } from './foes.js';

const GRAVITY = 0.62;
export function newBoss(id, x, y, from, to, { king, wolf, spit, worm, tofu, titan, mad = 0, life = 1, share = 1, name, title, end } = {}) {
  const KIND = tofu ? TOFU : worm ? WORM : spit ? SPIT : wolf ? WOLF : king ? KING : BOSS;
  const BASE = { ...KIND, titan: !!titan, hp: Math.round(KIND.hp * life), xp: Math.round(KIND.xp * share), score: Math.round(KIND.score * share), name: name ?? KIND.name, title: title ?? KIND.title, end: end ?? KIND.end };
  return { id, isBoss: true, def: BASE, kind: 'boss', x, y, homeX: x, floor: y, from, to, vx: 0, vy: 0, w: BASE.w, h: BASE.h, hp: BASE.hp, maxHp: BASE.hp, face: -1, awake: false, dead: false, state: 'sleep', t: 0, clock: 0, mood: mad, mad, flash: 0, stun: 0, roots: [], last: '', heavy: true, invulnerable: false };
}

const PLAN = [['slam', 'toss', 'leap'], ['slam', 'toss', 'leap', 'roots', 'call'], ['slam', 'toss', 'leap', 'roots', 'gas', 'leap']];
const ROYAL = [['slam', 'leaves', 'leap'], ['leaves', 'rain', 'leap', 'call', 'slam'], ['leaves', 'rain', 'roots', 'leap', 'rain', 'slam']];
const GRIND = [['slam', 'blades', 'toss'], ['blades', 'suck', 'toss', 'call', 'slam'], ['blades', 'suck', 'rain', 'leap', 'slam']];
const KEBAB = [['slices', 'roll', 'slam'], ['slices', 'roll', 'call', 'sauce', 'toss'], ['roll', 'slices', 'sauce', 'rain', 'leap']];
const DIGGER = [['slices', 'dive', 'weeds'], ['dive', 'slices', 'weeds', 'call', 'toss'], ['dive', 'weeds', 'roots', 'rain', 'slices']];
/** Tofu tastes like whatever you cook it with. So he fights like everybody else, too. */
const MIMIC = [['salvo', 'cubes', 'slices'], ['salvo', 'beam', 'blades', 'cubes', 'call'], ['beam', 'salvo', 'leaves', 'cubes', 'leap', 'weeds']];
const TASTE = { slices: 'Nach Döner-Art!', blades: 'Nach Metzger-Art!', leaves: 'Nach Königs-Art!', weeds: 'Nach Wüsten-Art!', leap: 'Nach Brokkoli-Art!' };
/** The later bosses throw softer things and always leave a gap right where the hero stands. */
const soft = (b) => b.def.wolf || b.def.spit || b.def.worm || b.def.tofu;
const bomb = (b) => (b.def.tofu ? 'tofu' : b.def.worm ? 'egg' : b.def.spit ? 'steak' : b.def.wolf ? 'can' : null);
const set = (b, state, t) => { b.state = state; b.t = t; };

export function updateBoss(world, b) {
  const players = world.players.filter((q) => !q.dead);
  if (b.state === 'gone') return;
  b.clock++;
  if (b.flash > 0) b.flash--;
  b.stun = b.burn = b.slow = 0;
  if (!b.awake) {
    world.gather(b, players, b.from, b.to, b.floor);
    if (players.length && players.every((q) => q.x > b.from + 40)) { b.awake = true; b.invulnerable = true; set(b, 'intro', 150); world.emit('bossintro', b.x, b.y - 90); }
    return;
  }
  for (const q of players) q.x = Math.max(b.from + q.w / 2, Math.min(b.to - q.w / 2, q.x));
  if (b.hp <= 0 && b.state !== 'dying') { b.dead = true; b.roots = []; set(b, 'dying', 190); world.clouds = []; for (const s of world.shots) if (s.side === 'foe') s.life = 0; for (const f of world.foes) if (f.x > b.from) world.defeat(f, { fuse: true }); world.freeze = 20; world.emit('bosshurt', b.x, b.y - 90, { steel: !!b.def.wolf, meat: !!b.def.spit, worm: !!b.def.worm, tofu: !!b.def.tofu }); }
  if (b.state === 'dying') {
    if (--b.t % 9 === 0) { world.emit('boom', b.x + (world.random() - 0.5) * 120, b.y - world.random() * 160, { radius: 40 + world.random() * 40 }); world.shakeBy(8); }
    if (b.t <= 0) {
      set(b, 'gone', 0); world.xp += b.def.xp; world.score += b.def.score; if (!world.nextRound()) { world.bossDown = true; world.outro = world.level.finale ? 420 : 260; } world.shakeBy(16);
      world.emit('bossdead', b.x, b.y - 80, { steel: !!b.def.wolf, meat: !!b.def.spit, worm: !!b.def.worm, tofu: !!b.def.tofu }); for (let i = 0; i < 40; i++) world.drop('scrap', b.x + (world.random() - 0.5) * 60, b.y - 60 - world.random() * 80);
    }
    return;
  }
  if (!players.length) { // Everyone is down: the boss takes a breath and starts over.
    if (b.state !== 'sleep') { b.awake = false; b.hp = Math.min(b.maxHp, b.hp + b.maxHp * world.ease.heal); b.mood = b.mad; b.x = b.homeX; b.y = b.floor; b.vx = b.vy = 0; b.roots = []; b.invulnerable = false; world.clouds = []; set(b, 'sleep', 0); for (const f of world.foes) if (f.x > b.from) f.dead = true; world.emit('bossreset', b.x, b.y); }
    return;
  }
  b.h = b.state === 'roll' && b.long - b.t > 42 ? 66 : b.state === 'dive' && b.long - b.t > 40 ? 10 : b.def.h;
  const p = world.nearestPlayer(b.x, b.y);
  const mood = Math.max(b.mad, b.hp < b.maxHp * 0.33 ? 2 : b.hp < b.maxHp * 0.68 ? 1 : 0);
  if (mood > b.mood && b.ground !== false) { b.mood = mood; b.invulnerable = true; set(b, 'roar', 95); world.emit('roar', b.x, b.y - 120, { spit: b.def.spit, worm: b.def.worm, tofu: b.def.tofu }); world.shakeBy(14); for (let i = 0; i < 3; i++) world.drop('heart', b.x, b.y - 120); }
  b.t--;
  ACT[b.state](world, b, p);
  b.vy = Math.min(14, b.vy + GRAVITY);
  const fell = b.vy; const was = b.ground;
  move(world.grid, b, [], true); // planks do not carry him
  b.x = Math.max(b.from + 50, Math.min(b.to - 50, b.x));
  if (b.ground && !was && fell > 6) landing(world, b);
  updateRoots(world, b);
  if (b.h > 20) for (const q of players) if (Math.abs(q.x - b.x) < (q.w + b.w) / 2 - (b.h < 100 ? 30 : 8) && q.y > b.y - (b.h < 100 ? 36 : b.h - 20) && q.y - q.h < b.y) world.damage(q, 14, { x: b.x, push: 8, up: 5 });
}

function wave(world, b, dir, v) { shoot(world, { kind: 'wave', side: 'foe', dmg: 18, x: b.x + dir * 60, y: b.floor - 3, vx: dir * v, vy: 0, r: 9, life: 130, pierce: true, hitBy: new Set() }); }
function landing(world, b) {
  world.shakeBy(13); world.emit('quake', b.x, b.y);
  for (const dir of [-1, 1]) wave(world, b, dir, 4.6 + b.mood * 0.7);
}
function choose(world, b) {
  const plan = (b.def.tofu ? MIMIC : b.def.worm ? DIGGER : b.def.spit ? KEBAB : b.def.wolf ? GRIND : b.def.king ? ROYAL : PLAN)[b.mood].filter((x) => x !== b.last && !(x === 'call' && world.foes.some((f) => f.x > b.from)));
  b.last = plan[Math.floor(world.random() * plan.length)];
  const time = { slam: 46, toss: 34, leap: 34, roots: 40, gas: 70, call: 50, leaves: 44, rain: 40, blades: 42, suck: 180, slices: 46, roll: 420, sauce: 60, dive: 230, weeds: 44, salvo: 88, beam: 104, cubes: 42 }[b.last];
  set(b, b.last, Math.round(time * (1 - b.mood * 0.12))); b.laps = 0; b.long = b.t; b.marks = [];
  if (b.def.tofu && TASTE[b.last]) world.emit('warn', b.x, b.y - 178, { text: TASTE[b.last] });
  world.emit('grunt', b.x, b.y - 110);
}
const rest = (b) => set(b, 'rest', [62, 48, 34][b.mood]);

const ACT = {
  intro(world, b) { if (b.t === 90) { world.emit('roar', b.x, b.y - 120, { spit: b.def.spit, worm: b.def.worm, tofu: b.def.tofu }); world.shakeBy(12); } if (b.t <= 0) { b.invulnerable = false; rest(b); } },
  roar(world, b) { b.vx = 0; if (b.t % 12 === 0) world.shakeBy(7); if (b.t <= 0) { b.invulnerable = false; rest(b); } },
  rest(world, b, p) { b.face = Math.sign(p.x - b.x) || 1; b.vx += (b.face * (0.7 + b.mood * 0.35) - b.vx) * 0.1; if (b.t <= 0) { b.vx = 0; choose(world, b); } },
  slam(world, b) {
    b.vx = 0;
    if (b.t > 0) return;
    for (const dir of [-1, 1]) { wave(world, b, dir, 5 + b.mood * 0.8); if (b.mood === 2) wave(world, b, dir, 3.2); }
    world.shakeBy(12); world.emit('quake', b.x + b.face * 50, b.floor);
    for (const q of world.targets('foe')) if (Math.abs(q.x - b.x - b.face * 60) < 60 && q.y > b.floor - 50) world.damage(q, 24, { x: b.x, push: 9, up: 6 });
    set(b, 'slammed', 26);
  },
  slammed(world, b) { if (b.t <= 0) rest(b); },
  toss(world, b, p) {
    b.vx = 0; b.face = Math.sign(p.x - b.x) || 1;
    if (b.t > 0) return;
    const n = (soft(b) ? 2 : 3) + b.mood * 2;
    for (let i = 0; i < n; i++) { const time = 46 + i * 5; const to = p.x + (i - (n - 1) / 2) * (soft(b) ? 112 : 62); // always leaves a gap right where the hero stands
      shoot(world, { kind: bomb(b) ?? 'floret', side: 'foe', dmg: soft(b) ? 30 : 40, direct: soft(b) ? 12 : undefined, radius: 44, x: b.x + b.face * 40, y: b.y - 130, vx: (to - b.x - b.face * 40) / time, vy: (p.y - b.y + 130) / time - 0.15 * time, g: 0.3, r: 8, life: 170 }); }
    world.emit('toss', b.x, b.y - 130); set(b, 'slammed', 24);
  },
  leap(world, b, p) { b.vx = 0; if (b.t <= 0) { b.vy = -14.5; b.ground = false; b.vx = Math.max(-8, Math.min(8, (p.x - b.x) / 44)); b.leapX = b.vx; set(b, 'flying', 200); world.emit('leap', b.x, b.y); } },
  flying(world, b) { b.vx = b.leapX; if (b.ground && b.t < 190) { b.vx = 0; rest(b); } if (b.t <= 0) rest(b); },
  roots(world, b, p) { b.vx = 0; if (b.t > 0) return; const n = 4 + b.mood; for (let i = 0; i < n; i++) b.roots.push({ x: Math.max(b.from + 20, Math.min(b.to - 20, p.x + (i - (n - 1) / 2) * 74 + (world.random() - 0.5) * 24)), t: 46 + i * 5, hit: false }); world.emit('rumble', b.x, b.floor); set(b, 'slammed', 40); },
  gas(world, b) { b.vx = 0; if (b.t === 40) world.emit('warn', b.x, b.y - 150, { text: 'Hoch mit dir!' }); if (b.t > 0) return; world.clouds.push({ kind: 'gas', x: (b.from + b.to) / 2, y: b.floor, w: b.to - b.from, h: 46, life: 170, dmg: 9 }); world.emit('fart', b.x, b.floor - 30); set(b, 'slammed', 120); },
  /** Saw blades roll over the floor to both sides. Jump, or stand on a plank. */
  blades(world, b, p) {
    b.vx = 0; b.face = Math.sign(p.x - b.x) || 1; if (b.t > 0) return;
    for (let i = 0; i <= b.mood; i++) for (const dir of b.mood ? [-1, 1] : [b.face]) shoot(world, { kind: 'blade', side: 'foe', dmg: 12, x: b.x + dir * (56 - i * 4), y: b.floor - 19, vx: dir * (4 - i * 1.3), vy: 0, r: 13, life: 210, pierce: true, hitBy: new Set() });
    world.emit('saw', b.x, b.floor - 20); world.emit('clang', b.x + b.face * 50, b.floor - 20); set(b, 'slammed', 34);
  },
  /** Slices off the spit, in a fan with a gap for the clever. */
  slices(world, b, p) {
    b.vx = 0; b.face = Math.sign(p.x - b.x) || 1; if (b.t > 0) return;
    const n = 5 + b.mood * 2; const a = Math.atan2(p.y - 28 - (b.y - 96), p.x - b.x);
    for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2) * 0.3 + 0.15; const v = 3.5 + b.mood * 0.35; shoot(world, { kind: b.def.tofu ? 'tofu' : b.def.worm ? 'tooth' : 'meat', side: 'foe', dmg: 12, x: b.x + b.face * 24, y: b.y - 96, vx: Math.cos(q) * v, vy: Math.sin(q) * v, r: 6, life: 190 }); }
    world.emit('swing', b.x, b.y - 96, {}); set(b, 'slammed', 32);
  },
  /** Lies down and rolls through the arena. Jump over it, or stand on a plank. */
  roll(world, b, p) {
    if (b.long - b.t < 42) { b.vx = 0; b.face = Math.sign(p.x - b.x) || 1; if (b.t % 10 === 0) world.emit('dust', b.x, b.floor); if (b.long - b.t === 1) world.emit('warn', b.x, b.y - 170, { text: 'Spring!' }); return; }
    b.vx = b.face * (4 + b.mood * 0.5); if (b.t % 7 === 0) { world.emit('roll', b.x, b.floor); world.shakeBy(2); }
    if (b.face > 0 ? b.x >= b.to - 52 : b.x <= b.from + 52) { b.laps++; b.face = -b.face; world.shakeBy(9); world.emit('smash', b.x - b.face * 40, b.floor - 30); if (b.laps > (b.mood ? 1 : 0)) { b.vx = 0; set(b, 'slammed', 58); return; } }
    if (b.t <= 0) { b.vx = 0; set(b, 'slammed', 50); }
  },
  /** Into the sand, after the hero, and up again. The moving dust shows where, and it stops before the bang. */
  dive(world, b, p) {
    const k = b.long - b.t; if (k < 40) { b.vx = 0; if (k === 1) world.emit('warn', b.x, b.y - 170, { text: 'Wo ist er hin?' }); if (k % 8 === 0) { world.emit('dust', b.x, b.floor); world.shakeBy(3); } return; }
    b.invulnerable = true;
    if (b.t > 44) { const d = p.x - b.x; b.vx += (Math.sign(d) * Math.min(Math.abs(d) / 12, 3.1 + b.mood * 0.45) - b.vx) * 0.12; if (b.t % 5 === 0) world.emit('root', b.x, b.floor); if (b.t % 14 === 0) { world.emit('rumble', b.x, b.floor); world.shakeBy(2); } return; }
    b.vx = 0; if (b.t === 44) world.emit('warn', b.x, b.floor - 90, { text: 'Weg da!' }); if (b.t % 6 === 0) for (const q of [-44, 0, 44]) world.emit('charge', b.x + q, b.floor);
    if (b.t > 0) return;
    b.invulnerable = false; b.h = b.def.h; world.shakeBy(14); world.emit('quake', b.x, b.floor); world.emit('smash', b.x, b.floor - 20);
    for (const q of world.targets('foe')) if (Math.abs(q.x - b.x) < 66 && q.y > b.floor - 150) world.damage(q, 20, { x: b.x, push: 9, up: 9 });
    if (b.mood) for (const dir of [-1, 1]) wave(world, b, dir, 4.4 + b.mood * 0.5);
    set(b, 'slammed', 72);
  },
  /** Tumbleweeds from both sides. Jump, or stand on a plank. */
  weeds(world, b) {
    b.vx = 0; if (b.t > 0) return;
    for (let i = 0; i <= b.mood; i++) for (const dir of [-1, 1]) shoot(world, { kind: 'weed', side: 'foe', dmg: 11, x: dir > 0 ? b.from + 28 + i * 6 : b.to - 28 - i * 6, y: b.floor - 19, vx: dir * (3.4 - i * 0.9), vy: 0, r: 13, life: 300, pierce: true, hitBy: new Set() });
    world.emit('gust', b.x, b.y - 90); set(b, 'slammed', 40);
  },
  /** Shells in a neat row. Sparks show where, and there is always room between two of them. */
  salvo(world, b, p) {
    b.vx = 0; if (!b.marks.length) { for (let x = p.x + 34; x > b.from + 14; x -= 140) b.marks.push(x); for (let x = p.x + 174; x < b.to - 14; x += 140) b.marks.push(x); world.emit('warn', b.x, b.y - 170, { text: 'Feuer frei!' }); }
    if (b.t % 7 === 0) for (const x of b.marks) for (const k of [-16, 0, 16]) world.emit('charge', x + k, b.floor);
    if (b.t > 0) return;
    for (const x of b.marks) shoot(world, { kind: 'shell', side: 'foe', dmg: 42, direct: 16, radius: 36, x, y: b.floor - 330 - Math.abs(x - b.x) * 0.3, vx: 0, vy: 8, g: 0.1, r: 7, life: 120 });
    b.marks = []; set(b, 'slammed', 56);
  },
  /** The soy laser runs along the floor. Jump, or stand on a plank. The titan has eyes on both sides. */
  beam(world, b, p) {
    b.vx = 0; if (b.t > 60) b.face = Math.sign(p.x - b.x) || 1; if (b.t === 86) world.emit('warn', b.x, b.y - 170, { text: 'Soja-Laser! Spring!' });
    if (b.t === 44) { world.emit('beam', b.x, b.floor - 20); world.shakeBy(8); }
    if (b.t <= 44 && b.t > 26) for (const q of world.targets('foe')) if (((q.x - b.x) * b.face > 0 || b.def.titan) && q.y > b.floor - 28 && q.y - q.h < b.floor - 8) world.damage(q, 17, { x: b.x, push: 6, up: 5 });
    if (b.t <= 0) set(b, 'slammed', 30);
  },
  /** Cubes that hop. Under them or over them, but not through them. */
  cubes(world, b, p) {
    b.vx = 0; b.face = Math.sign(p.x - b.x) || 1; if (b.t > 0) return;
    for (let i = 0; i < 2 + b.mood; i++) shoot(world, { kind: 'cube', side: 'foe', dmg: 12, x: b.x + b.face * 46, y: b.floor - 96, vx: b.face * (1.9 + i * 1.05), vy: -3 - i * 1.4, g: 0.3, r: 11, life: 260, pierce: true, hitBy: new Set() });
    world.emit('toss', b.x, b.y - 90); set(b, 'slammed', 44);
  },
  /** Three puddles of garlic sauce. Sparks show where. */
  sauce(world, b, p) {
    b.vx = 0; if (!b.marks?.length) b.marks = [-1, 0, 1].map((i) => Math.max(b.from + 60, Math.min(b.to - 60, p.x + i * 190)));
    for (const x of b.marks) if (b.t % 8 === 0) for (const k of [-36, 0, 36]) world.emit('charge', x + k, b.floor);
    if (b.t > 0) return;
    for (const x of b.marks) world.clouds.push({ kind: 'gas', x, y: b.floor, w: 110, h: 40, life: 150, dmg: 7 }); world.emit('fart', b.x, b.floor - 30, { sauce: true }); b.marks = []; set(b, 'slammed', 60);
  },
  /** Breathes in. player.js does the pulling, because every device moves its own hero. */
  suck(world, b, p) {
    b.vx = 0; if (b.t > 130) { b.face = Math.sign(p.x - b.x) || 1; return; }
    if (b.t === 130) world.emit('warn', b.x, b.y - 170, { text: 'Lauf weg!' });
    if (b.t % 10 === 0) { world.emit('whirl', b.x, b.y - 60); world.shakeBy(2); }
    for (const q of world.targets('foe')) if (Math.abs(q.x - b.x) < 62 && q.y > b.floor - 120) world.damage(q, 16, { x: b.x, push: 10, up: 7 });
    if (b.t <= 0) set(b, 'slammed', 50);
  },
  /** A fan of razor sharp leaves. There is always a gap to stand in or jump through. */
  leaves(world, b, p) {
    b.vx = 0; b.face = Math.sign(p.x - b.x) || 1;
    if (b.t > 0) return;
    const n = 7 + b.mood * 2; const a = Math.atan2(p.y - 28 - (b.y - 100), p.x - b.x);
    for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2) * 0.27; shoot(world, { kind: 'leaf', side: 'foe', dmg: 15, x: b.x + b.face * 20, y: b.y - 100, vx: Math.cos(q) * (3.6 + b.mood * 0.4), vy: Math.sin(q) * (3.6 + b.mood * 0.4), r: 6, life: 190 }); }
    world.emit('swing', b.x, b.y - 100, {}); set(b, 'slammed', 30);
  },
  /** Cabbages from the ceiling. The sparks on the floor show where. */
  rain(world, b, p) {
    b.vx = 0;
    if (b.t === 39) b.marks = Array.from({ length: 5 + b.mood }, (_, i) => Math.max(b.from + 24, Math.min(b.to - 24, i ? b.from + 40 + world.random() * (b.to - b.from - 80) : p.x)));
    for (const x of b.marks ?? []) if (b.t % 9 === 0) world.emit('charge', x, b.floor);
    if (b.t > 0) return;
    (b.marks ?? []).forEach((x, i) => shoot(world, { kind: bomb(b) ?? 'cabbage', side: 'foe', dmg: 45, direct: 18, radius: 46, x, y: b.floor - 330 - i * 34, vx: 0, vy: 3, g: 0.12, r: 9, life: 220 }));
    b.marks = []; set(b, 'slammed', 46);
  },
  call(world, b) { b.vx = 0; if (b.t > 0) return; for (const x of [b.from + 60, b.to - 60]) { const f = world.toughen(newFoe(world.nextId++, b.def.tofu ? 'rosen' : b.def.worm ? 'skorpion' : b.def.spit ? 'zombie' : b.def.wolf ? 'ratte' : b.def.king ? 'gob' : 'zwiebel', x, b.floor)); f.active = f.seen = true; f.stun = 25; world.foes.push(f); world.emit('poof', x, b.floor - 16); } set(b, 'slammed', 20); },
};

function updateRoots(world, b) {
  for (const r of b.roots) {
    r.t--;
    if (r.t === 0) world.emit('root', r.x, b.floor);
    if (r.t <= 0 && r.t > -26) for (const q of world.targets('foe')) if (Math.abs(q.x - r.x) < 17 + q.w / 2 && q.y > b.floor - 84) world.damage(q, 18, { x: r.x, push: 4, up: 9 });
  }
  b.roots = b.roots.filter((r) => r.t > -40);
}
