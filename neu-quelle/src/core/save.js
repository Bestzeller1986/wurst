// What is remembered on this device: profile, unlocks, upgrades, personal bests and settings.
import { HEROES, HERO_IDS } from '../data/heroes.js';
import { WEAPONS, GUNS, MELEE, TOSS, UPGRADE_PRICE, upgradesFor } from '../data/weapons.js';
import { levelOpen } from '../data/levels.js';
import { EASE } from '../data/ease.js';
import { FEATS } from '../data/feats.js';
import { ranking, winners } from '../game/modes.js';

const KEY = 'wurst-neubau';
const fresh = () => ({
  v: 1, name: '', xp: 0, scrap: 0, hero: 'sausage', level: '1-1', guns: ['pistole'], melee: 'schlaeger', toss: 'gurke', ups: {},
  stats: { kills: 0, scrapTotal: 0, bosses: 0, kings: 0, wolves: 0, spits: 0, worms: 0, tofus: 0, rush: 0, rushClean: 0, duels: 0, duelWins: 0, frags: 0, hunt: 0, time: 0, deathless: 0, fastWin: 0, wins: 0, deaths: 0, combo: 0, wave: 0, specials: 0, mustard: 0, duckKills: 0, found: {}, secretIds: [], heroWins: [] },
  best: {}, runs: [], feats: [], seen: [],
  settings: { music: 0.6, sound: 0.8, shake: true, buttons: 1, ease: 'leicht' },
});
const num = (v, d) => (Number.isFinite(v) && v >= 0 ? v : d);

/** Takes whatever was stored and returns a complete, sane save. */
export function repair(raw) {
  const d = fresh();
  if (!raw || typeof raw !== 'object') return d;
  const s = { ...d, ...raw };
  s.name = typeof raw.name === 'string' ? raw.name.slice(0, 14) : '';
  s.xp = num(raw.xp, 0); s.scrap = num(raw.scrap, 0);
  s.stats = { ...d.stats };
  for (const [k, v] of Object.entries(raw.stats ?? {})) if (typeof d.stats[k] === 'number') s.stats[k] = num(v, 0); else if (Array.isArray(d.stats[k])) s.stats[k] = Array.isArray(v) ? v : []; else if (k === 'found' && v && typeof v === 'object') s.stats.found = { ...v };
  s.ups = {};
  for (const [id, u] of Object.entries(raw.ups ?? {})) if (WEAPONS[id] && u) s.ups[id] = Object.fromEntries(upgradesFor(id).map((k) => [k, Math.min(3, Math.floor(num(u[k], 0)))]));
  s.settings = { ...d.settings, ...(raw.settings ?? {}) };
  if (!Object.hasOwn(EASE, s.settings.ease)) s.settings.ease = d.settings.ease;
  for (const k of ['music', 'sound']) s.settings[k] = Math.min(1, num(s.settings[k], d.settings[k]));
  s.settings.buttons = Math.max(0.8, Math.min(1.3, num(s.settings.buttons, 1)));
  for (const k of ['runs', 'feats', 'seen']) if (!Array.isArray(s[k])) s[k] = [];
  if (!s.best || typeof s.best !== 'object') s.best = {};
  if (!levelOpen(s, s.level)) s.level = '1-1';
  if (!HEROES[s.hero] || !isOpen(s, HEROES[s.hero])) s.hero = 'sausage';
  s.guns = (Array.isArray(s.guns) ? s.guns : []).filter((id, i, all) => GUNS.includes(id) && !WEAPONS[id].hero && isOpen(s, WEAPONS[id]) && all.indexOf(id) === i).slice(0, 2);
  if (!s.guns.length) s.guns = ['pistole'];
  if (!MELEE.includes(s.melee) || !isOpen(s, WEAPONS[s.melee])) s.melee = 'schlaeger';
  if (!TOSS.includes(s.toss) || !isOpen(s, WEAPONS[s.toss])) s.toss = 'gurke';
  return s;
}
/** What a hero takes into a level. own: has the hero's own weapon been earned? */
export const kitOf = (s, hero = s.hero) => ({ guns: s.guns, melee: s.melee, toss: s.toss, ups: s.ups, name: s.name || HEROES[hero].name, own: isOpen(s, WEAPONS[HEROES[hero].signature]) });
export function load() { try { return repair(JSON.parse(localStorage.getItem(KEY))); } catch { return fresh(); } }
/** Returns false when the browser does not allow storing (private mode, full disk). */
export function store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } }
export const wipe = (s) => { const d = fresh(); d.settings = s.settings; Object.assign(s, d); store(s); };

