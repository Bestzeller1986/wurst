import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels.js';
import { parseLevel } from '../src/sim.js';
import { solve } from './solver.js';

const count = (rows, c) => rows.join('').split(c).length - 1;

test('world 1 has 10 well-formed levels', () => {
  assert.equal(LEVELS.length, 10);
  LEVELS.forEach((l, i) => {
    assert.equal(l.id, i + 1);
    assert.equal(l.rows.length, 14);
    for (const r of l.rows) assert.equal(r.length, l.rows[0].length, `level ${l.id}`);
    assert.match(l.rows.join(''), /^[ #BdD^oefcFS]+$/);
    assert.equal(count(l.rows, 'S'), 1);
    assert.equal(count(l.rows, 'F'), 1);
    assert.ok(count(l.rows, 'c') >= 2, `level ${l.id} checkpoints`);
    assert.ok(count(l.rows, 'o') >= 20, `level ${l.id} coins`);
  });
});

test('levels get longer: about 190 to 300 tiles', () => {
  const w = LEVELS.map((l) => l.rows[0].length);
  assert.ok(w[0] >= 170 && w[0] <= 210, `first ${w}`);
  assert.ok(w[9] >= 280 && w[9] <= 330, `last ${w}`);
});

test('from level 2 on there are breakable walls and something in the air', () => {
  for (const l of LEVELS.slice(1)) {
    assert.ok(count(l.rows, 'd') + count(l.rows, 'D') > 0, `level ${l.id} walls`);
    assert.ok(count(l.rows, 'f') > 0, `level ${l.id} flyers`);
  }
});

test('no two levels have the same section order', () => {
  assert.equal(new Set(LEVELS.map((l) => l.sections.join())).size, 10);
});

for (const l of LEVELS) {
  for (const hero of ['bruce', 'bob', 'sausage']) {
    test(`level ${l.id} can be finished by ${hero} without power or damage`, () => {
      const r = solve(parseLevel(l.rows), hero);
      assert.ok(r.ok, `stuck at x=${r.reachedX} of ${l.rows[0].length}`);
    });
  }
}
