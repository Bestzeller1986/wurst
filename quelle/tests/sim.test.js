import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLevel, createSim, step, cloneSim } from '../src/sim.js';

const NONE = {};
const run = (sim, input, ticks, each) => {
  for (let i = 0; i < ticks; i++) { step(sim, input); each?.(sim, i); }
  return sim;
};
/** A 14-row level: rows given from the bottom up, padded with sky. */
const level = (...bottomUp) => {
  const w = bottomUp[0].length;
  const rows = bottomUp.map((r) => r.padEnd(w)).reverse();
  while (rows.length < 14) rows.unshift(' '.repeat(w));
  return parseLevel(rows);
};
const G = (n) => '#'.repeat(n);
const settled = (lvl, hero) => run(createSim(lvl, hero), NONE, 30);

test('run speed: bruce > sausage > bob', () => {
  const x = (h) => run(settled(level(G(60), 'S'), h), { right: true }, 120).hero.x;
  assert.ok(x('bruce') > x('sausage') && x('sausage') > x('bob'));
});

test('a jump clears a wall of 3 blocks but not of 4', () => {
  const over = (n) => {
    const wall = Array.from({ length: n }, () => '     B');
    wall[0] = 'S    B';
    const s = settled(level(G(20), ...wall), 'bob');
    run(s, { right: true, jump: true }, 200);
    for (let k = 0; k < 4; k++) { run(s, { right: true }, 3); run(s, { right: true, jump: true }, 60); }
    return s.hero.x > 6;
  };
  assert.equal(over(3), true);
  assert.equal(over(4), false);
});

test('releasing jump early makes a lower jump', () => {
  const top = (hold) => {
    const s = settled(level(G(10), 'S'), 'bruce');
    let min = 99;
    run(s, { jump: true }, hold, (s) => { min = Math.min(min, s.hero.y); });
    run(s, NONE, 60, (s) => { min = Math.min(min, s.hero.y); });
    return min;
  };
  assert.ok(top(4) > top(40) + 1);
});

test('holding jump does not bounce again and again', () => {
  const s = settled(level(G(10), 'S'), 'bruce');
  run(s, { jump: true }, 90);
  assert.equal(s.hero.ground, true);
});

test('spikes hurt; the third hit restarts at the checkpoint with 3 hearts', () => {
  const s = settled(level(G(20), 'S  c   ^^^^^^^^^^^^^'), 'bruce');
  run(s, { right: true }, 80);
  assert.equal(s.hero.hp, 2);
  for (let i = 0; i < 600 && !s.deaths; i++) step(s, { right: true });
  assert.equal(s.deaths, 1);
  assert.equal(s.hero.hp, 3);
  assert.ok(Math.abs(s.hero.x - 3.5) < 1);
});

test('a pit restarts at the checkpoint, or at the start without one', () => {
  const s = settled(level('########    ####', 'S  c'), 'bruce');
  while (!s.deaths) step(s, { right: true });
  assert.ok(Math.abs(s.hero.x - 3.5) < 1);
  const t = settled(level('########    ####', 'S'), 'bruce');
  while (!t.deaths) step(t, { right: true });
  assert.ok(t.hero.x < 1.5);
});

test('landing on a walker defeats it, touching it from the side hurts', () => {
  const s = createSim(level(G(12), '     e', '', '', '', '     S'), 'bob');
  s.enemies[0].x = s.hero.x;
  run(s, NONE, 60);
  assert.equal(s.enemies[0].dead, true);
  assert.equal(s.hero.hp, 3);
  const t = settled(level(G(12), 'S  e'), 'bob');
  run(t, { right: true }, 60);
  assert.equal(t.hero.hp, 2);
});

test('bruce breaks thin blocks, not thick ones', () => {
  const go = (c) => {
    const s = settled(level(G(20), `S    ${c}`, `     ${c}`, `     ${c}`, `     ${c}`), 'bruce');
    for (let i = 0; i < 6; i++) { run(s, { right: true }, 30); run(s, { right: true, power: true }, 10); }
    return s.hero.x > 6;
  };
  assert.equal(go('d'), true);
  assert.equal(go('D'), false);
});

