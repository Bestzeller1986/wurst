// Shared play: the host runs the real World. Guests move their own hero at once and take everything else from the host.
import { T } from '../game/grid.js';
import { FOES } from '../data/foes.js';
import { newFoe } from '../game/foes.js';
import { updatePlayer } from '../game/player.js';
import { moveGround } from '../game/world.js';
import { updateShots } from '../game/shots.js';

const r1 = (n) => Math.round(n * 10) / 10;
const r2 = (n) => Math.round(n * 100) / 100;
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const HERO = ['x', 'y', 'vx', 'vy', 'face', 'aim', 'hp', 'dead', 'wait', 'gun', 'reload', 'reloadLen', 'swing', 'swingLen', 'swingAim', 'special', 'specialCool', 'dash', 'oven', 'slide', 'flying', 'ground', 'fuel', 'hurt', 'safe', 'stride', 'kick', 'warp', 'hits', 'away', 'h', 'slow', 'frags', 'lost', 'points', 'throwing'];
const BOSS = ['x', 'y', 'h', 'vx', 'vy', 'face', 'hp', 'awake', 'dead', 'state', 't', 'mood', 'last', 'flash', 'ground'];
const TEAM = ['score', 'combo', 'bestCombo', 'kills', 'deaths', 'scrap', 'xp', 'slowmo', 'shake', 'outro', 'done', 'bossDown', 'tick', 'round'];
const pack = (o, keys) => keys.map((k) => (typeof o[k] === 'number' ? r2(o[k]) : o[k]));
const unpack = (o, keys, list) => keys.forEach((k, i) => { o[k] = list[i] ?? undefined; });

/** What a guest tells the host, up to 60 times a second. */
export function report(p, input) {
  return { i: [r2(input.x ?? 0), r2(input.y ?? 0), +!!input.jump, +!!input.fire, +!!input.melee, +!!input.special, +!!input.reload, +!!input.auto, input.aim === null || input.aim === undefined ? null : r2(input.aim), +!!input.toss], p: [r1(p.x), r1(p.y), r2(p.vx), r2(p.vy), p.face, r2(p.aim), p.gun, p.ammo[p.guns[p.gun]] ?? -1, p.reload, p.warp] };
}
/** The host takes the guest's place in the level as given, unless it has just moved the guest itself. */
export function takeReport(world, p, m) {
  if (!Array.isArray(m?.i) || !Array.isArray(m?.p) || !m.p.slice(0, 9).every(num)) return null;
  const [x, y, vx, vy, face, aim, gun, ammo, reload, warp] = m.p;
  if (warp === p.warp && !p.dead && x > 0 && x < world.grid.w * T && y > -400 && y < world.grid.h * T + 200) {
    p.x = x; p.y = y; p.vx = Math.max(-16, Math.min(16, vx)); p.vy = Math.max(-16, Math.min(16, vy)); p.face = face < 0 ? -1 : 1; p.aim = aim;
    if (p.guns[gun]) { p.gun = gun; if (ammo >= 0) p.ammo[p.guns[gun]] = Math.min(ammo, 400); p.reload = Math.max(0, Math.min(200, reload)); }
  }
  const [ix, iy, jump, fire, melee, special, again, auto, at, toss] = m.i;
  return { x: num(ix) ? ix : 0, y: num(iy) ? iy : 0, jump: !!jump, fire: !!fire, melee: !!melee, special: !!special, reload: !!again, toss: !!toss, auto: !!auto, aim: num(at) ? at : null };
}

