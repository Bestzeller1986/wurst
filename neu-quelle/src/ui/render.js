// Draws a World into a small canvas and blows it up to the screen.
import { lookOf } from '../data/foes.js';
import { DESERT } from '../art/desert.js';
import { WAR } from '../art/war.js';
import { WORKS } from '../art/works.js';
import { hullSize, paintHull } from '../art/arms.js';
import { sawAt, jetAt, trainAt, mirageAt, gustAt, pressAt, PRESS, strikeAt, LANDS } from '../game/world.js';
import { T } from '../game/grid.js';
import { makeCanvas, tinted, bake, dot } from '../art/bake.js';
import { makeBackdrop } from '../art/backdrop.js';
import { paintChunk, crackedBlock, CHUNK } from '../art/terrain.js';
import { prop } from '../art/props.js';
import { heroFrame, shoulderAt, ANIMS } from '../art/heroes.js';
import { armedSprite, weaponSprite, ANGLES } from '../art/weapons.js';
import { enemyFrame, bossPart, FRAMES } from '../art/enemies.js';
import { Effects, glow } from '../art/fx.js';
import { meleeOf } from '../game/player.js';
import { noise } from '../art/noise.js';
import { winners } from '../game/modes.js';

const TAU = Math.PI * 2;
const COLORS = ['#ffc61a', '#6ad8ff', '#ff8ac0', '#a8e84a'];
const flashes = new Map();
const white = (el, color = '#ffffff') => { let m = flashes.get(el); if (!m) flashes.set(el, m = {}); return (m[color] ??= tinted(el, color)); };
const stamp = (c, el, x, y, flip = false) => {
  if (!flip) { c.drawImage(el, Math.round(x - el.ox), Math.round(y - el.oy)); return; }
  c.save(); c.translate(Math.round(x), 0); c.scale(-1, 1); c.drawImage(el, -el.ox, Math.round(y - el.oy)); c.restore();
};

export class Renderer {
  constructor(screen) {
    this.screen = screen;
    this.sc = screen.getContext('2d', { alpha: false });
    this.low = makeCanvas(640, 360);
    this.c = this.low.getContext('2d', { alpha: false });
    this.dark = makeCanvas(320, 180);
    this.vw = 640; this.vh = 360;
    this.cam = { x: 0, y: 0 };
    this.fx = new Effects();
    this.chunks = new Map();
    this.time = 0;
    this.gloom = 0;
    this.shakeOn = true;
  }
  /** Fits the view to the window: always about the same height of world, more width on wide screens. */
  resize() {
    const cw = this.screen.clientWidth || 1; const ch = this.screen.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(cw * dpr); const h = Math.round(ch * dpr);
    if (this.screen.width !== w || this.screen.height !== h) { this.screen.width = w; this.screen.height = h; }
    const ratio = Math.max(0.6, cw / ch);
    const vw = Math.round(Math.max(560, Math.min(820, 360 * ratio)) / 2) * 2; const vh = Math.round(vw / ratio / 2) * 2;
    if (vw !== this.vw || vh !== this.vh) { this.vw = this.low.width = vw; this.vh = this.low.height = vh; this.dark.width = vw / 2; this.dark.height = vh / 2; }
    this.scale = w / vw; this.dpr = dpr;
  }

  /** Paints everything that is needed for a level, a piece at a time, so that a progress bar can move. */
  *prepare(world, heroes) {
    this.world = world; this.chunks.clear(); this.fx = new Effects(); this.fresh = true;
    this.goo = WORKS[world.level.theme]?.goo ?? ['#5f8a12', '#eaff5a', '#a8d820', '#f4ff9a', '#c4dc48']; const town = WORKS[world.level.theme]?.town; this.skin = { twig: town ? 'board' : ['furnace', 'core', 'factory'].includes(world.level.theme) ? 'cookie' : 'twig', fall: { street: 'neonfall', market: 'tube', metro: 'tube', roofs: 'neonfall', pyramid: 'idolfall', dunes: 'idolfall', canyon: 'idolfall', frost: 'spike', core: 'spike' }[world.level.theme] ?? 'stalak', bounce: town ? 'sofa' : 'bounce', log: town ? 'coffin' : 'log', cart: town ? 'trolley' : 'cart', train: 'train', root: world.boss?.def.worm || world.level.rush ? 'wormlet' : 'root' }; if (DESERT[town]) Object.assign(this.skin, { twig: 'ruin', bounce: 'tyre', log: 'carpet', train: 'truck' }); if (WAR[town]) Object.assign(this.skin, { twig: 'plate', bounce: 'spring', log: 'pallet', train: 'bigtank', fall: 'bombfall' });
    const theme = world.level.theme ?? 'jungle'; const sky = theme === 'mine' ? 'night' : theme;
    this.backdrop = ((this.backdrops ??= {})[sky] ??= makeBackdrop(sky));
    yield 0.08;
    const n = Math.ceil((world.grid.w * T) / CHUNK);
    for (let i = 0; i < n; i++) { this.chunks.set(i, paintChunk(world.grid, i, theme)); yield 0.08 + (i / n) * 0.7; }
    this.block ??= crackedBlock();
    this.water ??= makeWater();
    for (const id of heroes) for (const [anim, count] of Object.entries(ANIMS)) for (let i = 0; i < count; i++) heroFrame(id, anim, i);
    yield 0.85;
    const kinds = new Set([...world.foes.map((f) => f.kind), ...world.arenas.flatMap((a) => a.waves.flat()), ...(world.level.kinds ?? [])]);
    for (const kind of kinds) for (const [anim, count] of Object.entries(FRAMES)) for (let i = 0; i < count; i++) white(enemyFrame(kind, anim, i));
    yield 0.94;
    if (world.boss) for (const part of ['head', 'body', 'fist', 'foot']) for (const mood of [0, 1, 2]) for (const king of world.level.rush ? [...new Set(world.level.rush.map(lookOf))] : [lookOf(world.boss.def)]) white(bossPart(part, mood, 1, king));
    yield 1;
  }

  events(world) { for (const e of world.events) this.fx.event(e, world); }
  step(world, me) {
    this.time++; this.tick = world.tick;
    this.fx.step(world.grid);
    if (!this.duel) for (const f of world.targets('hero')) if (f.pain) { const big = f.pain >= 40; this.fx.text(f.x + (Math.random() - 0.5) * 18, f.y - f.h - 4, Math.round(f.pain), big ? '#ff8a1e' : '#fff6e0', big ? 18 : 12, big ? 44 : 30); f.pain = 0; }
    for (const s of world.shots) if (s.kind === 'rocket' && s.t % 2 === 0) this.fx.puffs('smoke', s.x - s.vx * 1.5, s.y - s.vy * 1.5, 1, 0.4, 6, 24);
    const arena = world.arenas.find((a) => a.state === 'fight');
    const lead = me.dead ? 0 : me.face * 46 + me.vx * 9;
    let x = me.x + lead - this.vw / 2; let y = me.y - this.vh * 0.66;
    if (me.ground === false && me.vy > 8) y += 40;
    // A wide arena scrolls, a narrow one stands still.
    if (arena) x = arena.to - arena.from < this.vw - 32 ? (arena.from + arena.to) / 2 - this.vw / 2 : Math.max(arena.from - 16, Math.min(arena.to + 16 - this.vw, x));
    const b = world.boss;
    if (b?.awake || b?.state === 'dying') { x = Math.max(b.from - 16, Math.min(b.to + 16 - this.vw, x)); if (b.to - b.from < this.vw - 32) x = (b.from + b.to) / 2 - this.vw / 2; y = b.floor - this.vh * 0.8; }
    x = Math.max(0, Math.min(world.grid.w * T - this.vw, x)); y = Math.max(0, Math.min(world.grid.h * T - this.vh, y));
    if (this.fresh) { this.cx = x; this.cy = y; this.fresh = false; }
    this.cx += (x - this.cx) * 0.085; this.cy += (y - this.cy) * (Math.abs(y - this.cy) > 90 ? 0.13 : 0.075);
    let gloom = 0;
    for (const [from, to, a] of world.level.zones) { const d = Math.min(me.x / T - from, to - me.x / T); gloom = Math.max(gloom, Math.max(0, Math.min(1, d / 4 + 0.5)) * a); }
    if (me.y / T < 18 && world.level.theme !== 'mine') gloom = Math.min(gloom, 0.1);
    this.gloom += (gloom - this.gloom) * 0.05;
  }

