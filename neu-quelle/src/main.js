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
import { LEVELS } from './data/levels.js';
import { WEAPONS } from './data/weapons.js';
import { HEROES } from './data/heroes.js';
import { fairKit, winners } from './game/modes.js';
import { addRivals } from './game/rival.js';
import { Room, cleanCode, cleanMember } from './net/room.js';
import { report, takeReport, snapshot, apply as applyPicture, guestStep } from './net/sync.js';
import { TitleScene } from './ui/title.js';

const $ = (id) => document.getElementById(id);
const save = load();
const render = new Renderer($('screen'));
let mode = 'menu'; // menu, loading, play, pause, result
let world = null; let me = null; let run = null; let clockAt = 0; let rest = 0; let job = null;
let net = null; // in a shared round: {host, slot, inputs, bag, heard, pressed}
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
  setMuted((mode === 'pause' && !net) || document.hidden);
}
const app = {
  save, apply,
  preview: (c, id) => scene.preview(c, id),
  start(id = save.level) {
    net = null;
    world = new World(id, (Date.now() % 100000) + 1, 1, save.settings.ease);
    const kit = { guns: save.guns, melee: save.melee, ups: save.ups, name: save.name || HEROES[save.hero].name };
    me = world.addPlayer(save.hero, world.level.versus ? fairKit(kit) : kit);
    if (world.level.versus) addRivals(world, save.settings.ease);
    app.load();
  },
  load() {
    run = new Run(save, world, me.hero.id, me);
    setMode('loading'); menus.show('loading');
    job = render.prepare(world, [...new Set(world.players.map((p) => p.hero.id))]);
    // Let the bar appear before the painting starts.
    setTimeout(paint, 60);
  },
  ease(name) { save.settings.ease = name; store(save); if (world && !net) world.setEase(name); },
  // Playing together
  canShare: typeof RTCPeerConnection === 'function',
  get room() { return room; },
  get shared() { return !!net; },
  cleanCode,
  me: () => ({ hero: save.hero, guns: save.guns, melee: save.melee, ups: save.ups, name: save.name, key: deviceKey() }),
  open() { menus.show('multi', { wait: 'Raum wird geöffnet …' }); room.host(app.me()); },
  join(code) { menus.show('multi', { wait: `Suche Raum ${code} …` }); room.join(code, app.me()); },
  leave() { room.close(); },
  chosen() { if (room.role) room.setMe(app.me()); },
  go() { shared(room.start((Date.now() % 100000) + 1, app.extra ?? save.level, save.settings.ease), 0); },
  toRoom() { net = null; world = null; setMode('menu'); if (room.role) menus.show('lobby'); else menus.show('multi'); setMusic('menu'); },
  resume() { setMode('play'); menus.show(null); clockAt = performance.now(); },
  restart() { run?.flush(); app.start(world?.level.id); },
  quit() { run?.flush(); if (net) { net = null; room.close(); } world = null; setMode('menu'); menus.show('title'); setMusic('menu'); },
};
const menus = new Menus($('menu'), app);

