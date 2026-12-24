import test from 'node:test';
import assert from 'node:assert/strict';
import { World, sawAt, jetAt, pressAt, trainAt, mirageAt, gustAt, strikeAt, LANDS } from '../src/game/world.js';
import { T } from '../src/game/grid.js';
import { HERO_IDS, HEROES } from '../src/data/heroes.js';
import { GUNS, MELEE, tuned } from '../src/data/weapons.js';
import { newFoe } from '../src/game/foes.js';
import { makeBot } from './bot.js';
import { gunOf, ammoOf } from '../src/game/player.js';

const make = (hero = 'bruce', load = {}) => { const w = new World('1-1'); w.foes = []; w.arenas = []; const p = w.addPlayer(hero, { guns: ['pistole'], melee: 'faust', ...load }); return { w, p }; };
const run = (w, input, n, each) => { for (let i = 0; i < n; i++) { w.step([typeof input === 'function' ? input(i) : input]); each?.(i); } };
const foe = (w, kind, x, y) => { const f = newFoe(w.nextId++, kind, x, y); f.active = f.seen = true; w.foes.push(f); return f; };

test('nine heroes, each with different values', () => {
  assert.equal(HERO_IDS.length, 9);
  assert.equal(new Set(HERO_IDS.map((id) => [HEROES[id].hp, HEROES[id].speed, HEROES[id].special].join())).size, 9);
});
test('heroes run at their own speed and jump over three tiles', () => {
  for (const id of HERO_IDS) {
    const { w, p } = make(id);
    run(w, {}, 5); const x = p.x; run(w, { x: 1 }, 60);
    assert.ok(Math.abs((p.x - x) / 60 - HEROES[id].speed) < 0.7, id);
    run(w, {}, 30); const y = p.y; let top = y;
    run(w, { jump: true }, 30, () => { top = Math.min(top, p.y); });
    assert.ok(y - top > 3 * T, `${id} jumps ${y - top}`);
  }
});
test('sausage flies ten seconds, then falls and refills on the ground', () => {
  const { w, p } = make('sausage');
  let flown = 0;
  run(w, {}, 5);
  run(w, { jump: true }, 900, () => { if (p.flying) flown++; });
  assert.ok(Math.abs(flown - 600) <= 2, `${flown}`);
  run(w, {}, 200); const f = p.fuel; assert.ok(p.ground); run(w, {}, 60); assert.ok(p.fuel > f || p.fuel === 600);
});
test('every gun hurts a target in front and has to be reloaded', () => {
  for (const id of GUNS) {
    const { w, p } = make('sausage', { guns: [id] });
    p.gun = p.guns.indexOf(id);
    run(w, {}, 5);
    const f = foe(w, 'griller', p.x + 110, p.y); f.stun = 9999;
    run(w, { fire: true }, 150);
    assert.ok(f.hp < f.maxHp, `${id} does damage`);
    assert.ok(ammoOf(p) < gunOf(p).mag || p.reload > 0, `${id} uses ammo`);
    run(w, {}, 5); p.ammo[id] = 0; run(w, {}, 400); assert.equal(ammoOf(p), gunOf(p).mag, `${id} reloads`);
  }
});
test('every melee weapon hits, and a swing hits once', () => {
  for (const id of MELEE) {
    const { w, p } = make('bruce', { melee: id }); run(w, {}, 5);
    const f = foe(w, 'griller', p.x + 40, p.y); f.stun = 9999;
    run(w, (i) => ({ melee: i === 0 }), 60);
    assert.ok(Math.abs(f.maxHp - f.hp - tuned(id).dmg * 1.3) < 0.01, `${id}: ${f.maxHp - f.hp}`);
  }
});
test('the pot lid stops bullets from the front, not from behind', () => {
  const { w, p } = make(); run(w, {}, 5);
  const f = foe(w, 'deckel', p.x + 120, p.y);
  f.face = -1; w.damage(f, 10, { x: p.x, shot: true }); assert.equal(f.hp, 70);
  w.damage(f, 10, { x: f.x + 50, shot: true }); assert.equal(f.hp, 60);
});
test('dying brings the hero back to the last checkpoint with full life', () => {
  const { w, p } = make(); run(w, {}, 5);
  w.checkpoint = { x: 900, y: 25 * T }; p.safe = 0; w.damage(p, 999, { x: 0 });
  assert.equal(p.dead, true); run(w, {}, 101);
  assert.equal(p.dead, false); assert.equal(p.hp, p.maxHp); assert.ok(Math.abs(p.x - 900) < 5);
});
test('falling into a hole costs life and puts the hero back on firm ground', () => {
  const { w, p } = make(); p.x = 48 * T; p.y = 27 * T; run(w, {}, 45); p.x = 51.5 * T; p.y = 28 * T;
  run(w, {}, 80); assert.ok(p.hp < p.maxHp); assert.ok(p.x < 50 * T);
});
test('all nine specials work', () => {
  for (const id of HERO_IDS) {
    const { w, p } = make(id); p.x = 44 * T; p.y = 27 * T; run(w, {}, 10);
    const f = foe(w, 'griller', p.x + 60, p.y); f.stun = 9999;
    run(w, (i) => ({ special: i === 0 }), 140);
    const effect = { nick: w.slowmo > 0, uschi: p.oven > 0 }[id] ?? f.hp < f.maxHp;
    assert.ok(effect, id); assert.ok(p.specialCool > 0 || id === 'nebel', id);
  }
});
test('secrets and weapon chests', () => {
  const { w, p } = make();
  for (const id of ['mp', 'flamme', 'schrot', 'ente']) { const q = w.pickups.find((c) => c.weapon === id); p.x = q.x; p.y = q.y; p.vy = 0; run(w, {}, 3); assert.ok(p.guns.includes(id), id); }
  assert.equal(w.secrets.size, 3);
});
test('the courtyard fights three waves and then lets go', () => {
  const w = new World('1-1'); const p = w.addPlayer('bruce', { guns: ['pistole'] });
  const a = w.arenas[0]; p.x = a.from + 120; p.y = a.y; let waves = 0;
  for (let i = 0; i < 3000 && a.state !== 'done'; i++) { p.safe = 9; w.step([{}]); if (i % 20 === 0) for (const f of w.foes) if (f.arena === a) f.dead = true; waves = Math.max(waves, a.wave); }
  assert.equal(a.state, 'done'); assert.equal(waves, 3);
});
test('the boss goes through three moods, falls, and ends the level', () => {
  const { w, p } = make(); const b = w.boss; p.x = b.from + 90; p.y = b.floor;
  const states = new Set(); const moods = new Set();
  for (let i = 0; i < 9000 && !w.done; i++) { p.safe = 9; w.step([{ x: Math.sin(i / 60) }]); states.add(b.state); moods.add(b.mood); if (i > 200 && !b.dead && i % 2 === 0) w.damage(b, 1.2, { x: 0 }); }
  assert.deepEqual([...moods], [0, 1, 2]); assert.equal(w.done, true); assert.equal(w.bossDown, true);
  for (const s of ['slam', 'toss', 'leap', 'roots', 'gas']) assert.ok(states.has(s), s);
});
test('the boss starts over when everyone is down', () => {
  const { w, p } = make(); const b = w.boss; p.x = b.from + 90; p.y = b.floor; run(w, {}, 200); w.damage(b, 500, { x: 0 });
  w.checkpoint = { x: 256 * T, y: 28 * T }; p.safe = 0; p.oven = 0; w.damage(p, 999, {}); run(w, {}, 5); assert.equal(b.hp, b.maxHp); assert.equal(b.awake, false);
});
test('the lid gives way after enough hits', () => { const { w, p } = make(); const f = foe(w, 'deckel', p.x + 120, p.y); f.face = -1; for (let i = 0; i < 14; i++) w.damage(f, 10, { x: p.x, shot: true }); assert.ok(f.hp < 70); });
test('a simple player finishes the whole level with every hero, with real damage', () => {
  for (const id of HERO_IDS) {
    const w = new World('1-1', 11); const p = w.addPlayer(id, { guns: ['pistole'], melee: 'schlaeger' }); const bot = makeBot();
    for (let i = 0; i < 60 * 60 * 12 && !w.done; i++) w.step([p.dead ? {} : bot.act(w, p)]);
    assert.ok(w.done && w.bossDown, `${id} is stuck at ${bot.at}`);
  }
});
for (const [n, id2] of [['two', '1-2'], ['three', '1-3'], ['four', '1-4'], ['five', '1-5'], ['one of world 2', '2-1'], ['two of world 2', '2-2'], ['three of world 2', '2-3'], ['four of world 2', '2-4'], ['five of world 2', '2-5'], ['one of world 3', '3-1'], ['two of world 3', '3-2'], ['three of world 3', '3-3'], ['four of world 3', '3-4'], ['five of world 3', '3-5'], ['one of world 4', '4-1'], ['two of world 4', '4-2'], ['three of world 4', '4-3'], ['four of world 4', '4-4'], ['five of world 4', '4-5'], ['one of world 5', '5-1'], ['two of world 5', '5-2'], ['three of world 5', '5-3'], ['four of world 5', '5-4'], ['five of world 5', '5-5']]) test(`a simple player finishes level ${n} with every hero, with real damage`, () => {
  for (const id of HERO_IDS) {
    const w = new World(id2, 11); const p = w.addPlayer(id, { guns: ['pistole'], melee: 'schlaeger' }); const bot = makeBot(id2);
    for (let i = 0; i < 60 * 60 * 12 && !w.done; i++) w.step([p.dead ? {} : bot.act(w, p)]);
    assert.ok(w.done && w.bossDown === !!w.boss, `${id} is stuck at ${bot.at}`);
  }
});
const swamp = (hero = 'bruce') => { const w = new World('1-2'); w.foes = []; w.arenas = []; const p = w.addPlayer(hero, { guns: ['pistole'], melee: 'faust' }); return { w, p }; };
test('slime hurts slowly and every hero can jump out of it', () => {
  for (const id of HERO_IDS) {
    const { w, p } = swamp(id); p.x = 27.4 * 24; p.y = 28 * 24; p.safe = 0;
    for (let i = 0; i < 70; i++) w.step([{}]); assert.ok(p.hp < p.maxHp && p.hp > p.maxHp - 25, `${id} ${p.hp}`);
    for (let i = 0; i < 240 && !(p.ground && p.x > 29 * 24); i++) w.step([{ x: 1, jump: i % 34 < 30 }]); assert.ok(p.x > 29 * 24 && !p.sticky, id);
  }
});
test('logs sink under weight and come up again', () => { const { w, p } = swamp(); const m = w.movers[0]; p.x = m.x + 36; p.y = m.y - 4; for (let i = 0; i < 60; i++) w.step([{}]); assert.ok(m.y > m.y0 + 20 && p.on === m); p.x = 100; p.y = 26 * 24; for (let i = 0; i < 90; i++) w.step([{}]); assert.equal(m.y, m.y0); });
test('a mushroom throws every hero up onto the ridge height', () => { for (const id of HERO_IDS) { const { w, p } = swamp(id); const b = w.bounces[1]; p.x = b.x; p.y = b.y - 60; let top = p.y; for (let i = 0; i < 80; i++) { w.step([{}]); top = Math.min(top, p.y); } assert.ok(top < 19 * 24, id); } });
test('the van ends level two only after both arenas', () => {
  const w = new World('1-2'); w.foes = []; const p = w.addPlayer('bob', { guns: ['pistole'] }); p.x = w.goal.x; p.y = w.goal.y; for (let i = 0; i < 20; i++) w.step([{}]); assert.ok(!w.outro);
  for (const a of w.arenas) a.state = 'done'; for (let i = 0; i < 260; i++) w.step([{}]); assert.ok(w.done);
});
test('a pumpkin hurts, but does not finish anyone off', () => {
  const { w, p } = swamp('nick'); const f = newFoe(9000, 'kuerbis', p.x + 200, p.y); f.active = true; w.foes.push(f); p.safe = 0; let least = p.hp;
  for (let i = 0; i < 260 && p.hp === p.maxHp; i++) { w.step([{}]); least = Math.min(least, p.hp); } assert.ok(least < p.maxHp && least >= p.maxHp - 45, String(least));
});
test('survival: waves grow, everyone dies in the end, and nobody comes back alone', () => {
  for (const id of ['sausage', 'nick', 'uschi']) {
    const w = new World('horde', 3); const p = w.addPlayer(id, { guns: ['pistole'], melee: 'schlaeger' }); const bot = makeBot('horde');
    for (let i = 0; i < 60 * 60 * 20 && !w.done; i++) w.step([p.dead ? {} : bot.act(w, p)]);
    assert.ok(w.done && w.deaths === 1 && w.arenas[0].wave >= 4, `${id} ${w.arenas[0].wave}`);
  }
});
test('survival: a fallen friend returns with the next wave, and every third wave lends a weapon', () => {
  const w = new World('horde', 3, 2); const a = w.addPlayer('bruce', { guns: ['pistole'] }, 0); const b = w.addPlayer('bob', { guns: ['pistole'] }, 1);
  const wave = (n) => { for (let i = 0; i < 900 && !(w.arenas[0].wave === n && w.foes.length); i++) { a.hp = a.maxHp; w.step([{}, {}]); } assert.equal(w.arenas[0].wave, n); };
  const clear = () => { for (const f of w.foes) f.dead = true; w.shots = []; };
  wave(1); b.safe = 0; w.damage(b, 999, { x: 0 }); for (let i = 0; i < 200; i++) { a.hp = a.maxHp; w.step([{}, {}]); } assert.ok(b.dead && !w.outro);
  clear(); wave(2); assert.ok(!b.dead); clear(); wave(3); clear(); for (let i = 0; i < 20; i++) w.step([{}, {}]);
  const chest = w.pickups.find((q) => q.kind === 'chest'); assert.ok(chest); a.x = chest.x; a.y = chest.y; w.step([{}, {}]); w.step([{}, {}]); assert.ok(a.guns.length > 1 && b.guns.length > 1); assert.equal(w.found.size, 0);
});
const crowns = (hero = 'bruce') => { const w = new World('1-3'); w.foes = []; w.arenas = []; w.level.lightning = false; const p = w.addPlayer(hero, { guns: ['pistole'], melee: 'faust' }); return { w, p }; };
test('twigs break after a moment and grow back', () => { const { w, p } = crowns(); const m = w.movers[0]; p.x = m.x + 24; p.y = m.y - 2; for (let i = 0; i < 25; i++) w.step([{}]); assert.equal(p.on, m); for (let i = 0; i < 30; i++) w.step([{}]); assert.ok(!p.ground && p.y > m.y0 + 10); for (let i = 0; i < 220; i++) w.step([{}]); assert.equal(m.y, m.y0); });
test('the wind carries every hero to the top and lets them down', () => {
  for (const id of HERO_IDS) { const { w, p } = crowns(id); const z = w.winds[0]; p.x = z.x + z.w / 2; p.y = 50 * 24; let top = 1e9; for (let i = 0; i < 260; i++) { w.step([{}]); top = Math.min(top, p.y); } assert.ok(top < z.y + 20, id); const y = p.y; for (let i = 0; i < 40; i++) w.step([{ y: 1 }]); assert.ok(p.y > y + 60, id); }
});
test('lightning warns for a second, then hits only its spot', () => {
  const { w, p } = crowns(); w.level.lightning = true; for (let i = 0; i < 900 && !w.bolt; i++) w.step([{}]); assert.ok(w.bolt); const { x, y } = w.bolt; assert.ok(w.bolt.t >= 60);
  p.x = x - 90; p.y = y; p.safe = 0; const hp = p.hp; for (let i = 0; i < 90 && w.bolt; i++) w.step([{}]); assert.equal(p.hp, hp);
  w.bolt = { x: p.x, y: p.y, t: 2 }; p.safe = 0; w.step([{}]); w.step([{}]); assert.ok(p.hp < hp);
});
test('a rolling coconut stays on its ledge, a banana peel comes back', () => {
  const { w, p } = crowns(); p.x = 30 * 24; p.y = 38 * 24; const k = newFoe(9000, 'kokos', 38 * 24, 38 * 24); k.active = k.seen = true; w.foes.push(k); for (let i = 0; i < 600; i++) { p.hp = 100; w.step([{}]); } assert.ok(!k.dead && k.y === 38 * 24);
  w.foes = []; w.shots = []; const b = newFoe(9001, 'banane', 36 * 24, 38 * 24); b.active = b.seen = true; w.foes.push(b); let turned = false; for (let i = 0; i < 200; i++) { p.hp = 100; p.safe = 9; w.step([{}]); turned ||= w.shots.some((s) => s.kind === 'peel' && s.vx > 1); } assert.ok(turned);
});
const mine = (hero = 'bruce') => { const w = new World('1-4'); w.foes = []; w.arenas = []; const p = w.addPlayer(hero, { guns: ['pistole'], melee: 'faust' }); return { w, p }; };
test('the cart waits, carries every hero over both pillars, and comes back empty', () => {
  for (const id of HERO_IDS) {
    const { w, p } = mine(id); const m = w.movers.find((q) => q.cart); p.x = m.x + 48; p.y = m.y; let falls = 0;
    for (let i = 0; i < 900 && m.x < m.x0 + m.dx; i++) { const hop = w.grid.solidPx(p.x + 46, p.y + 12) || w.grid.solidPx(p.x + 46, p.y - 12); if (hop) p.hop = 34; else p.hop = (p.hop ?? 0) - 1; const c = m.x + 40 - p.x; w.step([{ jump: p.hop > 0, x: p.hop > 0 ? (p.x > m.x + 82 ? 0 : 1) : p.on ? (Math.abs(c) > 8 ? Math.sign(c) : 0) : p.x < m.x + 80 ? 1 : 0 }]); if (p.y > m.y + 60) falls++; }
    assert.ok(m.x === m.x0 + m.dx && !falls, id); p.x = 156 * 24; p.y = 12 * 24; for (let i = 0; i < 500; i++) w.step([{}]); assert.equal(m.x, m.x0);
  }
});
test('a drill carrot cannot be hit underground, comes up under the hero, and then can', () => {
  const { w, p } = mine(); p.x = 20 * 24; p.y = 30 * 24; const f = newFoe(9000, 'moehre', 14 * 24, 30 * 24); f.active = true; w.foes.push(f); w.step([{}]); assert.ok(!w.targets('hero').includes(f));
  let up = false; for (let i = 0; i < 400 && !up; i++) { w.step([{}]); up = f.state === 'after'; } assert.ok(up && w.targets('hero').includes(f) && Math.abs(f.x - p.x) < 200);
});
test('difficulty: easy hurts less, enemies have less life, and the boss stays hurt after a defeat', () => {
  const hit = (ease) => { const w = new World('1-1', 7, 1, ease); const p = w.addPlayer('bruce', { guns: ['pistole'] }); p.safe = 0; w.damage(p, 40, { x: 0 }); return p.maxHp - p.hp; };
  assert.equal(hit('schwer'), 40); assert.equal(hit('normal'), 24); assert.equal(hit('leicht'), 14);
  const w = new World('1-1', 7, 1, 'leicht'); const hard = new World('1-1', 7, 1, 'schwer'); assert.equal(w.boss.maxHp, Math.round(hard.boss.maxHp * 0.4));
  w.foes = []; w.arenas = []; const p = w.addPlayer('bruce', { guns: ['pistole'] }); p.x = w.boss.from + 80; p.y = w.boss.floor; for (let i = 0; i < 260; i++) { p.hp = p.maxHp; w.step([{}]); }
  w.boss.hp = 300; p.safe = 0; w.damage(p, 9999, { x: 0 }); for (let i = 0; i < 30; i++) w.step([{}]); assert.ok(!w.boss.awake && w.boss.hp === 300);
  const half = hard.boss.maxHp; hard.boss.hp = half / 2; hard.setEase('leicht'); assert.ok(Math.abs(hard.boss.hp / hard.boss.maxHp - 0.5) < 0.01 && hard.boss.maxHp < half / 2);
});
test('jets of fire burn only in their time, saws keep to their track', () => {
  const w = new World('1-5'); w.foes = []; const p = w.addPlayer('bruce', { guns: ['pistole'] }); const q = w.jets[0]; let cold = 0; let hot = 0;
  for (let i = 0; i < 360; i++) { p.x = q.x; p.y = q.y; p.vx = p.vy = 0; p.safe = 0; p.hp = p.maxHp; w.step([{}]); if (p.hp < p.maxHp) { if (jetAt(q, w.tick) === 2) hot++; else cold++; } } assert.ok(hot > 20 && cold === 0);
  for (const s of w.saws) for (let t = 0; t < 400; t += 7) { const [x, y] = sawAt(s, t); assert.ok(Math.abs(x - s.x) <= Math.abs(s.dx) + 0.01 && Math.abs(y - s.y) <= Math.abs(s.dy) + 0.01); }
});
test('boss rush: eight bosses in a row, the angry ones start angry, everybody can win', () => {
  for (const id of ['sausage', 'bob', 'uschi']) {
    const w = new World('rush', 5, 1, 'leicht'); const p = w.addPlayer(id, { guns: ['pistole'], melee: 'schlaeger' }); const bot = makeBot('rush'); const seen = new Set(); const moods = {};
    for (let i = 0; i < 60 * 60 * 20 && !w.done; i++) { w.step([p.dead ? {} : bot.act(w, p)]); seen.add(w.boss.def.name); if (w.boss.awake && moods[w.round] === undefined) moods[w.round] = w.boss.mood; }
    assert.ok(w.done && w.bossDown && w.round === 7 && seen.size === 8, `${id} ${w.round}`); assert.deepEqual(moods, { 0: 0, 1: 0, 2: 1, 3: 0, 4: 0, 5: 0, 6: 0, 7: 1 });
  }
});
test('belts carry everyone, but never into a wall', () => {
  const w = new World('2-1'); w.foes = []; const p = w.addPlayer('bob', { guns: ['pistole'] }); const [right] = w.movers.filter((m) => m.belt); const left = w.movers.find((m) => m.belt && m.vx < 0);
  for (const m of [right, left]) { p.x = m.x + m.w / 2; p.y = m.y - 1; p.vx = p.vy = 0; const x = p.x; for (let i = 0; i < 20; i++) { p.hp = p.maxHp; w.step([{}]); } assert.ok((p.x - x) * m.vx > 20, `${p.x - x}`); }
  const wall = { ...right, x: 190 * T, x0: 190 * T, y: 33 * T, vx: -1.5 }; w.movers.push(wall); p.x = 190 * T + 20; p.y = 33 * T - 1; for (let i = 0; i < 90; i++) { p.hp = p.maxHp; w.step([{}]); assert.ok(!w.grid.solidPx(p.x - p.w / 2 + 1, p.y - 4)); }
});
test('a press rattles first, hits only on its way down, and also flattens vegetables', () => {
  const w = new World('2-1'); w.foes = []; const p = w.addPlayer('bruce', { guns: ['pistole'] }); const q = w.presses[0]; const gob = foe(w, 'gob', q.x, q.y); let calm = 0; let hit = 0;
  for (let i = 0; i < 300; i++) { gob.stun = 9; p.x = q.x; p.y = q.y; p.vx = p.vy = 0; p.safe = 0; p.hp = p.maxHp; gob.x = q.x; const before = pressAt(q, w.tick); w.step([{}]); if (p.hp < p.maxHp) { if (pressAt(q, w.tick) > before) hit++; else calm++; } } assert.ok(hit > 0 && calm === 0, `${hit} ${calm}`); assert.ok(gob.dead);
});
test('the kitchen machines attack: cans from above, coffee in an arc, a whirl that ends dizzy', () => {
  const seen = {}; for (const kind of ['drohne', 'kaffee', 'mixer']) { const w = new World('2-1'); w.foes = []; const p = w.addPlayer('uschi', { guns: ['pistole'] }); p.x = 14 * T; p.y = 34 * T; const f = foe(w, kind, p.x + 130, kind === 'drohne' ? p.y - 150 : p.y); let hurt = 0; let dizzy = false;
    for (let i = 0; i < 900; i++) { p.hp = p.maxHp; p.safe = 0; w.step([{}]); if (p.hp < p.maxHp) hurt++; if (f.stun > 40) dizzy = true; } seen[kind] = [hurt > 0, dizzy]; }
  assert.deepEqual(seen, { drohne: [true, false], kaffee: [true, false], mixer: [true, true] });
});