test('bob breaks both and cannot brake while charging', () => {
  for (const c of 'dD') {
    const s = settled(level(G(30), `S   ${c}`, `    ${c}`, `    ${c}`, `    ${c}`), 'bob');
    run(s, { right: true }, 5);
    step(s, { power: true });
    const x = s.hero.x;
    run(s, { left: true }, 45);
    assert.ok(s.hero.x > x + 5, `${c}: ${s.hero.x}`);
  }
});

test('bob is dazed when he charges into solid ground', () => {
  const s = settled(level(G(20), 'S  B', '   B'), 'bob');
  run(s, { right: true }, 2);
  run(s, { power: true }, 40);
  assert.ok(s.hero.dazed > 0 || s.hero.charge === 0);
  assert.ok(s.hero.x < 3);
});

test('sausage flies 10 seconds, then must land, and refills on the ground', () => {
  const s = settled(level(G(20), 'S'), 'sausage');
  run(s, { jump: true }, 10);
  let flown = 0;
  run(s, { power: true }, 640, (s) => { if (s.hero.flying) flown++; });
  assert.ok(Math.abs(flown / 60 - 10) < 0.1, `${flown / 60}`);
  while (!s.hero.ground) step(s, NONE);
  const f = s.hero.fuel;
  assert.ok(f < 0.1);
  run(s, NONE, 300);
  assert.ok(Math.abs(s.hero.fuel - f - 5) < 0.1);
  run(s, NONE, 600);
  assert.equal(s.hero.fuel, 10);
});

test('an empty sausage does not refill in the air and falls into the pit', () => {
  const s = settled(level('####            ', 'S'), 'sausage');
  s.hero.fuel = 1;
  run(s, { right: true, jump: true }, 20);
  while (!s.deaths) step(s, { right: s.hero.x < 10, power: true });
  assert.equal(s.deaths, 1);
});

test('sausage stuns walkers for 3 seconds, stunned walkers are harmless', () => {
  const s = settled(level(G(20), 'S   e'), 'sausage');
  step(s, { power: true });
  const e = s.enemies[0], x = e.x;
  run(s, NONE, 170);
  assert.equal(e.x, x);
  run(s, NONE, 30);
  assert.notEqual(e.x, x);
  const t = settled(level(G(20), 'S   e'), 'sausage');
  step(t, { power: true });
  run(t, { right: true }, 60);
  assert.equal(t.hero.hp, 3);
});

test('the hero cannot leave the level at the top or the sides', () => {
  const s = settled(level(G(12), 'S'), 'sausage');
  run(s, { jump: true, left: true }, 10);
  run(s, { power: true, left: true }, 500, (s) => assert.ok(s.hero.y >= 0 && s.hero.x >= 0));
  run(s, { right: true }, 500);
  assert.ok(s.hero.x <= 12);
});

test('fast falls do not pass through a one-tile floor', () => {
  const s = createSim(level('            ', '############', '', '', '', '', '', '', '', '', '', '', '', 'S'), 'bruce');
  run(s, NONE, 300);
  assert.equal(s.deaths, 0);
  assert.equal(s.hero.ground, true);
});

test('coins are collected once and the flag wins', () => {
  const s = settled(level(G(12), 'S  o  F'), 'bob');
  run(s, { right: true }, 200);
  assert.deepEqual([...s.coinsTaken], [0]);
  assert.equal(s.won, true);
});

test('a clone runs identically and independently', () => {
  const s = settled(level(G(30), 'S   d e   o'), 'bruce');
  const c = cloneSim(s);
  run(s, { right: true, power: true }, 100);
  assert.equal(c.hero.x < 1.5, true);
  run(c, { right: true, power: true }, 100);
  assert.deepEqual(c.hero, s.hero);
});
