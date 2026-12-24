import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/game/world.js';
import { report, takeReport, snapshot, apply, guestStep } from '../src/net/sync.js';
import { newFoe } from '../src/game/foes.js';
import { makeBot } from './bot.js';

const LOAD = { guns: ['pistole'], melee: 'schlaeger' };
/** Host and guests in one process. Messages take `lag` ticks and are turned into text like on the wire. */
function game(heroes, lag = 5, level = '1-1') {
  const make = (guest) => { const w = new World(level, 11, heroes.length); w.guest = guest; heroes.forEach((h, i) => w.addPlayer(h, LOAD, i)); return w; };
  const host = make(false); const guests = heroes.slice(1).map(() => make(true));
  const toHost = guests.map(() => []); const toGuest = guests.map(() => []); const heard = guests.map(() => []); const last = guests.map(() => ({})); let bag = []; let tick = 0; let bytes = 0;
  return { host, guests, heard, get bytes() { return bytes; }, step(inputs) {
    tick++;
    guests.forEach((g, i) => {
      while (toGuest[i][0]?.at <= tick) heard[i].push(...apply(g, i + 1, JSON.parse(toGuest[i].shift().m)));
      const input = inputs[i + 1]?.(g, g.players[i + 1]) ?? {};
      guestStep(g, i + 1, input); toHost[i].push({ at: tick + lag, m: JSON.stringify(report(g.players[i + 1], input)) });
      while (toHost[i][0]?.at <= tick) last[i] = takeReport(host, host.players[i + 1], JSON.parse(toHost[i].shift().m)) ?? last[i];
    });
    host.step([inputs[0]?.(host, host.players[0]) ?? {}, ...last]);
    bag.push(...host.events);
    if (tick % 3 === 0) { guests.forEach((g, i) => { const m = JSON.stringify(snapshot(host, i + 1, bag)); bytes = Math.max(bytes, m.length); toGuest[i].push({ at: tick + lag, m }); }); bag = []; }
  } };
}
test('a guest moves at once and the host sees it a moment later', () => {
  const g = game(['bruce', 'sausage']); g.host.foes = []; for (let i = 0; i < 20; i++) g.step([]);
  const x = g.guests[0].players[1].x; g.step([null, () => ({ x: 1 })]); g.step([null, () => ({ x: 1 })]); assert.ok(g.guests[0].players[1].x > x);
  for (let i = 0; i < 60; i++) g.step([null, () => ({ x: 1 })]); for (let i = 0; i < 40; i++) g.step([]);
  assert.ok(Math.abs(g.guests[0].players[1].x - g.host.players[1].x) < 2); assert.ok(g.host.players[1].x > x + 100);
});
test("a guest's shots hurt enemies on the host, and the guest sees it", () => {
  const g = game(['bruce', 'sausage']); g.host.foes = []; const f = newFoe(9000, 'griller', 330, 28 * 24); f.active = true; f.stun = 9999; g.host.foes.push(f);
  for (let i = 0; i < 150; i++) g.step([null, () => ({ fire: true })]);
  assert.ok(f.hp < f.maxHp); assert.ok(g.guests[0].foes[0].hp < f.maxHp); assert.ok(!g.heard[0].some((e) => e.type === 'shot' && e.own === 1));
});
test('a guest who dies comes back at the checkpoint on both sides', () => {
  const g = game(['bruce', 'nick']); g.host.foes = []; for (let i = 0; i < 30; i++) g.step([]);
  g.host.checkpoint = { x: 1330, y: 27 * 24 }; g.host.players[1].safe = 0; g.host.damage(g.host.players[1], 999, { x: 0 });
  for (let i = 0; i < 20; i++) g.step([]); assert.equal(g.guests[0].players[1].dead, true);
  for (let i = 0; i < 130; i++) g.step([]); assert.equal(g.guests[0].players[1].dead, false); assert.ok(Math.abs(g.guests[0].players[1].x - 1348) < 30); assert.ok(Math.abs(g.host.players[1].x - 1348) < 30);
});
test('nonsense from a guest is ignored', () => { const w = new World('1-1'); const p = w.addPlayer('bruce', LOAD); const x = p.x; for (const m of [null, 5, {}, { i: [], p: [] }, { i: [1], p: ['a', 2, 3, 4, 5, 6, 7, 8, 9, 0] }, { i: [1], p: [1e9, 1, 0, 0, 1, 0, 0, 0, 0, 0] }]) takeReport(w, p, m); assert.equal(p.x, x); });
test('four play the whole level together over a slow line', () => {
  const heroes = ['bruce', 'sausage', 'bob', 'kalle']; const g = game(heroes, 8); const bots = heroes.map(() => makeBot());
  const acts = heroes.map((_, i) => (w, p) => (p.dead ? {} : bots[i].act(w, p)));
  let n = 0; while (!g.host.done && n++ < 60 * 60 * 14) g.step(acts);
  assert.ok(g.host.done, `stuck at ${bots.map((b) => b.at)}`); for (let i = 0; i < 30; i++) g.step([]);
  for (const w of g.guests) { assert.equal(w.done, true); assert.equal(w.kills, g.host.kills); assert.equal(w.score, g.host.score); }
  console.log(`# ${Math.round(n / 60)} s, largest picture ${Math.round(g.bytes / 1024)} KB`);
});
for (const id of ['1-2', '1-3', '1-4', '1-5', '2-1', '2-2', '2-3', '2-4', '2-5', '3-1', '3-2', '3-3', '3-4', '3-5', '4-1', '4-2', '4-3', '4-4', '4-5', '5-1', '5-2', '5-3', '5-4', '5-5']) test(`two players finish level ${id} over the wire`, () => {
  const g = game(['bruce', 'sausage'], 5, id); const bots = [makeBot(id), makeBot(id)];
  const go = (i) => (w, p) => (p.dead ? {} : bots[i].act(w, p));
  for (let i = 0; i < 60 * 60 * 10 && !(g.host.done && g.guests[0].done); i++) g.step([go(0), go(1)]);
  assert.ok(g.host.done && g.guests[0].done);
});
test('two players in survival see the same wave and both reach the end', () => {
  const g = game(['bruce', 'bob'], 5, 'horde'); const bots = [makeBot('horde'), makeBot('horde')]; const go = (i) => (w, p) => (p.dead ? {} : bots[i].act(w, p)); let same = true;
  for (let i = 0; i < 60 * 60 * 20 && !(g.host.done && g.guests[0].done); i++) { g.step([go(0), go(1)]); if (i % 600 === 599) same &&= Math.abs(g.host.arenas[0].wave - g.guests[0].arenas[0].wave) <= 1; }
  assert.ok(same && g.host.done && g.guests[0].done && g.host.arenas[0].wave === g.guests[0].arenas[0].wave);
});
test('in the boss rush a guest gets every new boss', () => {
  const g = game(['bruce', 'bob'], 5, 'rush'); const names = new Set();
  for (let n = 0; n < 8; n++) { for (let i = 0; i < 900 && !(g.host.boss.awake && g.host.boss.state === 'rest'); i++) { for (const p of g.host.players) p.hp = p.maxHp; g.step([]); } for (let i = 0; i < 12; i++) g.step([]);
    const [a, b] = [g.host.boss, g.guests[0].boss]; assert.equal(b.def.name, a.def.name); assert.equal(b.maxHp, a.maxHp); assert.ok(b.awake); names.add(b.def.name); a.hp = 0; for (let i = 0; i < 230; i++) g.step([]); }
  assert.equal(names.size, 8); for (let i = 0; i < 400; i++) g.step([]); assert.ok(g.host.done && g.guests[0].done);
});

