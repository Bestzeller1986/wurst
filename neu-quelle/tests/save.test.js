import { levelOpen } from '../src/data/levels.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { repair, levelOf, levelStart, isOpen, buyUpgrade, news, Run, statOf } from '../src/core/save.js';
import { HEROES } from '../src/data/heroes.js';
import { WEAPONS } from '../src/data/weapons.js';
import { World } from '../src/game/world.js';

test('a broken save is repaired, not a crash', () => {
  for (const raw of [null, 5, 'x', {}, { stats: null, ups: null, settings: null }, { guns: 'a', hero: 'quatsch', xp: -4, stats: { kills: 'viele', secretIds: 3 }, runs: {} }]) { const s = repair(raw); assert.equal(s.hero, 'sausage'); assert.deepEqual(s.guns, ['pistole']); assert.equal(s.xp, 0); assert.equal(s.stats.kills, 0); news(s); }
});
test('locked things cannot be brought along', () => { const s = repair({ hero: 'uschi', guns: ['rakete', 'senfkanone'], melee: 'hammer' }); assert.equal(s.hero, 'sausage'); assert.deepEqual(s.guns, ['pistole']); assert.equal(s.melee, 'schlaeger'); });
test('levels', () => { for (let n = 1; n < 30; n++) { assert.equal(levelOf(levelStart(n)), n); if (n > 1) assert.equal(levelOf(levelStart(n) - 1), n - 1); } });
test('every unlock points to something that is really counted', () => {
  const s = repair({});
  for (const [id, x] of [...Object.entries(HEROES), ...Object.entries(WEAPONS)]) if (x.unlock) { assert.equal(isOpen(s, x), false, id); assert.equal(typeof statOf(s, x.unlock.stat), 'number'); assert.ok(x.unlock.stat.includes('.') || ['level', 'secrets'].includes(x.unlock.stat) || x.unlock.stat in s.stats, id); }
});
test('upgrades cost scrap and end after three steps', () => {
  const s = repair({ scrap: 400 });
  for (const left of [360, 270, 90]) { assert.equal(buyUpgrade(s, 'pistole', 'dmg'), true); assert.equal(s.scrap, left); }
  assert.equal(buyUpgrade(s, 'pistole', 'dmg'), false); assert.equal(buyUpgrade(s, 'rakete', 'dmg'), false); assert.equal(s.scrap, 90);
});
test('a finished level is booked once and unlocks what it promises', () => {
  const s = repair({}); const w = new World('1-1'); const run = new Run(s, w, 'bruce');
  w.kills = 100; w.scrap = 250; w.xp = 1300; w.score = 9000; w.tick = 60 * 200; w.bossDown = true; [1, 2, 3].forEach((n) => w.secrets.add(n)); ['mp', 'schrot', 'flamme', 'ente'].forEach((n) => w.found.add(n));
  run.flush(); run.flush(); assert.equal(s.stats.kills, 100); assert.equal(s.scrap, 250);
  const r = run.finish(); assert.equal(run.finish(), r); assert.equal(s.stats.wins, 1);
  assert.equal(r.score, 9000 + 100 * 20 + 5000 + 3000); assert.equal(r.record, true);
  for (const id of ['manni', 'nick', 'schraube', 'nebel', 'kalle', 'uschi']) assert.ok(r.news.some((n) => n.id === id), id);
  assert.equal(news(s).length, 0);
});
test('level two opens after level one, and a broken choice falls back', () => {
  assert.equal(repair({ level: '1-2' }).level, '1-1'); assert.equal(repair({ level: '9-9' }).level, '1-1'); assert.equal(repair({ level: '__proto__' }).level, '1-1');
  const s = repair({ level: '1-2', best: { '1-1': { score: 5, time: 100, combo: 2, kills: 3 } } }); assert.equal(s.level, '1-2'); assert.ok(levelOpen(s, '1-2')); assert.ok(!levelOpen(repair({}), '1-2'));
});
test('survival counts waves, not wins, and keeps five results per mode', () => {
  const s = repair({}); for (let i = 1; i < 8; i++) { const w = new World('horde'); w.arenas[0].wave = i; w.score = i * 100; const r = new Run(s, w, 'bruce').finish(); assert.equal(r.wave, i); assert.equal(r.score, i * 100); }
  assert.equal(s.stats.wins, 0); assert.equal(s.stats.wave, 7); assert.equal(s.best.horde.wave, 7); assert.equal(s.runs.length, 5); assert.ok(s.feats.includes('w5'));
});
test('old saves start on easy, nonsense falls back to easy, a choice stays', () => { for (const settings of [{}, { ease: 'x' }, { ease: '__proto__' }]) assert.equal(repair({ settings }).settings.ease, 'leicht'); assert.equal(repair({ settings: { ease: 'schwer' } }).settings.ease, 'schwer'); });
test('a boss rush counts its bosses, keeps the best time and is no level', () => {
  const s = repair({}); for (const t of [300, 200, 250]) { const w = new World('rush'); w.tick = t * 60; w.bossDown = true; new Run(s, w, 'bob').finish(); }
  assert.equal(s.stats.wins, 0); assert.equal(s.stats.bosses, 24); assert.equal(s.stats.kings, 6); assert.equal(s.best.rush.time, 200); assert.ok(s.feats.includes('rush') && !s.feats.includes('clean')); assert.equal(s.stats.wolves, 3); assert.equal(s.stats.spits, 3); assert.equal(s.stats.worms, 3); assert.equal(s.stats.tofus, 3);
});

test('levels with several bosses are levels like any other, and every boss counts', () => {
  const s = repair({}); const w = new World('5-4'); w.bossDown = true; w.tick = 6000; for (const n of [1, 2, 3]) w.secrets.add(n); const r = new Run(s, w, 'bob').finish(); assert.equal(s.stats.wins, 1); assert.equal(s.stats.bosses, 3); assert.equal(s.stats.rush, 0); assert.ok(s.best['5-4']); assert.ok(r.parts.some(([n]) => n === 'Alle Verstecke'));
  const e = new World('5-5'); e.bossDown = true; e.summon(1); new Run(s, e, 'bob').finish(); assert.equal(s.stats.tofus, 1); assert.ok(s.feats.includes('tofu'));
});