  draw(world, me) {
    const { c, vw, vh } = this;
    this.duel = world.level.versus; this.mine = me.id;
    const t = this.time;
    const s = this.shakeOn ? world.shake : 0;
    const cam = this.cam;
    cam.x = Math.round(this.cx + (Math.random() - 0.5) * s * 1.3); cam.y = Math.round(this.cy + (Math.random() - 0.5) * s * 1.3);
    const seen = (x, y, m = 60) => x > cam.x - m && x < cam.x + vw + m && y > cam.y - m && y < cam.y + vh + m * 2;
    this.backdrop.behind(c, cam, vw, vh, t);
    for (let n = Math.floor(cam.x / CHUNK); n * CHUNK < cam.x + vw; n++) { const el = this.chunks.get(n); if (el) c.drawImage(el, n * CHUNK - cam.x, -cam.y); }
    for (let ty = Math.max(0, Math.floor(cam.y / T)); ty <= (cam.y + vh) / T; ty++) for (let tx = Math.floor(cam.x / T); tx <= (cam.x + vw) / T; tx++) if (world.grid.at(tx, ty) === 'X') c.drawImage(this.block, tx * T - cam.x, ty * T - cam.y);

    for (const q of world.hulls) this.hull(c, q, cam, t);
    for (const q of world.cannons) if (seen(q.x, q.y)) this.cannon(c, q, cam, world);
    if (world.goal && seen(world.goal.x, world.goal.y, 120)) stamp(c, prop('van', Math.floor(t / 20) % 2), world.goal.x - cam.x, world.goal.y - cam.y + 1);
    for (const q of world.bounces) { if (q.t > 0) q.t--; if (seen(q.x, q.y)) stamp(c, prop(this.skin.bounce, q.t > 7 ? 1 : 0), q.x - cam.x, q.y - cam.y + 1); }
    for (const q of world.signs) if (seen(q.x, q.y)) stamp(c, prop('sign'), q.x - cam.x, q.y - cam.y + 2);
    for (const q of world.checks) if (seen(q.x, q.y)) stamp(c, prop('flag', q.on ? 1 + (Math.floor(t / 7) % 4) : 0), q.x - cam.x, q.y - cam.y + 1);
    for (const q of world.lamps) if (seen(q.x, q.y)) { const sway = Math.round(Math.sin(t * 0.03 + q.x) * 1.5); c.fillStyle = '#2a1c1a'; for (let i = 0; i < 60; i += 4) { if (world.grid.solidPx(q.x, q.y - 12 - i)) break; c.fillRect(Math.round(q.x - cam.x), Math.round(q.y - cam.y - 14 - i), 1, 3); } stamp(c, prop('lamp'), q.x - cam.x + sway, q.y - cam.y); }
    for (const q of world.trains) this.train(c, q, cam, world, seen);
    for (const q of world.presses) if (seen(q.x, q.y - 60, 120)) this.press(c, q, cam, world);
    for (const q of world.jets) if (seen(q.x, q.y)) this.jet(c, q, cam, world.tick);
    for (const q of world.saws) { const [x, y] = sawAt(q, world.tick); c.fillStyle = '#1c1020'; for (let i = 0; i <= 12; i++) { const px = q.x + (q.dx * i) / 12; const py = q.y + (q.dy * i) / 12; if (seen(px, py)) c.fillRect(Math.round(px - cam.x) - 1, Math.round(py - cam.y) - 1, 3, 3); } if (seen(x, y)) stamp(c, prop('saw', Math.floor(t / 2) % 3), x - cam.x, y - cam.y); }
    for (const q of world.gems) if (seen(q.x, q.y)) stamp(c, prop('crystal', q.look), q.x - cam.x, q.y - cam.y + 2);
    for (const q of world.movers) if (q.cart) this.track(c, q, cam);
    for (const q of world.gusts) this.gust(c, q, cam, world, t);
    for (const q of world.winds) this.wind(c, q, cam, t);
    for (const q of world.movers) this.raft(c, q, cam);
    for (const q of world.stalaks) if (q.state !== 'gone' && seen(q.x, q.y)) stamp(c, prop(this.skin.fall), q.x - cam.x + (q.state === 'shake' ? (t % 4 < 2 ? 1 : -1) : 0), q.y - cam.y);
    for (const q of world.barrels) if (!q.dead && seen(q.x, q.y)) stamp(c, q.fuse !== undefined && t % 6 < 3 ? white(prop('barrel')) : prop('barrel'), q.x - cam.x, q.y - cam.y + 1);
    for (const q of world.pickups) if (seen(q.x, q.y)) this.pickup(c, q, cam, t);
    for (const q of world.turrets) { stamp(c, prop('toaster', q.cool > 6 ? 1 : 0), q.x - cam.x, q.y - cam.y + 1, q.face < 0); }
    if (world.boss && seen(world.boss.x, world.boss.y, 200)) this.boss(c, world.boss, cam, t);
    for (const f of world.foes) if (seen(f.x, f.y)) this.foe(c, f, cam, t);
    for (const p of world.players) if (!p.dead) this.hero(c, p, cam, t, world);
    for (const q of world.thorns) for (let x = q.x; x < q.x + q.w - 1; x += T) if (seen(x, q.y)) stamp(c, prop('thorn', (x / T) % 3), x - cam.x, q.y - cam.y + 2);
    this.wormy = !!world.boss?.def.worm; if (world.boss) for (const q of world.boss.roots) this.root(c, q, world.boss.floor, cam, t);
    for (const q of world.shots) if (seen(q.x, q.y)) this.shot(c, q, cam, t);
    for (const q of world.strikes) this.strike(c, q, cam, world, seen);
    for (const f of world.foes) if (f.kind === 'spargel' && f.state === 'ready' && seen(f.x, f.y, 300)) this.sight(c, f, cam, world, t);
    if (world.boss?.state === 'beam') this.beam(c, world.boss, cam, t);
    for (const a of world.arenas) if (a.state === 'fight') for (const x of [a.from, a.to]) this.gate(c, x, a.y, cam);
    if (world.boss?.awake) for (const x of [world.boss.from, world.boss.to]) this.gate(c, x, world.boss.floor, cam);
    this.fx.draw(c, cam, vw, vh, { corpse: (k, p, x, y) => { const el = enemyFrame(p.foe, 'walk', 0); k.save(); k.translate(Math.round(x), Math.round(y - 18)); k.rotate(p.turn); k.drawImage(p.t < 5 ? white(el) : el, -el.ox, -el.oy + 18); k.restore(); }, ghost: (k, p, x, y, a) => { const el = heroFrame(p.hero, 'run', 2, true); k.globalAlpha = 0.6 * (1 - a); stamp(k, white(el, '#ffd84a'), x, y, p.face < 0); k.globalAlpha = 1; } });
    for (const q of world.slime) this.slime(c, q, cam, t);
    for (const q of world.falls) if (q.x < cam.x + vw + 40 && q.x + q.w > cam.x - 40) this.fall(c, q, cam, t, me);
    for (const q of world.clouds) this.cloud(c, q, cam, t);
    this.light(c, world, cam, t, me);
    if (world.level.lightning) this.rain(c, cam, t);
    if (world.level.theme === 'frost') this.flakes(c, cam, t, ['#ffffff', '#cfeefa'], 1.1); if (world.level.theme === 'furnace' || world.level.theme === 'kitchen' || world.level.theme === 'bastion') this.flakes(c, cam, t, ['#ffc040', '#ff6a1e'], -1.2);
    this.backdrop.front(c, cam, vw);
    this.blit(world, cam, me);
  }