const eventsFor = (events, slot) => events.filter((e) => e.own !== slot);
/** Everything that changes, for one guest. events: what happened since the last picture. */
export function snapshot(world, slot, events) {
  const me = world.players[slot];
  return {
    t: 's', w: pack(world, TEAM), c: [world.checkpoint.x, world.checkpoint.y],
    p: world.players.map((p) => [pack(p, HERO), p.guns]),
    f: world.foes.map((f) => [f.id, f.kind, r1(f.x), r1(f.y), r2(f.vx), r2(f.vy), f.face, f.state, f.t, r1(f.hp), f.maxHp, f.stun, f.slow, +f.active, +f.seen, +!!f.ground]),
    s: world.shots.filter((s) => s.by !== me?.id).slice(0, 140).map((s) => [s.id, s.kind, s.side, r1(s.x), r1(s.y), r2(s.vx), r2(s.vy), r1(s.r), s.g, s.life, s.t, s.radius ?? 0, s.accel ?? 0, s.by ?? 0, +!!s.still]),
    q: world.pickups.map((q) => [q.id, q.kind, r1(q.x), r1(q.y), +!!q.fixed, +!!q.open, q.weapon ?? 0]),
    b: world.boss ? [pack(world.boss, BOSS), world.boss.roots.map((r) => [r1(r.x), r.t])] : null,
    k: world.stalaks.map((s) => [r1(s.y), s.state]), o: world.barrels.map((b) => (b.dead ? -1 : b.fuse ?? 0)), a: world.arenas.map((a) => [a.state, a.wave]), h: world.checks.map((c) => +c.on),
    u: world.turrets.map((t) => [t.id, r1(t.x), r1(t.y), t.face, t.life, t.cool]), l: world.clouds.map((c) => [c.kind, c.x, c.y, c.w, c.h, c.life]),
    n: [[...world.secrets], [...world.found]], x: world.broken, e: eventsFor(events, slot),
  };
}

/** A guest's world becomes what the host says. Returns the events to show. */
export function apply(world, slot, m) {
  const was = world.tick;
  const { outro, round } = world;
  unpack(world, TEAM, m.w);
  if (Math.abs(was - world.tick) < 9) world.tick = was; // small differences would only shake the moving planks
  if (outro > 1 && !world.done) world.outro = Math.max(1, world.outro);
  [world.checkpoint.x, world.checkpoint.y] = m.c;
  m.p.forEach(([list, guns], i) => {
    const p = world.players[i];
    if (!p) return;
    const more = guns.length > p.guns.length || (guns.length === p.guns.length && guns.join() !== p.guns.join());
    if (more || guns.length < p.guns.length) { p.guns = [...guns]; p.gun = Math.min(p.gun, guns.length - 1); }
    if (i === slot) {
      const v = {}; unpack(v, HERO, list);
      p.hp = v.hp; p.away = v.away; p.frags = v.frags; p.lost = v.lost; p.points = v.points; p.slow = v.slow; p.safe = Math.max(p.safe, v.safe); p.oven = v.oven; p.wait = v.wait;
      if (more) { p.gun = guns.length - 1; p.reload = 0; }
      if (v.hits !== p.hits) { p.hits = v.hits; p.hurt = v.hurt; p.vx = v.vx; p.vy = v.vy; }
      if (v.warp !== p.warp) { p.warp = v.warp; p.x = v.x; p.y = v.y; p.vx = p.vy = 0; p.reload = 0; p.fuel = 600; p.slide = p.dash = p.special = 0; p.shell = null; p.h = p.hero.h; }
      p.dead = v.dead;
      return;
    }
    const { x, y } = p; const near = Math.hypot(list[0] - x, list[1] - y) < 90;
    p.guns = guns; unpack(p, HERO, list);
    p.tx = p.x; p.ty = p.y;
    if (near) { p.x = x; p.y = y; }
  });
  const old = new Map(world.foes.map((f) => [f.id, f]));
  world.foes = m.f.filter(([, kind]) => FOES[kind]).map(([id, kind, x, y, vx, vy, face, state, t, hp, maxHp, stun, slow, active, seen, ground]) => {
    const f = old.get(id) ?? newFoe(id, kind, x, y);
    if (hp < f.hp && old.has(id)) { f.pain = (f.pain ?? 0) + f.hp - hp; f.flash = 3; }
    if (Math.hypot(f.x - x, f.y - y) > 80) { f.x = x; f.y = y; }
    return Object.assign(f, { tx: x, ty: y, vx, vy, face, state, t, hp, maxHp, stun, slow, active: !!active, seen: !!seen, ground: !!ground });
  });
  const mine = world.players[slot].id;
  world.shots = world.shots.filter((s) => s.by === mine).concat(m.s.map(([id, kind, side, x, y, vx, vy, r, g, life, t, radius, accel, by, still]) => ({ by, still: !!still, id, kind, side, x, y, vx, vy, r, g, life, t, radius, accel, remote: true, pierce: true, hitBy: new Set() })));
  const things = new Map(world.pickups.map((q) => [q.id, q]));
  world.pickups = m.q.map(([id, kind, x, y, fixed, open, weapon]) => { const q = things.get(id) ?? { id, x, y, w: 12, h: 12 }; return Object.assign(q, { kind, weapon: weapon || undefined, tx: x, ty: y, fixed: !!fixed, open: !!open }); });
  if (world.level.rush && world.round !== round) world.summon(world.round);
  const b = world.boss;
  if (b && m.b) { const { x, y, hp } = b; unpack(b, BOSS, m.b[0]); if (b.hp < hp) b.pain = (b.pain ?? 0) + hp - b.hp; b.tx = b.x; b.ty = b.y; if (Math.hypot(b.x - x, b.y - y) < 120) { b.x = x; b.y = y; } b.roots = m.b[1].map(([rx, t]) => ({ x: rx, t })); }
  m.k.forEach(([y, state], i) => { if (world.stalaks[i]) Object.assign(world.stalaks[i], { y, state }); });
  m.o.forEach((v, i) => { const o = world.barrels[i]; if (o) { o.dead = v === -1; o.fuse = v > 0 ? v : undefined; } });
  m.a.forEach(([state, wave], i) => { if (world.arenas[i]) Object.assign(world.arenas[i], { state, wave }); });
  m.h.forEach((on, i) => { if (world.checks[i]) world.checks[i].on = !!on; });
  world.turrets = m.u.map(([id, x, y, face, life, cool]) => ({ id, x, y, face, life, cool }));
  world.clouds = m.l.map(([kind, x, y, w, h, life]) => ({ kind, x, y, w, h, life }));
  world.secrets = new Set(m.n[0]); world.found = new Set(m.n[1]);
  for (let i = 0; i < m.x.length; i += 2) if (world.grid.at(m.x[i], m.x[i + 1]) === 'X') world.grid.cells[m.x[i + 1]][m.x[i]] = 'c';
  return m.e;
}

