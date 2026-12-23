import { World } from './game/world.js';
import { Grid, T } from './game/grid.js';
import { Renderer } from './ui/render.js';
import { Menus } from './ui/menus.js';
import { Hud } from './ui/hud.js';
import { Input } from './core/input.js';
import { el } from './ui/dom.js';
import { load, store, Run } from './core/save.js';
import { unlock, play, setMusic, setHeat, setVolume, setMuted, audioState } from './core/audio.js';
import { shoulderOf } from './game/hold.js';
import { WEAPONS } from './data/weapons.js';
import { TitleScene } from './ui/title.js';

const $ = (id) => document.getElementById(id);
const save = load();
const render = new Renderer($('screen'));
let mode = 'menu'; // menu, loading, play, pause, result
let world = null; let me = null; let run = null; let clockAt = 0; let rest = 0; let job = null;
const scene = new TitleScene(render, Grid, T);

const apply = () => { render.shakeOn = save.settings.shake; document.documentElement.style.setProperty('--k', save.settings.buttons); setVolume(save.settings.music, save.settings.sound); };
const toast = (text, warn) => { const t = el('div', { class: `toast ${warn ? 'warn' : ''}` }, text); $('toasts').append(t); while ($('toasts').children.length > 3) $('toasts').firstChild.remove(); setTimeout(() => t.remove(), 3500); };
const input = new Input($('screen'), $('pad'), () => pause());
const hud = new Hud($('hud'), $('pad'), () => pause());

function setMode(next) {
  mode = next;
  const playing = mode === 'play';
  input.active = playing; input.clear();
  document.body.classList.toggle('playing', playing || mode === 'pause');
  $('hud').hidden = $('pad').hidden = !playing;
  if (playing) document.activeElement?.blur?.();
  setMuted(mode === 'pause' || document.hidden);
}
const app = {
  save, apply,
  preview: (c) => scene.preview(c),
  start() {
    world = new World('1-1', (Date.now() % 100000) + 1);
    me = world.addPlayer(save.hero, { guns: save.guns, melee: save.melee, ups: save.ups });
    run = new Run(save, world, save.hero);
    setMode('loading'); menus.show('loading');
    job = render.prepare(world, [save.hero]);
    // Let the bar appear before the painting starts.
    setTimeout(paint, 60);
  },
  resume() { setMode('play'); menus.show(null); clockAt = performance.now(); },
  restart() { run?.flush(); app.start(); },
  quit() { run?.flush(); world = null; setMode('menu'); menus.show('title'); setMusic('menu'); },
};
const menus = new Menus($('menu'), app);

function paint() {
  if (mode !== 'loading') return;
  const until = performance.now() + 40;
  let part;
  do { part = job.next(); if (part.done) break; menus.fill.style.width = `${part.value * 100}%`; } while (performance.now() < until);
  if (!part.done) { setTimeout(paint, 0); return; }
  input.bind(...hud.build(world, me));
  menus.show(null); setMode('play'); setMusic('jungle'); clockAt = performance.now(); rest = 0;
  hud.card(world.level.name, world.level.world);
  if (innerHeight > innerWidth && input.touchMode) pause();
}
function pause() { if (mode !== 'play') return; run.flush(); setMode('pause'); menus.show('pause'); }

const SHOUT = { sausage: ['Hab ich gewonnen?', 'Senf drauf!', 'Ich bin Vegetarier.'], bruce: ['Sitzt die Frisur?', 'Nächster!', 'Das war erst das Aufwärmen.'], bob: ['Bus?', 'Bob mag das.', 'Aua. Für die anderen.'], manni: ['Frisch vom Metzger!', 'HACK!', 'Riecht nach Sieg.'], nick: ['Lieferung!', 'Al dente, Baby!', 'Trinkgeld?'], schraube: ['Rein theoretisch: ja.', 'Notiert.', 'Faszinierend. Tot.'], nebel: ['Der Wind weiß es.', 'Wer war das? Ich.', 'Hm.'], kalle: ['HAHA! Warte, was?', 'Gruppenkuscheln!', 'Noch ein Kaffee?'], uschi: ['Durch.', 'Vorsicht, heiß!', 'Abwasch erledigt.'] };

