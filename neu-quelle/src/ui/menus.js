import { el, picture, trim, bar, nr, clock } from './dom.js';
import { HEROES, HERO_IDS } from '../data/heroes.js';
import { WEAPONS, GUNS, MELEE, TOSS, UPGRADES, UPGRADE_PRICE, upgradesFor, tuned } from '../data/weapons.js';
import { LEVEL_LIST, levelOpen } from '../data/levels.js';
import { EASE } from '../data/ease.js';
import { FEATS } from '../data/feats.js';
import { isOpen, statOf, totalScore, levelOf, levelStart, buyUpgrade, store, wipe } from '../core/save.js';
import { heroFrame, ANIMS } from '../art/heroes.js';
import { weaponSprite } from '../art/weapons.js';
import { prop } from '../art/props.js';
import { bossPart, enemyFrame } from '../art/enemies.js';
import { DUELS } from '../data/modes.js';
import { spot, paintMap, WIDE, HIGH } from './map.js';
import { play, setVolume } from '../core/audio.js';

export class Menus {
  /** app: see main.js */
  constructor(root, app) {
    this.root = root; this.app = app; this.timers = [];
    addEventListener('keydown', (e) => this.keys(e));
    root.addEventListener('click', (e) => { if (e.target.closest('button')) play('click'); });
  }
  show(name, data) {
    this.timers.forEach(clearInterval); this.timers = []; this.stop?.(); this.stop = null;
    this.name = name; this.data = data;
    this.root.replaceChildren(...(name ? [this[name](data)] : []));
    if (name && matchMedia('(hover: hover)').matches) this.root.querySelector('[data-first]')?.focus({ preventScroll: true });
  }
  redraw() { const at = this.root.querySelector('.body, .split > *')?.scrollTop; this.show(this.name, this.data); const b = this.root.querySelector('.body, .split > *'); if (b && at) b.scrollTop = at; }