  hero(c, p, cam, t, world) {
    const x = p.x - cam.x; const y = p.y - cam.y;
    if (p.shell && p.shell.t < 0) return;
    if (p.safe > 20 && p.hurt <= 0 && !p.slide && !p.dash && !p.oven && t % 6 < 2) return;
    const id = p.hero.id;
    let anim = 'idle'; let i = Math.floor(t / 9) % ANIMS.idle; let arms = false;
    if (world.outro && (!world.level.versus || winners(world).includes(p))) { anim = 'win'; i = Math.floor(t / 7) % ANIMS.win; arms = true; } else if (p.hurt > 6) { anim = 'hurt'; i = 0; } else if (p.slide > 0) { anim = 'slide'; i = 0; } else if (p.special > 0 || p.dash > 0) { anim = 'special'; i = Math.floor(t / 4) % ANIMS.special; arms = true; } else if (p.flying) { anim = 'fly'; i = Math.floor(t / 3) % ANIMS.fly; } else if (!p.ground) { anim = p.vy < 1 ? 'jump' : 'fall'; i = 0; } else if (Math.abs(p.vx) > 0.6) { anim = 'run'; i = Math.floor(p.stride) % ANIMS.run; if (p.vx * p.face < 0) i = ANIMS.run - 1 - i; }
    c.fillStyle = 'rgba(8,6,20,.32)';
    const floor = world.grid.floorBelow(p.x, p.y - 2);
    if (floor !== null && floor - p.y < 120) { const w = Math.round(p.w * (0.75 - (floor - p.y) / 260)); c.beginPath(); c.ellipse(Math.round(x), Math.round(floor - cam.y) + 1, w, 2.4, 0, 0, 7); c.fill(); }
    const spin = id === 'sausage' && p.special > 0;
    const flip = spin ? t % 8 < 4 : p.face < 0;
    const el = heroFrame(id, anim, i, arms);
    if (p.oven > 0) { c.strokeStyle = t % 6 < 3 ? '#ffb01e' : '#ff6a2e'; c.lineWidth = 3; c.beginPath(); c.ellipse(Math.round(x), Math.round(y - 29), 36, 38, 0, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,140,40,.22)'; c.fill(); }
    stamp(c, p.hurt > 9 ? white(el) : el, x, y, flip);
    if (arms || (p.slide > 0 && !p.swing)) return;
    const [sx, sy] = shoulderAt(id, anim, i);
    const px = x + sx * p.face; const py = y + sy;
    let id2 = p.guns[p.gun]; let a = p.aim;
    if (p.swing > 0) {
      const w = meleeOf(p); id2 = w.id; const k = 1 - p.swing / p.swingLen;
      if (w.saw) a = p.swingAim + Math.sin(t * 1.9) * 0.06;
      else if (w.id === 'faust') a = p.swingAim;
      else { const e = k < 0.2 ? -1.9 - k : k < 0.6 ? -2.1 + ((k - 0.2) / 0.4) * 3.3 : 1.2 - (k - 0.6); a = p.swingAim + e * p.face; if (k > 0.2 && k < 0.7) this.swoosh(c, px, py, p, w, k); }
      if (w.id === 'faust' && k > 0.15 && k < 0.6) { this.arm(c, id, id2, px + Math.cos(a) * 16, py + Math.sin(a) * 16, a, p.face, 0, 0); this.swoosh(c, px, py, p, w, k); return; }
    } else if (p.reload > 0) a += Math.sin((p.reload / p.reloadLen) * Math.PI) * 0.8 * p.face;
    if (p.throwing > 6) a -= (p.throwing - 6) * 0.12 * p.face;
    const pull = p.swing > 0 ? 0 : Math.min(6, Math.round(p.kick / 2) * 2);
    this.arm(c, id, id2, px, py, a, p.face, id2 === 'senfkanone' ? p.spin % 3 : id2 === 'saege' ? t % 2 : 0, pull);
  }
  arm(c, hero, weapon, x, y, a, face, spin, pull) {
    const turn = face < 0 ? Math.PI - a : a;
    const step = ((Math.round((turn / TAU) * ANGLES) % ANGLES) + ANGLES) % ANGLES;
    const el = armedSprite(hero, weapon, step, spin, pull);
    stamp(c, el, x, y, face < 0);
  }
  swoosh(c, x, y, p, w, k) {
    const a0 = p.swingAim + (-1.8 + (k - 0.2) * 3) * p.face; const a1 = p.swingAim + (-1.2 + (k - 0.2) * 5) * p.face;
    c.globalAlpha = 0.85 * (1 - k); c.strokeStyle = '#fff6d8';
    for (const [d, lw] of [[w.range * 1.02, 7], [w.range * 0.84, 4]]) { c.lineWidth = lw; c.beginPath(); c.arc(x, y, d, a0, a1, p.face < 0); c.stroke(); }
    c.globalAlpha = 1;
  }

  foe(c, f, cam, t) {
    const x = f.x - cam.x; const y = f.y - cam.y;
    if (f.kind === 'koloss' && f.ground && f.seen && Math.abs(f.vx) > 0.3 && t % 34 === 0) this.fx.puffs('dust', f.x, f.y, 5, 1.6, 9, 26);
    let anim = 'walk'; let i = Math.floor(f.def.fly ? t / 2 : Math.abs(f.vx) > 0.2 ? f.stride * 1.6 : f.kind === 'gob' || f.kind === 'deckel' ? 0 : (t + f.id * 9) / 11) % 8;
    if (f.state === 'ready' || f.state === 'fuse') { anim = 'attack'; i = 0; } else if (f.state === 'strike') { anim = 'attack'; i = f.kind === 'keiler' ? Math.floor(t / 4) % 3 : f.kind === 'mixer' ? 1 + (Math.floor(t / 3) % 2) : 1; } else if (f.state === 'after' || f.state === 'down') { anim = 'attack'; i = 2; }
    if (f.kind === 'moehre' && f.state === 'ready') i = 0;
    const el = enemyFrame(f.kind, anim, i);
    c.fillStyle = 'rgba(8,6,20,.3)';
    if (f.ground) { c.beginPath(); c.ellipse(Math.round(x), Math.round(y) + 1, f.w * 0.62, 2.6, 0, 0, 7); c.fill(); }
    if (f.kind === 'geist') c.globalAlpha = f.state === 'strike' || f.flash > 0 ? 1 : 0.78;
    const shiver = f.state === 'ready' || f.state === 'down' && f.t < 40 || f.stun > 0 ? (t % 4 < 2 ? 1 : -1) : 0;
    let look = el;
    if (f.flash > 0) look = white(el); else if (f.state === 'fuse' && t % 6 < 3) look = white(el, '#ff5a3a'); else if (f.slow > 0) look = null;
    stamp(c, look ?? el, x + shiver, y, f.face < 0);
    if (!look) { c.globalAlpha = 0.38; stamp(c, white(el, '#ffd22e'), x + shiver, y, f.face < 0); c.globalAlpha = 1; }
    c.globalAlpha = 1;
    if (f.stun > 20) for (let k = 0; k < 3; k++) { const a = t * 0.12 + k * 2.1; c.fillStyle = '#ffe27a'; c.fillRect(Math.round(x + Math.cos(a) * 13) - 1, Math.round(y - f.h - 6 + Math.sin(a) * 4), 3, 3); }
    if (f.hp < f.maxHp && f.maxHp > 60) { const w = Math.min(60, f.w + 8); c.fillStyle = '#140b16'; c.fillRect(Math.round(x - w / 2) - 1, Math.round(y - f.h - 16), w + 2, 5); c.fillStyle = '#ff3b2e'; c.fillRect(Math.round(x - w / 2), Math.round(y - f.h - 15), Math.max(0, Math.round((w * f.hp) / f.maxHp)), 3); }
  }

  boss(c, b, cam, t) {
    if (b.state === 'gone') return;
    const x = b.x - cam.x; const y = b.y - cam.y;
    const m = b.mood; const f = b.face;
    const calm = b.state === 'sleep';
    const bob = Math.sin(t * (calm ? 0.03 : 0.09 + m * 0.03)) * (calm ? 2 : 3);
    const walk = b.state === 'rest' ? t * 0.16 : 0;
    let near = [72, -40 + bob]; let away = [-76, -30 - bob]; let head = [6, -118 + bob * 0.7]; let body = [0, -52 + bob * 0.4];
    const k = b.t;
    if (b.state === 'slam') { const up = Math.min(1, (46 - k) / 26); near = [50 + up * 12, -40 - up * 112]; away = [-40 + up * 62, -30 - up * 118]; head[1] += up * 8; }
    if (b.state === 'slammed' && b.last === 'slam') { near = [70, -10]; away = [38, -12]; head = [18, -98]; body = [6, -46]; }
    if (b.state === 'toss' || b.state === 'rain' || b.state === 'cubes') { near = [-20, -150 + bob]; head[0] -= 6; }
    if (b.state === 'slammed' && b.last === 'toss') near = [92, -84];
    if (b.state === 'leap') { head[1] += 22; body[1] += 12; near[1] += 16; away[1] += 14; }
    if (b.state === 'flying') { near = [64, -120]; away = [-68, -118]; head[1] -= 6; }
    if (b.state === 'roar' || b.state === 'intro' && k < 92 && k > 20) { near = [84, -96 + bob * 2]; away = [-86, -92 - bob * 2]; head[1] -= 10; head[0] += (t % 4 < 2 ? 2 : -2); }
    if (b.state === 'leaves') { near = [54, -128 + bob]; away = [-58, -124 - bob]; head[1] -= 4; }
    if (b.state === 'suck') { near = [66, -70 + bob * 3]; away = [-60, -64 - bob * 3]; head[1] += 20; head[0] += k < 130 ? (t % 4 < 2 ? 3 : -3) : 0; if (k < 130) { c.fillStyle = '#fff0d8'; for (let i = 0; i < 26; i++) { const q = 1 - ((t * 0.022 + i * 0.137) % 1); const s = i % 2 ? 1 : -1; c.globalAlpha = 0.7 * (1 - q); c.fillRect(Math.round(x + s * (40 + q * 380)), Math.round(y - 70 + Math.sin(i * 7) * (20 + q * 90)), Math.round(8 + q * 16), 2); } c.globalAlpha = 1; } }
    if (b.state === 'slices' || b.state === 'sauce') { const up = b.state === 'sauce' ? 1 : Math.min(1, (46 - k) / 30); near = [58 + up * 10, -64 - up * 44 + bob]; away = [-50, -66 - up * 30 - bob]; head[0] += up * (t % 6 < 3 ? 2 : -2); }
    if (b.state === 'roll') {
      const spun = b.h < 100; if (!spun) { head[1] += 22; body[1] += 14; near = [48, -20]; away = [-52, -18]; } else {
        const shiny = b.flash > 0; c.fillStyle = 'rgba(8,6,20,.35)'; c.beginPath(); c.ellipse(Math.round(x), Math.round(b.floor - cam.y) + 2, 56, 5, 0, 0, 7); c.fill();
        c.save(); c.translate(Math.round(x), Math.round(y - 38)); c.rotate(b.x * 0.026); c.scale(0.66, 0.66); for (const [name, px, py] of [['fist', -40, 26], ['body', 0, 20], ['head', 0, -26], ['fist', 42, 20]]) { const el = bossPart(name, name === 'head' ? m : 0, 1, lookOf(b.def)); c.drawImage(shiny ? white(el) : el, px - el.ox, py - el.oy); } c.restore();
        if (t % 3 === 0) this.fx.puffs('dust', b.x - f * 46, b.floor, 1, 1, 7, 22); return;
      }
    }
    if (b.state === 'salvo') { near = [62, -150 + bob]; away = [-70, -34 - bob]; head[1] -= 6; }
    if (b.state === 'beam') { near = [50, -30 + bob]; away = [-56, -28 - bob]; head[1] += k > 44 ? Math.min(40, (104 - k) * 1.2) : 40; head[0] += 8 + (k <= 44 && k > 26 ? (t % 4 < 2 ? 3 : -3) : 0); body[1] += 12; }
    if (b.state === 'blades') { near = [58, -30 - bob]; away = [-60, -28 + bob]; body[1] += 6; head[1] += 10; }
    let sunk = 0; if (b.state === 'dive') { const inv = b.h < 100; sunk = inv ? 230 : 0; if (!inv) sunk = (this.sunk = Math.min(230, (this.sunk ?? 0) + 6)); } else this.sunk = Math.max(0, (this.sunk ?? 0) - 34); if (b.def.worm && !sunk) sunk = this.sunk; if (sunk >= 226) { if (t % 4 === 0) this.fx.puffs('dust', b.x, b.floor, 1, 1, 9, 26); return; }
    if (b.state === 'weeds') { near = [74, -104 + bob]; away = [-78, -98 - bob]; head[1] -= 8; }
    if (b.state === 'gas') { head[1] += 14; body[1] += 6; near = [40, -52]; away = [-46, -46]; }
    if (b.state === 'dying') { head[0] += (t % 4 < 2 ? 3 : -3); near[1] += 24; away[1] += 20; head[1] += 12; }
    if (calm) { head[1] += 26; near = [46, -14]; away = [-50, -12]; body[1] += 8; }
    const shine = b.flash > 0 || (b.state === 'dying' && t % 8 < 3);
    const part = (name, px, py, mood = 0) => { const el = bossPart(name, mood, 1, lookOf(b.def)); stamp(c, shine ? white(el) : el, x + px * f, y + py, f < 0); };
    c.fillStyle = 'rgba(8,6,20,.35)'; c.beginPath(); c.ellipse(Math.round(x), Math.round(b.floor - cam.y) + 2, Math.max(30, 74 - (b.floor - b.y) * 0.2), 5, 0, 0, 7); c.fill();
    const link = (from, to) => { for (let i = 1; i < 5; i++) { const q = i / 5; dot(c, '#140b16', x + (from[0] + (to[0] - from[0]) * q) * f, y + from[1] + (to[1] - from[1]) * q, 11); } for (let i = 1; i < 5; i++) { const q = i / 5; dot(c, b.def.titan ? '#5a6070' : b.def.tofu ? '#7c1620' : b.def.worm ? '#d88a6c' : b.def.spit ? '#c8d2d8' : b.def.wolf ? '#98a4a0' : '#94b658', x + (from[0] + (to[0] - from[0]) * q) * f, y + from[1] + (to[1] - from[1]) * q, 9); } };
    if (sunk) { c.save(); c.beginPath(); c.rect(x - 200, y - 400, 400, 400 + (b.floor - b.y) + 3); c.clip(); for (const q of [near, away, head, body]) q[1] += sunk; if (t % 3 === 0) this.fx.puffs('dust', b.x + ((t * 37) % 90) - 45, b.floor, 1, 2, 10, 26); }
    link([-36, -80 + bob + sunk], away); part('fist', away[0], away[1]);
    if (!b.def.worm) { part('foot', -24, -Math.max(0, Math.sin(walk)) * 9); part('foot', 24, -Math.max(0, -Math.sin(walk)) * 9); }
    part('body', body[0], body[1]); part('head', head[0], head[1], m);
    link([40, -80 + bob + sunk], near); part('fist', near[0], near[1]); if (sunk) c.restore(); if (b.def.worm) { part('foot', -34, 0); part('foot', 34, 0); }
    if (calm) { const z = (t * 0.02) % 3; this.fx.texts.length < 40 && t % 70 === 0 && this.fx.text(b.x + 20 * f, b.y - 130 - z, 'Z', '#d0f07a', 16, 60); }
  }

  root(c, q, floor, cam, t) {
    const x = q.x - cam.x; const y = floor - cam.y;
    if (q.t > 0) { c.fillStyle = t % 8 < 4 ? '#ff5a3a' : '#ffc61a'; for (let i = -1; i <= 1; i++) c.fillRect(Math.round(x + i * 9) - 2, Math.round(y - 5 - (t % 8 < 4 ? 2 : 0)), 4, 5); return; }
    const k = q.t > -3 ? 0 : q.t > -6 || q.t < -34 ? 1 : 2;
    stamp(c, prop(this.skin.root === 'wormlet' && this.wormy ? 'wormlet' : 'root', q.t < -37 ? 0 : k), x, y + 2);
  }
  gate(c, x, y, cam) {
    const px = Math.round(x - cam.x);
    for (let i = 0; i < 9; i++) { const py = Math.round(y - cam.y - i * 22); stamp(c, prop('thorn', i % 3), px - 12, py); stamp(c, prop('thorn', (i + 1) % 3), px + 12, py - 8, true); }
  }
  slime(c, q, cam, t) {
    const [body, line1, line2, pop, bub] = this.goo;
    const x0 = Math.max(0, Math.floor(q.x - cam.x)); const x1 = Math.min(this.vw, Math.ceil(q.x + q.w - cam.x)); const y = q.y - cam.y;
    if (x1 <= x0 || y > this.vh) return;
    c.globalAlpha = 0.9; c.fillStyle = body;
    for (let x = x0 - (x0 % 2); x < x1; x += 2) { const w = Math.round(Math.sin((x + cam.x) * 0.05 + t * 0.04) * 2 + Math.sin((x + cam.x) * 0.021 - t * 0.03) * 2); c.fillRect(x, Math.round(y + w), 2, q.h + 4); }
    c.globalAlpha = 1;
    for (let x = x0 - (x0 % 2); x < x1; x += 2) { const w = Math.round(Math.sin((x + cam.x) * 0.05 + t * 0.04) * 2 + Math.sin((x + cam.x) * 0.021 - t * 0.03) * 2); c.fillStyle = line1; c.fillRect(x, Math.round(y + w), 2, 2); c.fillStyle = line2; c.fillRect(x, Math.round(y + w) + 2, 2, 4 + Math.round(noise((x + cam.x) * 0.1, 3) * 5)); }
    for (let i = 0; i < q.w / 60; i++) { const k = ((t * 0.012 + i * 0.37) % 1); const bx = q.x + ((i * 97) % q.w) - cam.x; if (k > 0.86) { c.fillStyle = pop; c.fillRect(Math.round(bx) - 4, Math.round(y) - 4, 2, 2); c.fillRect(Math.round(bx) + 4, Math.round(y) - 5, 2, 2); } else dot(c, bub, bx, y + 24 - k * 26, 1.5 + k * 2.6); }
  }
  jet(c, q, cam, tick) {
    const x = q.x - cam.x; const y = q.y - cam.y; const k = jetAt(q, tick);
    if (k === 1) for (let i = 0; i < 4; i++) dot(c, '#8a8494', x + Math.sin(tick * 0.3 + i * 2) * 5, y - 8 - ((tick * 1.4 + i * 9) % 30), 2.4);
    if (k === 2) for (let i = 0; i < 13; i++) { const s = ((tick * 0.05 + i / 13) % 1); const w = 9 * Math.sin(Math.min(1, s * 1.7 + 0.25) * Math.PI * 0.8) + 2; dot(c, s < 0.3 ? '#fff2a0' : s < 0.55 ? '#ffc61a' : s < 0.8 ? '#ff8a1e' : '#e0481c', x + Math.sin(i * 5 + tick * 0.2) * 5 * s, y - 8 - s * 78, w); }
    stamp(c, prop('jet'), x, y);
  }
  /** The rod comes out of the ceiling, or out of a frame of its own where there is none. */
  /** Rails, two lamps that blink, and then the night train. */
  train(c, q, cam, world, seen) {
    const x0 = Math.round(q.x - cam.x); const x1 = Math.round(q.x + q.w - cam.x); const y = Math.round(q.y - cam.y); if (x1 < -60 || x0 > this.vw + 60 || y < -90 || y > this.vh + 40) return;
    c.fillStyle = '#4a3a3a'; for (let x = x0; x < x1; x += 14) c.fillRect(x, y - 2, 8, 4); c.fillStyle = '#c8d2de'; c.fillRect(x0, y - 5, x1 - x0, 2); c.fillStyle = '#5a6478'; c.fillRect(x0, y - 3, x1 - x0, 1);
    const { x, warn } = trainAt(q, world.tick); for (const lx of [x0, x1]) stamp(c, prop('lampred', (warn && warn % 20 < 10) || x !== null ? 1 : 0), lx, y + 1);
    if (x === null) return;
    c.save(); c.beginPath(); c.rect(x0, y - 112, x1 - x0, 122); c.clip(); stamp(c, prop(this.skin.train, Math.floor(world.tick / 5) % 2), x - cam.x, y); c.fillStyle = 'rgba(255,240,180,.16)'; c.beginPath(); c.moveTo(x - cam.x + 316, y - 26); c.lineTo(x - cam.x + 470, y - 50); c.lineTo(x - cam.x + 470, y); c.fill(); c.restore();
  }
  press(c, q, cam, world) {
    const k = pressAt(q, world.tick); const x = Math.round(q.x - cam.x) + (k === 0.06 && this.time % 4 < 2 ? 1 : 0); const floor = Math.round(q.y - cam.y); const y = Math.round(floor - PRESS * (1 - k));
    const top = q.top ??= (() => { for (let d = PRESS + 30; d < 280; d += 12) if (world.grid.solidPx(q.x, q.y - d)) return d; return 0; })(); const up = floor - (top || PRESS + 46);
    if (!top) { for (const s of [-1, 1]) { c.fillStyle = '#111820'; c.fillRect(x + s * 40 - 5, up, 10, floor - up); c.fillStyle = '#4c6067'; c.fillRect(x + s * 40 - 4, up, 8, floor - up); c.fillStyle = '#8a9c9c'; c.fillRect(x + s * 40 - 4, up, 2, floor - up); } c.fillStyle = '#111820'; c.fillRect(x - 47, up - 13, 94, 16); c.fillStyle = '#677c80'; c.fillRect(x - 46, up - 12, 92, 13); c.fillStyle = '#b8c4c0'; c.fillRect(x - 46, up - 12, 92, 2); }
    c.fillStyle = '#111820'; c.fillRect(x - 7, up, 14, y - up - 30); c.fillStyle = '#98a4a0'; c.fillRect(x - 6, up, 12, y - up - 30); c.fillStyle = '#e4ece4'; c.fillRect(x - 4, up, 3, y - up - 30);
    c.fillStyle = 'rgba(255,60,30,.24)'; if (k > 0 && k < 0.1 && this.time % 10 < 6) c.fillRect(x - 30, floor - 3, 60, 4);
    stamp(c, prop('press'), x, y);
  }
  belt(c, q, cam) {
    const x = Math.round(q.x - cam.x); const y = Math.round(q.y - cam.y); if (x > this.vw || x + q.w < 0) return;
    c.fillStyle = '#0d0f15'; c.fillRect(x - 3, y - 1, q.w + 6, 15); c.fillStyle = '#3c484f'; c.fillRect(x - 2, y, q.w + 4, 4); c.fillRect(x - 2, y + 10, q.w + 4, 3); c.fillStyle = '#25282f'; c.fillRect(x, y + 4, q.w, 6);
    const run = Math.floor(this.time * q.vx); c.fillStyle = '#8a9c9c'; for (let i = ((run % 12) + 12) % 12; i < q.w; i += 12) { c.fillRect(x + i, y, 5, 2); c.fillRect(x + q.w - i - 4, y + 11, 5, 2); }
    // Arrows show where it goes.
    c.fillStyle = '#ffd23a'; for (let i = 20; i < q.w - 8; i += 36) { const o = (((run + i) % q.w) + q.w) % q.w; if (o < 8 || o > q.w - 10) continue; for (let k = 0; k < 3; k++) c.fillRect(x + o + (q.vx > 0 ? k : -k) * 2, y + 5 + k, 2, 5 - k * 2 || 1); }
    for (const w of [2, q.w - 3]) { dot(c, '#6a7f84', x + w, y + 7, 6); dot(c, '#23222a', x + w, y + 7, 2.4); c.fillStyle = '#d8dcc8'; const a = this.time * 0.2 * Math.sign(q.vx); c.fillRect(Math.round(x + w + Math.cos(a) * 4) - 1, Math.round(y + 7 + Math.sin(a) * 4) - 1, 2, 2); }
  }
  /** Rails on wooden trestles, all along the way of the cart. */
  track(c, q, cam) {
    const y = Math.round(q.y - cam.y) + 42; const from = q.x0 - 6; const to = q.x0 + q.dx + q.w + 6;
    const x0 = Math.max(0, Math.round(from - cam.x)); const x1 = Math.min(this.vw, Math.round(to - cam.x)); if (x1 <= x0) return;
    for (let x = Math.ceil((cam.x - 100) / 96) * 96; x < cam.x + this.vw + 100; x += 96) { if (x < from || x > to) continue; const l = Math.round(x - cam.x); c.fillStyle = '#2e1c18'; c.fillRect(l - 4, y + 4, 9, this.vh - y); c.fillStyle = '#6a4326'; c.fillRect(l - 3, y + 4, 7, this.vh - y); c.fillStyle = '#8f5a2e'; c.fillRect(l - 3, y + 4, 2, this.vh - y); for (let k = 0; k < 44; k += 2) { c.fillStyle = '#5a3820'; c.fillRect(l + 4 + k, y + 48 - k, 4, 4); c.fillRect(l - 6 - k, y + 48 - k, 4, 4); } }
    c.fillStyle = '#2e1c18'; for (let x = Math.ceil((x0 + cam.x) / 14) * 14 - cam.x; x < x1; x += 14) c.fillRect(Math.round(x), y + 2, 7, 5);
    c.fillStyle = '#1c1020'; c.fillRect(x0, y - 2, x1 - x0, 5); c.fillStyle = '#a8a4bc'; c.fillRect(x0, y - 1, x1 - x0, 2);
  }
  /** An airship carries this deck. It only looks as if it moved. */
  hull(c, q, cam, t) {
    if (q.x > cam.x + this.vw + 80 || q.x + q.w < cam.x - 90) return;
    const key = `${q.w}|${q.look}`; const el = ((this.ships ??= {})[key] ??= bake(...hullSize(q.w), (k) => paintHull(k, q.w, q.look), { res: 1 }));
    const y = q.y + 10 + Math.sin(t * 0.02 + q.x) * 1.4; const px = q.x - 62 - cam.x; const py = y + 95 - cam.y; const h = Math.abs(Math.cos(t * 0.5)) * 34 + 6;
    c.fillStyle = '#140b16'; c.fillRect(Math.round(px) - 3, Math.round(py - h) - 1, 7, Math.round(h * 2) + 2); c.fillStyle = '#c8d2de'; c.fillRect(Math.round(px) - 1, Math.round(py - h), 3, Math.round(h * 2)); dot(c, '#140b16', px, py, 6); dot(c, '#ffc61a', px, py, 4); stamp(c, el, q.x - cam.x, y - cam.y);
  }
  /** Points where it will send you, and swallows whoever steps in. */
  cannon(c, q, cam, world) {
    const x = Math.round(q.x - cam.x); const y = Math.round(q.y - cam.y); if (q.t > 0) q.t--; const kick = q.t > 0 ? q.t * 0.6 : 0; const a = Math.atan2(q.vy, q.vx);
    const el = prop('cannon'); c.save(); c.translate(x - Math.cos(a) * kick, y - 19 - Math.sin(a) * kick); if (Math.cos(a) < 0) { c.scale(-1, 1); c.rotate(Math.PI - a); } else c.rotate(a); c.drawImage(el, -el.ox, -el.oy); c.restore(); stamp(c, prop('carriage'), x, y + 1);
    if (!world.players.some((p) => p.shell)) { const up = Math.sin(this.time * 0.12) * 3; c.fillStyle = '#140b16'; c.fillRect(x - 5, y - 74 + up, 10, 13); c.fillStyle = '#ffd23a'; c.fillRect(x - 3, y - 72 + up, 6, 8); for (let i = 0; i < 4; i++) c.fillRect(x - 7 + i * 2, y - 65 + i * 2 + up, 14 - i * 4, 2); }
  }
  /** Where the next shell comes down: a cross on the floor, its shadow, and then the shell. */
  strike(c, q, cam, world, seen) {
    const { x, t } = strikeAt(q, world.tick); if (t < 36 || t > LANDS || !seen(x, q.y, 80)) return; const floor = world.grid.floorBelow(x, q.y); if (floor === null) return;
    const px = Math.round(x - cam.x); const py = Math.round(floor - cam.y); const k = (t - 36) / (LANDS - 36); const w = Math.round(44 - k * 14); const on = t % 12 < 7 || k > 0.8;
    c.fillStyle = on ? '#ff3b2e' : '#ffc61a'; c.fillRect(px - w, py - 3, w * 2, 2); for (const s of [-1, 1]) { c.fillRect(px + s * w - 1, py - 11, 3, 9); c.fillRect(px + s * (w - 12) - 1, py - 7, 3, 5); } c.fillRect(px - 1, py - 14, 3, 11);
    c.globalAlpha = 0.16 + k * 0.2; c.fillRect(px - 1, 0, 3, py - 14); c.globalAlpha = 1;
    const y = q.y - 24 - (LANDS - t) * 13; if (t > 76) { const el = prop('shell'); c.save(); c.translate(px, Math.round(Math.min(y, floor - 12) - cam.y)); c.rotate(1.57); c.scale(1.5, 1.5); c.drawImage(el, -el.ox, -el.oy); c.restore(); this.fx.puffs('smoke', x, Math.min(y, floor) - 14, 1, 0.4, 6, 20); }
  }
  sight(c, f, cam, world, t) {
    const p = world.nearestPlayer(f.x, f.y); if (!p) return; const x = f.x + f.face * 40; const y = f.y - 43; const a = f.aim ?? Math.atan2(p.y - f.y + 20, p.x - x); let d = 0; while (d < 460 && !world.grid.solidPx(x + Math.cos(a) * d, y + Math.sin(a) * d)) d += 6;
    c.strokeStyle = f.t < 18 ? (t % 4 < 2 ? '#ffffff' : '#ff3b2e') : '#ff3b2e'; c.lineWidth = f.t < 18 ? 2 : 1; c.globalAlpha = f.t < 18 ? 1 : 0.6; c.beginPath(); c.moveTo(x - cam.x, y - cam.y); c.lineTo(x + Math.cos(a) * d - cam.x, y + Math.sin(a) * d - cam.y); c.stroke(); dot(c, '#ff3b2e', x + Math.cos(a) * d - cam.x, y + Math.sin(a) * d - cam.y, 3); c.globalAlpha = 1;
  }
  /** A thin warning line first, then the real thing. */
  beam(c, b, cam, t) {
    if (b.t > 90) return; const y = Math.round(b.floor - 18 - cam.y); const live = b.t <= 44 && b.t > 26;
    for (const s of b.def.titan ? [-1, 1] : [b.face]) {
      const x = b.x + s * 44 - cam.x; const end = (s > 0 ? b.to : b.from) - cam.x; const l = Math.min(x, end); const w = Math.abs(end - x); if (w < 4) continue;
      if (live) { const h = 11 + (t % 4); c.fillStyle = '#ff6a2e'; c.fillRect(l, y - h - 3, w, h * 2 + 6); c.fillStyle = '#ffc61a'; c.fillRect(l, y - h, w, h * 2); c.fillStyle = '#fffbe0'; c.fillRect(l, y - h * 0.5, w, h); if (t % 2 === 0) this.fx.sparks(s > 0 ? b.to : b.from, b.floor - 18, 3, 6, ['#fff', '#ffc61a', '#ff6a2e']); } else if (b.t > 44) { c.fillStyle = t % 8 < 4 ? '#ff3b2e' : '#ffd23a'; for (let i = (t * 3) % 16; i < w; i += 16) c.fillRect(Math.round(x + s * i), y - 1, 9, 3); c.fillRect(l, y + 16, w, 1); }
      c.fillStyle = live ? '#fffbe0' : '#ffd23a'; const g = live ? 22 : 6 + (90 - b.t) * 0.28; dot(c, '#ff6a2e', x, y, g + 3); dot(c, '#ffe9a0', x, y, g);
    }
  }
  wind(c, q, cam, t) {
    if (q.x > cam.x + this.vw || q.x + q.w < cam.x) return;
    const top = q.y - cam.y; const tall = this.vh + 60;
    const l = Math.round(q.x - cam.x);
    c.fillStyle = '#d8fff0'; for (const k of [0, 6, 14]) { c.globalAlpha = 0.055; c.fillRect(l + k, Math.max(0, top + k * 2), q.w - k * 2, this.vh); }
    for (let i = 0; i < q.w / 5; i++) {
      const speed = 3.4 + (i % 3) * 1.3; const len = 18 + (i % 4) * 9; const y = tall - ((t * speed + i * 83 + cam.y) % tall + tall) % tall - 30; const x = q.x + 5 + ((i * 37) % (q.w - 10)) - cam.x + Math.sin(t * 0.05 + i) * 3;
      for (let k = 0; k < len; k += 3) { if (y + k < top - 10) continue; c.globalAlpha = 0.8 * (1 - k / len); c.fillRect(Math.round(x + Math.sin((y + k) * 0.05 + i) * 2), Math.round(y + k), 2, 3); }
    }
    c.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const y = tall - ((t * 2.6 + i * 131 + cam.y) % tall + tall) % tall - 30; if (y > top) { c.fillStyle = i % 2 ? '#8fce6a' : '#d8b04a'; c.fillRect(Math.round(q.x + q.w / 2 + Math.sin(t * 0.06 + i * 2) * q.w * 0.35 - cam.x), Math.round(y), 4, 2); } }
  }
  /** Snow comes down, embers go up. */
  flakes(c, cam, t, colors, speed) {
    const { vw, vh } = this; const wrap = (v, n) => ((v % n) + n) % n;
    for (let i = 0; i < 54; i++) { const par = 0.5 + (i % 3) * 0.35; c.fillStyle = colors[i % 2]; c.globalAlpha = 0.35 + (i % 3) * 0.2; const s = i % 3 === 2 ? 2 : 1; c.fillRect(Math.round(wrap(i * 151.7 + Math.sin(t * 0.02 + i) * 14 - cam.x * par, vw + 20) - 10), Math.round(wrap(i * 97.3 + t * speed * par - cam.y * par, vh + 20) - 10), s + 1, s + 1); }
    c.globalAlpha = 1;
  }
  /** Rain in two depths, and the sky lighting up once for every bolt. */
  rain(c, cam, t) {
    const { vw, vh } = this;
    for (const [n, speed, len, alpha, par] of [[46, 9, 7, 0.28, 0.6], [30, 13, 12, 0.42, 1.1]]) {
      c.fillStyle = '#c8e8f0'; c.globalAlpha = alpha;
      for (let i = 0; i < n; i++) { const y = (((i * 97.3 + t * speed - cam.y * par) % (vh + 30)) + vh + 30) % (vh + 30) - 20; const x = (((i * 151.7 - t * speed * 0.3 - cam.x * par) % (vw + 30)) + vw + 30) % (vw + 30) - 10; for (let k = 0; k < len; k += 4) c.fillRect(Math.round(x - k * 0.3), Math.round(y + k), 1, 4); }
    }
    c.globalAlpha = 1;
    if (this.fx.flash > 0) { this.fx.flash--; c.globalAlpha = this.fx.flash * 0.025; c.fillStyle = '#e8f8ff'; c.fillRect(0, 0, vw, vh); c.globalAlpha = 1; }
  }
  /** Sand that flies sideways. A light haze says where the storm lives, even when it rests. */
  gust(c, q, cam, world, t) {
    const x0 = Math.max(0, q.x - cam.x); const x1 = Math.min(this.vw, q.x + q.w - cam.x); if (x1 <= x0) return; const k = gustAt(q, world.tick); const bottom = Math.min(this.vh, q.y - cam.y); const len = x1 - x0;
    c.fillStyle = `rgba(240,190,110,${0.05 + k * 0.13})`; c.fillRect(Math.round(x0), 0, Math.round(len), Math.max(0, Math.round(bottom)));
    for (let i = 0; i < 34; i++) { const y = Math.round((i * 47.3) % Math.max(1, bottom)); const v = (1.2 + (i % 5) * 0.5) * (1 + k * 4); const x = (((i * 131.7 + t * v * q.way - cam.x * 0.2) % len) + len) % len; c.globalAlpha = 0.2 + k * 0.5; c.fillStyle = i % 3 ? '#ffe0a0' : '#fff6d8'; c.fillRect(Math.round(x0 + x), y, Math.round(3 + k * (14 + (i % 4) * 8)), i % 4 ? 1 : 2); } c.globalAlpha = 1;
  }
  raft(c, q, cam) {
    if (q.mirage) { const [on, soon] = mirageAt(q, this.tick); const x = q.x - cam.x; const y = q.y0 - cam.y; c.globalAlpha = on ? (soon < 1 && this.time % 8 < 4 ? 0.45 : 1) : 0.12 + (1 - soon) * 0.4; if (on || soon < 1 || this.time % 60 < 50) stamp(c, prop('ruin'), x + (on ? 0 : Math.sin(this.time * 0.1 + q.at) * 2), y); if (on) stamp(c, prop('ruin'), x + q.w - 48, y); c.globalAlpha = 1; return; }
    if (q.cart) { stamp(c, prop(this.skin.cart), q.x - cam.x, q.y - cam.y + (q.vx && Math.floor(q.x / 9) % 3 === 0 ? 1 : 0)); return; }
    if (q.belt) { this.belt(c, q, cam); return; }
    if (q.brittle) { if (q.t < 42) stamp(c, prop(this.skin.twig), q.x - cam.x + (q.t && q.t % 4 < 2 ? 1 : 0), q.y - cam.y); return; }
    if (q.sinks) { stamp(c, prop(this.skin.log), q.x - cam.x, q.y - cam.y); return; }
    const x = Math.round(q.x - cam.x); const y = Math.round(q.y - cam.y);
    if (!this.rafts) this.rafts = {};
    const el = (this.rafts[q.w] ??= bake(q.w + 8, 30, 4, 4, (k) => {
      k.fillStyle = '#6a4326'; k.fillRect(0, 0, q.w, 11);
      for (let i = 0; i < q.w; i += 12) { k.fillStyle = '#a87444'; k.fillRect(i, 0, 11, 9); k.fillStyle = '#c98f56'; k.fillRect(i, 0, 11, 3); }
      for (const p of [8, q.w - 12]) { k.fillStyle = '#e8d8a0'; k.fillRect(p, -1, 4, 13); k.fillStyle = '#5a8a3a'; k.fillRect(p, 12, 3, 9); }
    }));
    stamp(c, el, x, y);
    // Thrusters made from leaf blowers, naturally.
    for (const p of [14, q.w - 14]) { const h = 4 + ((this.time + p) % 5); c.fillStyle = '#bff4ff'; c.fillRect(x + p - 2, y + 13, 4, h); c.fillStyle = '#5ab8e8'; c.fillRect(x + p - 1, y + 13 + h, 2, 3); }
  }
  pickup(c, q, cam, t) {
    const x = q.x - cam.x; let y = q.y - cam.y;
    if (q.kind === 'chest') { stamp(c, prop('chest', q.open ? 1 : 0), x, y + 1); return; }
    if (q.fixed) y += Math.sin(t * 0.07 + q.x) * 3;
    if (q.kind === 'gun') { const el = weaponSprite(q.weapon, 1); dot(c, 'rgba(255,214,90,.22)', x, y - 6, 22 + Math.sin(t * 0.1) * 2); dot(c, 'rgba(255,240,180,.25)', x, y - 6, 14); c.drawImage(el, Math.round(x - el.width / 2), Math.round(y - 6 - el.height / 2)); return; }
    if (q.kind === 'gold') { if (t % 12 === 0) this.fx.sparks(q.x + (Math.random() - 0.5) * 24, q.y - 8, 1, 1, ['#fff', '#ffe27a']); stamp(c, prop('gold'), x, y); return; }
    stamp(c, q.kind === 'heart' ? prop('heart') : prop('scrap', Math.floor(t / 6 + q.id) % 4), x, y - (q.fixed ? 0 : 5));
  }
  shot(c, s, cam, t) {
    const x = s.x - cam.x; const y = s.y - cam.y;
    const turn = Math.atan2(s.vy, s.vx);
    const sprite = (name, a = turn, flip = false) => { const el = prop(name); c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(a); if (flip) c.scale(1, -1); c.drawImage(el, -el.ox, -el.oy); c.restore(); };
    const back = Math.abs(turn) > Math.PI / 2;
    if (s.kind === 'bullet') { for (const [w, col, l] of [[4, s.side === 'hero' && !(this.duel && s.by !== this.mine) ? '#ff9a1e' : '#ff3b2e', 1.5], [2, '#fff8d0', 1.1]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x - s.vx * l, y - s.vy * l); c.stroke(); } }
    else if (s.kind === 'mustard') { c.strokeStyle = '#8a5a10'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x - s.vx * 0.9, y - s.vy * 0.9); c.stroke(); c.strokeStyle = '#ffd22e'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#fff2a0'; c.fillRect(Math.round(x) - 1, Math.round(y) - 2, 2, 2); }
    else if (s.kind === 'flame') { const k = s.t / (s.t + s.life); const r = Math.round(s.r * (0.6 + k * 0.7)); const cols = s.side === 'foe' ? ['#fff2a0', '#ff8a1e', '#d8311f'] : ['#ffffff', '#ffc61a', '#e0481c']; const col = cols[Math.min(2, Math.floor(k * 3))]; c.globalAlpha = 0.9 - k * 0.35; dot(c, '#8a2a1c', x, y, r + 1.4); dot(c, col, x, y - 1, r); if (k < 0.6) dot(c, '#fff8d0', x, y, r * 0.45); c.globalAlpha = 1; }
    else if (s.kind === 'salami') sprite('salami', s.t * 0.3);
    else if (s.kind === 'shell' || s.kind === 'syringe' || s.kind === 'seed') { sprite(s.kind); if (s.kind === 'shell' && t % 2 === 0) this.fx.puffs('smoke', s.x - s.vx, s.y - s.vy, 1, 0.3, 5, 18); }
    else if (s.kind === 'pea') sprite('pea', 0); else if (s.kind === 'tofu') sprite('tofu', s.t * 0.14); else if (s.kind === 'cube') sprite('cube', s.t * 0.09 * Math.sign(s.vx || 1));
    else if (s.kind === 'spine') sprite('spine', Math.atan2(s.vy, s.vx));
    else if (s.kind === 'tooth') sprite('tooth', Math.atan2(s.vy, s.vx));
    else if (s.kind === 'egg') sprite('egg', s.t * 0.14);
    else if (s.kind === 'weed' || s.kind === 'paper') { const el = prop(s.kind, (Math.floor(t / 3) * (s.vx < 0 ? -1 : 1) % 4 + 4) % 4); c.drawImage(el, Math.round(x - el.ox), Math.round(y - el.oy - (s.kind === 'weed' ? Math.abs(Math.sin(s.t * 0.12)) * 5 : 0))); if (s.kind === 'paper') { c.fillStyle = '#fff8ec'; c.fillRect(Math.round(x - (s.vx > 0 ? Math.min(60, s.t * 3) : 0)), Math.round(y + 11), Math.min(60, s.t * 3), 2); } }
    else if (s.kind === 'meat') sprite('meat', s.t * 0.12);
    else if (s.kind === 'shard') sprite('shard');
    else if (s.kind === 'slice') sprite('slice', s.t * 0.16);
    else if (s.kind === 'blade') { const el = prop('blade', Math.floor(t / 2) % 3); c.drawImage(el, Math.round(x - el.ox), Math.round(y - el.oy)); if (t % 4 === 0) this.fx.sparks(s.x, s.y + 18, 2, 3, ['#ffe27a', '#ff9a3a']); }
    else if (s.kind === 'can') sprite('can', s.t * 0.12);
    else if (s.kind === 'coffee') { dot(c, '#2a140c', x, y, s.r + 1.6); dot(c, '#8a5430', x, y, s.r); dot(c, '#e0b080', x - 1.4, y - 1.4, 1.5); }
    else if (s.kind === 'acid') { dot(c, '#1f3a10', x, y, s.r + 1.6); dot(c, '#9aea2e', x, y, s.r); dot(c, '#f0ffb0', x - 1.5, y - 1.5, 1.7); }
    else if (s.kind === 'wave') { for (let i = 0; i < 4; i++) { const h = [12, 22, 17, 8][i] + (t % 4); const dx = -Math.sign(s.vx) * i * 7; c.fillStyle = '#140b16'; c.beginPath(); c.moveTo(x + dx - 7, y + 4); c.lineTo(x + dx + Math.sign(s.vx) * 5, y - h - 2); c.lineTo(x + dx + 7, y + 4); c.fill(); c.fillStyle = i % 2 ? '#9a6238' : '#c98f56'; c.beginPath(); c.moveTo(x + dx - 5, y + 3); c.lineTo(x + dx + Math.sign(s.vx) * 4, y - h + 1); c.lineTo(x + dx + 5, y + 3); c.fill(); } if (t % 3 === 0) this.fx.puffs('dust', s.x, s.y, 1, 1, 7, 18); }
    else if (s.kind === 'duck' && s.r < 6) { const el = prop('duck'); c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(turn); c.scale(0.6, back ? -0.6 : 0.6); c.drawImage(el, -el.ox, -el.oy); c.restore(); } else if (s.kind === 'duck') sprite('duck', turn, back);
    else if (['brick', 'mince', 'pickle', 'bottle', 'cheese', 'bun', 'crumb'].includes(s.kind)) { sprite(s.kind, s.t * 0.19 * Math.sign(s.vx || 1)); if (s.kind === 'bottle' && t % 2 === 0) this.fx.puffs('fire', s.x, s.y - 8, 1, 0.5, 4, 12); if (s.kind === 'cheese' && t % 4 === 0) this.fx.puffs('spore', s.x, s.y, 1, 0.5, 6, 20); if ((s.kind === 'pickle' || s.kind === 'bun') && t % 3 === 0) this.fx.sparks(s.x, s.y - 6, 1, 2, ['#fff2a0', '#ff8a1e']); }
    else if (s.kind === 'cactus') sprite('cactusball', s.t * 0.12); else if (s.kind === 'star') { sprite('star', s.t * 0.5); if (t % 3 === 0) this.fx.puffs('shadow', s.x, s.y, 1, 0.2, 4, 12); }
    else if (s.kind === 'screw') sprite('screw'); else if (s.kind === 'soup') { dot(c, '#6a2a10', x, y, 7.6); dot(c, '#f08a2a', x, y, 6); dot(c, '#ffe08a', x - 1.8, y - 1.8, 2); if (t % 3 === 0) this.fx.puffs('smoke', s.x, s.y - 4, 1, 0.4, 5, 18); }
    else if (s.kind === 'air') { c.globalAlpha = Math.min(0.75, s.life / 10); c.strokeStyle = '#f0faff'; c.lineWidth = 2; const q = 6 + s.t * 0.9; c.beginPath(); c.arc(x - Math.cos(turn) * 6, y - Math.sin(turn) * 6, q, turn - 0.9, turn + 0.9); c.stroke(); c.lineWidth = 1; c.beginPath(); c.arc(x - Math.cos(turn) * 13, y - Math.sin(turn) * 13, q, turn - 0.7, turn + 0.7); c.stroke(); c.globalAlpha = 1; }
    else if (s.kind === 'stew' || s.kind === 'fire') { const hot = s.kind === 'fire'; const fade = Math.min(1, s.life / 30); c.fillStyle = hot ? '#8a1a14' : '#a84a14'; c.beginPath(); c.ellipse(Math.round(x), Math.round(y + 8), 27 * fade, 4, 0, 0, 7); c.fill(); c.fillStyle = hot ? '#e0402a' : '#f0983a'; c.beginPath(); c.ellipse(Math.round(x), Math.round(y + 7), 23 * fade, 2.6, 0, 0, 7); c.fill();
      if (hot) for (let i = 0; i < 9; i++) { const k = (t * 0.045 + i * 0.29) % 1; dot(c, k < 0.35 ? '#fff2a0' : k < 0.65 ? '#ffb01e' : '#e0481c', x - 20 + i * 5 + Math.sin(t * 0.2 + i) * 2, y + 5 - k * 22 * fade, (4.6 - k * 3.4) * fade); } else for (let i = 0; i < 4; i++) { const k = (t * 0.03 + i * 0.27) % 1; dot(c, k < 0.7 ? '#ffd07a' : '#fff0c0', x - 15 + i * 10, y + 6 - k * 7, 1.4 + k * 2); } if (t % 9 === 0) this.fx.puffs('smoke', s.x + (Math.random() - 0.5) * 30, s.y, 1, 0.5, 5, 26); }
    else if (s.kind === 'rocket' || s.kind === 'needle') { if (s.kind === 'rocket') { c.fillStyle = t % 4 < 2 ? '#ffe27a' : '#ff8a1e'; dot(c, c.fillStyle, x - Math.cos(turn) * 15, y - Math.sin(turn) * 15, 4 + (t % 3)); } sprite(s.kind); }
    else if (s.kind === 'potato' || s.kind === 'toast' || s.kind === 'floret' || s.kind === 'steak' || s.kind === 'pumpkin') sprite(s.kind, t * 0.2); else if (s.kind === 'cabbage') sprite('cabbage', t * 0.1); else if (s.kind === 'leaf') sprite('leaf', t * 0.35); else if (s.kind === 'peel') sprite('peel', t * 0.4); else if (s.kind === 'sting') sprite('sting');
  }
  fall(c, q, cam, t, me) {
    const inside = me.x > q.x - 14 && me.x < q.x + q.w + 14 && me.y > q.y + 30;
    this.veil = (this.veil ?? 0.96) + ((inside ? 0.34 : 0.96) - (this.veil ?? 0.96)) * 0.12;
    const x = Math.round(q.x - cam.x); const y = Math.round(q.y - cam.y);
    c.save(); c.beginPath(); c.rect(x - 5, y, q.w + 10, q.h); c.clip(); c.globalAlpha = this.veil;
    const off = Math.round((t * 5) % 256);
    for (let k = -256 + off; k < q.h; k += 256) c.drawImage(this.water, 0, 0, q.w + 10, 256, x - 5, y + k, q.w + 10, 256);
    c.restore();
    c.fillStyle = '#ffffff'; c.globalAlpha = 0.9; for (let i = 0; i < q.w; i += 7) { const h = 3 + ((i * 7 + t) % 11); c.fillRect(x + i, y + q.h - h + 1, 5, h); } c.fillRect(x - 4, y, q.w + 8, 3); c.globalAlpha = 1;
    if (t % 3 === 0) this.fx.puffs('smoke', q.x + Math.random() * q.w, q.y + q.h - 4, 1, 1.2, 9, 30, { look: 'smoke' });
  }
  cloud(c, q, cam, t) {
    const fade = Math.min(1, q.life / 40); const n = Math.round(q.w / 16);
    c.globalAlpha = 0.5 * fade;
    for (let i = 0; i < n; i++) { const x = q.x - q.w / 2 + (i + 0.5) * (q.w / n) + Math.sin(t * 0.03 + i) * 6; if (x < cam.x - 30 || x > cam.x + this.vw + 30) continue; const y = q.y - 8 - noise(i * 0.9, t * 0.02, 2) * (q.h - 12); dot(c, i % 3 ? '#a4d048' : '#d0f07a', x - cam.x, y - cam.y, 15); }
    c.globalAlpha = 1;
  }