test('ice is slippery: a hero slides on, but not on concrete', () => {
  const slide = (x) => { const w = new World('2-2'); w.foes = []; const p = w.addPlayer('bruce', { guns: ['pistole'] }); p.x = x * T; p.y = 34 * T; run(w, {}, 5); run(w, { x: 1 }, 40); const from = p.x; run(w, {}, 40); return p.x - from; };
  assert.ok(slide(13) > slide(2) + 15, `${slide(13)} ${slide(2)}`);
});
test('the new enemies of world 2 hurt, and can be beaten', () => {
  for (const kind of ['eis', 'toast', 'ratte']) {
    const w = new World('2-1'); w.foes = []; const p = w.addPlayer('uschi', { guns: ['pistole'] }); p.x = 14 * T; p.y = 34 * T; const f = foe(w, kind, p.x + 130, p.y);
    let hurt = false; for (let i = 0; i < 900 && !hurt; i++) { w.step([{}]); hurt = p.hp < p.maxHp; } assert.ok(hurt, `${kind} hurts`);
    w.damage(f, 999, { x: p.x }); run(w, {}, 5); assert.ok(f.dead, `${kind} dies`);
  }
});
test('the grinder pulls heroes in, and running away works', () => {
  const go = (x) => { const w = new World('2-5'); w.foes = []; w.arenas = []; const p = w.addPlayer('bob', { guns: ['pistole'] }); p.x = w.boss.from + 300; p.y = w.boss.floor; run(w, {}, 170); const b = w.boss; b.x = p.x + 260; b.state = 'suck'; b.t = 129; p.safe = 9999; const from = b.x - p.x; run(w, { x }, 60); return b.x - p.x - from; };
  assert.ok(go(0) < -60, `${go(0)}`); assert.ok(go(-1) > 20, `${go(-1)}`);
});

