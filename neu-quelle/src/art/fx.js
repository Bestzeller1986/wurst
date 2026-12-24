// Smoke, fire, sparks, scraps and numbers.
import { bake, dot, light } from './bake.js';

const FIRE = ['#ffffff', '#fff2a0', '#ffc61a', '#ff8a1e', '#e0481c', '#8a2a24', '#4a2c38', '#33283a'];
const LOOK = {
  fire: FIRE,
  veg: ['#ffffff', '#f0ffb0', '#b8e84a', '#6cb934', '#3f8c31', '#2a5a2e', '#263a2c', '#1f2a28'],
  purple: ['#ffffff', '#ffd0f4', '#d870c4', '#a03a94', '#722a70', '#4e2054', '#36183e', '#26122e'],
  shadow: ['#ffffff', '#e8c0ff', '#b070ff', '#7a3ae0', '#4a2496', '#2e1a5c', '#221640', '#1a1230'],
  quack: ['#ffffff', '#fff8b0', '#ffe02e', '#ffb01e', '#ff7a3a', '#c4583a', '#6a4a48', '#443a44'],
  smoke: ['#d8d4e0', '#b8b2c8', '#9690aa', '#767090', '#5a5474', '#46415e', '#383450', '#2e2a42'],
  dust: ['#f0dcb0', '#dcc090', '#c0a074', '#a08460', '#806850', '#685444', '#54443a', '#443832'],
  spore: ['#f0ffb0', '#d0f07a', '#b0d85a', '#90b848', '#74983c', '#5c7a34', '#4a622e', '#3c4e2a'],
};
const puffs = new Map();
function puff(look, shade, size) {
  const key = `${look}${shade}|${size}`;
  if (!puffs.has(key)) puffs.set(key, bake(size * 2 + 6, size * 2 + 6, size + 3, size + 3, (c) => {
    const col = LOOK[look][shade];
    for (const [x, y, r] of [[0, 0, 0.78], [-0.4, 0.2, 0.5], [0.42, 0.12, 0.5], [0.05, -0.42, 0.52]]) dot(c, col, x * size, y * size, r * size);
    if (shade < 7) for (const [x, y, r] of [[-0.2, -0.3, 0.42], [0.2, -0.45, 0.26]]) dot(c, light(col, 0.35), x * size, y * size, r * size);
  }, { outline: shade > 3 ? LOOK[look][7] : null, shade: 0 }));
  return puffs.get(key);
}
const glows = new Map();
export function glow(color, r) {
  const key = `${color}|${r}`;
  if (!glows.has(key)) {
    const el = document.createElement('canvas'); el.width = el.height = r * 2;
    const c = el.getContext('2d'); const g = c.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, `rgba(${color},.85)`); g.addColorStop(0.35, `rgba(${color},.32)`); g.addColorStop(1, `rgba(${color},0)`);
    c.fillStyle = g; c.fillRect(0, 0, r * 2, r * 2); glows.set(key, el);
  }
  return glows.get(key);
}
const COLORS = { rosen: ['#7fae44', '#5f7040', '#dcecb0'], spargel: ['#eee4c0', '#8a9a4a', '#6a4a30'], paprika: ['#e8b020', '#5a9a34', '#dfe8ea'], panzer: ['#c89a58', '#5f7040', '#4a4440'], sani: ['#b8d070', '#f4f0e4', '#d8311f'], koloss: ['#a8c878', '#4f8a3a', '#3a3440'], skorpion: ['#f0b040', '#c4532b', '#ffe27a'], kaktus: ['#5f9a44', '#c87a44', '#ff5a8a'], geier: ['#5a3f50', '#f4ecdc', '#ffb02e'], mumie: ['#f4ecdc', '#b8a890', '#a8ff5a'], raser: ['#3a8a94', '#e0301c', '#c8d2d8'], zombie: ['#7a9a4a', '#4a6a3a', '#c8d87a'], geist: ['#f4f8ff', '#c8dcf0', '#8ab0e0'], pizza: ['#ffc84a', '#c4322b', '#23222a'], burger: ['#d8944a', '#6a3a24', '#6cb934'], eis: ['#ff7ab0', '#bfe8ff', '#e0b070'], toast: ['#b8c4d8', '#ffdc98', '#d8311f'], ratte: ['#8a7a8a', '#d8a0a8', '#5a4a5a'], drohne: ['#c8d2d8', '#d8311f', '#ffd23a'], kaffee: ['#c4483a', '#6a3a1e', '#d8f0f0'], mixer: ['#f2ead6', '#c8d2d8', '#d8311f'], gob: ['#5aa832', '#8fce3a', '#c8b04a'], kroete: ['#7a9a3a', '#b8d84a', '#d8a0c0'], brumm: ['#ffc61a', '#2a2030', '#bfe8ff'], zwiebel: ['#c46bb0', '#f0d8f0', '#8a3a7a'], deckel: ['#a8b0c8', '#6a708a', '#8fce3a'], keiler: ['#7a4a34', '#b8785a', '#e8dcc0'], pflanze: ['#c4322b', '#5aa832', '#ffd0e0'], pilz: ['#c46bff', '#f0e0c0', '#b0d85a'], moskito: ['#8a5ac8', '#d8c8ff', '#ff5a6a'], kuerbis: ['#f08a2a', '#ffd070', '#4a7a30'], moehre: ['#f0802a', '#6cb934', '#b85414'], knobi: ['#fff6f0', '#5f3f86', '#d8311f'], banane: ['#ffd83a', '#fff0a0', '#d8311f'], kokos: ['#7a4a2a', '#fff6e0', '#b07a48'], griller: ['#e0703a', '#ffffff', '#5a4a5a'] };
const r = (a, b) => a + Math.random() * (b - a);

