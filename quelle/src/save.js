import { ITEM } from './items.js';

const KEY = 'huepf-welt';
const HERO_IDS = ['bruce', 'bob', 'sausage'];
const SLOTS = ['color', 'hat', 'extra'];
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const count = (v, min) => (Number.isInteger(v) && v >= min ? v : min);

/** Reads the save. Anything missing or damaged falls back to its starting value. */
export function loadSave(storage) {
  let raw = {};
  try { raw = JSON.parse(storage.getItem(KEY)); } catch { /* blocked or damaged storage: start fresh */ }
  if (!isObject(raw)) raw = {};
  const owned = Array.isArray(raw.owned) ? raw.owned.filter((id) => ITEM[id]) : [];
  const levelCoins = {};
  if (isObject(raw.levelCoins)) {
    for (const [id, list] of Object.entries(raw.levelCoins)) if (Array.isArray(list)) levelCoins[id] = list.filter(Number.isInteger);
  }
  const looks = {};
  for (const hero of HERO_IDS) {
    looks[hero] = {};
    for (const slot of SLOTS) {
      const id = raw.looks?.[hero]?.[slot];
      looks[hero][slot] = owned.includes(id) && ITEM[id].slot === slot ? id : null;
    }
  }
  return {
    unlocked: count(raw.unlocked, 1), coins: count(raw.coins, 0), muted: raw.muted === true,
    hero: HERO_IDS.includes(raw.hero) ? raw.hero : 'bruce', levelCoins, owned, looks,
  };
}

export function storeSave(storage, save) {
  try { storage.setItem(KEY, JSON.stringify(save)); } catch { /* playing on without saving beats crashing */ }
}

/** Books a finished level and returns how many coins were new. */
export function finishLevel(save, id, coinIndexes) {
  const had = new Set(save.levelCoins[id] ?? []);
  const fresh = [...coinIndexes].filter((i) => !had.has(i));
  save.levelCoins[id] = [...had, ...fresh].sort((a, b) => a - b);
  save.coins += fresh.length;
  save.unlocked = Math.max(save.unlocked, id + 1);
  return fresh.length;
}

export function buy(save, itemId) {
  const item = ITEM[itemId];
  if (save.owned.includes(itemId) || save.coins < item.price) return false;
  save.coins -= item.price;
  save.owned.push(itemId);
  return true;
}

/** Puts an owned item on, or takes the slot off with null. */
export function equip(save, heroId, slot, itemId) {
  if (itemId === null || save.owned.includes(itemId)) save.looks[heroId][slot] = itemId;
}
