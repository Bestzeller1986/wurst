import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/game/world.js';
import { newFoe } from '../src/game/foes.js';
import { REFILL, maxBombs } from '../src/game/player.js';
import { WEAPONS, GUNS, TOSS, MELEE, upgradesFor } from '../src/data/weapons.js';
import { HEROES, HERO_IDS } from '../src/data/heroes.js';
import { readFileSync } from 'node:fs';
import { repair, kitOf, isOpen, Run, totalScore } from '../src/core/save.js';

/** A hero and a dummy that holds still. Returns the world after n ticks. */
function range({ hero = 'bruce', gun = 'pistole', toss = 'gurke', melee = 'faust', ups = {}, act = { fire: true, aim: 0 }, n = 200, far = 100, seed = 5 }) {
  const w = new World('1-1', seed); w.foes = []; const p = w.addPlayer(hero, { guns: [gun], melee, toss, ups }); w.step([{}]); p.face = 1;
  const f = newFoe(w.nextId++, 'gob', p.x + far, p.y); f.hp = f.maxHp = 5000; f.stun = 9999; f.active = f.seen = true; w.foes = [f]; let burn = 0; let stun = 0; let shots = 0; const x0 = f.x;
  for (let i = 0; i < n; i++) { f.stun = Math.max(f.stun, 1); const before = f.stun; w.step([i < 3 || act.fire || act.melee ? act : {}]); if (f.stun > before) stun = f.stun; burn = Math.max(burn, f.burn ?? 0); shots = Math.max(shots, w.shots.length); }
  return { w, p, f, hurt: 5000 - f.hp, burn, stun, shots, moved: f.x - x0 };
}
test('every weapon has a picture, a text, an effect and its owner', () => {
  const art = readFileSync(new URL('../src/art/weapons.js', import.meta.url), 'utf8');
  for (const id of Object.keys(WEAPONS)) { assert.match(art, new RegExp(`\\b${id}: \\{`), id); assert.ok(WEAPONS[id].fx.name && WEAPONS[id].text && upgradesFor(id).includes('fx'), id); }
  for (const id of HERO_IDS) { const g = HEROES[id].signature; assert.equal(WEAPONS[g].hero, id); assert.ok(GUNS.includes(g)); }
});
test('every gun and every throwable hurts', () => {
  for (const gun of GUNS) assert.ok(range({ gun, n: 90 }).hurt > 0, gun);
  for (const toss of TOSS) assert.ok(range({ toss, act: { toss: true, aim: 0 } }).hurt > 0, toss);
});
test('throwables run out and come back one by one', () => {
  for (const toss of TOSS) { const w = new World('1-1', 1); w.foes = []; const p = w.addPlayer('bob', { guns: ['pistole'], toss }); for (let i = 0; i < 60; i++) w.step([{ toss: i % 2 === 0 }]); assert.equal(p.bombs, 0, toss); for (let i = 0; i < REFILL * 4; i++) w.step([{}]); assert.equal(p.bombs, maxBombs(p), toss); }
});
test('the effect of every weapon does something, and each step more than none', () => {
  const same = [];
  for (const id of [...GUNS, ...TOSS, ...MELEE]) {
    const key = MELEE.includes(id) ? 'melee' : TOSS.includes(id) ? 'toss' : 'guns';
    // Twelve seeds, foes in a row or only the bare floor in front: everything the world did, as one number.
    const look = (fx) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((seed) => {
      const w = new World('1-1', seed); w.foes = []; const p = w.addPlayer('bruce', { guns: ['pistole'], [key]: key === 'guns' ? [id] : id, ups: fx ? { [id]: { fx } } : {} }); w.step([{}]); const bare = seed % 3 === 0;
      if (!bare) w.foes = [0, 34, 70, 100, 130, 160, 190, 220].map((d) => { const q = newFoe(w.nextId++, 'gob', p.x + (key === 'melee' ? 34 : 90) + d, p.y); q.hp = q.maxHp = 9000; q.stun = 40; q.active = q.seen = true; return q; });
      let sum = 0; for (let i = 0; i < 300; i++) { p.safe = 99; if (i === 0) p.hp = 40; const on = i < 90; w.step([{ aim: bare ? 1 : seed % 3 === 1 ? -0.35 : 0, fire: key === 'guns' && on, toss: key === 'toss' && i === 1, melee: key === 'melee' && on && i % 30 === 0 }]); sum += w.shots.length + w.foes.reduce((a, q) => a + q.stun * 3 + (q.burn ?? 0) + q.x, 0); }
      return [Math.round(sum), Math.round(p.hp * 100), w.foes.map((q) => Math.round(q.hp)).join()];
    });
    const none = JSON.stringify(look(0)); if ([1, 3].some((n) => JSON.stringify(look(n)) === none)) same.push(id);
  }
  assert.deepEqual(same, []);
});
test('Bruce blows shots away, Manni eats, Nick pulls, soup and ketchup stay on the floor', () => {
  { const w = new World('1-1', 1); w.foes = []; const p = w.addPlayer('bruce', { guns: ['foen'] }); w.step([{}]); w.shots.push({ id: 77777, kind: 'acid', side: 'foe', x: p.x + 90, y: p.y - 26, vx: -1, vy: 0, r: 4, g: 0, t: 0, life: 200, dmg: 10 }); for (let i = 0; i < 60; i++) w.step([{ fire: true, aim: 0 }]); assert.equal(p.hp, p.maxHp); assert.ok(!w.shots.some((s) => s.id === 77777)); }
  { const { p } = (() => { const w = new World('1-1', 1); w.foes = []; const p = w.addPlayer('manni', { guns: ['hack'] }); w.step([{}]); p.hp = 50; const f = newFoe(w.nextId++, 'gob', p.x + 60, p.y); f.hp = f.maxHp = 900; f.stun = 900; w.foes = [f]; for (let i = 0; i < 60; i++) w.step([{ fire: true, aim: 0 }]); return { p }; })(); assert.ok(p.hp > 52); }
  assert.ok(range({ hero: 'nick', gun: 'nudel', far: 150, n: 60 }).moved < -5);
  for (const o of [{ gun: 'suppe', act: { fire: true, aim: 0 }, k: 'stew' }, { toss: 'ketchup', act: { toss: true, aim: 0 }, k: 'fire' }]) assert.ok(range({ ...o, n: 70 }).w.shots.some((s) => s.kind === o.k && s.still), o.k);
});
test('a special weapon opens with a finished level and is then always there for its hero alone', () => {
  const s = repair({}); assert.ok(!isOpen(s, WEAPONS.ziegel)); s.stats.heroWins.push('bob'); assert.ok(isOpen(s, WEAPONS.ziegel));
  const go = (h) => new World('1-1').addPlayer(h, kitOf(s, h)).guns; assert.ok(go('bob').includes('ziegel')); assert.ok(!go('bruce').includes('ziegel') && !go('bruce').includes('foen')); assert.ok(go('sausage').includes('senfkanone'));
  assert.equal(repair({ toss: 'rakete' }).toss, 'gurke'); assert.equal(repair({}).toss, 'gurke');
});
test('playing time and total score', () => {
  const s = repair({ best: { '1-1': { score: 100, time: 1, combo: 1, kills: 1 }, jagd: { score: 50, time: 1, combo: 1, kills: 1 } } }); assert.equal(totalScore(s), 150);
  const w = new World('1-1'); const p = w.addPlayer('bob', { guns: ['pistole'] }); const r = new Run(s, w, 'bob', p); for (let i = 0; i < 120; i++) w.step([{}]); r.flush(); r.flush(); assert.equal(s.stats.time, 120);
});
