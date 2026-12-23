// Drives the built game in Chrome the way a player would. Screenshots land in shots/.
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { LEVELS } from '../src/levels.js';
import { parseLevel } from '../src/sim.js';
import { solve } from './solver.js';

mkdirSync('shots', { recursive: true });
const url = pathToFileURL('dist/index.html').href;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const problems = [];
let failed = 0;

async function open(options, init) {
  const context = await browser.newContext(options);
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
  page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) problems.push(`request ${r.url()}`); });
  await page.goto(url);
  return page;
}
const only = process.argv[2]; // run only the checks whose name contains this
async function check(name, run) {
  if (only && !name.includes(only)) return;
  try { await run(); console.log(`ok - ${name}`); } catch (e) { failed++; console.log(`not ok - ${name}\n  ${e.message.split('\n').slice(0, 6).join('\n  ')}`); }
}
const shot = (page, name) => page.screenshot({ path: `shots/${name}.png` });
const hero = (page) => page.evaluate(() => ({ ...window.__game.sim.hero }));
const screen = (page) => page.evaluate(() => window.__game.screen);
async function start(page, level = 1, id = 'bruce') {
  await page.click('#play');
  await page.click(`[data-level="${level}"]`);
  await page.click(`[data-pick="${id}"]`);
  await page.waitForFunction(() => window.__game.screen === 'play');
  await page.waitForTimeout(150);
}
const PC = { viewport: { width: 1280, height: 720 } };
const PHONE = { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const savedGame = (save) => `if (!localStorage.getItem('huepf-welt')) localStorage.setItem('huepf-welt', '${JSON.stringify(save)}')`;

await check('PC: title, map, hero choice, running and jumping by keyboard', async () => {
  const page = await open(PC);
  await shot(page, 'pc-title');
  await page.click('#play');
  await shot(page, 'pc-map');
  assert.equal(await page.isDisabled('[data-level="2"]'), true);
  await page.click('[data-level="1"]');
  await shot(page, 'pc-heroes');
  await page.click('[data-pick="bruce"]');
  await page.waitForTimeout(200);
  const a = await hero(page);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(500);
  await page.keyboard.up('ArrowRight');
  const b = await hero(page);
  assert.ok(b.x > a.x + 1, `${a.x} ${b.x}`);
  await page.keyboard.down('KeyA');
  await page.waitForTimeout(300);
  await page.keyboard.up('KeyA');
  assert.ok((await hero(page)).x < b.x + 0.5);
  await page.waitForTimeout(200);
  await page.keyboard.down('Space');
  await page.waitForTimeout(150);
  assert.ok((await hero(page)).y < a.y - 0.5);
  await shot(page, 'pc-play');
  await page.context().close();
});

await check('losing focus pauses and releases held keys', async () => {
  const page = await open(PC);
  await start(page);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(150);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  assert.equal(await screen(page), 'pause');
  await shot(page, 'pc-pause');
  await page.click('#resume');
  await page.waitForTimeout(300);
  const a = await hero(page);
  await page.waitForTimeout(300);
  assert.equal((await hero(page)).x, a.x);
  await page.context().close();
});

await check('game speed does not depend on the frame rate, and stalls are capped', async () => {
  const page = await open(PC);
  await start(page);
  const r = await page.evaluate(() => {
    const g = window.__game;
    const run = (frames, ms) => { const t = g.sim.time; for (let i = 0; i < frames; i++) g.advance(ms); return g.sim.time - t; };
    return [run(120, 1000 / 120), run(30, 1000 / 30), run(1, 5000)];
  });
  assert.ok(Math.abs(r[0] - 1) < 0.05 && Math.abs(r[1] - 1) < 0.05, r.join());
  assert.ok(r[2] <= 0.12, r[2]);
  await page.context().close();
});

await check('phone: two thumbs work together and sliding off lets go', async () => {
  const page = await open(PHONE);
  await shot(page, 'phone-title');
  await page.tap('#play');
  await shot(page, 'phone-map');
  await page.tap('[data-level="1"]');
  await shot(page, 'phone-heroes');
  await page.tap('[data-pick="sausage"]');
  await page.waitForTimeout(300);
  const mid = async (id) => { const b = await page.locator(id).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  const [l, r, j, k] = await Promise.all(['#t-left', '#t-right', '#t-jump', '#t-power'].map(mid));
  const cdp = await page.context().newCDPSession(page);
  // Browsers hand moves over once per frame, so give each one a moment.
  const touch = async (type, points) => {
    await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map((p, id) => ({ ...p, id })) });
    await page.waitForTimeout(60);
  };
  const held = () => page.evaluate(() => window.__game.input());
  await touch('touchStart', [r]);
  await touch('touchStart', [r, j]);
  assert.deepEqual(await held(), { left: false, right: true, jump: true, power: false });
  await page.waitForTimeout(150);
  await touch('touchMove', [r, k]);
  assert.deepEqual(await held(), { left: false, right: true, jump: false, power: true });
  await page.waitForTimeout(500);
  assert.equal((await hero(page)).flying, true);
  await shot(page, 'phone-fly');
  await touch('touchMove', [l, k]);
  assert.equal((await held()).left && !(await held()).right, true);
  await touch('touchMove', [{ x: 420, y: 100 }, k]);
  assert.equal((await held()).left, false);
  await touch('touchEnd', []);
  assert.deepEqual(await held(), { left: false, right: false, jump: false, power: false });
  await page.context().close();
});