/** Level n starts at 75 * n * (n - 1) points. */
export const levelOf = (xp) => Math.floor((1 + Math.sqrt(1 + (4 * xp) / 75)) / 2);
export const levelStart = (n) => 75 * n * (n - 1);

/** All best scores of all levels and modes together. */
export const totalScore = (s) => Object.values(s.best).reduce((sum, b) => sum + (b?.score ?? 0), 0);
export function statOf(s, name) {
  if (name === 'level') return levelOf(s.xp);
  if (name === 'secrets') return s.stats.secretIds.length;
  if (name === 'heroWins') return s.stats.heroWins.length;
  if (name === 'heroes') return HERO_IDS.filter((id) => isOpen(s, HEROES[id])).length;
  if (name === 'upgrades') return Object.values(s.ups).reduce((n, u) => n + Object.values(u).reduce((a, b) => a + b, 0), 0);
  if (name === 'score') return Math.max(0, ...Object.entries(s.best).filter(([id]) => !['horde', 'rush', 'jagd'].includes(id)).map(([, b]) => b?.score ?? 0));
  if (name.startsWith('win.')) return s.stats.heroWins.includes(name.slice(4)) ? 1 : 0;
  if (name.startsWith('found.')) return s.stats.found[name.slice(6)] ? 1 : 0;
  return s.stats[name] ?? 0;
}
export const isOpen = (s, item) => !item.unlock || statOf(s, item.unlock.stat) >= item.unlock.goal;

export function buyUpgrade(s, id, key) {
  const have = s.ups[id]?.[key] ?? 0;
  const price = UPGRADE_PRICE[have];
  if (price === undefined || s.scrap < price || !upgradesFor(id).includes(key) || !isOpen(s, WEAPONS[id])) return false;
  s.scrap -= price;
  (s.ups[id] ??= {})[key] = have + 1;
  store(s);
  return true;
}

/** Everything that has been unlocked but not announced yet. */
export function news(s) {
  const list = [];
  const check = (key, open, entry) => { if (open && !s.seen.includes(key)) { s.seen.push(key); list.push(entry); } };
  for (const id of HERO_IDS) if (HEROES[id].unlock) check(`h.${id}`, isOpen(s, HEROES[id]), { type: 'hero', id, name: HEROES[id].name });
  for (const id of [...GUNS, ...MELEE, ...TOSS]) if (WEAPONS[id].unlock) check(`w.${id}`, isOpen(s, WEAPONS[id]), { type: 'weapon', id, name: WEAPONS[id].name });
  for (const f of FEATS) if (statOf(s, f.stat) >= f.goal && !s.feats.includes(f.id)) { s.feats.push(f.id); list.push({ type: 'feat', id: f.id, name: f.name }); }
  return list;
}