  /** Arrow keys walk to the nearest button in that direction. */
  keys(e) {
    if (!this.name || e.defaultPrevented) return;
    if (e.code === 'Escape') { if (this.name === 'pause') this.app.resume(); else this.root.querySelector('[data-back]')?.click(); return; }
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code];
    if (!dir || /INPUT/.test(document.activeElement?.tagName)) return;
    e.preventDefault();
    const all = [...this.root.querySelectorAll('button:not([disabled]), input')];
    const now = all.includes(document.activeElement) ? document.activeElement.getBoundingClientRect() : null;
    if (!now) { all[0]?.focus(); return; }
    let best = null; let least = 1e9;
    for (const b of all) { const r = b.getBoundingClientRect(); const dx = r.left + r.width / 2 - now.left - now.width / 2; const dy = r.top + r.height / 2 - now.top - now.height / 2; const along = dx * dir[0] + dy * dir[1]; if (along < 4) continue; const cost = along + Math.abs(dx * dir[1] + dy * dir[0]) * 2.4; if (cost < least) { least = cost; best = b; } }
    if (best) { best.focus(); play('move'); }
  }
  head(title, back = 'title') {
    return el('div', { class: 'head' }, el('button', { class: 'btn small', 'data-back': true, onclick: () => this.show(back) }, 'Zurück'), el('h2', {}, title), el('div', { class: 'gap' }), this.coin());
  }
  coin() { const c = picture(prop('scrap', 0)); c.style.height = '26px'; return el('span', { class: 'coin' }, c, el('span', { 'aria-label': 'Schrott' }, nr(this.app.save.scrap))); }
  /** A hero that moves. */
  live(id, anim = 'idle', arms = true) {
    const c = picture({ width: 84 * 3, height: 82 * 3 }, HEROES[id].name); const q = c.getContext('2d'); let i = 0;
    const paint = () => { q.clearRect(0, 0, c.width, c.height); q.drawImage(heroFrame(id, anim, i, arms, 3), -14 * 3, -7 * 3); };
    paint(); this.timers.push(setInterval(() => { i = (i + 1) % ANIMS[anim]; paint(); }, anim === 'idle' ? 130 : 95));
    return c;
  }
  need(item) { const u = item.unlock; const have = Math.min(u.goal, statOf(this.app.save, u.stat)); return el('div', { class: 'need' }, el('b', {}, 'Noch gesperrt'), el('span', {}, u.text), u.goal > 1 ? el('div', { class: 'row' }, bar(have / u.goal), el('span', {}, `${nr(have)} von ${nr(u.goal)}`)) : null); }

  title() {
    const s = this.app.save; const lv = levelOf(s.xp); const from = levelStart(lv); const to = levelStart(lv + 1);
    const go = (name, page, cls = '') => el('button', { class: `btn ${cls}`, 'data-first': cls === 'hot', onclick: () => this.show(page) }, name);
    return el('div', { class: 'page clear' }, el('div', { class: 'title' },
      el('h1', { class: 'logo' }, 'Bruce, Bob', el('em', {}, '& Sausage')),
      el('div', { class: 'items' }, go('Kampagne', 'campaign', 'hot'), go('Spielarten', 'modes', 'hot2'), this.app.canShare ? go('Zu viert spielen', 'multi', 'hot2') : null, go('Charaktere', 'heroes'), go('Waffenarsenal', 'arsenal'), go('Bestwerte', 'records'), go('Erfolge', 'feats'), go('Einstellungen', 'settings')),
      el('button', { class: 'me', 'aria-label': 'Dein Profil', onclick: () => this.show('profile') }, el('span', { class: 'lv' }, lv), el('span', {}, s.name || 'Namenlose Legende'), el('div', { style: 'width:120px;display:flex' }, bar((s.xp - from) / (to - from))), this.coin(), el('span', { class: 'more' }, 'Profil ›'))));
  }

  /** Three buttons for the difficulty. */
  hardness() {
    const now = this.app.save.settings.ease;
    return el('div', { class: 'row', style: 'gap:8px' }, Object.entries(EASE).map(([id, e]) => el('button', { class: `btn small ${id === now ? 'hot' : ''}`, 'aria-pressed': String(id === now), onclick: () => { this.app.ease(id); this.redraw(); } }, e.name)));
  }
  /** Only one world open: just a word. Otherwise a button that goes on to the next one. */
  worlds(shared) {
    const s = this.app.save; if (!shared) return el('button', { class: 'btn small', onclick: () => this.show('map') }, 'Weltkarte'); const open = [...new Set(LEVEL_LIST.filter((l) => levelOpen(s, l.id)).map((l) => l.id[0]))];
    if (open.length < 2) return el('b', {}, 'Level');
    return el('button', { class: 'btn small', 'aria-label': `Welt ${s.level[0]}, zur nächsten wechseln`, onclick: () => { const to = open[(open.indexOf(s.level[0]) + 1) % open.length]; s.level = LEVEL_LIST.find((l) => l.id[0] === to).id; this.app.extra = null; store(s); this.redraw(); } }, `Welt ${s.level[0]} ›`);
  }
  /** One button per level. */
  levels(shared) {
    const s = this.app.save; const { app } = this; const extra = (shared && app.extra) || null;
    return el('div', { class: shared ? 'row' : 'row levels', style: `gap:6px;${shared ? 'flex-wrap:wrap' : ''}` }, this.worlds(shared), LEVEL_LIST.filter((l) => l.id[0] === s.level[0]).map((l) => el('button', { class: `btn small num ${l.id === s.level && !extra ? 'hot' : ''}`, disabled: !levelOpen(s, l.id), 'aria-pressed': String(l.id === s.level && !extra), 'aria-label': `Level ${l.id.slice(2)}${levelOpen(s, l.id) ? '' : ' gesperrt'}`, title: levelOpen(s, l.id) ? l.name : 'Schaffe erst das Level davor', onclick: () => { app.extra = null; s.level = l.id; store(s); this.redraw(); } }, l.id.slice(2))));
  }
  /** In a room: one button walks through the modes, and next to it is what there is to choose. */
  games() {
    const { app } = this; const now = app.extra; const list = [[null, 'Kampagne'], [app.place ?? DUELS[0].id, 'Battle Arena'], ['jagd', 'High Score Challenge'], ['horde', 'Überleben'], ['rush', 'Boss-Rennen']];
    const at = Math.max(0, list.findIndex(([id]) => (id ?? null) === (now ?? null)));
    return [el('button', { class: 'btn small', 'aria-label': `Spielart: ${list[at][1]}, zur nächsten wechseln`, onclick: () => { app.extra = list[(at + 1) % list.length][0]; this.redraw(); } }, `${list[at][1]} ›`), at === 0 ? this.levels(true) : at === 1 ? this.places() : null];
  }
  campaign() {
    const s = this.app.save; const id = levelOpen(s, s.level) ? s.level : '1-1'; const level = LEVEL_LIST.find((l) => l.id === id); const best = s.best[id];
    const shot = el('canvas', { class: 'pix', width: 640, height: 360, 'aria-hidden': 'true' }); this.app.preview(shot, id);
    const found = s.stats.secretIds.filter((x) => x.startsWith(`${id}#`)).length;
    const kit = (pic, name, sub, page) => el('button', { class: 'kit', onclick: () => this.show(page, { back: 'campaign' }) }, pic, el('span', {}, el('b', {}, name), el('small', {}, sub)), el('small', {}, 'ändern'));
    return el('div', { class: 'page' }, this.head('Kampagne'), el('div', { class: 'body', style: 'overflow:hidden' }, el('div', { class: 'level' },
      el('div', { class: 'shot' }, shot, el('h3', {}, el('small', {}, level.world), level.name)),
      el('div', { class: 'col' }, this.levels(), this.hardness(),
        el('div', {}, `${best ? `Bestwert ${nr(best.score)}, Zeit ${clock(best.time)}` : 'Noch nicht geschafft'}, Verstecke ${found} von 3`),
        kit(picture(trim(heroFrame(s.hero, 'idle', 0, true, 2), 0.62)), HEROES[s.hero].name, HEROES[s.hero].special, 'heroes'),
        kit(picture(trim(weaponSprite(s.guns[0], 2))), s.guns.map((id) => WEAPONS[id].name).join(' + '), `${WEAPONS[s.melee].name}, ${WEAPONS[s.toss].name}`, 'arsenal'),
        el('button', { class: 'btn hot', style: 'min-height:58px;font-size:23px', 'data-first': true, onclick: () => this.app.start() }, 'Los geht’s')))));
  }

  /** All worlds and levels at a glance. Tapping a level leads to its page. */
  map(data = {}) {
    const s = this.app.save; const open = (id) => levelOpen(s, id); const done = LEVEL_LIST.filter((l) => s.best[l.id]).length;
    const at = open(s.level) ? s.level : '1-1'; const paper = el('canvas', { class: 'pix', width: WIDE, height: HIGH, 'aria-hidden': 'true' });
    const place = ([x, y]) => `left:${(x / WIDE) * 100}%;top:${(y / HIGH) * 100}%`;
    this.stop = paintMap(paper, this.app.preview, open, this.pictures ??= []);
    const pick = (l) => el('button', { class: `spot ${s.best[l.id] ? 'done' : ''} ${l.id === at ? 'on' : ''} ${l.id.endsWith('5') ? 'boss' : ''}`, style: place(spot(l.id)), disabled: !open(l.id), 'data-first': l.id === at, title: open(l.id) ? l.name : 'Schaffe erst das Level davor', 'aria-label': `Level ${l.id}, ${open(l.id) ? `${l.name}${s.best[l.id] ? ', geschafft' : ''}` : 'gesperrt'}`, onclick: () => { s.level = l.id; store(s); this.show('campaign'); } }, l.id.slice(2));
    const names = [1, 2, 3, 4, 5].map((n) => { const [w, name] = LEVEL_LIST.find((l) => l.id === `${n}-1`).world.split(': '); const free = open(`${n}-1`); return el('div', { class: `land ${free ? '' : 'shut'}`, style: `left:${(n - 1) * 20}%` }, el('small', {}, w), el('b', {}, name), free ? null : el('small', {}, `Gesperrt bis ${n - 1}-5`)); });
    const [x, y] = spot(at); const hero = picture(trim(heroFrame(s.hero, 'idle', 0, true, 2))); hero.classList.add('pin'); hero.setAttribute('style', place([x, y - 20]));
    return el('div', { class: 'page' }, this.head(`Weltkarte: ${done} von ${LEVEL_LIST.length} geschafft`, data?.back ?? 'campaign'), el('div', { class: 'map' }, paper, names, LEVEL_LIST.map(pick), hero));
  }
  /** Who you are and what you have done so far. */
  profile() {
    const s = this.app.save; const lv = levelOf(s.xp); const from = levelStart(lv); const to = levelStart(lv + 1); const all = [...GUNS, ...MELEE, ...TOSS];
    const have = (list, table) => list.filter((id) => isOpen(s, table[id])).length; const min = Math.floor(s.stats.time / 3600);
    const share = (name, n, of, page) => el('button', { class: 'share', 'aria-label': `${name}: ${n} von ${of}`, onclick: () => this.show(page, { back: 'profile' }) }, el('b', {}, name), bar(n / of), el('span', {}, `${nr(n)} von ${nr(of)}`));
    const fact = (name, v) => el('div', { class: 'fact' }, el('b', { class: 'big' }, v), el('small', {}, name));
    return el('div', { class: 'page' }, this.head('Dein Profil'), el('div', { class: 'split prof' }, el('div', { class: 'stage' }, this.live(s.hero)), el('div', { class: 'info' },
      el('h3', {}, s.name || 'Namenlose Legende'), el('div', { class: 'row' }, el('span', { class: 'lv' }, lv), bar((s.xp - from) / (to - from)), el('span', {}, `noch ${nr(to - s.xp)} Erfahrung bis Stufe ${lv + 1}`)),
      el('div', { class: 'facts' }, fact('Gesamtpunktzahl', nr(totalScore(s))), fact('Spielzeit', min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${min % 60} min`), fact('Gegner besiegt', nr(s.stats.kills)), fact('Bosse besiegt', nr(s.stats.bosses)), fact('Höchste Kombo', nr(s.stats.combo)), fact('Level-Siege', nr(s.stats.wins)), fact('Gestorben', nr(s.stats.deaths)), fact('Schrott gesammelt', nr(s.stats.scrapTotal))),
      share('Level', LEVEL_LIST.filter((l) => s.best[l.id]).length, LEVEL_LIST.length, 'map'), share('Figuren', have(HERO_IDS, HEROES), HERO_IDS.length, 'heroes'), share('Waffen', have(all, WEAPONS), all.length, 'arsenal'), share('Erfolge', FEATS.filter((f) => statOf(s, f.stat) >= f.goal).length, FEATS.length, 'feats'),
      el('p', { class: 'note' }, 'Die Gesamtpunktzahl zählt deine Bestwerte aus allen Leveln und Spielarten zusammen. Alles wird nur auf diesem Gerät gespeichert.'), el('button', { class: 'btn small', onclick: () => this.show('settings') }, 'Namen ändern'))));
  }

  /** Everything besides the campaign, one card each. */
  modes() {
    const { best, stats } = this.app.save;
    const card = (page, name, text, note, pic) => el('button', { class: 'mode', 'aria-label': name, onclick: () => this.show(page) }, picture(trim(pic)), el('span', {}, el('b', { class: 'big' }, name), el('span', {}, text), el('small', {}, note)));
    return el('div', { class: 'page' }, this.head('Spielarten'), el('div', { class: 'body' }, el('div', { class: 'cards' },
      card('duel', 'Battle Arena', 'Jeder gegen jeden: zu viert im Raum oder gegen den Computer.', stats.duels ? `${stats.duelWins} von ${stats.duels} Runden gewonnen` : 'Noch keine Runde gespielt', heroFrame('bruce', 'special', 1, true, 2)),
      card('jagd', 'High Score Challenge', 'Drei Minuten, so viele Punkte wie möglich.', best.jagd ? `Bestwert: ${nr(best.jagd.score)} Punkte` : 'Noch kein Bestwert', prop('gold')),
      card('horde', 'Überleben', 'Wellen ohne Ende, nur ein Leben.', best.horde ? `Bestwert: Welle ${best.horde.wave}` : 'Noch kein Bestwert', enemyFrame('griller', 'attack', 0)),
      card('rush', 'Boss-Rennen', 'Acht Runden gegen die Uhr.', best.rush ? `Bestzeit: ${clock(best.rush.time)}` : 'Noch keine Bestzeit', bossPart('head', 1, 1, true)))));
  }
  /** Which arena: one button each. */
  places() {
    const { app } = this; const now = app.place ?? DUELS[0].id;
    return el('div', { class: 'row levels', style: 'gap:6px' }, el('b', {}, 'Arena'), DUELS.map((d, i) => el('button', { class: `btn small num ${d.id === now ? 'hot' : ''}`, title: d.name, 'aria-label': `Arena ${d.name}`, 'aria-pressed': String(d.id === now), onclick: () => { app.place = d.id; if (app.extra) app.extra = d.id; this.redraw(); } }, i + 1)));
  }
  duel() {
    const d = DUELS.find((x) => x.id === this.app.place) ?? DUELS[0];
    return this.extra(d.id, 'Battle Arena', d.text, d.name, ['Du gegen drei Computergegner, jeder gegen jeden. Wer zuerst zehn umlegt oder nach drei Minuten vorn liegt, gewinnt. Alle starten mit den gleichen Waffen, der Rest liegt herum.'], 'duel');
  }
  jagd() {
    const best = this.app.save.best.jagd;
    return this.extra('jagd', 'High Score Challenge', 'Drei Minuten. Alles zählt.', 'Punkte bis zum Umfallen', [best ? `Bestwert: ${nr(best.score)} Punkte, höchste Kombo ${best.combo}` : 'Kombos, Goldwürste und die letzten 30 Sekunden bringen am meisten.', el('br'), 'Normal zählt anderthalbfach, Schwer doppelt.']);
  }
  horde() {
    const best = this.app.save.best.horde;
    return this.extra('horde', 'Überleben', 'Wellen ohne Ende', 'Die Nacht der lebenden Beilagen', [best ? `Bestwert: Welle ${best.wave}, ${nr(best.score)} Punkte` : 'Halte durch, so lange du kannst. Du hast nur ein Leben.', el('br'), 'Nach jeder dritten Welle gibt es eine Waffe.']);
  }
  rush() {
    const best = this.app.save.best.rush;
    return this.extra('rush', 'Boss-Rennen', 'Acht Runden gegen die Uhr', 'Das Acht-Gänge-Menü', [best ? `Bestzeit: ${clock(best.time)}, ${nr(best.score)} Punkte` : 'Alle Bosse hintereinander. Wie schnell bist du?', el('br'), 'Zwischen den Runden gibt es Herzen und eine Waffe.']);
  }
  /** The page of a game mode outside the campaign. */
  extra(id, name, small, big, text, page = id) {
    const s = this.app.save;
    const shot = el('canvas', { class: 'pix', width: 640, height: 360, 'aria-hidden': 'true' }); this.app.preview(shot, id);
    const kit = (pic, name, sub, to) => el('button', { class: 'kit', onclick: () => this.show(to, { back: page }) }, pic, el('span', {}, el('b', {}, name), el('small', {}, sub)), el('small', {}, 'ändern'));
    return el('div', { class: 'page' }, this.head(name, 'modes'), el('div', { class: 'body', style: 'overflow:hidden' }, el('div', { class: 'level' },
      el('div', { class: 'shot' }, shot, el('h3', {}, el('small', {}, small), big)),
      el('div', { class: 'col' },
        el('div', {}, text), page === 'duel' ? this.places() : null, this.hardness(),
        kit(picture(trim(heroFrame(s.hero, 'idle', 0, true, 2), 0.62)), HEROES[s.hero].name, HEROES[s.hero].special, 'heroes'),
        page === 'duel' ? null : kit(picture(trim(weaponSprite(s.guns[0], 2))), s.guns.map((id) => WEAPONS[id].name).join(' + '), `${WEAPONS[s.melee].name}, ${WEAPONS[s.toss].name}`, 'arsenal'),
        el('button', { class: 'btn hot', style: 'min-height:58px;font-size:23px', 'data-first': true, onclick: () => this.app.start(id) }, 'Los geht’s')))));
  }

  multi(data = {}) {
    const input = el('input', { type: 'text', class: 'code', maxlength: 4, value: data.code ?? '', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Code des Raums', placeholder: 'ABCD', oninput: () => { input.value = this.app.cleanCode(input.value); join.disabled = input.value.length < 4; }, onkeydown: (e) => { if (e.key === 'Enter' && !join.disabled) join.click(); } });
    const join = el('button', { class: `btn ${data.code ? 'hot' : ''}`, disabled: (data.code ?? '').length < 4, onclick: () => { input.blur(); this.app.join(input.value); } }, 'Beitreten');
    return el('div', { class: 'page' }, this.head('Zu viert spielen'), el('div', { class: 'center' },
      data.error ? el('div', { class: 'toast warn', style: 'animation:none', role: 'alert' }, data.error) : null,
      data.wait ? el('div', { class: 'big', style: 'font-size:26px' }, data.wait) : el('div', { class: 'join' },
        el('div', { class: 'col' }, el('h3', {}, 'Raum öffnen'), el('p', {}, 'Du bekommst einen Code mit vier Buchstaben. Den gibst du deinen Freunden.'), el('button', { class: `btn ${data.code ? '' : 'hot'}`, 'data-first': true, onclick: () => this.app.open() }, 'Raum öffnen')),
        el('div', { class: 'col' }, el('h3', {}, 'Mitspielen'), el('p', {}, 'Tippe den Code ein, den du bekommen hast.'), el('div', { class: 'row' }, input, join)))));
  }
  lobby() {
    const { room, save: s } = this.app; const boss = room.role === 'host';
    const seats = [0, 1, 2, 3].map((i) => { const m = room.members[i]; return el('div', { class: `seat ${m ? '' : 'free'} ${i === room.slot && m ? 'you' : ''}` }, m ? this.live(m.hero, 'idle') : el('span', { class: 'big' }, '?'), el('b', {}, m ? m.name : 'Noch frei'), el('small', {}, m ? (i === 0 ? 'Gastgeber' : i === room.slot ? 'Du' : HEROES[m.hero].name) : '')); });
    const share = el('button', { class: 'btn small', onclick: async () => { const url = `${location.origin}${location.pathname}?raum=${room.code}`; try { if (navigator.share) await navigator.share({ title: 'Bruce, Bob & Sausage', text: `Komm in meinen Raum: ${room.code}`, url }); else { await navigator.clipboard.writeText(url); share.textContent = 'Link kopiert'; } } catch (e) { if (e.name !== 'AbortError') share.textContent = `Code: ${room.code}`; } } }, 'Einladung teilen');
    return el('div', { class: 'page' }, el('div', { class: 'head' }, el('button', { class: 'btn small', 'data-back': true, onclick: () => this.app.leave() }, 'Raum verlassen'), el('h2', {}, 'Raum'), el('span', { class: 'big roomcode' }, room.code), share, el('div', { class: 'gap' })),
      el('div', { class: 'seats' }, seats),
      el('div', { class: 'row', style: 'flex:none;flex-wrap:wrap' }, el('button', { class: 'btn small', onclick: () => this.show('heroes', { back: 'lobby' }) }, `Figur: ${HEROES[s.hero].name}`), el('button', { class: 'btn small', onclick: () => this.show('arsenal', { back: 'lobby' }) }, 'Waffen'), boss ? el('button', { class: 'btn small', 'aria-label': `Schwierigkeit: ${EASE[s.settings.ease].name}`, onclick: () => { const all = Object.keys(EASE); this.app.ease(all[(all.indexOf(s.settings.ease) + 1) % all.length]); this.redraw(); } }, EASE[s.settings.ease].name) : null, el('div', { style: 'flex:1' }), boss ? this.games() : null,
        boss ? el('button', { class: 'btn hot', 'data-first': true, onclick: () => this.app.go() }, room.members.length > 1 ? `Los geht’s zu ${['', '', 'zweit', 'dritt', 'viert'][room.members.length]}` : 'Allein losgehen') : el('b', {}, 'Der Gastgeber startet die Runde.')));
  }

  heroes(data = {}) {
    const s = this.app.save; const id = data.id ?? s.hero; const h = HEROES[id]; const open = isOpen(s, h);
    const stat = (name, v, c) => el('div', { class: 'stat' }, el('span', {}, name), bar(v, c));
    const look = (n) => this.show('heroes', { ...data, id: n });
    return el('div', { class: 'page' }, this.head('Charaktere', data.back ?? 'title'),
      el('div', { style: 'flex:1;min-height:0' }, el('div', { class: 'pick' }, el('div', { class: `stage ${open ? '' : 'lock'}` }, this.live(id, open && data.id === s.hero ? 'win' : 'idle')),
        el('div', { class: 'info' }, el('div', {}, el('h3', {}, h.name), el('div', { class: 'sub' }, h.title)), el('p', {}, h.about),
          el('div', { class: 'stats' }, stat('Leben', h.hp / 200, '#ff5a4a'), stat('Tempo', (h.speed - 1.8) / 3.2, '#6ad8ff'), stat('Sprung', (h.jump - 8.6) / 3.2, '#8fce3a'), stat('Nahkampf', h.melee / 2, '#ff8a2e')),
          el('div', { class: 'spec' }, el('b', {}, h.special), el('div', {}, h.specialText)), el('div', { class: 'own' }, picture(trim(weaponSprite(h.signature, 2))), el('span', {}, el('b', {}, WEAPONS[h.signature].name), isOpen(s, WEAPONS[h.signature]) ? ' ist immer dabei.' : `: ${WEAPONS[h.signature].unlock.text}`)), el('div', { class: 'pm' }, el('span', {}, h.plus), el('span', {}, h.minus)),
          open ? el('button', { class: 'btn hot', disabled: s.hero === id, onclick: () => { s.hero = id; store(s); this.app.chosen(); play('hello', { hero: id }); this.show('heroes', { ...data, id }); } }, s.hero === id ? 'Ausgewählt' : 'Auswählen') : this.need(h)))),
      el('div', { class: 'faces' }, HERO_IDS.map((n) => el('button', { class: `face ${n === id ? 'on' : ''} ${isOpen(s, HEROES[n]) ? '' : 'lock'}`, 'aria-label': HEROES[n].name, onclick: () => look(n) }, picture(trim(heroFrame(n, 'idle', 0, true, 2), 0.62))))));
  }

  arsenal(data = {}) {
    const s = this.app.save; const id = data.id ?? s.guns[0]; const w = WEAPONS[id]; const t = tuned(id, s.ups[id]); const open = isOpen(s, w); const melee = w.kind === 'melee'; const toss = w.kind === 'toss';
    const using = (n) => s.guns.includes(n) || s.melee === n || s.toss === n;
    const cell = (n) => el('button', { class: `gun ${n === id ? 'on' : ''} ${isOpen(s, WEAPONS[n]) ? '' : 'lock'}`, onclick: () => this.show('arsenal', { ...data, id: n }) }, picture(trim(weaponSprite(n, 2))), el('b', {}, WEAPONS[n].name), el('small', {}, WEAPONS[n].cls), using(n) ? el('span', { class: 'use' }, 'dabei') : null);
    const line = (name, v, max, text) => el('div', { class: 'stat' }, el('span', {}, name), el('div', { class: 'row' }, bar(v / max), el('span', { style: 'min-width:74px' }, text)));
    const equip = () => { if (toss) s.toss = id; else if (melee) s.melee = id; else if (s.guns.includes(id)) { if (s.guns.length > 1) s.guns = s.guns.filter((n) => n !== id); } else s.guns = [id, s.guns[0]]; store(s); this.app.chosen(); this.redraw(); };
    const label = toss ? (s.toss === id ? 'Dabei' : 'Mitnehmen') : melee ? (s.melee === id ? 'Dabei' : 'Mitnehmen') : s.guns.includes(id) ? (s.guns.length > 1 ? 'Ablegen' : 'Dabei') : 'Mitnehmen';
    const upgrade = (key) => { const have = s.ups[id]?.[key] ?? 0; const price = UPGRADE_PRICE[have]; return el('div', { class: key === 'fx' ? 'up fx' : 'up' }, el('span', {}, UPGRADES[key], key === 'fx' ? el('small', {}, `${w.fx.name}: ${w.fx.text}`) : null), el('div', { class: 'pips', role: 'img', 'aria-label': `Stufe ${have} von 3` }, [0, 1, 2].map((i) => el('i', { class: i < have ? 'full' : '' }))), el('button', { class: 'btn small', style: 'min-width:104px', disabled: price === undefined || s.scrap < price, onclick: () => { if (buyUpgrade(s, id, key)) { play('buy'); this.app.chosen(); } this.redraw(); } }, price === undefined ? 'Fertig' : `${price} Schrott`)); };
    return el('div', { class: 'page' }, this.head('Waffenarsenal', data.back ?? 'title'), el('div', { style: 'flex:1;min-height:0' }, el('div', { class: 'split' },
      el('div', { class: 'guns' }, [...GUNS, ...MELEE, ...TOSS].map(cell)),
      el('div', { class: 'info' }, (() => { const p = picture(trim(weaponSprite(id, 4)), w.name); p.style.cssText = `height:clamp(70px,20vh,150px);object-fit:contain;align-self:center${open ? '' : ';filter:brightness(0) opacity(.75)'}`; return p; })(),
        el('div', {}, el('h3', {}, w.name), el('div', { class: 'sub' }, w.cls)), el('p', {}, w.text),
        open ? (w.hero ? el('b', {}, `Hat ${HEROES[w.hero].name} immer dabei.`) : el('button', { class: 'btn hot', disabled: label === 'Dabei', onclick: equip }, label)) : this.need(w),
        line('Schaden', Math.min(100, t.dmg * (t.pellets ?? 1)), 100, `${nr(t.dmg)}${t.pellets ? ` × ${t.pellets}` : ''}`), toss ? line('Umkreis', t.radius, 130, `${nr(t.radius / 24)} Felder`) : line('Tempo', Math.min(14, 60 / t.rate), 14, `${(60 / t.rate).toFixed(1).replace('.', ',')} pro s`), toss ? line('Vorrat', w.uses + 1, 3, `bis ${w.uses + 1} Stück`) : line('Reichweite', Math.min(900, t.range), 900, `${nr(t.range / 24)} Felder`),
        melee || toss ? null : line('Magazin', t.mag, 140, nr(t.mag)), melee || toss ? null : line('Nachladen', 60 / t.reload, 1.4, `${(t.reload / 60).toFixed(1).replace('.', ',')} s`),
        open ? upgradesFor(id).map(upgrade) : null))));
  }

  records() {
    const s = this.app.save;
    return el('div', { class: 'page' }, this.head('Bestwerte'), el('div', { class: 'body' },
      LEVEL_LIST.filter((l) => s.best[l.id]).map((l) => { const b = s.best[l.id]; return el('p', { style: 'margin-bottom:6px;font-size:19px' }, `${l.name}: ${nr(b.score)} Punkte, schnellste Zeit ${clock(b.time)}, höchste Kombo ${b.combo}, meiste Gegner ${b.kills}`); }),
      s.best.horde ? el('p', { style: 'margin-bottom:6px;font-size:19px' }, `Überleben: Welle ${s.best.horde.wave}, ${nr(s.best.horde.score)} Punkte, höchste Kombo ${s.best.horde.combo}, meiste Gegner ${s.best.horde.kills}`) : null,
      s.best.rush ? el('p', { style: 'margin-bottom:6px;font-size:19px' }, `Boss-Rennen: schnellste Zeit ${clock(s.best.rush.time)}, ${nr(s.best.rush.score)} Punkte`) : null,
      s.best.jagd ? el('p', { style: 'margin-bottom:6px;font-size:19px' }, `High Score Challenge: ${nr(s.best.jagd.score)} Punkte, höchste Kombo ${s.best.jagd.combo}, meiste Gegner ${s.best.jagd.kills}`) : null,
      s.stats.duels ? el('p', { style: 'margin-bottom:6px;font-size:19px' }, `Battle Arena: ${s.stats.duelWins} von ${s.stats.duels} Runden gewonnen, ${s.stats.frags} umgelegt`) : null,
      s.runs.length ? el('table', {}, el('tr', {}, ['', 'Punkte', 'Level', 'Figur', 'Zeit', 'Gegner', 'Kombo'].map((x) => el('th', {}, x))), s.runs.map((r, i) => el('tr', {}, el('td', { class: 'big' }, `${i + 1}.`), el('td', { class: 'big' }, nr(r.score)), el('td', {}, r.level === 'horde' ? `Welle ${r.wave}` : r.level === 'rush' ? 'Bosse' : r.level === 'jagd' ? 'Challenge' : r.level), el('td', {}, HEROES[r.hero]?.name ?? '?'), el('td', {}, clock(r.time)), el('td', {}, r.kills), el('td', {}, r.combo)))) : el('p', { style: 'font-size:20px' }, 'Noch leer. Schaff ein Level, dann steht hier dein Name in Fett. Also im Bratfett.'),
      el('p', { style: 'margin-top:14px;color:#d8cdb8' }, 'Diese Werte werden nur auf diesem Gerät gespeichert.')));
  }
  feats(data = {}) {
    const s = this.app.save;
    return el('div', { class: 'page' }, this.head(`Erfolge: ${FEATS.filter((f) => statOf(s, f.stat) >= f.goal).length} von ${FEATS.length}`, data?.back), el('div', { class: 'body' }, el('div', { class: 'feats' }, FEATS.map((f) => { const v = Math.min(f.goal, statOf(s, f.stat)); return el('div', { class: `feat ${v >= f.goal ? 'done' : ''}` }, el('b', {}, f.name), el('small', {}, f.text), v >= f.goal ? el('small', { style: 'color:var(--senf)' }, 'Geschafft') : el('div', { class: 'row' }, bar(v / f.goal), el('small', {}, `${nr(v)} / ${nr(f.goal)}`))); }))));
  }
  settings(data = {}) {
    const s = this.app.save; const o = s.settings;
    const slide = (name, key, min, max) => el('label', {}, name, el('input', { type: 'range', min, max, step: 0.05, value: o[key], oninput: (e) => { o[key] = +e.target.value; setVolume(o.music, o.sound); this.app.apply(); store(s); if (key === 'sound') play('scrap'); } }));
    const flip = (name, on, act) => el('div', { class: 'line' }, el('span', {}, name), el('div', {}, el('button', { class: 'btn small', 'aria-pressed': String(on), onclick: act }, on ? 'An' : 'Aus')));
    const reset = el('button', { class: 'btn small', onclick: () => { if (reset.dataset.sure) { wipe(s); this.show('title'); } else { reset.dataset.sure = 1; reset.classList.add('red'); reset.textContent = 'Wirklich alles löschen?'; } } }, 'Spielstand löschen');
    return el('div', { class: 'page' }, this.head('Einstellungen', data.back ?? 'title'), el('div', { class: 'body' }, el('div', { class: 'set' },
      el('label', {}, 'Dein Name', el('input', { type: 'text', maxlength: 14, value: s.name, autocomplete: 'off', placeholder: 'Namenlose Legende', oninput: (e) => { s.name = e.target.value.trim(); store(s); } })),
      slide('Musik', 'music', 0, 1), slide('Geräusche', 'sound', 0, 1), slide('Größe der Tasten', 'buttons', 0.8, 1.3),
      el('div', { class: 'line' }, el('span', {}, 'Schwierigkeit'), this.app.shared ? el('span', { style: 'font-size:17px' }, 'Gilt ab der nächsten Runde.') : this.hardness()),
      flip('Bildwackeln', o.shake, () => { o.shake = !o.shake; this.app.apply(); store(s); this.redraw(); }),
      document.fullscreenEnabled ? flip('Vollbild', !!document.fullscreenElement, () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).then(() => this.redraw()).catch(() => {}); }) : null,
      el('div', { class: 'line' }, el('span', {}, 'Tastatur'), el('span', { style: 'font-size:17px' }, 'Laufen A D oder Pfeile, Springen Leertaste, Schießen J oder Maus, Nahkampf K, Waffe Q oder Mausrad, Werfen G, Spezial L oder F, Nachladen R, Pause Esc')),
      data.back ? null : el('div', { class: 'line' }, el('span', {}, 'Neu anfangen'), el('div', {}, reset)))));
  }

  loading() {
    const lines = ['Senf wird scharf gestellt.', 'Der Brokkoli macht noch Liegestütze.', 'Bob sucht den Eingang.', 'Sausage hat vergessen, worum es geht.', 'Bruce kämmt sich noch.', 'Zwiebeln werden zum Weinen gebracht.'];
    this.fill = el('i', { style: 'width:0%' });
    return el('div', { class: 'page', style: 'background:rgba(9,10,22,.9)' }, el('div', { class: 'center' }, (() => { const c = this.live(this.app.save.hero, 'run'); c.style.height = '46vh'; return c; })()), el('div', { class: 'load' }, el('div', { style: 'font-size:22px' }, lines[Math.floor(Math.random() * lines.length)]), el('div', { class: 'bar' }, this.fill)));
  }
  pause() {
    return el('div', { class: 'page' }, el('div', { class: 'center' }, el('h2', {}, 'Pause'), this.app.shared ? el('p', {}, 'Die anderen spielen weiter. Deine Figur steht gerade nur herum.') : null, el('div', { class: 'stack' }, el('button', { class: 'btn hot', 'data-first': true, onclick: () => this.app.resume() }, 'Weiter'), this.app.shared ? null : el('button', { class: 'btn', onclick: () => this.app.restart() }, 'Level neu starten'), el('button', { class: 'btn', onclick: () => this.show('settings', { back: 'pause' }) }, this.app.shared ? 'Einstellungen' : 'Schwierigkeit und Einstellungen'), el('button', { class: 'btn', onclick: () => this.app.quit() }, this.app.shared ? 'Runde verlassen' : 'Zum Hauptmenü'))));
  }
  result(r) {
    const next = LEVEL_LIST.find((l) => l.after === r.level);
    const cell = (n, v) => el('div', {}, el('span', {}, n), el('b', {}, v));
    const board = r.board && el('div', { class: 'sum' }, r.board.map((p, i) => el('div', { class: p.me ? 'mine' : '' }, el('span', {}, `${i + 1}. ${p.name}${p.robot ? ' (Computer)' : ''}`), el('b', {}, r.versus ? `${p.frags} umgelegt, ${p.lost}-mal erwischt` : nr(p.points)))));
    if (r.versus) return this.ending(r, r.tie ? 'Unentschieden!' : r.won ? 'Gewonnen!' : `${r.board[0].name} gewinnt`, board, null);
    return el('div', { class: 'page' }, el('div', { class: 'result' }, el('div', { class: 'stage' }, this.live(r.hero, 'win')), el('div', { class: 'col' },
      el('h2', { style: 'color:var(--senf);font-size:clamp(24px,4.4vw,46px)' }, r.wave ? `Welle ${r.wave} erreicht` : r.level === 'jagd' ? 'Zeit ist um!' : r.level === 'rush' ? `Alle Bosse in ${clock(r.time)}` : r.level === '5-5' ? 'Der Krieg ist gegessen!' : r.level.endsWith('-5') ? `Welt ${r.level[0]} geschafft!` : r.level === '1-1' ? 'Gemüse geputzt!' : 'Feierabend!'),
      el('div', { class: 'sum' }, r.parts.map(([n, v]) => cell(n, nr(v))), el('div', { class: 'big' }, el('span', {}, r.record ? 'Neuer Bestwert' : 'Gesamt'), el('span', {}, nr(r.score)))),
      board, el('div', {}, `Zeit ${clock(r.time)}, ${r.kills} Gegner, beste Kombo ${r.combo}${r.wave ? '' : `${r.level === 'rush' || r.level === 'jagd' ? '' : `, Verstecke ${r.secrets} von ${r.allSecrets}`}, Tode ${r.deaths}`}`),
      ...this.gains(r, next))));
  }
  ending(r, title, board) { return el('div', { class: 'page' }, el('div', { class: 'result' }, el('div', { class: 'stage' }, this.live(r.hero, r.won ? 'win' : 'hurt')), el('div', { class: 'col' }, el('h2', { style: 'color:var(--senf);font-size:clamp(24px,4.4vw,46px)' }, title), board, ...this.gains(r)))); }
  /** What a round has brought, and where to go from here. */
  gains(r, next) {
    return [el('div', { class: 'row' }, el('span', { class: 'lv' }, r.levelNow), el('span', {}, r.levelNow > r.levelBefore ? `Aufgestiegen! +${nr(r.xp)} Erfahrung` : `+${nr(r.xp)} Erfahrung`), el('span', {}, `+${nr(r.scrap)} Schrott`)),
      r.news.length ? el('div', { class: 'newlist' }, r.news.map((n) => el('span', {}, `${{ hero: 'Neue Figur', weapon: 'Neue Waffe', feat: 'Erfolg' }[n.type]}: ${n.name}`))) : null,
      el('div', { class: 'row go' }, this.app.shared ? el('button', { class: 'btn hot', 'data-first': true, onclick: () => this.app.toRoom() }, 'Zurück zum Raum') : next ? el('button', { class: 'btn hot', 'data-first': true, onclick: () => { this.app.save.level = next.id; this.app.start(); } }, 'Nächstes Level') : el('button', { class: 'btn hot', 'data-first': true, onclick: () => this.app.restart() }, 'Nochmal'), el('button', { class: 'btn', onclick: () => this.app.quit() }, 'Hauptmenü'))];
  }
}