test('every hiding place in worlds 2 to 5 can be reached on foot', () => {
  const first = (y, x = 11) => [[x + 2, y - 3], [x + 7, y - 6], [x, y - 9]];
  const WAYS = {
    '2-2': [first(34), [[81, 30], [80, 27], [76, 26], [72, 23], [52, 23]], [[163, 27], [165, 24], [171, 23], [178, 23], [195, 23]]],
    '2-3': [first(36, 10), [[70, 32], [69, 29], [65, 28], [61, 25], [47, 25]], [[157, 28], [161, 25], [168, 23], [175, 23], [193, 23]]],
    '2-4': [first(34), [[69, 33], [69, 30], [66, 28], [60, 28], [50, 28]], [[186, 34], [184, 16, 'wind'], [183, 16]]],
    '2-5': [first(34, 10), [[72, 30], [71, 28], [67, 26], [63, 23], [45, 23]], [[148, 27], [151, 24], [157, 21], [163, 19], [165, 19]]],
    '3-1': [first(34, 10), [[66, 33], [69, 23, 'throw'], [66, 23], [52, 23]], [[157, 27], [160, 24], [167, 23], [171, 23], [188, 23]]],
    '3-2': [first(34, 10), [[75, 27], [71, 28], [67, 26], [64, 23], [49, 23]], [[192, 28], [195, 25], [198, 23], [201, 21], [215, 21]]],
    '3-3': [first(28, 8), [[82, 28], [79, 25], [77, 24], [74, 21], [63, 21]], [[148, 28], [151, 25], [156, 23], [162, 21], [165, 21]]],
    '3-4': [first(34), [[66, 33], [71, 30], [69, 28], [60, 28], [50, 28]], [[180, 29], [184, 15, 'wind'], [178, 14]]],
    '3-5': [first(34, 10), [[61, 33], [64, 23, 'throw'], [61, 23], [47, 23]], [[148, 27], [151, 24], [157, 21], [163, 19], [165, 19]]],
    '4-1': [[[22, 34], [29, 32], [35, 30], [38, 20, 'throw'], [41, 20], [44, 20]], [[86, 34], [89, 31], [94, 28], [100, 25]], [[173, 26], [175, 23], [177, 20], [178, 17], [181, 16], [195, 16]]],
    '4-2': [[[24, 32], [29, 31], [35, 29], [39, 26], [44, 23], [49, 21]], [[95, 28], [91, 25], [87, 23], [83, 21], [70, 21]], [[229, 27], [226, 24], [222, 22], [219, 20], [205, 20]]],
    '4-3': [[[8, 40], [11, 37], [16, 34], [8, 31]], [[76, 39], [79, 19, 'wind'], [74, 18]], [[195, 30], [192, 27], [188, 25], [186, 22], [174, 22]]],
    '4-4': [[[20, 34], [23, 31], [21, 28], [24, 26], [27, 24], [52, 24]], [[87, 33], [89, 30], [86, 28], [76, 28], [67, 28]], [[172, 30], [175, 20, 'throw'], [178, 20], [190, 20]]],
    '4-5': [first(34, 9), [[69, 33], [72, 23, 'throw'], [69, 23], [55, 23]], [[164, 27], [167, 24], [172, 21], [179, 18]]],
    '5-1': [first(34, 9), [[86, 33], [88, 23, 'throw'], [91, 23], [98, 22], [100, 22]], [[197, 27], [201, 28], [207, 26], [204, 23], [208, 20], [210, 20]]],
    '5-2': [first(32, 9), [[58, 20], [62, 17], [67, 14], [69, 14]], [[195, 23], [197, 13, 'throw'], [200, 13], [207, 12], [209, 12]]],
    '5-3': [first(34, 9), [[76, 30], [72, 27], [68, 25], [66, 22], [49, 22]], [[170, 30], [172, 20, 'throw'], [175, 20], [189, 20]]],
    '5-4': [first(38, 8), [[56, 32], [55, 14, 'wind']], [[168, 25], [171, 22], [175, 19], [181, 16], [182, 16]]],
    '5-5': [first(34, 9), [[69, 33], [72, 23, 'throw'], [69, 23], [55, 23]], [[154, 26], [157, 23], [161, 20], [167, 17], [168, 17]]],
  };
  for (const [id, ways] of Object.entries(WAYS)) ways.forEach((way, i) => {
    const w = new World(id); w.foes = []; w.arenas = []; w.stalaks = []; const p = w.addPlayer('manni', { guns: ['pistole'] }); p.x = (way[0][0] + 0.5) * T; p.y = (i ? way[0][1] : w.level.start.y) * T; const bot = makeBot(way);
    for (let n = 0; n < 60 * 40 && !w.secrets.has(i + 1); n++) { p.hp = p.maxHp; if ((id === '2-4' || id === '3-4') && i === 1 || id === '4-4' && i === 1) for (let y = 24; y < 28; y++) for (let x = id === '4-4' ? 73 : 56; x < (id === '4-4' ? 75 : 58); x++) w.grid.cells[y][x] = 'c'; w.step([bot.act(w, p)]); }
    assert.ok(w.secrets.has(i + 1), `${id} secret ${i + 1}: point ${bot.at}, x ${(p.x / T).toFixed(1)} y ${(p.y / T).toFixed(1)} ${[...w.secrets]}`);
  });
});