/** One tick on a guest's device between two pictures from the host. */
export function guestStep(world, slot, input) {
  world.events = [];
  if (world.level.versus) world.freeze = 0;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - 0.6);
  if (world.freeze > 0) { world.freeze--; return; }
  world.tick++;
  moveGround(world);
  const glide = (o, k) => { if (o.tx === undefined) return; o.tx += o.vx ?? 0; o.x += (o.tx - o.x) * k + (o.vx ?? 0) * (1 - k); o.y += (o.ty - o.y) * k; };
  const me = world.players[slot];
  if (me && !me.dead && !me.away) {
    updatePlayer(world, me, input);
    for (const a of world.arenas) if (a.state === 'fight') me.x = Math.max(a.from + me.w / 2 + 6, Math.min(a.to - me.w / 2 - 6, me.x));
    const b = world.boss; if (b?.awake) me.x = Math.max(b.from + me.w / 2, Math.min(b.to - me.w / 2, me.x));
  }
  for (const e of world.events) e.own = slot;
  world.players.forEach((p, i) => { if (i === slot || p.dead) return; glide(p, 0.4); p.kick *= 0.8; if (p.ground) p.stride += Math.abs(p.vx) * 0.052; for (const k of ['hurt', 'safe', 'swing', 'dash']) if (p[k] > 0) p[k]--; });
  for (const f of world.foes) { if (!(world.slowmo > 0)) glide(f, 0.35); if (f.flash > 0) f.flash--; f.stride += Math.abs(f.vx) * 0.09; }
  if (world.boss) { glide(world.boss, 0.4); if (world.boss.t > 0) world.boss.t--; if (world.boss.flash > 0) world.boss.flash--; }
  for (const q of world.pickups) if (q.tx !== undefined && !q.fixed) { q.x += (q.tx - q.x) * 0.4; q.y += (q.ty - q.y) * 0.4; }
  updateShots(world);
}