// Safari on the iPhone ignores user-scalable=no, so this page allows zooming in its viewport tag too.
await check('phone: two fingers or fast double taps never zoom the page while playing', async () => {
  const page = await open(PHONE);
  await page.evaluate(() => { document.querySelector('meta[name=viewport]').content = 'width=device-width, initial-scale=1'; });
  const cdp = await page.context().newCDPSession(page);
  const send = async (type, points) => {
    await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
    await page.waitForTimeout(20);
  };
  const scale = () => page.evaluate(() => visualViewport.scale);
  const spread = async (a, b) => {
    await send('touchStart', [a]);
    await send('touchStart', [a, b]);
    for (let i = 1; i <= 8; i++) await send('touchMove', [[a[0] - i * 12, a[1]], [b[0] + i * 12, b[1]]]);
    await send('touchEnd', []);
    await page.waitForTimeout(100);
  };
  await start(page);
  for (const [name, a, b] of [['buttons', [150, 330], [700, 330]], ['top edge', [300, 25], [500, 25]], ['top edge and button', [350, 25], [640, 330]], ['pause button', [420, 200], [815, 30]]]) {
    await page.evaluate(() => { if (window.__game.screen === 'pause') document.getElementById('resume').click(); });
    await spread(a, b);
    assert.equal(await scale(), 1, `spread on ${name}`);
  }
  await page.evaluate(() => { if (window.__game.screen === 'pause') document.getElementById('resume').click(); });
  for (const [x, y] of [[785, 330], [420, 25]]) {
    for (let i = 0; i < 4; i++) { await send('touchStart', [[x, y]]); await send('touchEnd', []); }
    await page.waitForTimeout(400);
    assert.equal(await scale(), 1, `double tap at ${x},${y}`);
  }
  assert.equal(await screen(page), 'play');
  await page.context().close();
});

await check('phone: running with one thumb and tapping pause with the other', async () => {
  const page = await open(PHONE);
  await start(page);
  const cdp = await page.context().newCDPSession(page);
  const touch = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  const run = { x: 150, y: 330, id: 0 };
  const b = await page.locator('#pause').boundingBox();
  await touch('touchStart', [run]);
  await touch('touchStart', [run, { x: b.x + 20, y: b.y + 20, id: 1 }]);
  await touch('touchEnd', [run]);
  await touch('touchEnd', []);
  await page.waitForTimeout(150);
  assert.equal(await screen(page), 'pause');
  await page.tap('#resume');
  await page.tap('#mute');
  await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => window.__game.save.muted), true);
  await page.context().close();
});

await check('the picture always fits the window, even without a resize event', async () => {
  const page = await open(PC, () => window.addEventListener('resize', (e) => e.stopImmediatePropagation(), true));
  await start(page);
  await page.setViewportSize({ width: 900, height: 500 });
  await page.waitForTimeout(150);
  assert.deepEqual(await page.evaluate(() => { const s = document.getElementById('stage'); return [s.width, s.height]; }), [900, 500]);
  await page.context().close();
});

