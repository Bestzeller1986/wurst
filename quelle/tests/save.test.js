import test from 'node:test';
import assert from 'node:assert/strict';
import { loadSave, storeSave, finishLevel, buy, equip } from '../src/save.js';
import { ITEMS } from '../src/items.js';
import { LEVELS } from '../src/levels.js';

const memory = (value = null) => ({ value, getItem() { return this.value; }, setItem(k, v) { this.value = v; } });
const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };

test('blocked, missing or damaged storage gives a fresh save', () => {
  for (const s of [broken, null, memory(), memory('{oops'), memory('null'), memory('[]'), memory('{"unlocked":"x","coins":-5,"looks":3,"owned":7,"levelCoins":1}')]) {
    const save = loadSave(s);
    assert.equal(save.unlocked, 1);
    assert.equal(save.coins, 0);
    assert.deepEqual(save.owned, []);
    assert.deepEqual(Object.keys(save.looks), ['bruce', 'bob', 'sausage']);
    assert.doesNotThrow(() => storeSave(s, save));
  }
});

test('a save survives storing and loading', () => {
  const s = memory();
  const save = loadSave(s);
  finishLevel(save, 1, [0, 1, 2]);
  storeSave(s, save);
  assert.deepEqual(loadSave(s), save);
});

test('each coin pays once per level, and finishing opens the next level', () => {
  const save = loadSave(null);
  assert.equal(finishLevel(save, 1, [0, 1, 2]), 3);
  assert.equal(finishLevel(save, 1, [2, 3]), 1);
  assert.equal(save.coins, 4);
  assert.equal(save.unlocked, 2);
  finishLevel(save, 2, []);
  finishLevel(save, 1, []);
  assert.equal(save.unlocked, 3);
});

test('buying needs the money and happens once, wearing needs ownership', () => {
  const save = loadSave(null);
  const hat = ITEMS.find((i) => i.slot === 'hat');
  assert.equal(buy(save, hat.id), false);
  equip(save, 'bob', 'hat', hat.id);
  assert.equal(save.looks.bob.hat, null);
  save.coins = hat.price + 5;
  assert.equal(buy(save, hat.id), true);
  assert.equal(buy(save, hat.id), false);
  assert.equal(save.coins, 5);
  equip(save, 'bob', 'hat', hat.id);
  assert.equal(save.looks.bob.hat, hat.id);
  assert.equal(save.looks.bruce.hat, null);
  equip(save, 'bob', 'hat', null);
  assert.equal(save.looks.bob.hat, null);
});

test('world 1 holds enough coins for everything in the shop', () => {
  const coins = LEVELS.reduce((n, l) => n + l.rows.join('').split('o').length - 1, 0);
  assert.ok(coins >= ITEMS.reduce((n, i) => n + i.price, 0));
});