/** The same device keeps its place when the line breaks. */
function deviceKey() { try { let k = sessionStorage.getItem('wurst-platz'); if (!k) sessionStorage.setItem('wurst-platz', k = Math.random().toString(36).slice(2, 14)); return k; } catch { return (deviceKey.k ??= Math.random().toString(36).slice(2, 14)); } }
const inRoom = () => mode === 'menu' && ['multi', 'lobby'].includes(menus.name);
const room = new Room({
  change() { if (inRoom() && room.open) menus.show('lobby'); },
  start(m) { if (net && world?.seed0 === m.seed) { toast('Wieder verbunden'); return; } shared(m, room.slot); },
  data(slot, m) {
    if (!net || !world) return;
    if (net.host && m.t === 'i') { const act = takeReport(world, world.players[slot], m); if (act) { net.inputs[slot] = act; net.ready[slot] = true; } } else if (!net.host && m.t === 's' && mode !== 'loading' && !world.done) { net.silent = 0; net.heard.push(...applyPicture(world, net.slot, m)); }
  },
  lost(slot) {
    if (!net) return;
    if (!net.host) { toast('Verbindung weg. Ich versuche es noch mal.', true); return; }
    const p = world.players[slot]; p.away = p.dead = true; net.inputs[slot] = {}; toast(`${p.name} ist weg`, true);
  },
  back(slot, line) { const p = world?.players[slot]; if (!p) return; line.send(room.running); p.away = false; p.dead = true; p.wait = 1; toast(`${p.name} ist wieder da`); },
  close(why) { const was = net; net = null; if (was) { run?.flush(); if (mode === 'result') return; world = null; setMode('menu'); setMusic('menu'); } menus.show('multi', { error: why }); },
});
/** Everybody builds the same level from the host's message. */
function shared(m, slot) {
  const crew = (Array.isArray(m.crew) ? m.crew : []).slice(0, 4).map(cleanMember);
  world = new World(LEVELS[m.level] ? m.level : '1-1', m.seed, crew.length, m.ease); world.seed0 = m.seed; world.guest = slot > 0;
  crew.forEach((c, i) => world.addPlayer(c.hero, world.level.versus ? fairKit(c) : c, i));
  if (world.level.versus && crew.length === 1) addRivals(world, m.ease);
  me = world.players[slot];
  net = { host: slot === 0, slot, inputs: crew.map(() => ({})), ready: [], bag: [], heard: [], pressed: {}, silent: 0 };
  app.load();
}
function sharedTick(act) {
  if (net.host) {
    net.inputs[0] = act; world.step(net.inputs); net.bag.push(...world.events);
    if (world.tick % 3 === 0 || world.done) { for (let i = 1; i < world.players.length; i++) if (!world.players[i].away) room.send(i, snapshot(world, i, net.bag)); net.bag = []; }
    return;
  }
  guestStep(world, net.slot, act);
  // Short taps must survive although only every second tick is sent.
  for (const k of ['jump', 'melee', 'special']) if (act[k]) net.pressed[k] = true;
  if (net.odd = !net.odd) { room.say({ t: 'i', ...report(me, { ...act, ...net.pressed }) }); net.pressed = {}; }
  world.events.push(...net.heard); net.heard = [];
  if (++net.silent === 180) toast('Warte auf den Gastgeber', true);
}

function paint() {
  if (mode !== 'loading') return;
  const until = performance.now() + 40;
  let part;
  do { part = job.next(); if (part.done) break; menus.fill.style.width = `${part.value * 100}%`; } while (performance.now() < until);
  if (!part.done) { setTimeout(paint, 0); return; }
  input.bind(...hud.build(world, me));
  menus.show(null); setMode('play'); setMusic(tune()); clockAt = performance.now(); rest = 0;
  hud.card(world.level.name, world.level.world);
  if (innerHeight > innerWidth && input.touchMode) pause();
}
function pause() { if (mode !== 'play') return; run.flush(); setMode('pause'); menus.show('pause'); }

const SHOUT = { sausage: ['Hab ich gewonnen?', 'Senf drauf!', 'Ich bin Vegetarier.'], bruce: ['Sitzt die Frisur?', 'Nächster!', 'Das war erst das Aufwärmen.'], bob: ['Bus?', 'Bob mag das.', 'Aua. Für die anderen.'], manni: ['Frisch vom Metzger!', 'HACK!', 'Riecht nach Sieg.'], nick: ['Lieferung!', 'Al dente, Baby!', 'Trinkgeld?'], schraube: ['Rein theoretisch: ja.', 'Notiert.', 'Faszinierend. Tot.'], nebel: ['Der Wind weiß es.', 'Wer war das? Ich.', 'Hm.'], kalle: ['HAHA! Warte, was?', 'Gruppenkuscheln!', 'Noch ein Kaffee?'], uschi: ['Durch.', 'Vorsicht, heiß!', 'Abwasch erledigt.'] };