/** Books progress from a running level into the save. Only the difference since the last call is added. */
export class Run {
  constructor(save, world, hero, me = world.players[0]) { this.me = me; this.save = save; this.world = world; this.hero = hero; this.was = { kills: 0, scrap: 0, xp: 0, deaths: 0, tick: world.tick }; this.closed = false; }
  flush() {
    const { save: s, world: w, was } = this;
    s.stats.kills += w.kills - was.kills; s.stats.deaths += w.deaths - was.deaths; s.xp += w.xp - was.xp;
    s.scrap += w.scrap - was.scrap; s.stats.scrapTotal += w.scrap - was.scrap;
    s.stats.time += Math.max(0, w.tick - was.tick);
    this.was = { kills: w.kills, scrap: w.scrap, xp: w.xp, deaths: w.deaths, tick: w.tick };
    s.stats.combo = Math.max(s.stats.combo, w.bestCombo);
    for (const id of w.found) s.stats.found[id] = 1;
    for (const n of w.secrets) { const key = `${w.level.id}#${n}`; if (!s.stats.secretIds.includes(key)) s.stats.secretIds.push(key); }
    return store(s);
  }
  /** Everybody's place in the arena or in a shared challenge. */
  board() { const best = winners(this.world); return ranking(this.world).map((p) => ({ name: p.name || HEROES[p.hero.id].name, hero: p.hero.id, frags: p.frags, lost: p.lost, points: p.points, me: p === this.me, won: best.includes(p), robot: !!p.brain })); }
  /** The arena knows no points and no personal best, only winners. */
  duel() {
    const { save: s, world: w, me } = this; const won = winners(w).includes(me);
    const before = levelOf(s.xp - this.was.xp); w.kills = 0; w.deaths = me.lost; w.xp = 25 + me.frags * 8 + (won ? 50 : 0); w.scrap = 8 + me.frags * 2;
    s.stats.duels++; if (won) s.stats.duelWins++; s.stats.frags += me.frags; this.flush();
    this.result = { level: w.level.id, versus: true, won, tie: won && winners(w).length > 1, hero: me.hero.id, board: this.board(), time: Math.round(w.tick / 60), scrap: w.scrap, xp: w.xp, levelBefore: before, levelNow: levelOf(s.xp), news: news(s) };
    this.stored = store(s); return this.result;
  }
  /** Ends the level. Returns what the result screen shows. */
  finish() {
    const { save: s, world: w } = this;
    if (this.closed) return this.result;
    this.closed = true;
    if (w.level.versus) return this.duel();
    const time = Math.round(w.tick / 60); const waves = w.level.survival ? w.arenas[0].wave : 0; const rounds = w.level.id === 'rush' ? w.level.rush.length : 0;
    const parts = [['Gegner und Kombos', w.score]];
    const add = (name, n) => { if (n > 0) { parts.push([name, n]); w.score += n; } };
    if (rounds) add('Zeitbonus', Math.max(0, 600 - time) * 40);
    const hunt = w.level.mode === 'hunt';
    if (hunt) add(`Schwierigkeit ${w.ease.name}`, Math.round(w.score * (w.ease.points - 1)));
    if (!waves && !hunt) {
    add('Zeitbonus', Math.max(0, w.level.par - time) * 20);
    if (!w.deaths) add('Nicht gestorben', 5000);
    if (!rounds && w.secrets.size === w.level.secrets) add('Alle Verstecke', 3000);
    }
    const before = levelOf(s.xp - (this.was.xp));
    if (hunt) s.stats.hunt = Math.max(s.stats.hunt, w.score);
    else if (waves) s.stats.wave = Math.max(s.stats.wave, waves);
    else if (rounds) { s.stats.bosses += rounds; s.stats.kings += w.level.rush.filter((r) => r.king).length; s.stats.wolves += w.level.rush.filter((r) => r.wolf).length; s.stats.spits += w.level.rush.filter((r) => r.spit).length; s.stats.worms += w.level.rush.filter((r) => r.worm).length; s.stats.tofus += w.level.rush.filter((r) => r.tofu).length; s.stats.rush++; if (!w.deaths) s.stats.rushClean++; } else {
    s.stats.wins++; if (w.bossDown) { s.stats.bosses += w.level.rush?.length ?? 1; if (w.boss?.def.tofu) s.stats.tofus++; if (w.boss?.def.king) s.stats.kings++; if (w.boss?.def.wolf) s.stats.wolves++; if (w.boss?.def.spit) s.stats.spits++; if (w.boss?.def.worm) s.stats.worms++; } if (!w.deaths) s.stats.deathless++; if (time < 300) s.stats.fastWin++;
    if (!s.stats.heroWins.includes(this.hero)) s.stats.heroWins.push(this.hero);
    }
    this.flush();
    const old = s.best[w.level.id];
    const run = { score: w.score, time, kills: w.kills, combo: w.bestCombo, hero: this.hero, level: w.level.id, deaths: w.deaths, wave: waves, day: new Date().toISOString().slice(0, 10) };
    s.best[w.level.id] = { score: Math.max(old?.score ?? 0, run.score), time: Math.min(old?.time ?? 1e9, time), kills: Math.max(old?.kills ?? 0, run.kills), combo: Math.max(old?.combo ?? 0, run.combo), wave: Math.max(old?.wave ?? 0, waves) };
    s.runs = [...s.runs, run].sort((a, b) => b.score - a.score).filter((r, i, all) => all.slice(0, i).filter((q) => q.level === r.level).length < 5);
    this.result = { ...run, parts, secrets: w.secrets.size, allSecrets: w.level.secrets, scrap: w.scrap, xp: w.xp, record: !old || run.score > old.score, levelBefore: before, levelNow: levelOf(s.xp), news: news(s), board: hunt && w.players.length > 1 ? this.board() : null };
    this.stored = store(s);
    return this.result;
  }
}
