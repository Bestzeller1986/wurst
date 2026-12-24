// The picture behind the menus: the gang jogs through the jungle, followed by trouble.
import { makeBackdrop } from '../art/backdrop.js';
import { paintChunk, CHUNK } from '../art/terrain.js';
import { prop } from '../art/props.js';
import { heroFrame, ANIMS } from '../art/heroes.js';
import { WORKS } from '../art/works.js';
import { enemyFrame, bossPart } from '../art/enemies.js';

const WIDE = 5; // chunks until the ground repeats
export class TitleScene {
  constructor(render, Grid, T) { this.r = render; this.Grid = Grid; this.T = T; }
  make() {
    const g = new this.Grid(WIDE * 12, 18);
    g.ground(0, WIDE * 12, 12);
    this.backdrop = ((this.r.backdrops ??= {}).jungle ??= makeBackdrop());
    this.ground = Array.from({ length: WIDE }, (_, i) => paintChunk(g, i));
  }
  runner(c, el, x, y, flip) { c.save(); c.translate(Math.round(x), Math.round(y)); if (flip) c.scale(-1, 1); c.drawImage(el, -el.ox, -el.oy); c.restore(); }
  paint(c, vw, vh, t, hero) {
    const floor = Math.round(vh * 0.8); const cam = { x: Math.round(t * 1.4), y: 400 };
    this.backdrop.behind(c, cam, vw, vh, t);
    const w = WIDE * CHUNK; const off = cam.x % w;
    for (let i = 0; i < WIDE * 2; i++) { const x = i * CHUNK - off; if (x > -CHUNK && x < vw) c.drawImage(this.ground[i % WIDE], x, floor - 12 * this.T); }
    const step = t * 0.11;
    const gang = [hero, ...['sausage', 'bruce', 'bob'].filter((id) => id !== hero)].slice(0, 3);
    const base = vw * 0.6;
    this.runner(c, enemyFrame('keiler', 'attack', Math.floor(t / 5) % 3), base - 66 + Math.sin(t * 0.02) * 14, floor);
    gang.reverse().forEach((id, i) => {
      const x = base + 26 + i * 64 + Math.sin(t * 0.017 + i * 2) * 8;
      const fly = id === 'sausage'; const y = fly ? floor - 26 - Math.sin(t * 0.05) * 14 : floor;
      const el = heroFrame(id, fly ? 'fly' : 'run', Math.floor(fly ? t / 4 : step * 1.6 + i) % (fly ? ANIMS.fly : 8), true);
      this.runner(c, el, x, y);
    });
    this.backdrop.front(c, cam, vw);
  }
  draw(now, hero) {
    const { r } = this;
    this.paint(r.c, r.vw, r.vh, now / 16.7, hero);
    r.sc.imageSmoothingEnabled = false; r.sc.drawImage(r.low, 0, 0, r.screen.width, r.screen.height);
  }
  /** The picture on the level card: what waits at the end. */
  preview(canvas, level = '1-1') {
    if (level !== '1-1') { this.scene(canvas, { horde: 'night', rush: 'rush', '1-2': 'dusk', '1-3': 'storm', '1-4': 'mine', '1-5': 'siege', '2-1': 'factory', '2-2': 'frost', '2-3': 'furnace', '2-4': 'toxic', '2-5': 'core', '3-1': 'street', '3-2': 'market', '3-3': 'metro', '3-4': 'grave', '3-5': 'roofs', '4-1': 'dunes', '4-2': 'yard', '4-3': 'canyon', '4-4': 'pyramid', '4-5': 'dome', '5-1': 'front', '5-2': 'fleet', '5-3': 'tank', '5-4': 'bastion', '5-5': 'kitchen' }[level]); return; }
    const c = canvas.getContext('2d'); const { width: w, height: h } = canvas; const cam = { x: 640, y: 400 }; const floor = 300;
    this.backdrop.behind(c, cam, w, h, 60);
    for (let i = 0; i < 3; i++) c.drawImage(this.ground[i + 1], i * CHUNK, floor - 12 * this.T);
    const at = (el, x, y) => c.drawImage(el, Math.round(x - el.ox), Math.round(y - el.oy));
    const x = 400; for (const [part, px, py] of [['fist', -92, -70], ['foot', -24, 0], ['foot', 24, 0], ['body', 0, -52], ['head', 6, -122], ['fist', 84, -92]]) at(bossPart(part, 1), x + px, floor + py);
    at(enemyFrame('zwiebel', 'walk', 2), 214, floor); at(enemyFrame('gob', 'walk', 1), 164, floor); at(enemyFrame('brumm', 'walk', 1), 236, 150);
    this.backdrop.front(c, cam, w);
  }
  scene(canvas, theme) {
    const c = canvas.getContext('2d'); const { width: w, height: h } = canvas; const cam = { x: 900, y: 400 }; const floor = 300;
    const rush = theme === 'rush'; if (rush) theme = 'siege'; const sky = theme === 'mine' ? 'night' : theme; const back = ((this.r.backdrops ??= {})[sky] ??= makeBackdrop(sky));
    const ground = (this.grounds ??= {}); if (!ground[theme]) { const g = new this.Grid(48, 18); if (theme === 'siege' || WORKS[theme] && !WORKS[theme].soil) g.fill(0, 12, 48, 6, 'R'); if (theme === 'mine') g.fill(0, 0, 48, 18, '#').fill(0, 3, 48, 9, 'c'); if (theme !== 'siege' && (!WORKS[theme] || WORKS[theme].soil)) g.ground(0, 48, 12); ground[theme] = [0, 1, 2].map((i) => paintChunk(g, i, theme)); }
    back.behind(c, cam, w, h, 40);
    ground[theme].forEach((el, i) => c.drawImage(el, i * CHUNK, floor - 12 * this.T));
    const at = (el, x, y) => c.drawImage(el, Math.round(x - el.ox), Math.round(y - el.oy));
    if (theme === 'night') { ['gob', 'kroete', 'keiler', 'kuerbis', 'zwiebel', 'gob'].forEach((k, i) => at(enemyFrame(k, 'walk', i % 3), 90 + i * 92, floor)); at(enemyFrame('moskito', 'attack', 1), 180, 150); at(enemyFrame('brumm', 'walk', 1), 400, 130); at(enemyFrame('griller', 'attack', 0), 590, floor); } else if (rush) { for (const [x, king] of [[190, false], [450, true]]) for (const [part, px, py] of [['fist', -92, -70], ['foot', -24, 0], ['foot', 24, 0], ['body', 0, -52], ['head', 6, -122], ['fist', 84, -92]]) at(bossPart(part, 1, 1, king), x + px, floor + py); } else if (theme === 'frost') { at(enemyFrame('eis', 'attack', 0), 240, floor); at(enemyFrame('eis', 'walk', 1), 330, floor); at(enemyFrame('mixer', 'attack', 1), 480, floor); at(enemyFrame('drohne', 'walk', 0), 420, 140); at(prop('shard'), 300, 200); at(prop('shard'), 330, 190); at(prop('spike'), 190, 60); at(prop('spike'), 560, 40); } else if (theme === 'furnace') { at(prop('cookie'), 300, 210); at(prop('cookie'), 400, 180); at(enemyFrame('toast', 'attack', 1), 230, floor); at(enemyFrame('toast', 'walk', 1), 360, floor); at(enemyFrame('toast', 'attack', 0), 520, floor); at(prop('slice'), 260, 150); at(prop('slice'), 330, 120); } else if (theme === 'toxic') { ['ratte', 'ratte', 'ratte', 'ratte'].forEach((k, i) => at(enemyFrame(k, i % 2 ? 'attack' : 'walk', i ? 1 : 3), 190 + i * 76, floor - (i % 2) * 22)); at(enemyFrame('kaffee', 'attack', 1), 540, floor); } else if (theme === 'core') { for (const [part, px, py] of [['fist', -92, -70], ['foot', -24, 0], ['foot', 24, 0], ['body', 0, -52], ['head', 6, -122], ['fist', 84, -92]]) at(bossPart(part, 1, 1, 'wolf'), 400 + px, floor + py); at(prop('blade'), 210, floor - 24); at(enemyFrame('ratte', 'attack', 1), 270, floor - 20); } else if (theme === 'front') { at(enemyFrame('koloss', 'attack', 0), 480, floor); at(enemyFrame('panzer', 'attack', 1), 340, floor); at(enemyFrame('rosen', 'walk', 1), 210, floor); at(enemyFrame('rosen', 'attack', 1), 160, floor); at(prop('shell'), 420, 180); } else if (theme === 'fleet') { at(enemyFrame('paprika', 'attack', 1), 250, 150); at(enemyFrame('paprika', 'walk', 1), 470, 120); at(enemyFrame('spargel', 'attack', 0), 430, floor); at(enemyFrame('rosen', 'walk', 2), 200, floor); at(prop('carriage'), 320, floor); } else if (theme === 'tank') { at(prop('press'), 330, floor - 60); c.fillStyle = '#98a4a0'; c.fillRect(324, 0, 12, floor - 94); at(enemyFrame('panzer', 'walk', 1), 460, floor); at(enemyFrame('sani', 'attack', 0), 560, floor); at(enemyFrame('rosen', 'attack', 1), 220, floor); } else if (theme === 'bastion') { for (const [part, px, py] of [['fist', -92, -70], ['foot', -24, 0], ['foot', 24, 0], ['body', 0, -52], ['head', 6, -122], ['fist', 84, -92]]) at(bossPart(part, 1, 1, 'wolf'), 200 + px, floor + py); for (const [part, px, py] of [['fist', -92, -70], ['foot', -24, 0], ['foot', 24, 0], ['body', 0, -52], ['head', 6, -122], ['fist', 84, -92]]) at(bossPart(part, 1, 1, 'spit'), 400 + px, floor + py); for (const [part, px, py] of [['fist', -92, -70], ['foot', -24, 0], ['foot', 24, 0], ['body', 0, -52], ['head', 6, -122], ['fist', 84, -92]]) at(bossPart(part, 1, 1, true), 600 + px, floor + py); } else if (theme === 'kitchen') { for (const [part, px, py] of [['fist', -92, -70], ['foot', -24, 0], ['foot', 24, 0], ['body', 0, -52], ['head', 6, -122], ['fist', 84, -92]]) at(bossPart(part, 1, 1, 'titan'), 500 + px, floor + py); for (const [part, px, py] of [['fist', -92, -70], ['foot', -24, 0], ['foot', 24, 0], ['body', 0, -52], ['head', 6, -122], ['fist', 84, -92]]) at(bossPart(part, 1, 1, 'tofu'), 250 + px, floor + py); } else if (theme === 'dunes') { at(enemyFrame('kaktus', 'attack', 1), 420, floor); at(enemyFrame('skorpion', 'attack', 0), 210, floor); at(enemyFrame('skorpion', 'walk', 2), 300, floor); at(enemyFrame('geier', 'walk', 1), 480, 130); at(enemyFrame('geier', 'attack', 1), 250, 170); } else if (theme === 'yard') { at(prop('truck'), 110, floor); at(enemyFrame('raser', 'attack', 1), 510, floor); } else if (theme === 'canyon') { for (const [x, y] of [[180, 250], [310, 210], [440, 170]]) at(prop('ruin'), x, y); at(enemyFrame('geier', 'walk', 3), 250, 130); at(enemyFrame('raser', 'walk', 1), 470, floor); at(enemyFrame('kaktus', 'attack', 0), 220, floor); } else if (theme === 'pyramid') { at(enemyFrame('mumie', 'attack', 0), 260, floor); at(enemyFrame('mumie', 'walk', 2), 440, floor); at(prop('paper', 1), 340, floor - 13); at(prop('idolfall'), 520, 130); } else if (theme === 'dome') { for (const [part, px, py] of [['fist', -92, -50], ['body', 0, -52], ['head', 6, -122], ['foot', -34, 0], ['foot', 34, 0], ['fist', 90, -60]]) at(bossPart(part, 1, 1, 'worm'), 400 + px, floor + py); at(enemyFrame('skorpion', 'walk', 1), 210, floor); at(prop('weed', 1), 270, floor - 19); } else if (theme === 'street') { for (let i = 0; i < 6; i++) at(enemyFrame('zombie', i % 3 === 1 ? 'attack' : 'walk', i % 3 === 1 ? 0 : i), 150 + i * 78, floor); at(enemyFrame('zombie', 'attack', 2), 120, floor); } else if (theme === 'market') { at(prop('trolley'), 180, floor - 38); at(enemyFrame('geist', 'attack', 1), 400, 200); at(enemyFrame('geist', 'walk', 1), 500, 150); at(enemyFrame('zombie', 'walk', 2), 470, floor); } else if (theme === 'metro') { at(prop('train'), 120, floor); at(prop('lampred', 1), 90, floor); at(enemyFrame('pizza', 'attack', 1), 520, floor); } else if (theme === 'grave') { at(enemyFrame('burger', 'attack', 1), 420, 220); at(enemyFrame('zombie', 'walk', 1), 230, floor); at(enemyFrame('geist', 'walk', 2), 300, 150); at(enemyFrame('zombie', 'attack', 1), 530, floor); } else if (theme === 'roofs') { for (const [part, px, py] of [['fist', -92, -70], ['foot', -24, 0], ['foot', 24, 0], ['body', 0, -52], ['head', 6, -122], ['fist', 84, -92]]) at(bossPart(part, 1, 1, 'spit'), 400 + px, floor + py); at(enemyFrame('zombie', 'walk', 1), 220, floor); at(prop('meat'), 270, 170); at(prop('meat'), 240, 210); } else if (theme === 'factory') { at(prop('press'), 330, floor - 60); c.fillStyle = '#98a4a0'; c.fillRect(324, 0, 12, floor - 94); at(enemyFrame('kaffee', 'attack', 1), 200, floor); at(enemyFrame('mixer', 'attack', 1), 420, floor); at(enemyFrame('mixer', 'walk', 1), 510, floor); at(enemyFrame('drohne', 'walk', 0), 250, 150); at(enemyFrame('drohne', 'attack', 1), 460, 130); at(prop('can'), 462, 190); } else if (theme === 'siege') { for (const [part, px, py] of [['fist', -92, -70], ['foot', -24, 0], ['foot', 24, 0], ['body', 0, -52], ['head', 6, -122], ['fist', 84, -92]]) at(bossPart(part, 0, 1, true), 400 + px, floor + py); at(prop('saw'), 180, floor - 4); at(enemyFrame('deckel', 'walk', 1), 240, floor); at(prop('leaf'), 270, 150); at(prop('leaf'), 250, 190); } else if (theme === 'mine') { at(prop('lamp'), 150, 100); at(prop('lamp'), 420, 100); at(prop('crystal', 0), 110, floor + 2); at(prop('crystal', 1), 560, floor + 2); at(prop('cart'), 250, floor - 42); at(heroFrame('sausage', 'idle', 0, true), 298, floor - 42); at(enemyFrame('knobi', 'attack', 1), 400, 170); at(enemyFrame('knobi', 'walk', 1), 200, 150); at(enemyFrame('moehre', 'attack', 1), 440, floor - 6); at(enemyFrame('moehre', 'walk', 0), 510, floor); } else if (theme === 'storm') { at(enemyFrame('kokos', 'attack', 1), 190, floor); at(enemyFrame('kokos', 'walk', 1), 270, floor); at(enemyFrame('banane', 'attack', 0), 380, floor); at(enemyFrame('banane', 'walk', 2), 520, floor); at(prop('peel'), 330, 190); at(prop('twig'), 300, 150); at(prop('twig'), 420, 120); at(enemyFrame('griller', 'walk', 0), 590, floor); } else { at(prop('van'), 460, floor + 1); at(enemyFrame('kuerbis', 'attack', 0), 300, floor); at(enemyFrame('moskito', 'walk', 1), 240, 170); at(enemyFrame('moskito', 'attack', 1), 340, 130); at(prop('bounce'), 190, floor + 1); }
    back.front(c, cam, w);
  }
}
