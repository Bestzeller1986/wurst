import { el, picture, trim, nr, clock } from './dom.js';
import { heroFrame } from '../art/heroes.js';
import { weaponSprite } from '../art/weapons.js';
import { prop } from '../art/props.js';
import { gunOf, ammoOf, maxBombs, REFILL } from '../game/player.js';
import { WEAPONS } from '../data/weapons.js';
import { timeLeft } from '../game/modes.js';
import { DUEL } from '../data/modes.js';

const ICON = {
  jump: '<svg viewBox="0 0 24 24"><path d="M12 2 22 13h-6v9H8v-9H2z"/></svg>',
  fire: '<svg viewBox="0 0 24 24"><path d="M10 1h4v5.3A6 6 0 0 1 17.700 10H23v4h-5.300A6 6 0 0 1 14 17.700V23h-4v-5.300A6 6 0 0 1 6.300 14H1v-4h5.300A6 6 0 0 1 10 6.300zm2 8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/></svg>',
  toss: '<svg viewBox="0 0 24 24"><path d="M9 7h6v3a7 7 0 1 1-6 0z"/></svg>',
  special: '<svg viewBox="0 0 24 24"><path d="M14 1 4 14h6l-2 9L20 9h-7z"/></svg>',
};
const SLOTS = ['#ffc61a', '#6ad8ff', '#ff8ac0', '#a8e84a'];
const HINTS = {
  move: ['A und D zum Laufen, Leertaste zum Springen', 'Links ziehen zum Laufen, Pfeil-Taste zum Springen'],
  shoot: ['Schießen mit J oder der Maus, zuschlagen mit K', 'Zielkreuz halten zum Schießen. Ganz nah wird zugeschlagen.'],
  twig: ['Dünne Äste brechen, kurz nachdem du drauftrittst. Bleib in Bewegung!', 'Dünne Äste brechen, kurz nachdem du drauftrittst. Bleib in Bewegung!'],
  wind: ['Spring in den Aufwind, er trägt dich nach oben. Mit S sinkst du.', 'Spring in den Aufwind, er trägt dich nach oben. Stick nach unten: sinken.'],
  dig: ['Wo sich die Erde bewegt, bohrt gleich eine Möhre hoch. Geh weg, dann schieß!', 'Wo sich die Erde bewegt, bohrt gleich eine Möhre hoch. Geh weg, dann schieß!'],
  cart: ['Steig in die Lore, sie fährt von allein los. Spring über die Pfeiler und lauf dabei mit.', 'Steig in die Lore, sie fährt von allein los. Spring über die Pfeiler und lauf dabei mit.'],
  saw: ['Sägen und Feuerdüsen laufen immer im gleichen Takt. Erst gucken, dann rennen!', 'Sägen und Feuerdüsen laufen immer im gleichen Takt. Erst gucken, dann rennen!'],
  slime: ['Der Schleim klebt und tut weh. Spring schnell wieder raus!', 'Der Schleim klebt und tut weh. Spring schnell wieder raus!'],
  belt: ['Fließbänder schieben dich mit. Der Käse darunter ist heiß!', 'Fließbänder schieben dich mit. Der Käse darunter ist heiß!'],
  press: ['Die Pressen rattern, bevor sie fallen. Warte ab, dann lauf durch!', 'Die Pressen rattern, bevor sie fallen. Warte ab, dann lauf durch!'],
  ice: ['Eis ist glatt: früh bremsen oder einfach springen.', 'Eis ist glatt: früh bremsen oder einfach springen.'],
  cookie: ['Kekse brechen, kurz nachdem du drauftrittst. Bleib in Bewegung!', 'Kekse brechen, kurz nachdem du drauftrittst. Bleib in Bewegung!'],
  sink: ['Die Stämme sinken unter dir. Spring zügig weiter!', 'Die Stämme sinken unter dir. Spring zügig weiter!'],
  zombie: ['Untote stehen einmal wieder auf. Schieß noch mal drauf, solange sie liegen!', 'Untote stehen einmal wieder auf. Schieß noch mal drauf, solange sie liegen!'],
  trolley: ['Steig in den Einkaufswagen! Spring über die Pfeiler und lauf dabei mit.', 'Steig in den Einkaufswagen! Spring über die Pfeiler und lauf dabei mit.'],
  train: ['Wenn die Lampen blinken, kommt die U-Bahn. Rauf auf die Bretter!', 'Wenn die Lampen blinken, kommt die U-Bahn. Rauf auf die Bretter!'],
  ghost: ['Milchgeister trauen sich nur ran, wenn du wegschaust.', 'Milchgeister trauen sich nur ran, wenn du wegschaust.'],
  coffin: ['Die Särge sinken unter dir. Spring zügig weiter!', 'Die Särge sinken unter dir. Spring zügig weiter!'],
  cactus: ['Nicht jeder Kaktus ist eine Pflanze. Der im Blumentopf schießt mit Stacheln!', 'Nicht jeder Kaktus ist eine Pflanze. Der im Blumentopf schießt mit Stacheln!'],
  gust: ['Sandsturm! Er kommt und geht. Lauf dagegen an oder warte kurz.', 'Sandsturm! Er kommt und geht. Lauf dagegen an oder warte kurz.'],
  truck: ['Wenn die Lampen blinken, kommt ein Laster. Rauf auf die Bretter!', 'Wenn die Lampen blinken, kommt ein Laster. Rauf auf die Bretter!'],
  mirage: ['Fata Morgana: Diese Platten kommen und gehen. Spring, sobald eine auftaucht!', 'Fata Morgana: Diese Platten kommen und gehen. Spring, sobald eine auftaucht!'],
  mummy: ['Mumien rollen Klopapier. Spring drüber. Und schau nach oben, bevor du durchläufst!', 'Mumien rollen Klopapier. Spring drüber. Und schau nach oben, bevor du durchläufst!'],
  carpet: ['Die Teppiche fliegen nicht mehr so gut. Spring zügig weiter!', 'Die Teppiche fliegen nicht mehr so gut. Spring zügig weiter!'],
  tank: ['Wenn die Lampen blinken, kommt ein Panzer. Rauf auf die Bretter!', 'Wenn die Lampen blinken, kommt ein Panzer. Rauf auf die Bretter!'],
  airship: ['Ganz schön hoch hier. Wer runterfällt, verliert Leben und fängt am Rand neu an.', 'Ganz schön hoch hier. Wer runterfällt, verliert Leben und fängt am Rand neu an.'],
  strike: ['Wo das rote Kreuz blinkt, schlägt gleich eine Granate ein. Lauf durch oder warte kurz!', 'Wo das rote Kreuz blinkt, schlägt gleich eine Granate ein. Lauf durch oder warte kurz!'],
  cannon: ['Stell dich in die Kanone. Den Rest macht sie. Unterwegs darfst du schießen!', 'Stell dich in die Kanone. Den Rest macht sie. Unterwegs darfst du schießen!'],
  sniper: ['Rote Linie heißt: Spargel zielt. Wird sie weiß, spring oder rutsch!', 'Rote Linie heißt: Spargel zielt. Wird sie weiß, spring oder rutsch!'],
  medic: ['Der Sellerie flickt die anderen wieder zusammen. Schalte ihn zuerst aus!', 'Der Sellerie flickt die anderen wieder zusammen. Schalte ihn zuerst aus!'],
  slide: ['Im Laufen S drücken: rutschen und Treffern ausweichen', 'Im Laufen nach unten ziehen: rutschen und Treffern ausweichen'],
};