function react(e) {
  if (Math.hypot(e.x - me.x, e.y - me.y) < 720 || !e.x) play(e.type, e);
  if (e.type === 'chest') { toast(`${WEAPONS[e.weapon].name}: ${WEAPONS[e.weapon].cls}`); if (e.secret) toast('Versteck gefunden!'); run.flush(); }
  if (e.type === 'check') { toast('Speicherpunkt'); if (!run.flush()) toast('Dein Browser erlaubt kein Speichern.', true); }
  if (e.type === 'bossintro') { hud.card(world.boss.def.name, world.boss.def.title); setMusic(world.boss.def.tofu ? 'finale' : 'boss'); }
  if (e.type === 'bossreset') setMusic(tune());
  if (e.type === 'goal') { setMusic('win'); play('win'); }
  if (e.type === 'bossdead') { setMusic('win'); play('win'); hud.card(e.tofu ? 'Tofu ist gar!' : e.worm ? 'Wurmfrei!' : e.meat ? 'Mit alles!' : e.steel ? 'Schrottreif!' : 'Gemüse geputzt!', world.boss.def.end); }
  if (e.type === 'gun' && e.who === me.slot) toast(`${WEAPONS[e.weapon].name}: ${WEAPONS[e.weapon].cls}`);
  if (e.type === 'frag') { const [by, who] = [world.players[e.by]?.name, world.players[e.who].name]; toast(by ? `${by} legt ${who} um` : `${who} war es selbst`, e.who === me.slot); }
  if (e.type === 'double') hud.card('Letzte 30 Sekunden!', 'Alles zählt doppelt.');
  if (e.type === 'timeup') { const best = winners(world); const mine = best.includes(me); setMusic('win'); play('win'); if (world.level.versus) hud.card(best.length > 1 ? 'Unentschieden!' : mine ? 'Gewonnen!' : `${best[0].name} gewinnt!`, mine ? 'Bitte einmal feucht durchwischen.' : 'Du warst heute die Beilage.'); else hud.card('Feierabend!', 'Der Zettel wird zusammengerechnet.'); }
  if (e.type === 'wave') { hud.card(`Welle ${e.n}`, WAVES[(e.n - 1) % WAVES.length]); play('gate'); }
  if (e.type === 'death' && !net && !world.level.mode && !world.level.survival && world.deaths === 3 && save.settings.ease !== 'leicht') toast('Zu schwer? In der Pause kannst du es leichter stellen.');
  if (e.type === 'gate' && !world.level.survival && world.arenas.some((a) => a.state === 'fight' && a.wave === 0 && Math.abs(a.from - e.x) < 5)) hud.card('Hinterhalt!', 'Niemand geht, bevor aufgegessen ist.');
  if (e.type === 'kill' && world.combo > 0 && world.combo % 7 === 0) { const lines = SHOUT[me.hero.id]; render.fx.text(me.x, me.y - 76, lines[world.combo / 7 % lines.length], '#fff6e0', 13, 90); play('hello', { hero: me.hero.id }); }
}

