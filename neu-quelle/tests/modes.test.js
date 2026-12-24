import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/game/world.js';
import { fairKit, ranking, winners, timeLeft, updateMode } from '../src/game/modes.js';
import { addRivals } from '../src/game/rival.js';
import { DUELS, DUEL, HUNT, CRATES } from '../src/data/modes.js';
import { HERO_IDS } from '../src/data/heroes.js';
import { WEAPONS, GUNS } from '../src/data/weapons.js';
import { repair, Run } from '../src/core/save.js';
import { T } from '../src/game/grid.js';

const run = (w, inputs, n) => { for (let i = 0; i < n; i++) w.step(inputs); };
const pair = (a = 'bruce', b = 'bob', id = 'duell-1', gun = 'pistole') => {
  const w = new World(id, 5, 2); w.jets = []; w.strikes = []; w.barrels = []; const p = w.addPlayer(a, fairKit({ name: 'A' }), 0); const q = w.addPlayer(b, fairKit({ name: 'B' }), 1);
  p.guns = [gun]; p.x = 34 * T; p.y = q.y = 26 * T; q.x = p.x + 90; p.face = 1; p.safe = q.safe = 0; w.pads = []; return { w, p, q };
};
test('every weapon hurts the other hero, never the shooter', () => {
  for (const gun of GUNS) { const { w, p, q } = pair('bruce', 'bob', 'duell-1', gun); run(w, [{ fire: true, aim: 0 }, {}], 70); assert.ok(q.hp < q.maxHp, gun); assert.equal(p.hp, p.maxHp, gun); }
});
test('every melee weapon and every special reaches the other hero', () => {
  for (const id of Object.keys(WEAPONS).filter((k) => WEAPONS[k].kind === 'melee')) { const { w, p, q } = pair(); p.melee = id; q.x = p.x + 36; run(w, [{ melee: true, aim: 0 }, {}], 30); assert.ok(q.hp < q.maxHp && p.hp === p.maxHp, id); }
  for (const id of HERO_IDS) { const { w, p, q } = pair(id, id === 'bob' ? 'bruce' : 'bob'); q.x = p.x + 60; run(w, [{ special: true }, {}], 100); assert.ok(id === 'uschi' ? p.oven > 0 : id === 'nick' ? q.slow > 0 : q.hp < q.maxHp, id); assert.equal(p.hp, p.maxHp, id); }
});
test('who goes down comes back with the first pistol, far away from the others, and the other one gets the point', () => {
  const { w, p, q } = pair(); q.guns.push('rakete'); q.hp = 1; run(w, [{ fire: true, aim: 0 }, {}], 30); assert.ok(q.dead); assert.equal(p.frags, 1); assert.equal(q.lost, 1); assert.ok(w.events !== null);
  run(w, [{}, {}], 120); assert.ok(!q.dead && q.safe > 0); assert.deepEqual(q.guns, ['pistole', 'ziegel']); assert.ok(Math.hypot(q.x - p.x, q.y - p.y) > 200);
});
test('all start equal: no upgrades, no better weapons', () => { const kit = fairKit({ guns: ['rakete', 'sniper'], melee: 'hammer', ups: { pistole: { dmg: 3 } }, name: 'X' }); assert.deepEqual(kit, { guns: ['pistole'], melee: 'schlaeger', toss: 'gurke', own: true, ups: {}, name: 'X' }); });
test('only one hero gets the weapon from a crate, and a new one appears later', () => {
  const { w, p, q } = pair(); w.pads = null; for (let i = 0; i < 900 && !w.pickups.some((x) => x.kind === 'gun'); i++) w.step([{}, {}]); const box = w.pickups.find((x) => x.kind === 'gun'); assert.ok(box);
  p.x = box.x; p.y = box.y + 12; run(w, [{}, {}], 2); assert.deepEqual(p.guns, ['pistole', 'foen', box.weapon]); assert.deepEqual(q.guns, ['pistole', 'ziegel']); p.x = 34 * T; run(w, [{}, {}], 700); assert.ok(w.pickups.filter((x) => x.kind === 'gun').length >= 1);
});
test('a round ends after ten knockouts, after three minutes, or when nobody else is left', () => {
  { const { w, p } = pair(); p.frags = DUEL.goal; run(w, [{}, {}], 220); assert.ok(w.done); assert.deepEqual(winners(w), [p]); }
  { const { w, p, q } = pair(); w.tick = DUEL.limit - 2; run(w, [{}, {}], 220); assert.ok(w.done); assert.deepEqual(winners(w), [p, q]); }
  { const { w, q } = pair(); q.away = q.dead = true; run(w, [{}, {}], 220); assert.ok(w.done); }
});
test('computer opponents fight each other in every arena until somebody wins', () => {
  for (const { id } of DUELS) for (const ease of ['leicht', 'schwer']) { const w = new World(id, 31, 1, ease); addRivals(w, ease, 4); while (!w.done && w.tick < DUEL.limit + 400) w.step([]); assert.ok(w.done); assert.ok(ranking(w)[0].frags >= 5, `${id} ${ease}`); assert.equal(new Set(w.players.map((p) => p.hero.id)).size, 4); assert.ok(w.players.every((p) => p.lost > 0)); }
});
test('a duel counts in the save, but is no level and no best score', () => {
  const s = repair({}); const w = new World('duell-2', 3); const p = w.addPlayer('bob', fairKit({ name: 'Ich' })); addRivals(w, 'leicht'); p.frags = 4; const r = new Run(s, w, 'bob', p); const a = r.finish(); assert.ok(a.won && a.xp > 0 && a.board.length === 4 && a.board[0].me); assert.equal(r.finish(), a);
  assert.equal(s.stats.duels, 1); assert.equal(s.stats.duelWins, 1); assert.equal(s.stats.frags, 4); assert.equal(s.stats.wins, 0); assert.equal(s.stats.kills, 0); assert.ok(!s.best['duell-2'] && !s.runs.length); assert.ok(s.feats.includes('duel')); assert.equal(s.xp, a.xp);
});
test('the challenge lasts three minutes, always sends somebody, and counts double at the end', () => {
  const w = new World('jagd', 9, 1, 'leicht'); const p = w.addPlayer('bob', { guns: ['mp'] }); let most = 0; const seen = new Set(); let double = 0;
  while (!w.done && w.tick < HUNT.limit + 400) { p.safe = 99; for (const f of w.foes) if (w.tick % 200 === 0) w.damage(f, 9999, { by: p.id, blast: true }); w.step([{}]); most = Math.max(most, w.foes.length); for (const f of w.foes) seen.add(f.kind); double += w.events.filter((e) => e.type === 'double').length; }
  assert.ok(w.done); assert.equal(timeLeft(w), 0); assert.ok(most >= 5 && most <= 15); assert.ok(seen.size >= 9, [...seen].join()); assert.equal(double, 1); assert.equal(p.points, w.score); assert.ok(w.score > 5000);
});
test('points go to whoever earned them, a golden sausage to whoever takes it', () => {
  const w = new World('jagd', 9, 2); const p = w.addPlayer('bob', { guns: ['mp'] }, 0); const q = w.addPlayer('bruce', { guns: ['mp'] }, 1); run(w, [{}, {}], 120); assert.ok(w.foes.length); w.damage(w.foes[0], 9999, { by: q.id, blast: true }); assert.ok(q.points > 0 && p.points === 0 && w.score === q.points);
  const before = p.points; w.pickups.push({ id: 9999, kind: 'gold', x: p.x, y: p.y - 14, vx: 0, vy: 0, w: 16, h: 14, fixed: true, open: false }); run(w, [{}, {}], 12); assert.ok(p.points >= before + 500 && p.points < before + 600);
});
test('the challenge keeps a best score, and harder pays more', () => {
  const go = (ease) => { const s = repair({}); const w = new World('jagd', 9, 1, ease); const p = w.addPlayer('bob', { guns: ['mp'] }); w.score = p.points = 1000; w.tick = HUNT.limit; const r = new Run(s, w, 'bob', p).finish(); assert.equal(s.best.jagd.score, r.score); assert.equal(s.stats.hunt, r.score); assert.equal(s.stats.wins, 0); return r.score; };
  assert.deepEqual(['leicht', 'normal', 'schwer'].map(go), [1000, 1500, 2000]);
});
test('nobody flies out of a room, and the campaign knows nothing of these rules', () => {
  for (const id of ['jagd', ...DUELS.map((d) => d.id)]) { const w = new World(id, 2, 2); const p = w.addPlayer('sausage', { guns: ['mp'] }); run(w, [{ jump: true, y: -1 }], 8); for (let i = 0; i < 500; i++) { p.hp = p.maxHp; w.step([{ jump: true, y: -1, x: 1 }]); } assert.ok(p.y >= 4 * T && p.x < w.grid.w * T - 90, id); }
  const w = new World('1-1'); const p = w.addPlayer('bob', { guns: ['mp'] }); const q = w.addPlayer('bruce', { guns: ['mp'] }, 1); updateMode(w); q.x = p.x + 60; q.safe = 0; run(w, [{ fire: true, aim: 0 }, {}], 60); assert.equal(q.hp, q.maxHp);
});