test('the undead fall over, get up once, and stay down when shot again or blown up', () => {
  const go = (more) => { const w = new World('3-1'); w.foes = []; w.arenas = []; const p = w.addPlayer('bruce', { guns: ['pistole'] }); p.x = 100; const f = foe(w, 'zombie', 26 * T, 34 * T); w.damage(f, 999, { x: p.x, ...more }); return { w, f, p }; };
  const a = go(); assert.ok(!a.f.dead && a.f.state === 'down'); run(a.w, {}, 200); assert.ok(!a.f.dead && a.f.state !== 'down' && a.f.hp > 0); a.w.damage(a.f, 999, { x: 0 }); assert.ok(a.f.dead);
  const b = go(); run(b.w, {}, 30); b.w.damage(b.f, 999, { x: 0 }); assert.ok(b.f.dead); assert.ok(go({ blast: true }).f.dead);
});
test('the new enemies of world 3 hurt, and can be beaten', () => {
  for (const kind of ['zombie', 'geist', 'pizza', 'burger']) {
    const w = new World('3-1'); w.foes = []; const p = w.addPlayer('uschi', { guns: ['pistole'] }); p.x = 14 * T; p.y = 34 * T; p.face = -1; const f = foe(w, kind, p.x + 130, kind === 'geist' ? p.y - 60 : p.y);
    let hurt = false; for (let i = 0; i < 1200 && !hurt; i++) { w.step([{}]); hurt = p.hp < p.maxHp; } assert.ok(hurt, `${kind} hurts`);
    for (let i = 0; i < 3 && !f.dead; i++) { w.damage(f, 999, { x: p.x }); run(w, {}, 5); } assert.ok(f.dead, `${kind} dies`);
  }
});
test('a train announces itself, hurts only on its track, and also flattens zombies', () => {
  const w = new World('3-3'); w.foes = []; w.stalaks = []; const p = w.addPlayer('bob', { guns: ['pistole'] }); const q = w.trains[0]; let hits = 0; let warned = 0;
  for (let i = 0; i < 900; i++) { p.x = q.x + q.w / 2; p.y = q.y; p.vx = p.vy = 0; p.safe = 0; p.hp = p.maxHp; const now = trainAt(q, w.tick); if (now.warn) warned++; w.step([{}]); if (p.hp < p.maxHp) { assert.ok(warned > 60, 'warned first'); hits++; } } assert.ok(hits > 0);
  // On the planks above nobody gets hurt.
  for (let i = 0; i < 900; i++) { p.x = 35.5 * T; p.y = 30 * T; p.vx = p.vy = 0; p.safe = 0; p.hp = p.maxHp; w.step([{}]); assert.equal(p.hp, p.maxHp); }
  p.x = 100; const z = foe(w, 'zombie', q.x + q.w / 2, q.y); for (let i = 0; i < 900 && !z.dead; i++) { z.x = q.x + q.w / 2; p.hp = p.maxHp; w.step([{}]); } assert.ok(z.dead);
});
test('the rolling kebab hits who stands, and a jump gets over it', () => {
  const go = (id, jump) => { const w = new World('3-5'); w.foes = []; w.arenas = []; const p = w.addPlayer(id, { guns: ['pistole'] }); p.x = w.boss.from + 300; p.y = w.boss.floor; run(w, {}, 200); const b = w.boss; w.shots = []; w.clouds = []; b.x = p.x + 330; b.vx = 0; b.face = -1; b.state = 'roll'; b.last = 'roll'; b.long = b.t = 420; b.laps = 0; b.invulnerable = false; p.hp = p.maxHp; p.safe = 0; let press = 0; let seen = false;
    for (let i = 0; i < 200 && b.x > p.x - 120; i++) { if (jump && b.h < 100 && b.x - p.x < 85 && p.ground) press = 34; if (b.h < 100) seen = true; w.step([{ jump: press-- > 0 }]); } assert.ok(seen); return p.hp < p.maxHp; };
  for (const id of ['bruce', 'bob', 'uschi', 'sausage']) { assert.ok(go(id, false), `${id} is hit`); assert.ok(!go(id, true), `${id} jumps over`); }
});
test('falling out of the shopping trolley is over quickly', () => {
  const w = new World('3-2'); w.foes = []; const p = w.addPlayer('bob', { guns: ['pistole'] }); p.x = 130 * T; p.y = 30 * T; let n = 0; while (Math.abs(p.x - 130 * T) < 20 * T && n < 600) { w.step([{}]); n++; } assert.ok(n < 200, `${n}`);
});