const WAVES = ['Das Gemüse hat Feierabend. Du nicht.', 'Jetzt mit Beilage.', 'Nachschlag!', 'Die Küche ist sauer.', 'Der Koch kommt persönlich.', 'Alles muss raus.', 'Wer hat die bestellt?', 'Zweite Portion.', 'Es wird voll am Tresen.', 'Reste von gestern. Sehr wütend.'];
const tune = () => ({ dusk: 'swamp', night: 'swamp', storm: 'storm', mine: 'mine', siege: 'siege', factory: 'factory', frost: 'frost', furnace: 'furnace', toxic: 'swamp', core: 'factory', street: 'undead', market: 'undead', metro: 'rail', grave: 'undead', roofs: 'rail', dunes: 'desert', yard: 'road', canyon: 'desert', pyramid: 'desert', dome: 'road', front: 'war', fleet: 'sky', tank: 'factory', bastion: 'war', kitchen: 'siege' })[world.level.theme] ?? 'jungle';
function tick() {
  const [sx, sy] = shoulderOf(me);
  const box = render.screen.clientWidth / render.vw;
  const act = mode === 'play' ? input.read([(sx - render.cam.x) * box, (sy - render.cam.y) * box]) : {};
  if (net) sharedTick(act); else world.step([act]);
  for (const e of world.events) react(e);
  render.events(world);
  render.step(world, me);
  if (world.tick % 30 === 0 && !world.bossDown && !world.outro) {
    const fight = world.foes.some((f) => f.seen && Math.abs(f.x - me.x) < 420) || world.arenas.some((a) => a.state === 'fight') || world.level.id === 'rush' || !!world.level.mode;
    setHeat(fight ? 1 : 0);
    if (world.level.survival) setMusic(world.arenas[0].wave % 5 === 0 && world.arenas[0].wave ? 'boss' : tune()); else if (!world.boss?.awake) setMusic(render.gloom > 0.4 && world.level.theme !== 'mine' ? 'cave' : tune());
  }
  if (world.done) { if (net) room.finish(); const r = run.finish(); setMode('result'); menus.show('result', r); if (r.news.length) play('feat'); if (!run.stored) toast('Dein Browser erlaubt kein Speichern.', true); setMusic('menu'); }
}
function frame(now) {
  requestAnimationFrame(frame);
  render.resize();
  const live = () => mode === 'play' || (mode === 'pause' && net);
  if (live()) {
    rest = Math.min(rest + Math.min(100, now - clockAt), 100); clockAt = now;
    // A display with exactly 60 pictures per second must not skip or double steps.
    while (rest > 15.5 && live()) { rest = Math.max(0, rest - 1000 / 60); tick(); }
    if (live()) { render.draw(world, me); hud.update(input.touchMode); }
  } else if (mode === 'pause') { if (render.stale) { render.draw(world, me); render.stale = false; } } else if (mode !== 'loading') scene.draw(now, save.hero);
}

// The page itself must never zoom or scroll, whatever the fingers do.
for (const type of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(type, (e) => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || mode === 'play' || !e.target.closest('.body, .info, .col, .split, input')) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', (e) => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); run?.flush(); } setMuted(document.hidden || (mode === 'pause' && !net)); });
addEventListener('pagehide', () => { run?.flush(); store(save); });
addEventListener('blur', () => pause());
addEventListener('resize', () => { render.stale = true; if (mode === 'play' && innerHeight > innerWidth && input.touchMode) pause(); });
for (const type of ['pointerdown', 'pointerup', 'keydown', 'touchend']) addEventListener(type, unlock, { capture: true, passive: true });

document.body.classList.toggle('touch', input.touchMode);
apply(); setMusic('menu');
document.fonts?.load('20px "Bowlby One"');
scene.make();
const invited = cleanCode(new URLSearchParams(location.search).get('raum') ?? '');
if (invited.length === 4 && app.canShare) menus.show('multi', { code: invited }); else menus.show('title'); requestAnimationFrame(frame);
if (location.hash === '#pruefen') window.spiel = { get net() { return net; }, get room() { return room; }, get world() { return world; }, get me() { return me; }, get mode() { return mode; }, get run() { return run; }, render, save, input, menus, app, tick, audioState };

/** Phones like to keep an old copy, above all behind a home screen icon. In the main menu the game looks for a newer one. */
async function refresh() {
  if (location.protocol !== 'https:' || mode !== 'menu' || menus.name !== 'title') return;
  try {
    const answer = await fetch(`version.txt?${Date.now()}`, { cache: 'no-store' });
    const now = (await answer.text()).trim(); const mine = document.querySelector('meta[name=version]').content;
    if (!answer.ok || !/^[0-9a-f]{10}$/.test(now) || now === mine || sessionStorage.getItem('wurst-neu') === now || menus.name !== 'title') return;
    sessionStorage.setItem('wurst-neu', now); location.replace(`${location.pathname}?v=${now}`);
  } catch { /* offline: play what is here */ }
}
refresh(); document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
