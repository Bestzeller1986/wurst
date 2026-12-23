import { HEROES } from './heroes.js';
import { ITEMS, ITEM } from './items.js';
import { LEVELS } from './levels.js';
import { parseLevel, createSim, step, TICK } from './sim.js';
import { loadSave, storeSave, finishLevel, buy, equip } from './save.js';
import { drawHero } from './art.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { play, setMuted, wakeAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const HERO_IDS = Object.keys(HEROES);
const REST_INPUT = { left: false, right: false, jump: false, power: false };
let storage = null;
try { storage = window.localStorage; } catch { /* blocked: the game runs without saving */ }

const save = loadSave(storage);
const keep = () => storeSave(storage, save);
const stage = $('stage');
const ctx = stage.getContext('2d');

const SCREENS = { title: 'title', map: 'map', choose: 'choose', closet: 'closet', pause: 'paused', turn: 'turn', win: 'win' };
let screen = 'title';
let closetFrom = 'title';
let levelId = Math.min(save.unlocked, LEVELS.length);
let model = save.hero;
let sim = createSim(parseLevel(LEVELS[0].rows), 'bruce');
let view;
let queue = null; // recorded inputs, used by the tests
let uprightOk = false;
let touch = matchMedia('(pointer: coarse)').matches;
let backlog = 0;

const input = createInput({ left: $('t-left'), right: $('t-right'), jump: $('t-jump'), power: $('t-power') }, () => screen === 'play');

function resetView() {
  view = {
    width: stage.clientWidth, height: stage.clientHeight, look: save.looks[sim.heroId], oldCoins: new Set(save.levelCoins[levelId] ?? []),
    alpha: 1, prevX: sim.hero.x, prevY: sim.hero.y, particles: [], time: view?.time ?? 0, moveTime: 0,
  };
  backlog = 0;
}

function resize() {
  const ratio = Math.min(2, devicePixelRatio || 1);
  // The size of the page itself: unlike innerWidth it stays the same if Safari has zoomed in.
  const { clientWidth: width, clientHeight: height } = stage;
  stage.width = Math.round(width * ratio);
  stage.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  view.width = width;
  view.height = height;
  const upright = height > width;
  if (!upright) { uprightOk = false; if (screen === 'turn') show('pause'); }
  else if (touch && !uprightOk && screen === 'play') { input.clear(); show('turn'); }
}

function show(next) {
  screen = next;
  document.documentElement.classList.toggle('playing', next === 'play');
  for (const [name, id] of Object.entries(SCREENS)) $(id).hidden = name !== next;
  const inLevel = ['play', 'pause', 'turn', 'win'].includes(next);
  $('hud').hidden = !inLevel;
  $('pad').hidden = !(next === 'play' && touch);
  if (next !== 'play') $('tip').hidden = true;
  for (const el of document.querySelectorAll('[data-coins]')) el.textContent = save.coins;
  if (next === 'play') { document.activeElement?.blur(); $('mute').tabIndex = $('pause').tabIndex = -1; }
  const first = { title: 'play', pause: 'resume', win: 'next' }[next];
  if (first && !touch) $(first).focus({ preventScroll: true });
}

function button(html, data, className = '') {
  const el = document.createElement('button');
  el.innerHTML = html;
  Object.assign(el.dataset, data);
  el.className = className;
  return el;
}

function showMap() {
  $('levels').replaceChildren(...LEVELS.map((level) => {
    const locked = level.id > save.unlocked;
    const all = parseLevel(level.rows).coins.length;
    const got = save.levelCoins[level.id]?.length ?? 0;
    const note = locked ? 'Gesperrt' : `${got}/${all} Münzen`;
    const el = button(`<b>${level.id}</b><small>${note}</small>`, { level: level.id }, level.id === save.unlocked ? 'level next' : 'level');
    el.disabled = locked;
    el.title = locked ? 'Schaffe zuerst das Level davor' : level.name;
    el.onclick = () => { levelId = level.id; showChoice(); };
    return el;
  }));
  $('map-note').textContent = save.unlocked > LEVELS.length ? 'Welt 1 geschafft! Welt 2 wird noch gebaut.' : 'Welt 2 bis 10 werden noch gebaut.';
  show('map');
}

function showChoice() {
  $('choose-title').textContent = `Level ${levelId}: ${LEVELS[levelId - 1].name}`;
  $('cards').replaceChildren(...HERO_IDS.map((id) => {
    const h = HEROES[id];
    const el = button(`<canvas data-portrait="${id}"></canvas><strong>${h.name}</strong><span>${h.about}</span><em>${h.power}</em>`, { pick: id }, `card${id === save.hero ? ' sun' : ''}`);
    el.onclick = () => { save.hero = id; keep(); startLevel(); };
    return el;
  }));
  show('choose');
}