test('a duel over the wire: same score, weapons and end on both sides', () => {
  const g = game(['bruce', 'bob'], 5, 'duell-1');
  for (let i = 0; i < 20; i++) g.step([]);
  const [p, q] = g.host.players; const [gp, gq] = g.guests[0].players;
  g.host.pads = []; q.x = p.x + 100; q.y = p.y; q.warp++; p.safe = q.safe = 0; for (let i = 0; i < 14; i++) g.step([]); p.safe = q.safe = 0;
  for (let i = 0; i < 90; i++) g.step([null, () => ({ fire: true, aim: Math.PI })]); assert.ok(p.hp < p.maxHp && q.hp === q.maxHp); for (let i = 0; i < 12; i++) g.step([]); assert.equal(gp.hp, p.hp);
  g.host.pickups.push({ id: 9001, kind: 'gun', x: q.x, y: q.y - 12, vx: 0, vy: 0, w: 16, h: 14, fixed: true, open: false, weapon: 'schrot' }); for (let i = 0; i < 14; i++) g.step([]); assert.deepEqual(gq.guns, q.guns); assert.equal(gq.guns.at(-1), 'schrot'); assert.equal(gq.gun, 1); assert.equal(q.gun, 1); assert.deepEqual(p.guns, ['pistole']);
  g.host.damage(q, 9999, { by: p.id, x: p.x }); for (let i = 0; i < 14; i++) g.step([]); assert.equal(gp.frags, 1); assert.equal(gq.lost, 1); assert.ok(gq.dead); for (let i = 0; i < 130; i++) g.step([]); assert.ok(!gq.dead); assert.deepEqual(gq.guns, ['pistole']); assert.ok(Math.abs(gq.x - q.x) < 3);
  p.frags = 10; for (let i = 0; i < 260; i++) g.step([]); assert.ok(g.host.done && g.guests[0].done);
});
test('the shared challenge shows the same points everywhere', () => {
  const g = game(['bruce', 'bob'], 5, 'jagd'); let tick = 0; while (!g.guests[0].done && tick++ < 60 * 200) { if (tick % 150 === 0) for (const f of g.host.foes) g.host.damage(f, 9999, { by: g.host.players[tick % 4 ? 0 : 1].id, blast: true }); g.step([]); }
  assert.ok(g.host.done && g.guests[0].done); assert.ok(g.host.score > 0); assert.equal(g.guests[0].score, g.host.score); g.host.players.forEach((p, i) => assert.equal(g.guests[0].players[i].points, p.points));
});

test('a guest throws, and everybody sees one and the same thing', () => {
  for (const [toss, kind] of [['gurke', 'pickle'], ['ketchup', 'bottle'], ['kaese', 'cheese'], ['boeller', 'bun']]) {
    const g = game(['bruce', 'bob']); g.host.foes = []; for (const w of [g.host, ...g.guests]) w.players[1].toss = toss; for (let i = 0; i < 20; i++) g.step([]);
    const f = newFoe(9000, 'gob', g.host.players[1].x + 110, g.host.players[1].y); f.stun = 9999; f.active = f.seen = true; f.hp = f.maxHp = 900; g.host.foes = [f]; const seen = [0, 0];
    for (let i = 0; i < 200; i++) { g.step([null, () => ({ toss: i < 6 })]); [g.host, g.guests[0]].forEach((w, k) => { seen[k] = Math.max(seen[k], w.shots.filter((s) => s.kind === kind).length); }); }
    assert.deepEqual(seen, [1, 1], toss); assert.ok(f.hp < 900, toss); assert.equal(g.guests[0].players[1].bombs, g.host.players[1].bombs, toss);
  }
});