  light(c, world, cam, t, me) {
    const { vw, vh } = this;
    const lights = [];
    for (const l of this.fx.lights) lights.push([l.x, l.y, l.r * (1 - (l.t / l.life) * 0.5), l.color, 1 - l.t / l.life]);
    for (const q of world.lamps) lights.push([q.x, q.y + 6, 132 + Math.sin(t * 0.2 + q.x) * 5, '255,196,96', 0.62]);
    for (const q of world.jets) if (jetAt(q, world.tick) === 2) lights.push([q.x, q.y - 44, 120, '255,160,60', 0.7]);
    for (const q of world.gems) lights.push([q.x, q.y - 14, 84 + Math.sin(t * 0.05 + q.x) * 6, q.look ? '90,220,255' : '190,120,255', 0.6]);
    if (world.boss?.state === 'beam' && world.boss.t <= 44 && world.boss.t > 26) for (let k = 0; k < 6; k++) lights.push([world.boss.x + world.boss.face * (50 + k * 90), world.boss.floor - 18, 130, '255,180,60', 0.5]);
    for (const p of world.players) if (!p.dead) lights.push([p.x + p.face * 26, p.y - 28, 150, '255,236,200', 0]);
    for (const s of world.shots) if (s.kind === 'flame' || s.kind === 'rocket') lights.push([s.x, s.y, 64, '255,150,50', 0.24]); else if (s.kind === 'acid') lights.push([s.x, s.y, 40, '160,255,60', 0.4]); else if (s.kind === 'bullet' && s.id % 2) lights.push([s.x, s.y, 34, '255,200,90', 0.3]);
    for (const q of world.checks) if (q.on) lights.push([q.x, q.y - 50, 110, '255,220,120', 0.3]);
    for (const q of world.pickups) if (q.kind !== 'scrap' && !q.open) lights.push([q.x, q.y - 14, 60, q.kind === 'heart' ? '255,90,110' : '255,214,110', 0.4 + Math.sin(t * 0.06) * 0.12]);
    if (this.gloom > 0.02) {
      const d = this.dark.getContext('2d');
      d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, vw / 2, vh / 2); d.fillStyle = `rgba(7,5,26,${this.gloom})`; d.fillRect(0, 0, vw / 2, vh / 2);
      d.globalCompositeOperation = 'destination-out';
      for (const [x, y, r] of lights) { const px = (x - cam.x) / 2; const py = (y - cam.y) / 2; const w = r * 1.25; if (px > -w && px < vw / 2 + w && py > -w && py < vh / 2 + w) { const g = glow('0,0,0', 64); d.drawImage(g, px - w / 2, py - w / 2, w, w); d.drawImage(g, px - w / 2, py - w / 2, w, w); } }
      c.imageSmoothingEnabled = true; c.drawImage(this.dark, 0, 0, vw, vh); c.imageSmoothingEnabled = false;
    }
    c.globalCompositeOperation = 'lighter';
    for (const [x, y, r, col, a] of lights) { if (a <= 0 || x < cam.x - r || x > cam.x + vw + r || y < cam.y - r || y > cam.y + vh + r) continue; c.globalAlpha = a * (0.42 + this.gloom * 0.4); c.drawImage(glow(col, 64), x - cam.x - r, y - cam.y - r, r * 2, r * 2); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    // Slow motion turns the world cold.
    if (world.slowmo > 0) { c.globalCompositeOperation = 'color'; c.globalAlpha = Math.min(0.6, world.slowmo / 40); c.fillStyle = '#4a6aff'; c.fillRect(0, 0, vw, vh); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    if (!me.dead && me.hp < me.maxHp * 0.3) this.edge(c, `rgba(200,20,30,${0.3 + Math.sin(t * 0.12) * 0.14})`);
    if (me.hurt > 8) { c.fillStyle = 'rgba(255,50,40,.18)'; c.fillRect(0, 0, vw, vh); }
  }
  edge(c, color) { const g = c.createRadialGradient(this.vw / 2, this.vh / 2, this.vh * 0.42, this.vw / 2, this.vh / 2, this.vw * 0.62); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, color); c.fillStyle = g; c.fillRect(0, 0, this.vw, this.vh); }