await check('phone upright: pauses with a hint to turn, can be played anyway', async () => {
  const page = await open(PHONE);
  await start(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  assert.equal(await screen(page), 'turn');
  await shot(page, 'phone-turn');
  await page.tap('#upright');
  await page.waitForTimeout(300);
  assert.equal(await screen(page), 'play');
  await shot(page, 'phone-upright');
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(200);
  assert.notEqual(await screen(page), 'turn');
  await page.context().close();
});

await check('blocked storage: the game still starts', async () => {
  const page = await open(PC, () => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }));
  await start(page);
  assert.equal(await screen(page), 'play');
  await page.context().close();
});

await check('winning level 1 pays the coins and opens level 2, also after a reload', async () => {
  const page = await open(PC);
  const { inputs } = solve(parseLevel(LEVELS[0].rows), 'bob');
  await start(page, 1, 'bob');
  await page.evaluate((inputs) => window.__game.replay(inputs), inputs);
  await page.waitForFunction(() => window.__game.screen === 'win');
  await page.waitForTimeout(400);
  await shot(page, 'pc-win');
  const coins = await page.evaluate(() => window.__game.save.coins);
  assert.ok(coins > 0);
  await page.reload();
  assert.equal(await page.evaluate(() => window.__game.save.coins), coins);
  await page.click('#play');
  assert.equal(await page.isDisabled('[data-level="2"]'), false);
  await page.context().close();
});

await check('holding jump through the flag does not skip the win screen', async () => {
  const page = await open(PC);
  await start(page);
  await page.keyboard.down('Space');
  await page.evaluate(() => { const { sim } = window.__game; sim.hero.x = sim.level.flag.x; });
  await page.waitForFunction(() => window.__game.screen === 'win');
  await page.keyboard.down('Space'); // the key repeats while held
  await page.keyboard.up('Space');
  await page.waitForTimeout(100);
  assert.equal(await screen(page), 'win');
  await page.keyboard.press('Space');
  await page.waitForTimeout(100);
  assert.equal(await screen(page), 'choose');
  await page.context().close();
});

await check('wardrobe: buying puts the hat on, too little money is refused', async () => {
  const page = await open(PC, savedGame({ unlocked: 11, coins: 60 }));
  await page.click('#wardrobe');
  await page.click('[data-hero-tab="sausage"]');
  await page.click('[data-item="party"]');
  assert.equal(await page.evaluate(() => window.__game.save.looks.sausage.hat), 'party');
  await page.click('[data-item="krone"]');
  assert.equal(await page.evaluate(() => window.__game.save.looks.sausage.hat), 'party');
  assert.equal(await page.evaluate(() => window.__game.save.coins), 35);
  await shot(page, 'pc-wardrobe');
  await page.click('[data-item="party"]');
  assert.equal(await page.evaluate(() => window.__game.save.looks.sausage.hat), null);
  await page.context().close();
});

await check('pictures of every look and of the harder levels', async () => {
  const looks = { bruce: { color: 'gold', hat: 'krone', extra: 'brille' }, bob: { color: 'lila', hat: 'propeller', extra: 'bart' }, sausage: { hat: 'koch', extra: 'umhang' } };
  const owned = ['gold', 'krone', 'brille', 'lila', 'propeller', 'bart', 'koch', 'umhang'];
  const page = await open(PHONE, savedGame({ unlocked: 11, coins: 60, owned, looks }));
  await page.tap('#wardrobe');
  await shot(page, 'phone-wardrobe');
  await page.tap('#wardrobe-back');
  for (const [level, id, x] of [[6, 'sausage', 60], [8, 'bob', 38], [10, 'bruce', 100], [3, 'bob', 80]]) {
    await start(page, level, id);
    await page.evaluate((x) => { const h = window.__game.sim.hero; h.x = x; h.y = 5; h.safe = 0; }, x);
    await page.waitForTimeout(350);
    await shot(page, `phone-level-${level}`);
    await page.tap('#pause');
    await page.tap('#quit');
    await page.tap('#map-back');
  }
  await page.context().close();
});

await check('no errors and no requests to other servers', async () => assert.deepEqual(problems, []));
await browser.close();
process.exit(failed ? 1 : 0);