const powerKey = () => (touch ? 'Kraft' : 'X');
const TIPS = {
  bruce: () => `${powerKey()}: Schlag gegen helle Rissblöcke und Gegner`,
  bob: () => `${powerKey()}: mit dem Kopf durch Rissblöcke und graue Mauern. Bremsen geht nicht!`,
  sausage: () => `In der Luft ${powerKey()} halten: fliegen. Am Boden: Gegner verwirren`,
};

function startLevel() {
  sim = createSim(parseLevel(LEVELS[levelId - 1].rows), save.hero);
  queue = null;
  resetView();
  input.clear();
  updateHud(true);
  $('tip').textContent = TIPS[save.hero]();
  show('play');
  $('tip').hidden = false;
  resize();
}

const HEART = '<svg viewBox="0 0 24 24"><path d="M12 21C3 14 1.500 10.500 1.500 7.500A5.300 5.300 0 0 1 12 5.500a5.300 5.300 0 0 1 10.500 2C22.500 10.500 21 14 12 21z" fill="#e2483d" stroke="#2a1f3d" stroke-width="2.400"/></svg>';
let hudState = '';
function updateHud(force) {
  const now = `${sim.hero.hp}/${sim.coinsTaken.size}`;
  if (!force && now === hudState) return;
  hudState = now;
  $('hearts').innerHTML = [1, 2, 3].map((i) => (i <= sim.hero.hp ? HEART : HEART.replace('<svg', '<svg class="lost"'))).join('');
  $('hearts').setAttribute('aria-label', `${sim.hero.hp} von 3 Herzen`);
  $('run-coins').textContent = sim.coinsTaken.size;
}