  blit(world, cam, me) {
    const s = this.sc; const k = this.scale;
    s.imageSmoothingEnabled = false;
    s.drawImage(this.low, 0, 0, this.screen.width, this.screen.height);
    s.textAlign = 'center'; s.lineJoin = 'round';
    for (const q of this.fx.texts) {
      const pop = q.t < 5 ? 0.6 + q.t * 0.12 : 1;
      s.globalAlpha = Math.min(1, (q.life - q.t) / 10);
      s.font = `${Math.round(q.size * k * pop)}px "Bowlby One", sans-serif`;
      const x = (q.x - cam.x) * k; const y = (q.y - cam.y) * k;
      s.lineWidth = 3.4 * k; s.strokeStyle = '#160d1a'; s.strokeText(q.s, x, y); s.fillStyle = q.color; s.fillText(q.s, x, y);
    }
    s.globalAlpha = 1;
    // Friends carry their name; an arrow at the edge shows where they went.
    if (world.players.length > 1) world.players.forEach((p, i) => {
      if (p === me || p.dead) return;
      const x = p.x - cam.x; const y = p.y - cam.y - p.h - 20; const out = x < 0 || x > this.vw || y < 0 || y > this.vh;
      const px = Math.max(20, Math.min(this.vw - 20, x)) * k; const py = Math.max(74, Math.min(this.vh - 14, y)) * k;
      s.font = `${Math.round(11 * k)}px "Bowlby One", sans-serif`; s.lineWidth = 3 * k; s.strokeStyle = '#160d1a'; s.fillStyle = COLORS[i];
      if (out) { const a = Math.atan2(y - this.vh / 2, x - this.vw / 2); s.save(); s.translate(px, py); s.rotate(a); s.beginPath(); s.moveTo(9 * k, 0); s.lineTo(-6 * k, -7 * k); s.lineTo(-6 * k, 7 * k); s.closePath(); s.stroke(); s.fill(); s.restore(); } else { s.strokeText(p.name, px, py); s.fillText(p.name, px, py); }
    });
    // The sausage's tank, right where the eyes are.
    if (me.hero.id === 'sausage' && !me.dead && me.fuel < 598) {
      const x = (me.x - cam.x) * k; const y = (me.y - cam.y - 72) * k; const w = 38 * k;
      s.fillStyle = '#160d1a'; s.fillRect(x - w / 2 - 1.5 * k, y - 1.5 * k, w + 3 * k, 7 * k); s.fillStyle = me.fuel < 150 ? '#ff3b2e' : '#ffc61a'; s.fillRect(x - w / 2, y, (w * me.fuel) / 600, 4 * k);
    }
  }
}

function makeWater() {
  const el = makeCanvas(260, 256); const c = el.getContext('2d');
  c.fillStyle = '#5ab4c8'; c.fillRect(0, 0, 260, 256);
  for (let x = 0; x < 260; x += 2) for (let k = 0; k < 5; k++) { const n = noise(x * 0.31, k * 3, 4); c.fillStyle = ['#3f94b0', '#7fd0d8', '#b4ece8', '#f0fffa'][Math.floor(n * 4)]; if (x < 8 && (k + x) % 3) continue; const y = Math.floor(noise(x * 0.7, k, 9) * 256); const h = 20 + Math.floor(noise(x, k, 3) * 90); c.fillRect(x, y, 2, h); if (y + h > 256) c.fillRect(x, 0, 2, y + h - 256); }
  return el;
}