export class Hud {
  constructor(root, pad, onPause) {
    this.root = root; this.pad = pad; this.onPause = onPause;
  }
  build(world, p) {
    this.shown = {}; this.world = world; this.p = p; this.ghost = 1;
    const part = (cls) => el('div', { class: cls });
    this.lifeBar = el('i'); this.lifeGhost = el('u'); this.lifeText = el('span');
    this.sp = part('sp'); this.sp.append(el('i'));
    this.ammo = part('ammo'); this.gunPic = el('span'); this.ammoText = el('span', { class: 'big' }); this.gunName = el('span'); this.ammo.append(this.gunPic, this.ammoText, this.gunName);
    this.points = part('big'); this.coins = el('span'); const c = picture(prop('scrap', 0)); c.style.height = '20px';
    this.combo = part('combo'); this.tip = part('tip'); this.tip.hidden = true;
    this.bossBar = el('i'); this.boss = el('div', { class: 'boss', hidden: true }, el('div', { class: 'big' }), el('div', { class: 'bar' }, this.bossBar, el('b', { style: 'left:33%' }), el('b', { style: 'left:68%' })));
    this.wave = el('div', { class: 'boss', hidden: true }, el('div', { class: 'big' }));
    const pause = el('button', { id: 'pause', 'aria-label': 'Pause', onclick: () => this.onPause() }, el('i'), el('i'));
    pause.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { e.preventDefault(); e.stopPropagation(); this.onPause(); } });
    this.root.replaceChildren(el('div', { class: 'hp' }, el('div', { class: 'mug' }, picture(trim(heroFrame(p.hero.id, 'idle', 0, true, 2), 0.62))), el('div', { class: 'life' }, el('div', { class: 'bar' }, this.lifeGhost, this.lifeBar, this.lifeText), this.sp, this.ammo)), el('div', { class: 'score' }, this.points, el('span', { class: 'coin' }, c, this.coins)), this.combo, this.boss, this.wave, this.tip, pause, this.mates = el('div', { class: 'mates' }, world.players.map((q, i) => (q === p ? null : el('div', {}, el('span', { style: `color:${SLOTS[i]}` }, q.name), el('div', { class: 'bar' }, el('i')))))));
    if (world.level.versus) this.root.querySelector('.score').hidden = true;
    this.others = world.players.filter((q) => q !== p);
    const button = (key, s, x, y) => { const b = el('div', { 'data-key': key, style: `--s:${s}px;--x:${x}px;--y:${y}px` }); b.innerHTML = ICON[key] ?? ''; return b; };
    this.spBtn = button('special', 66, 100, 104); this.spBtn.append(el('span', { class: 'cd' })); this.swapBtn = button('swap', 62, 12, 112);
    this.tossBtn = button('toss', 60, 200, 8); this.tossBtn.replaceChildren(picture(trim(weaponSprite(p.toss, 2))), el('b', { class: 'count' }));
    this.bomb = el('div', { class: 'bomb' }, picture(trim(weaponSprite(p.toss, 2))), el('span', { class: 'big' }), el('div', { class: 'bar' }, el('i')));
    this.root.querySelector('.life').append(this.bomb);
    this.stick = el('div', { id: 'stick' }, el('i'));
    this.pad.replaceChildren(this.stick, el('div', { class: 'stickhint' }), button('fire', 94, 96, 2), button('jump', 88, 0, 14), this.spBtn, this.swapBtn, this.tossBtn);
    return [this.pad.querySelectorAll('[data-key]'), this.stick];
  }
  set(key, value, apply) { if (this.shown[key] !== value) { this.shown[key] = value; apply(value); } }
  card(big, small) { this.root.querySelector('.card')?.remove(); const c = el('div', { class: 'card' }, el('span', { class: 'big' }, big), el('span', {}, small ?? '')); this.root.append(c); setTimeout(() => c.remove(), 2850); }
  update(touch) {
    const { world: w, p } = this; const life = p.hp / p.maxHp;
    this.ghost += (life - this.ghost) * (life < this.ghost ? 0.06 : 1);
    this.set('life', Math.ceil(p.hp), (v) => { this.lifeBar.style.width = `${life * 100}%`; this.lifeText.textContent = `${v} / ${p.maxHp}`; });
    this.set('ghost', Math.round(this.ghost * 100), (v) => { this.lifeGhost.style.width = `${v}%`; });
    const cd = p.specialCool / (p.hero.cooldown * 60);
    this.set('cd', Math.round(cd * 50), (v) => { this.sp.firstChild.style.width = `calc(${100 - v * 2}% - 4px)`; this.sp.classList.toggle('ok', v === 0); this.spBtn.classList.toggle('ok', v === 0); this.spBtn.style.setProperty('--cd', `${v * 2}%`); });
    const id = p.guns[p.gun];
    this.set('gun', id, () => { this.gunPic.replaceChildren(picture(trim(weaponSprite(id, 2)))); this.gunName.textContent = WEAPONS[id].name.split(' „')[0]; });
    this.set('next', p.guns[(p.gun + 1) % p.guns.length] + p.guns.length, () => { this.swapBtn.replaceChildren(picture(trim(weaponSprite(p.guns[(p.gun + 1) % p.guns.length], 2)))); this.swapBtn.style.opacity = p.guns.length > 1 ? 1 : 0.35; });
    const ammo = p.reload > 0 ? 'lädt' : `${ammoOf(p)}/${gunOf(p).mag}`;
    this.set('ammo', ammo, () => { this.ammoText.textContent = ammo; this.ammo.classList.toggle('low', p.reload > 0 || ammoOf(p) < gunOf(p).mag * 0.25); });
    this.set('bombs', p.bombs, (v) => { this.bomb.querySelector('.big').textContent = `${v}×`; this.tossBtn.querySelector('.count').textContent = v; this.tossBtn.style.opacity = v ? 1 : 0.4; });
    this.set('refill', p.bombs >= maxBombs(p) ? 40 : Math.floor((p.bombTime / REFILL) * 40), (v) => { this.bomb.querySelector('i').style.width = `${v * 2.5}%`; });
    this.set('score', w.score, (v) => { this.points.textContent = nr(v); });
    this.set('scrap', w.scrap, (v) => { this.coins.textContent = nr(v); });
    this.set('combo', w.combo, (v) => { this.combo.hidden = v < 3; this.combo.replaceChildren(`${v}×`, el('small', {}, v >= 20 ? 'WURSTWAHNSINN' : v >= 10 ? 'BRATFETT!' : 'KOMBO')); });
    this.others.forEach((q, i) => this.set(`m${i}`, q.away ? -1 : Math.round((q.hp / q.maxHp) * 50), (v) => { const row = this.mates.children[i]; row.style.opacity = v < 0 ? 0.4 : 1; row.querySelector('i').style.cssText = `width:${Math.max(0, v) * 2}%;--c:#ff5a4a`; }));
    if (w.level.mode) this.others.forEach((q, i) => this.set(`f${i}`, w.level.versus ? q.frags : q.points, (v) => { this.mates.children[i].firstChild.textContent = `${nr(v)}  ${q.name}`; }));
    const b = w.boss;
    this.set('boss', b && b.awake && !b.dead ? Math.round((b.hp / b.maxHp) * 200) : -1, (v) => { this.boss.hidden = v < 0; this.bossBar.style.width = `${v / 2}%`; });
    this.set('bossname', b ? b.def.name : '', (v) => { this.boss.firstChild.textContent = v; });
    const n = w.level.survival && w.arenas[0].wave > 0 ? w.arenas[0].wave : 0;
    const race = w.level.rush && (w.level.id === 'rush' || b.dead) && (!b.awake || b.dead) ? `Runde ${w.round + 1} von ${w.level.rush.length}${b.dead ? ' geschafft' : ''}, ${clock(w.tick / 60)}` : '';
    this.set('wave', n ? `Welle ${n}: ${w.foes.length ? `noch ${w.foes.length}` : 'geschafft'}` : w.level.mode ? `${clock(Math.ceil(timeLeft(w) / 60))}${w.level.versus ? `, du: ${p.frags} von ${DUEL.goal}` : w.players.length > 1 ? `, du: ${nr(p.points)}` : ''}` : race, (v) => { this.wave.hidden = !v; this.wave.firstChild.textContent = v; });
    const sign = w.signs.find((s) => Math.abs(s.x - p.x) < 70 && Math.abs(s.y - p.y) < 60);
    this.set('tip', sign ? sign.text + touch : '', (v) => { this.tip.hidden = !v; if (v) this.tip.textContent = HINTS[sign.text][touch ? 1 : 0]; });
  }
}