function showMute() {
  $('mute').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="#2a1f3d" stroke-width="2.600" stroke-linecap="round"><path d="M3 9v6h4l6 5V4L7 9z" fill="#2a1f3d"/>${save.muted ? '<path d="m17 9 5 6m0-6-5 6"/>' : '<path d="M17 8.500a5 5 0 0 1 0 7M19.500 5.500a9 9 0 0 1 0 13"/>'}</svg>`;
  $('mute').setAttribute('aria-pressed', String(save.muted));
  $('mute').setAttribute('aria-label', save.muted ? 'Ton einschalten' : 'Ton ausschalten');
  setMuted(save.muted);
}

function pause() {
  if (screen !== 'play') return;
  input.clear();
  $('pause-help').textContent = touch
    ? 'Links laufen, rechts springen und Kraft einsetzen.'
    : 'Pfeile oder A und D: laufen. Leertaste: springen. X: Kraft.';
  show('pause');
}

function win() {
  const fresh = finishLevel(save, levelId, sim.coinsTaken);
  keep();
  const last = levelId === LEVELS.length;
  $('win-title').textContent = last ? 'Welt 1 geschafft!' : 'Geschafft!';
  $('win-text').textContent = fresh === 1 ? '1 neue Münze für die Umkleide' : fresh ? `${fresh} neue Münzen für die Umkleide` : 'Keine neuen Münzen. Es gibt noch Verstecke!';
  $('next').textContent = last ? 'Umkleide' : 'Nächstes Level';
  input.clear();
  show('win');
}

function showCloset(from) {
  if (from) { closetFrom = from; model = save.hero; }
  $('tabs').replaceChildren(...HERO_IDS.map((id) => {
    const el = button(HEROES[id].name, { heroTab: id });
    el.setAttribute('aria-pressed', String(id === model));
    el.onclick = () => { model = id; showCloset(); };
    return el;
  }));
  const scroll = $('items').scrollTop;
  $('items').replaceChildren(...ITEMS.map((item) => {
    const owned = save.owned.includes(item.id);
    const on = save.looks[model][item.slot] === item.id;
    const state = on ? 'Angezogen' : owned ? 'Anziehen' : `<span class="price"><i class="coin"></i>${item.price}</span>`;
    const el = button(`<canvas data-item-art="${item.id}"></canvas><span>${item.name}</span>${state}`, { item: item.id }, on ? 'on' : !owned && save.coins < item.price ? 'poor' : '');
    el.onclick = () => {
      if (!owned && !buy(save, item.id)) {
        el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
        return;
      }
      equip(save, model, item.slot, on ? null : item.id);
      if (!owned) play('coin');
      keep();
      showCloset();
    };
    return el;
  }));
  show('closet');
  $('items').scrollTop = scroll;
  for (const el of document.querySelectorAll('[data-item-art]')) paintItem(el);
}

function fit(el) {
  const ratio = Math.min(2, devicePixelRatio || 1);
  const [w, h] = [Math.round(el.clientWidth * ratio), Math.round(el.clientHeight * ratio)];
  if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
  const c = el.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, w, h);
  return { c, w, h };
}

function portrait(el, id, pose) {
  const { c, w, h } = fit(el);
  if (!w || !h) return;
  const s = Math.min(h / 2.35, w / 1.7);
  c.translate(w / 2, h - s * 0.12);
  c.scale(s, s);
  c.fillStyle = '#2a1f3d30';
  c.beginPath(); c.ellipse(0, 0, 0.5, 0.08, 0, 0, 7); c.fill();
  drawHero(c, id, save.looks[id], { t: view.time, ...pose });
}

function paintItem(el) {
  const item = ITEM[el.dataset.itemArt];
  const { c, w, h } = fit(el);
  if (item.slot === 'color') {
    c.fillStyle = item.main; c.strokeStyle = '#2a1f3d'; c.lineWidth = h * 0.06;
    c.beginPath(); c.arc(w / 2, h / 2, h * 0.36, 0, 7); c.fill(); c.stroke();
    return;
  }
  // Zoomed in on the part of the hero that the item changes.
  const s = item.id === 'umhang' ? h / 1.75 : h / 0.98;
  c.translate(w / 2 - (item.id === 'umhang' ? 0 : s * 0.05), item.id === 'umhang' ? h * 0.97 : h + s * (item.slot === 'hat' ? 1.12 : 0.82));
  c.scale(s, s);
  drawHero(c, 'bruce', { [item.slot]: item.id }, { t: 1.2 });
}

function burst(x, y, colors, n) {
  for (let i = 0; i < n && view.particles.length < 90; i++) {
    view.particles.push({ x, y, vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 9, turn: Math.random() * 6, spin: (Math.random() - 0.5) * 12, size: 0.12 + Math.random() * 0.16, life: 0.4 + Math.random() * 0.5, color: colors[i % colors.length] });
  }
}

function react(event) {
  play(event);
  const { x, y, face } = sim.hero;
  if (event === 'break') burst(x + face * 0.9, y - 0.8, ['#f1d3b0', '#8d8fab', '#8a5a3a'], 16);
  if (event === 'coin') burst(x, y - 0.8, ['#ffd034', '#fff4dc'], 5);
  if (event === 'defeat') burst(x + face * 0.4, y - 0.2, ['#fff4dc', '#b0508f', '#ffc93c'], 9);
  if (event === 'win') burst(x, y - 1.5, ['#e2483d', '#ffd034', '#62b446', '#3f7fd1'], 40);
  if (event === 'fall') { view.prevX = x; view.prevY = y; }
}

/** Advances by real milliseconds in fixed steps. Long stalls are cut short instead of being caught up. */
function advance(ms) {
  const dt = Math.min(0.1, ms / 1000);
  view.time += dt;
  for (const p of view.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 22 * dt; p.turn += p.spin * dt; p.life -= dt; }
  view.particles = view.particles.filter((p) => p.life > 0);
  if (screen !== 'play') return;
  backlog += dt;
  while (backlog >= TICK - 1e-9 && screen === 'play') {
    backlog -= TICK;
    view.prevX = sim.hero.x;
    view.prevY = sim.hero.y;
    step(sim, queue ? queue.shift() ?? REST_INPUT : input.read());
    if (Math.abs(sim.hero.vx) > 0.6) view.moveTime += (TICK * Math.abs(sim.hero.vx)) / 6;
    for (const event of sim.events) react(event);
    updateHud();
    if (sim.won) win();
  }
  view.alpha = Math.max(0, Math.min(1, backlog / TICK));
  if (sim.time > 6) $('tip').hidden = true;
}

function drawTitle() {
  // The three heroes stand large on the meadow.
  const { width: w, height: h } = view;
  const tile = Math.max(8, Math.min(h / 14, w / 13));
  const ground = (h > w ? Math.max(0, (h - 14 * tile) * 0.35) : h - 14 * tile) + 10 * tile;
  const s = Math.min(h * 0.27, w * 0.2);
  HERO_IDS.forEach((id, i) => {
    ctx.save();
    ctx.translate(w / 2 + (i - 1) * s * 1.35, ground + tile * 0.12);
    ctx.scale(s, s);
    const hop = id === 'sausage' ? Math.abs(Math.sin(view.time * 2.4)) * 0.18 : 0;
    ctx.translate(0, -hop);
    drawHero(ctx, id, save.looks[id], { t: view.time + i, air: hop > 0.03, flying: hop > 0.1 });
    ctx.restore();
  });
}

let last = performance.now();
function frame(now) {
  // iPhones sometimes report a rotation before the new size is known.
  if (view.width !== stage.clientWidth || view.height !== stage.clientHeight) resize();
  advance(now - last);
  last = now;
  const inLevel = ['play', 'pause', 'turn', 'win'].includes(screen);
  if (inLevel) render(ctx, sim, view);
  else {
    render(ctx, screen === 'title' ? titleScene : backdrop, { ...view, prevX: 0, prevY: 20, alpha: 0, particles: [] });
    if (screen === 'title') drawTitle();
  }
  if (screen === 'choose') for (const el of document.querySelectorAll('[data-portrait]')) portrait(el, el.dataset.portrait, { flying: false });
  if (screen === 'closet') portrait($('model'), model);
  if (screen === 'win') portrait($('winner'), sim.heroId, { air: true, flying: sim.heroId === 'sausage', punch: sim.heroId === 'bruce' ? 1 : 0 });
  requestAnimationFrame(frame);
}
const meadow = (sky) => createSim(parseLevel(Array.from({ length: 14 }, (_, y) => (y < sky ? ' ' : '#').repeat(60))), 'bruce');
const backdrop = meadow(12);
const titleScene = meadow(10);

$('play').onclick = showMap;
$('wardrobe').onclick = () => showCloset('title');
$('map-back').onclick = () => show('title');
$('choose-back').onclick = showMap;
$('choose-wardrobe').onclick = () => showCloset('choose');
$('wardrobe-back').onclick = () => ({ title: () => show('title'), choose: showChoice, map: showMap }[closetFrom]());
/** Reacts to the touch itself: phones send no click for a second finger. */
function onPress(id, action) {
  let touched = -Infinity;
  $(id).addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { touched = e.timeStamp; action(); } });
  $(id).addEventListener('click', (e) => { if (e.timeStamp - touched > 800) action(); });
}
onPress('pause', pause);
$('resume').onclick = () => { input.clear(); show('play'); resize(); };
$('restart').onclick = $('again').onclick = startLevel;
$('quit').onclick = $('win-map').onclick = showMap;
$('upright').onclick = () => { uprightOk = true; show('play'); };
$('next').onclick = () => { if (levelId === LEVELS.length) showCloset('map'); else { levelId++; showChoice(); } };
onPress('mute', () => { save.muted = !save.muted; keep(); showMute(); });

addEventListener('keydown', (e) => {
  if (e.code !== 'Escape') return;
  if (screen === 'play') pause();
  else if (screen === 'pause') $('resume').click();
});
addEventListener('pointerdown', (e) => {
  wakeAudio();
  if (e.pointerType === 'touch' && !touch) { touch = true; if (screen === 'play') $('pad').hidden = false; }
}, true);
addEventListener('keydown', wakeAudio, true);
// A key still held from playing must not press the button that a menu has just focused.
const held = new Set();
addEventListener('keydown', (e) => {
  if (screen === 'play') held.add(e.code);
  else if (e.repeat || held.has(e.code)) e.preventDefault();
}, true);
addEventListener('keyup', (e) => { if (held.delete(e.code) && screen !== 'play') e.preventDefault(); }, true);
addEventListener('blur', () => { held.clear(); pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

// Safari on the iPhone ignores the zoom limits of the viewport tag, so zooming is stopped here.
const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.02;
for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(type, (e) => { if (!zoomed()) e.preventDefault(); }, { passive: false });
}
document.addEventListener('dblclick', (e) => e.preventDefault());
document.addEventListener('touchstart', (e) => {
  if (screen === 'play' && !e.target.closest?.('button')) e.preventDefault();
}, { passive: false });
document.addEventListener('touchmove', (e) => {
  if (!zoomed() && e.cancelable && (screen === 'play' || e.touches.length > 1)) e.preventDefault();
}, { passive: false });
window.visualViewport?.addEventListener('resize', () => {
  const now = zoomed();
  document.documentElement.classList.toggle('zoomed', now);
  if (!now) return;
  pause();
  // Setting the tag again makes Safari go back to normal size.
  const tag = document.querySelector('meta[name=viewport]');
  const content = tag.content;
  tag.content = `${content}, minimum-scale=1`;
  setTimeout(() => { tag.content = content; }, 50);
});
document.addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('resize', resize);

resetView();
resize();
showMute();
show('title');
requestAnimationFrame(frame);

window.__game = {
  save,
  get sim() { return sim; },
  get screen() { return screen; },
  input: () => input.read(),
  advance,
  /** Plays recorded inputs at once, up to the flag. */
  replay(inputs) {
    queue = [...inputs];
    sim = createSim(sim.level, sim.heroId);
    resetView();
    while (screen === 'play' && queue.length) advance(1000 / 60);
    queue = null;
  },
};