test('the new enemies of world 4 hurt, and can be beaten', () => {
  for (const kind of ['skorpion', 'kaktus', 'geier', 'mumie', 'raser']) {
    const w = new World('4-4'); w.foes = []; const p = w.addPlayer('uschi', { guns: ['pistole'] }); p.x = 8 * T; p.y = 34 * T; const f = foe(w, kind, p.x + 130, kind === 'geier' ? p.y - 130 : p.y);
    let hurt = false; for (let i = 0; i < 1200 && !hurt; i++) { w.step([{}]); hurt = p.hp < p.maxHp; } assert.ok(hurt, `${kind} hurts`);
    w.damage(f, 999, { x: p.x }); run(w, {}, 5); assert.ok(f.dead, `${kind} dies`);
  }
});
test('nobody waits forever at the far end of an arena: a racer drives up', () => {
  const w = new World('4-2'); w.foes = []; const p = w.addPlayer('bob', { guns: ['pistole'] }); p.x = 163 * T; p.y = 25 * T; const f = foe(w, 'raser', 142 * T, 25 * T); f.seen = true; let hurt = false; for (let i = 0; i < 1500 && !hurt; i++) { w.step([{}]); hurt = p.hp < p.maxHp; } assert.ok(hurt);
});
test('a mirage carries while it is there, and lets go when it is not', () => {
  const w = new World('4-3'); w.foes = []; const p = w.addPlayer('bruce', { guns: ['pistole'] }); const m = w.movers.find((q) => q.mirage); while (!mirageAt(m, w.tick + 1)[0]) w.step([{}]); run(w, {}, 3);
  p.x = m.x + m.w / 2; p.y = m.y0 - 1; p.vx = p.vy = 0; run(w, {}, 60); assert.ok(p.ground && Math.abs(p.y - m.y0) < 2); run(w, {}, 200); assert.ok(p.y > m.y0 + 20);
});
test('a sandstorm pushes, rests in between, and every hero can walk against it', () => {
  const w = new World('4-1'); w.foes = []; const q = w.gusts[0]; const p = w.addPlayer('uschi', { guns: ['pistole'] }); const at = (x) => { p.x = q.x + q.w / 2; p.y = q.y; p.vx = p.vy = 0; const from = p.x; run(w, { x }, 40); return p.x - from; };
  while (gustAt(q, w.tick) > 0) run(w, {}, 1); assert.ok(Math.abs(at(0)) < 1); while (gustAt(q, w.tick) < 1) run(w, {}, 1); assert.ok(at(0) * q.way > 25); while (gustAt(q, w.tick) < 1) run(w, {}, 1); assert.ok(at(-q.way) * q.way < -20);
});
test('the worm dives, warns, and bursts out where it stopped: stepping aside is enough', () => {
  const go = (flee) => { const w = new World('4-5'); w.foes = []; w.arenas = []; const p = w.addPlayer('bob', { guns: ['pistole'] }); p.x = w.boss.from + 400; p.y = w.boss.floor; run(w, {}, 200); const b = w.boss; w.shots = []; b.x = p.x + 260; b.state = 'dive'; b.last = 'dive'; b.long = b.t = 230; b.invulnerable = false; p.hp = p.maxHp; p.safe = 0; let warned = 0;
    for (let i = 0; i < 236; i++) { if (b.state !== 'dive') break; if (b.long - b.t > 45) { const h = b.hp; w.damage(b, 50, { x: 0 }); assert.equal(b.hp, h); } if (b.t < 44) warned++; w.step([{ x: flee && b.t < 40 ? -1 : 0 }]); } assert.ok(warned > 30 && !b.invulnerable); return p.hp < p.maxHp; };
  assert.ok(go(false)); assert.ok(!go(true));
});
test('tumbleweeds hit who stands, and a jump gets over them', () => {
  const go = (jump) => { const w = new World('4-5'); w.foes = []; w.arenas = []; const p = w.addPlayer('uschi', { guns: ['pistole'] }); p.x = w.boss.from + 500; p.y = w.boss.floor; run(w, {}, 200); const b = w.boss; w.shots = []; b.x = b.to - 60; b.state = 'weeds'; b.last = 'weeds'; b.long = b.t = 3; p.hp = p.maxHp; p.safe = 0; let press = 0;
    for (let i = 0; i < 170; i++) { b.state === 'rest' && (b.t = 60); if (jump && p.ground && w.shots.some((s) => s.kind === 'weed' && Math.abs(s.x - p.x) < 62)) press = 30; w.step([{ jump: press-- > 0 }]); } return p.hp < p.maxHp; };
  assert.ok(go(false)); assert.ok(!go(true));
});