export class Effects {
  constructor(limit = 520) { this.list = []; this.lights = []; this.texts = []; this.lines = []; this.limit = limit; }
  add(p) { if (this.list.length < this.limit) this.list.push({ t: 0, life: 30, vx: 0, vy: 0, g: 0, drag: 0.94, ...p }); }
  light(x, y, radius, color, life) { this.lights.push({ x, y, r: radius, color, life, t: 0 }); }
  puffs(look, x, y, n, speed, size, life, more = {}) { for (let i = 0; i < n; i++) { const a = r(0, 6.28); const v = r(0.2, 1) * speed; this.add({ kind: 'puff', look, x: x + Math.cos(a) * size * 0.4, y: y + Math.sin(a) * size * 0.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.3, size: size * r(0.6, 1.1), life: life * r(0.6, 1.2), g: -0.02, ...more }); } }
  sparks(x, y, n, speed, colors, more = {}) { for (let i = 0; i < n; i++) { const a = more.a === undefined ? r(0, 6.28) : more.a + r(-0.7, 0.7); const v = r(0.3, 1) * speed; this.add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color: colors[i % colors.length], life: r(8, 22), g: 0.12, drag: 0.95, len: 1.6, ...more, a: undefined }); } }
  bits(x, y, n, speed, colors, more = {}) { for (let i = 0; i < n; i++) this.add({ kind: 'bit', x, y, vx: r(-1, 1) * speed + (more.push ?? 0), vy: r(-1.3, 0.3) * speed, color: colors[i % colors.length], size: r(2, more.big ?? 5), life: r(35, 75), g: 0.34, drag: 0.985, floor: true, turn: r(0, 6), spin: r(-0.3, 0.3) }); }
  text(x, y, s, color, size = 13, life = 46) { this.texts.push({ x, y, s: String(s), color, size, life, t: 0, vx: r(-0.4, 0.4) }); }
  boom(x, y, radius, look) {
    const k = radius / 70;
    this.puffs(look, x, y, Math.round(15 * k) + 5, 3.6 * k, 17 * k + 3, 34, { hot: true });
    this.puffs('smoke', x, y - 8, Math.round(7 * k) + 2, 2, 14 * k + 3, 60, { delay: 12, vy: -0.9 });
    this.sparks(x, y, Math.round(18 * k), 9, [LOOK[look][1], LOOK[look][2], LOOK[look][3]], { len: 2.4 });
    this.add({ kind: 'ring', x, y, size: radius, life: 13, color: LOOK[look][1] });
    this.light(x, y, radius * 2.6, look === 'veg' ? '190,255,110' : look === 'shadow' ? '180,110,255' : '255,190,90', 20);
  }

  /** Turns one event of the simulation into something to see. */
  event(e, world) {
    const { x, y } = e;
    const p = world.players.find((q) => q.id === e.id);
    switch (e.type) {
      case 'boom': this.boom(x, y, e.radius, 'fire'); break;
      case 'quack': this.boom(x, y, e.radius, 'quack'); this.text(x, y - 20, 'QUAK!', '#ffe02e', 15); break;
      case 'veg': this.boom(x, y, e.radius, 'veg'); this.bits(x, y, 7, 5, ['#3f8f3a', '#6cb934', '#a8c66a']); break;
      case 'purple': this.boom(x, y, e.radius, 'purple'); this.bits(x, y, 7, 5, ['#7a2a78', '#d890cc', '#5a1e62']); break;
      case 'mash': this.boom(x, y, e.radius, 'fire'); this.bits(x, y, 9, 5, ['#f08a2a', '#ffd070', '#c45a1a']); break;
      case 'crack': this.bits(x, y + 4, 4, 1.6, ['#8a6a4a', '#c9a078'], { big: 3 }); break;
      case 'snap': this.bits(x, y + 4, 12, 3, ['#8a6a4a', '#5a4030', '#5aa878'], { big: 7 }); this.puffs('dust', x, y, 4, 1.2, 7, 22); break;
      case 'charge': this.sparks(x, y - 3, 5, 4, ['#fff', '#9af0ff', '#ffe27a'], { a: -1.57 }); this.light(x, y - 6, 60, '150,220,255', 12); break;
      case 'bolt': { const top = y - 420; const pts = Array.from({ length: 9 }, (_, i) => [x + (i === 8 ? 0 : r(-20, 20)), top + (i / 8) * 420]); this.lines.push({ pts, life: 14, t: 0, color: '#c8f4ff', w: 6 }); this.light(x, y - 60, 260, '190,230,255', 18); this.sparks(x, y - 4, 22, 8, ['#fff', '#9af0ff']); this.puffs('smoke', x, y - 6, 6, 2, 10, 34); this.flash = 9; break; }
      case 'rail2': this.sparks(x + r(-30, 30), y + 16, 3, 3, ['#fff2a0', '#ffb01e'], { a: 3.6, life: 10 }); break;
      case 'bounce': this.puffs('spore', x, y, 8, 2.4, 8, 26); break;
      case 'blub': this.puffs('spore', x, y, 2, 0.8, 5, 22); break;
      case 'goal': this.sparks(x, y, 60, 8, ['#ffe27a', '#fff', '#ff6a7a', '#6ad8ff'], { life: 60 }); this.text(x, y - 30, 'FEIERABEND!', '#ffe27a', 24, 110); break;
      case 'shadow': this.boom(x, y, e.radius, 'shadow'); break;
      case 'shot': {
        const w = e.weapon; const a = e.a;
        if (w === 'flamme') { this.light(x, y, 70, '255,150,60', 4); break; }
        if (w === 'foen') { this.puffs('smoke', x, y, 1, 0.8, 5, 14, { vx: Math.cos(a) * 3 }); break; } if (w === 'nudel' || w === 'sterne') break;
        if (w === 'senfkanone') { this.sparks(x, y, 2, 3, ['#ffd22e', '#fff2a0'], { a, life: 8 }); this.light(x, y, 50, '255,220,90', 4); break; }
        const big = { schrot: 2, sniper: 2, granat: 1.6, rakete: 2, ziegel: 1.6, hack: 1.6, kaktus: 1.4, suppe: 1.6 }[w] ?? 1.1;
        this.add({ kind: 'muzzle', x, y, a, size: big, life: 4, look: w === 'tesla' ? '#9af0ff' : '#ffe27a' });
        this.sparks(x, y, Math.round(3 * big), 5 * big, w === 'tesla' ? ['#9af0ff', '#fff'] : ['#fff2a0', '#ffb01e'], { a });
        if (w !== 'tesla') this.puffs('smoke', x, y, Math.round(big), 0.7, 4 * big, 22);
        this.light(x, y, 90 * big, '255,210,120', 5);
        if (['pistole', 'mp', 'schrot', 'sturm', 'sniper'].includes(w)) this.add({ kind: 'bit', x: x - Math.cos(a) * 22, y: y - Math.sin(a) * 22 - 2, vx: -Math.sign(Math.cos(a) || 1) * r(1, 2.6), vy: r(-4.4, -2.6), color: w === 'schrot' ? '#d8311f' : '#ffc61a', size: w === 'schrot' ? 3.4 : 2.4, life: 50, g: 0.32, drag: 0.99, floor: true, turn: 0, spin: 0.5 });
        break;
      }
      case 'rail': this.lines.push({ pts: [[x, y], [e.x2, e.y2]], life: 14, t: 0, color: '#aef4ff', w: 5 }); this.sparks(e.x2, e.y2, 12, 6, ['#fff', '#aef4ff']); break;
      case 'arc': this.lines.push({ pts: e.pts, life: 9, t: 0, color: '#8af0ff', w: 3, zig: true }); for (const q of e.pts) { this.light(q[0], q[1], 80, '120,220,255', 7); this.sparks(q[0], q[1], 4, 4, ['#fff', '#8af0ff']); } break;
      case 'spark': this.sparks(x, y, e.flesh ? 3 : 6, 4.5, e.flesh ? ['#fff', '#ffe27a'] : ['#fff2a0', '#ffb01e', '#fff'], { a: e.a }); if (!e.flesh) this.puffs('dust', x, y, 1, 0.6, 5, 16); break;
      case 'clang': this.sparks(x, y, 9, 6, ['#fff', '#ffe27a', '#aee0ff']); this.light(x, y, 50, '255,240,180', 5); break;
      case 'smash': this.add({ kind: 'star', x, y, size: e.light ? 9 : 19, life: e.light ? 5 : 8, turn: r(0, 3) }); this.sparks(x, y, e.light ? 4 : 10, 6, ['#fff', '#ffe27a', '#ff8a1e']); break;
      case 'splat': this.bits(x, y, 3, 2.2, ['#ffd22e', '#ffe98a', '#e0a01e'], { big: 3.4 }); break;
      case 'cannon': this.puffs('smoke', x, y, 10, 4, 12, 34); this.sparks(x, y, 14, 7, ['#fff', '#ffe27a', '#ff8a1e']); this.light(x, y, 150, '255,200,110', 10); break;
      case 'rifle': this.sparks(x, y, 6, 6, ['#fff', '#ff6a4a']); this.light(x, y, 80, '255,120,90', 6); this.puffs('smoke', x, y, 2, 0.8, 5, 20); break;
      case 'beam': this.light(x, y, 260, '255,200,90', 24); break;
      case 'trail': this.puffs('smoke', x, y, 1, 0.5, 8, 26); this.sparks(x, y, 2, 2, ['#ffe27a', '#ff8a1e']); break;
      case 'patch': this.sparks(x, y, 8, 2.4, ['#8aff9a', '#fff'], { g: -0.08 }); this.text(x, y - 6, '+', '#8aff9a', 18); break;
      case 'firework': { const cols = [['#ff5a7a', '#ffd0dc'], ['#ffc61a', '#fff2a0'], ['#6ad8ff', '#e0f8ff'], ['#a8e84a', '#f0ffb0'], ['#c08bff', '#f0e0ff']][e.look % 5]; for (let i = 0; i < 34; i++) { const a = (i / 34) * 6.283; const v = i % 2 ? 7.4 : 4.6; this.add({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, color: [...cols, '#fff'][i % 3], life: 46, g: 0.07, drag: 0.95, len: 2.6 }); } this.add({ kind: 'ring', x, y, size: 60, life: 14, color: cols[1] }); this.light(x, y, 240, '255,230,180', 22); break; }
      case 'whistle': break;
      case 'fall': case 'groan': this.puffs('dust', x, y, 4, 1.4, 6, 22); break;
      case 'bell': case 'horn': this.light(x, y, 130, '255,80,60', 12); break;
      case 'coffee': this.puffs('dust', x, y, 2, 0.8, 5, 18); this.bits(x, y, 4, 2.4, ['#6a3a1e', '#a8683a'], { big: 3 }); break;
      case 'press': this.puffs('dust', x - 26, y, 3, 1.6, 7, 24); this.puffs('dust', x + 26, y, 3, 1.6, 7, 24); this.sparks(x, y - 4, 8, 5, ['#fff', '#ffe27a', '#ff9a3a']); break;
      case 'acidsplat': this.puffs('spore', x, y, 3, 1, 6, 20); this.bits(x, y, 4, 2.6, ['#b8ff3a', '#7ad82e'], { big: 3 }); break;
      case 'kill': {
        const cols = COLORS[e.kind]; const big = ['griller', 'keiler', 'panzer', 'koloss'].includes(e.kind); if (e.kind === 'panzer' || e.kind === 'koloss') this.boom(x, y, 74, 'fire');
        this.puffs('smoke', x, y, big ? 9 : 4, 2.4, big ? 15 : 9, 28); this.bits(x, y, big ? 26 : 11, big ? 7 : 5, cols, { push: e.dir * 2.4, big: big ? 8 : 5.6 });
        this.add({ kind: 'star', x, y, size: big ? 40 : 24, life: 8, turn: r(0, 3) });
        this.add({ kind: 'corpse', foe: e.kind, x, y: y + 20, vx: e.dir * r(3, 5), vy: r(-8, -5), life: 60, g: 0.4, drag: 0.995, turn: 0, spin: e.dir * r(0.12, 0.25) });
        break;
      }
      case 'ouch': this.sparks(x, y, 9, 5, ['#ff3b4e', '#fff', '#ffb0a0']); break;
      case 'death': this.boom(x, y, 40, e.hero === 'sausage' ? 'quack' : 'fire'); this.bits(x, y, 14, 6, ['#d8311f', '#ffc61a', '#fff6e0']); break;
      case 'jump': case 'airjump': this.puffs('dust', x, y, e.type === 'jump' ? 4 : 6, 1.4, 5, 18); break;
      case 'land': this.puffs('dust', x - 10, y, e.hard ? 5 : 2, 1.4, 6, 20); this.puffs('dust', x + 10, y, e.hard ? 5 : 2, 1.4, 6, 20); break;
      case 'dust': case 'step': this.puffs('dust', x, y - 2, e.type === 'dust' ? 2 : 1, 0.7, e.type === 'dust' ? 8 : 4, 18); break;
      case 'slide': this.puffs('dust', x - e.dir * 10, y - 2, 7, 1.8, 6, 24); break;
      case 'flap': this.puffs('smoke', x - 4, y - 6, 1, 0.5, 6, 18, { vy: 1.6 }); break;
      case 'poof': this.puffs('smoke', x, y, 9, 2.2, 11, 26); break;
      case 'puff': this.puffs('spore', x, y, 16, 3.2, 12, 60); break;
      case 'fart': for (let i = -6; i <= 6; i++) this.puffs('spore', x + i * 60, y + 20, 3, 1.4, 14, 70); this.text(x, y - 60, e.sauce ? 'KNOBLAUCH!' : 'PFFFRRRT', '#d0f07a', 20, 80); break;
      case 'crumble': this.bits(x, y, 10, 4, ['#7b78a6', '#565484', '#3d3b66'], { big: 7 }); this.puffs('dust', x, y, 4, 1.6, 10, 30); break;
      case 'chip': this.bits(x, y, 3, 2.6, ['#7b78a6', '#a9a4c9']); break;
      case 'creak': this.bits(x, y, 5, 1, ['#a9a4c9', '#565484'], { big: 3 }); break;
      case 'quake': for (let i = -4; i <= 4; i++) this.puffs('dust', x + i * 22, y - 3, 2, 1.8, 11, 34); this.bits(x, y, 16, 6, ['#7a4a2e', '#5b3526', '#6cb934']); this.add({ kind: 'ring', x, y: y - 4, size: 90, life: 14, color: '#fff2c0' }); break;
      case 'gust': this.puffs('dust', x, y, 12, 5, 16, 50); break;
      case 'root': this.bits(x, y, 9, 5, ['#7a4a2e', '#5b3526', '#7d9f48']); this.puffs('dust', x, y, 4, 1.8, 9, 26); break;
      case 'rumble': break;
      case 'scrap': this.sparks(x, y, 5, 3, ['#ffe27a', '#fff']); break;
      case 'heal': this.sparks(x, y, 12, 3, ['#ff6a7a', '#ffe0e0'], { g: -0.08 }); this.text(x, y - 14, '+35', '#ff7a8a', 15); break;
      case 'crit': this.text(x, y, 'VOLLTREFFER!', '#ff5a3a', 15, 44); break;
      case 'whip': { const n = 9; const pts = Array.from({ length: n + 1 }, (_, i) => { const k = i / n; const w = Math.sin(k * 9) * 10 * (1 - k * 0.6); const l = Math.hypot(e.x2 - x, e.y2 - y) || 1; return [x + (e.x2 - x) * k - ((e.y2 - y) / l) * w, y + (e.y2 - y) * k + ((e.x2 - x) / l) * w]; }); this.lines.push({ pts, life: 9, t: 0, color: '#e0a020', w: 5, core: '#ffe28a' }); this.lines.push({ pts: pts.map(([a, b]) => [a, b + 4]), life: 7, t: 0, color: '#e0a020', w: 3, core: '#f0c84a' }); this.sparks(e.x2, e.y2, 5, 4, ['#fff', '#ffe28a']); break; }
      case 'splash': this.boom(x, y, e.radius, 'fire'); this.bits(x, y, 14, 5, ['#d8311f', '#f0983a', '#ffd07a'], { big: 5 }); break;
      case 'stink': this.puffs('spore', x, y, 40, 5, 20, 80); this.add({ kind: 'ring', x, y, size: e.radius, life: 16, color: '#d0f07a' }); this.text(x, y - 40, 'PUUUH!', '#d0f07a', 20, 70); break;
      case 'mush': this.bits(x, y, 3, 2.4, ['#d85068', '#ffb0b8', '#8a2438'], { big: 3.4 }); break;
      case 'refill': this.sparks(x, y - 40, 5, 2, ['#fff', '#a8e84a']); break;
      case 'gun': this.sparks(x, y, 20, 5, ['#ffe27a', '#fff'], { life: 26 }); this.light(x, y, 90, '255,220,120', 16); break;
      case 'gold': this.sparks(x, y, 34, 6, ['#ffe27a', '#fff', '#ffc61a'], { life: 40 }); this.text(x, y - 16, 'GOLDWURST!', '#ffe27a', 16, 60); break;
      case 'frag': this.text(x, y, e.by === null ? 'UPS!' : 'AUFGESPIESST!', '#ffc61a', 16, 70); break;
      case 'chest': this.sparks(x, y - 20, 34, 6, ['#ffe27a', '#fff', '#ffc61a'], { life: 40 }); this.light(x, y - 20, 150, '255,220,120', 40); break;
      case 'check': this.sparks(x, y - 60, 24, 5, ['#ffe27a', '#fff', '#ffc61a']); this.light(x, y - 50, 140, '255,220,120', 30); break;
      case 'alert': this.text(x, y, '!', '#ff3b2e', 20, 26); break;
      case 'warn': this.text(x, y, e.text, '#ffe27a', 17, 70); break;
      case 'burn': this.puffs('fire', x, y, 2, 0.8, 5, 16, { hot: true }); break;
      case 'spit': this.puffs('spore', x, y, 3, 1.2, 5, 16); break;
      case 'toast': this.add({ kind: 'muzzle', x, y, a: -1.2, size: 0.8, life: 3, look: '#ffe27a' }); break;
      case 'ghost': if (p) this.add({ kind: 'ghost', x, y, life: 14, hero: p.hero.id, face: p.face }); break;
      case 'whirl': this.add({ kind: 'ring', x, y, size: 50, life: 10, color: '#ffe02e' }); break;
      case 'special': this.light(x, y, 170, '255,240,190', 16); this.sparks(x, y, 18, 6, ['#fff', '#ffe27a']); break;
      case 'bosshurt': this.boom(x, y, 90, e.steel || e.meat || e.worm || e.tofu ? 'fire' : 'veg'); break;
      case 'bossdead': this.boom(x, y, 150, e.steel || e.meat || e.worm || e.tofu ? 'fire' : 'veg'); this.boom(x, y, 100, 'fire'); this.bits(x, y, 60, 10, e.tofu ? ['#fbf5e4', '#e8d8b0', '#7c1620', '#ffc61a'] : e.steel ? ['#8a9ca4', '#c4483a', '#dfe8ea', '#ffd23a'] : e.worm ? ['#e09a78', '#dca45c', '#5a1424', '#fff0c8'] : e.meat ? ['#a8562e', '#e8a060', '#d8311f', '#6cb934'] : ['#3f8f3a', '#6cb934', '#a8c66a', '#ffc61a'], { big: 10 }); break;
      case 'roar': for (let i = 0; i < 3; i++) this.add({ kind: 'ring', x, y: y + 20, size: 170, life: 26, delay: i * 9, color: '#fff2c0' }); this.text(x, y - 30, e.tofu ? 'NEUTRAAAL!' : e.worm ? 'RÜÜÜLPS!' : e.spit ? 'MIT SCHARF!' : 'GEMÜÜÜSE!', '#ff5a3a', 26, 80); break;
      default:
    }
  }

  step(grid) {
    for (const p of this.list) {
      if (p.delay > 0) { p.delay--; continue; }
      p.t++;
      p.vx *= p.drag; p.vy = p.vy * p.drag + p.g;
      if (p.floor && p.vy > 0 && grid.solidPx(p.x, p.y + p.vy + 1)) { p.vy *= -0.4; p.vx *= 0.7; p.spin *= 0.5; if (Math.abs(p.vy) < 0.8) p.vy = 0; }
      p.x += p.vx; p.y += p.vy;
      if (p.spin) p.turn += p.spin;
    }
    this.list = this.list.filter((p) => p.t < p.life);
    for (const l of this.lights) l.t++;
    this.lights = this.lights.filter((l) => l.t < l.life);
    for (const l of this.lines) l.t++;
    this.lines = this.lines.filter((l) => l.t < l.life);
    for (const q of this.texts) { q.t++; q.y -= 1.5 * Math.max(0, 1 - q.t / 18); q.x += q.vx; }
    this.texts = this.texts.filter((q) => q.t < q.life);
  }

  draw(c, cam, vw, vh, tools) {
    for (const p of this.list) {
      if (p.delay > 0) continue;
      const x = p.x - cam.x; const y = p.y - cam.y;
      if (x < -80 || y < -80 || x > vw + 80 || y > vh + 80) continue;
      const k = p.t / p.life;
      if (p.kind === 'puff') {
        const shade = Math.min(7, Math.floor(p.hot ? k * 8 : 1 + k * 5));
        const s = puff(p.look, shade, Math.max(2, Math.round((p.size * (k < 0.15 ? 0.6 + k * 3 : 1.05 - Math.max(0, k - 0.4) * 1.2)) / 2) * 2));
        c.drawImage(s, Math.round(x - s.ox), Math.round(y - s.oy));
      } else if (p.kind === 'spark') {
        c.strokeStyle = p.color; c.lineWidth = k < 0.5 ? 2 : 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x - p.vx * p.len, y - p.vy * p.len); c.stroke();
      } else if (p.kind === 'bit') {
        if (k > 0.75 && p.t % 4 < 2) continue;
        const s = Math.max(1, Math.round(p.size)); const w = Math.max(1, Math.round(s * Math.abs(Math.cos(p.turn))) + 1);
        c.fillStyle = '#140b16'; c.fillRect(Math.round(x - w / 2) - 1, Math.round(y - s / 2) - 1, w + 2, s + 2); c.fillStyle = p.color; c.fillRect(Math.round(x - w / 2), Math.round(y - s / 2), w, s);
      } else if (p.kind === 'ring') {
        c.strokeStyle = p.color; c.lineWidth = Math.max(1, 7 * (1 - k)); c.globalAlpha = 1 - k * 0.7; c.beginPath(); c.arc(x, y, p.size * (0.3 + 0.8 * Math.sqrt(k)), 0, 7); c.stroke(); c.globalAlpha = 1;
      } else if (p.kind === 'star') {
        c.save(); c.translate(x, y); c.rotate(p.turn); const s = p.size * (1.1 - k * 0.8);
        for (const [f, col] of [[1, '#ffb01e'], [0.68, '#fff8d8']]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; const d = s * f * (i % 2 ? 0.38 : 1); c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.fill(); }
        c.restore();
      } else if (p.kind === 'muzzle') {
        c.save(); c.translate(x, y); c.rotate(p.a); const s = p.size * (p.t < 2 ? 1 : 0.7);
        for (const [f, col] of [[1, p.look], [0.6, '#ffffff']]) { c.fillStyle = col; c.beginPath(); c.moveTo(-2, -4 * s * f); c.lineTo(9 * s * f, -8 * s * f); c.lineTo(9 * s * f, -3 * s * f); c.lineTo(24 * s * f, 0); c.lineTo(9 * s * f, 3 * s * f); c.lineTo(9 * s * f, 8 * s * f); c.lineTo(-2, 4 * s * f); c.fill(); }
        c.restore();
      } else if (p.kind === 'corpse' || p.kind === 'ghost') tools[p.kind](c, p, x, y, k);
    }
    for (const l of this.lines) {
      const k = 1 - l.t / l.life;
      for (const [w, col] of [[l.w * 2.4 * k, l.color], [Math.max(1, l.w * k * 0.8), l.core ?? '#ffffff']]) {
        c.strokeStyle = col; c.lineWidth = w; c.globalAlpha = col !== l.color ? 1 : 0.55 * k; c.beginPath();
        l.pts.forEach(([px, py], i) => {
          if (!i) { c.moveTo(px - cam.x, py - cam.y); return; }
          if (l.zig) { const [ax, ay] = l.pts[i - 1]; for (let j = 1; j < 6; j++) c.lineTo(ax + ((px - ax) * j) / 6 - cam.x + r(-8, 8), ay + ((py - ay) * j) / 6 - cam.y + r(-8, 8)); }
          c.lineTo(px - cam.x, py - cam.y);
        });
        c.stroke();
      }
      c.globalAlpha = 1;
    }
  }
}