function react(e) {
  play(e.type, e);
  if (e.type === 'chest') { toast(`${WEAPONS[e.weapon].name}: ${WEAPONS[e.weapon].cls}`); if (e.secret) toast('Versteck gefunden!'); run.flush(); }
  if (e.type === 'check') { toast('Speicherpunkt'); if (!run.flush()) toast('Dein Browser erlaubt kein Speichern.', true); }
  if (e.type === 'bossintro') { hud.card(world.boss.def.name, world.boss.def.title); setMusic('boss'); }
  if (e.type === 'bossreset') setMusic('jungle');
  if (e.type === 'bossdead') { setMusic('win'); play('win'); hud.card('Gemüse geputzt!', 'Der Brokkolossus ist Suppe.'); }
  if (e.type === 'gate' && world.arenas.some((a) => a.state === 'fight' && a.wave === 0)) hud.card('Hinterhalt!', 'Niemand geht, bevor aufgegessen ist.');
  if (e.type === 'kill' && world.combo > 0 && world.combo % 7 === 0) { const lines = SHOUT[me.hero.id]; render.fx.text(me.x, me.y - 76, lines[world.combo / 7 % lines.length], '#fff6e0', 13, 90); play('hello', { hero: me.hero.id }); }
}

function tick() {
  const [sx, sy] = shoulderOf(me);
  const box = render.screen.clientWidth / render.vw;
  const act = input.read([(sx - render.cam.x) * box, (sy - render.cam.y) * box]);
  world.step([act]);
  for (const e of world.events) react(e);
  render.events(world);
  render.step(world, me);
  if (world.tick % 30 === 0 && !world.bossDown) {
    const fight = world.foes.some((f) => f.seen && Math.abs(f.x - me.x) < 420) || world.arenas.some((a) => a.state === 'fight');
    setHeat(fight ? 1 : 0);
    if (!world.boss.awake) setMusic(render.gloom > 0.4 ? 'cave' : 'jungle');
  }
  if (world.done) { const r = run.finish(); setMode('result'); menus.show('result', r); if (r.news.length) play('feat'); if (!run.stored) toast('Dein Browser erlaubt kein Speichern.', true); setMusic('menu'); }
}
function frame(now) {
  requestAnimationFrame(frame);
  render.resize();
  if (mode === 'play') {
    rest = Math.min(rest + Math.min(100, now - clockAt), 100); clockAt = now;
    // A display with exactly 60 pictures per second must not skip or double steps.
    while (rest > 15.5 && mode === 'play') { rest = Math.max(0, rest - 1000 / 60); tick(); }
    if (mode === 'play') { render.draw(world, me); hud.update(input.touchMode); }
  } else if (mode === 'pause') { if (render.stale) { render.draw(world, me); render.stale = false; } } else if (mode !== 'loading') scene.draw(now, save.hero);
}

// The page itself must never zoom or scroll, whatever the fingers do.
for (const type of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || mode === 'play' || !e.target.closest('.body, .info, .col, .split, input')) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', (e) => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); run?.flush(); } setMuted(document.hidden || mode === 'pause'); });
addEventListener('pagehide', () => { run?.flush(); store(save); });
addEventListener('blur', () => pause());
addEventListener('resize', () => { render.stale = true; if (mode === 'play' && innerHeight > innerWidth && input.touchMode) pause(); });
for (const type of ['pointerdown', 'pointerup', 'keydown', 'touchend']) addEventListener(type, unlock, { capture: true, passive: true });

document.body.classList.toggle('touch', input.touchMode);
apply(); setMusic('menu');
document.fonts?.load('20px "Bowlby One"');
scene.make(); menus.show('title'); requestAnimationFrame(frame);
if (location.hash === '#pruefen') window.spiel = { get world() { return world; }, get me() { return me; }, get mode() { return mode; }, get run() { return run; }, render, save, input, menus, app, tick, audioState };