test('the army of world 5 hurts, and can be beaten', () => {
  for (const kind of ['rosen', 'spargel', 'paprika', 'panzer', 'sani', 'koloss']) {
    const w = new World('5-3'); w.foes = []; const p = w.addPlayer('uschi', { guns: ['pistole'] }); p.x = 6 * T; p.y = 34 * T; const f = foe(w, kind, p.x + 200, kind === 'paprika' ? p.y - 130 : p.y);
    let hurt = false; for (let i = 0; i < 1200 && !hurt; i++) { w.step([{}]); hurt = p.hp < p.maxHp; } assert.ok(hurt, `${kind} hurts`);
    f.invulnerable = false; w.damage(f, 9999, { x: p.x }); run(w, {}, 5); assert.ok(f.dead, `${kind} dies`);
  }
});
test('the sniper aims long enough to get out of the line', () => {
  const go = (id, jump) => { const w = new World('5-3'); w.foes = []; const p = w.addPlayer(id, { guns: ['pistole'] }); p.x = 4 * T; p.y = 34 * T; const f = foe(w, 'spargel', p.x + 340, p.y); let press = 0; let aimed = 0; for (let i = 0; i < 240; i++) { if (f.state === 'ready') aimed++; if (f.state === 'idle' && aimed) break; if (jump && f.state === 'ready' && f.t === 8) press = 30; w.step([{ jump: press-- > 0 }]); } run(w, {}, 40); assert.ok(aimed > 40); return p.hp < p.maxHp; };
  for (const id of ['bruce', 'bob', 'uschi']) { assert.ok(go(id, false), id); assert.ok(!go(id, true), `${id} jumps`); }
});
test('the medic mends the others, and only the living', () => {
  const w = new World('5-3'); w.foes = []; const p = w.addPlayer('bob', { guns: ['pistole'] }); p.x = 3 * T; p.y = 34 * T; p.safe = 9999; const f = foe(w, 'koloss', 16 * T, 34 * T); foe(w, 'sani', 18 * T, 34 * T); f.hp = 100; let top = 0; for (let i = 0; i < 300; i++) { p.safe = 99; w.step([{}]); top = Math.max(top, f.hp); } assert.ok(top > 180 && top <= f.maxHp, `${top}`);
});
test('shells land where the cross was, and nowhere else', () => {
  const w = new World('5-1'); w.foes = []; w.barrels = []; const p = w.addPlayer('bob', { guns: ['pistole'] }); const q = w.strikes[0]; const go = (off) => { let hits = 0; for (let i = 0; i < 450; i++) { const now = strikeAt(q, w.tick + 1); p.x = now.x + off; p.y = w.grid.floorBelow(p.x, q.y); p.vx = p.vy = 0; p.safe = 0; p.hp = p.maxHp; w.step([{}]); if (p.hp < p.maxHp) { assert.equal(now.t, LANDS); hits++; } } return hits; };
  assert.ok(go(0) >= 2); assert.equal(go(-90), 0);
});
test('every cannon of world 5 carries every hero safely to the other side', () => {
  for (const id of ['5-1', '5-2', '5-3', '5-5']) for (const hero of HERO_IDS) for (let k = 0; k < new World(id).cannons.length; k++) {
    const w = new World(id); w.foes = []; w.arenas = []; w.strikes = []; const p = w.addPlayer(hero, { guns: ['pistole'] }); const c = w.cannons[k]; p.x = c.x; p.y = c.y; run(w, {}, 2); assert.ok(p.shell, `${id} ${hero}`); const mark = w.level.things.filter((t) => t.kind === 'cannon')[k].to; run(w, { x: -1, jump: true }, 110); assert.ok(!p.shell); run(w, {}, 40);
    assert.ok(Math.abs(p.x - (mark[0] + 0.5) * T) < 150 && Math.abs(p.y - mark[1] * T) < 2 && p.hp === p.maxHp, `${id} ${hero} ${p.x / T} ${p.y / T}`);
  }
});
test('General Tofu: laser, salvo and cubes hit who stands there, and can all be avoided', () => {
  const go = (state, id, act) => { const w = new World('5-5'); w.foes = []; w.arenas = []; const p = w.addPlayer(id, { guns: ['pistole'] }); p.x = w.boss.from + 500; p.y = w.boss.floor; run(w, {}, 200); const b = w.boss; w.shots = []; b.x = p.x + 330; b.vx = 0; b.state = b.last = state; b.long = b.t = { beam: 104, salvo: 88, cubes: 3 }[state]; b.marks = []; p.hp = p.maxHp; let press = 0; let way = 0;
    for (let i = 0; i < 230; i++) { p.safe = i ? p.safe : 0; if (b.state === 'rest') b.t = 60; const cue = act && p.ground && (state === 'beam' ? b.state === 'beam' && b.t === 48 : false); if (cue) press = 34; const mark = act && state === 'salvo' && b.marks.find((x) => Math.abs(x - p.x) < 56); way = mark ? Math.sign(p.x - mark) || -1 : act && state === 'cubes' && i > act && i < act + 16 ? 1 : 0; w.step([{ x: way, jump: press-- > 0 }]); } return p.hp < p.maxHp; };
  for (const id of ['bruce', 'uschi', 'sausage']) for (const state of ['beam', 'salvo']) { assert.ok(go(state, id, false), `${state} hits ${id}`); assert.ok(!go(state, id, true), `${id} avoids ${state}`); }
  assert.ok(go('cubes', 'bruce', false)); for (const id of ['bruce', 'uschi', 'sausage']) { let clean = 0; for (let k = 1; k < 121; k += 3) clean += !go('cubes', id, k); assert.ok(clean >= 20, `${id} gets past the cubes with ${clean} of 40 short runs underneath`); }
});
test('the last two levels have several bosses, and only the last one ends the level', () => {
  for (const [id, n] of [['5-4', 3], ['5-5', 2]]) { const w = new World(id); w.foes = []; w.arenas = []; const p = w.addPlayer('bob', { guns: ['pistole'] }); p.x = w.boss.from + 200; p.y = w.boss.floor; const names = []; for (let k = 0; k < n; k++) { assert.ok(!w.bossDown); for (let i = 0; i < 900 && w.boss.state !== 'rest'; i++) { p.hp = p.maxHp; run(w, {}, 1); } names.push(w.boss.def.name); w.boss.hp = 0; run(w, {}, 225); } assert.ok(w.bossDown && new Set(names).size === n); run(w, {}, 430); assert.ok(w.done); }
});
