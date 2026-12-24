// Plays the built page in Chrome: node build.mjs && node tests/browser.mjs [name]
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const only = process.argv[2];
const url = process.env.PAGE ?? new URL('../dist/index.html', import.meta.url).href;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
const PHONE = { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true };
const PAD = { viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true };
const PC = { viewport: { width: 1280, height: 720 } };
let failed = 0;

async function check(name, options, fn, prepare) {
  if (only && !name.includes(only)) return;
  const context = await browser.newContext(options);
  if (prepare) await context.addInitScript(prepare);
  const page = await context.newPage();
  const errors = []; const foreign = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('request', (r) => { if (!r.url().startsWith(url.replace(/index\.html$/, '')) && !/^(data|blob):/.test(r.url())) foreign.push(r.url()); });
  try {
    await page.goto(`${url}#pruefen`); await page.waitForSelector('.logo');
    await fn(page, context); assert.deepEqual(errors, []); assert.deepEqual(foreign, []); console.log(`ok   ${name}`);
  } catch (e) { failed++; console.log(`FAIL ${name}: ${e.message.split('\n').slice(0, 4).join(' ')}`); }
  await context.close();
}
const state = (page) => page.evaluate(() => ({ mode: spiel.mode, x: spiel.me?.x, y: spiel.me?.y, ground: spiel.me?.ground, shots: spiel.world?.shots.length, gun: spiel.me?.gun, cd: spiel.me?.specialCool, scale: visualViewport.scale }));
const start = async (page, tap = false) => { const go = (t) => page.getByRole('button', { name: t })[tap ? 'tap' : 'click'](); await go('Kampagne'); await go('Los geht’s'); await page.waitForFunction(() => spiel.mode === 'play', null, { timeout: 40000 }); await page.evaluate(() => { spiel.world.foes = []; }); };
const touch = async (page) => { const cdp = await page.context().newCDPSession(page); return (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y, id]) => ({ x, y, id })) }); };
const middle = async (page, key) => { const b = await page.locator(`[data-key=${key}]`).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };

await check('jeder Menüpunkt öffnet und führt zurück', PC, async (page) => {
  for (const [name, title] of [['Kampagne', 'Kampagne'], ['Spielarten', 'Spielarten'], ['Charaktere', 'Charaktere'], ['Waffenarsenal', 'Waffenarsenal'], ['Bestwerte', 'Bestwerte'], ['Erfolge', 'Erfolge'], ['Einstellungen', 'Einstellungen']]) { await page.getByRole('button', { name }).click(); await page.getByRole('heading', { name: title }).first().waitFor(); await page.getByRole('button', { name: 'Zurück' }).click(); await page.waitForSelector('.logo'); }
});
await check('Figur und Waffe wählen, gesperrte nicht, bleibt gespeichert', PC, async (page) => {
  await page.getByRole('button', { name: 'Charaktere' }).click();
  for (const name of ['Manni Mettigel', 'Nudel-Nick', 'Dr. Schraube', 'Nebel', 'Kalle Kaktus', 'Panzer-Uschi']) { await page.getByRole('button', { name }).click(); await page.getByText('Noch gesperrt').waitFor(); assert.equal(await page.getByRole('button', { name: 'Auswählen' }).count(), 0); }
  await page.getByRole('button', { name: 'Bob' }).click(); await page.getByRole('button', { name: 'Auswählen' }).click();
  await page.getByRole('button', { name: 'Zurück' }).click(); await page.getByRole('button', { name: 'Waffenarsenal' }).click();
  await page.getByRole('button', { name: 'Blanke Fäuste' }).click(); await page.getByRole('button', { name: 'Mitnehmen' }).click();
  await page.evaluate(() => { spiel.save.scrap = 50; spiel.menus.show('arsenal', { id: 'pistole' }); }); await page.getByRole('button', { name: '40 Schrott' }).first().click();
  await page.reload(); await page.waitForSelector('.logo');
  assert.deepEqual(await page.evaluate(() => [spiel.save.hero, spiel.save.melee, spiel.save.scrap, spiel.save.ups.pistole.dmg]), ['bob', 'faust', 10, 1]);
});
await check('Tastatur und Maus: laufen, springen, schießen, wechseln, Spezial, Pause', PC, async (page) => {
  await start(page); const a = await state(page);
  await page.keyboard.down('KeyD'); await page.waitForTimeout(700); const b = await state(page); assert.ok(b.x > a.x + 40, `läuft ${b.x - a.x}`);
  await page.keyboard.down('Space'); await page.waitForFunction(() => !spiel.me.ground); await page.keyboard.up('Space'); await page.keyboard.up('KeyD');
  await page.keyboard.down('KeyJ'); await page.waitForFunction(() => spiel.world.shots.length > 0); await page.keyboard.up('KeyJ');
  await page.mouse.move(900, 200); await page.mouse.down(); await page.waitForFunction(() => spiel.me.aim < -0.1 && spiel.world.shots.length > 0); await page.mouse.up();
  const g = (await state(page)).gun; await page.keyboard.press('KeyQ', { delay: 80 }); await page.waitForFunction((x) => spiel.me.gun !== x, g);
  await page.keyboard.press('KeyL', { delay: 80 }); await page.waitForFunction(() => spiel.me.specialCool > 0);
  await page.keyboard.press('Escape'); await page.getByRole('heading', { name: 'Pause' }).waitFor(); const t = await page.evaluate(() => spiel.world.tick); await page.waitForTimeout(300); assert.equal(await page.evaluate(() => spiel.world.tick), t);
  await page.keyboard.press('Enter'); await page.waitForFunction(() => spiel.mode === 'play');
});
for (const [name, size] of [['iPhone', PHONE], ['iPad', PAD]]) await check(`${name}: Daumen links, zwei Tasten rechts gleichzeitig`, size, async (page) => {
  await start(page, true); const send = await touch(page); const h = size.viewport.height; const a = await state(page);
  await send('touchStart', [[120, h - 90, 1]]); await send('touchMove', [[175, h - 90, 1]]); await page.waitForTimeout(600); const b = await state(page); assert.ok(b.x > a.x + 40, `läuft ${b.x - a.x}`);
  const jump = await middle(page, 'jump'); const fire = await middle(page, 'fire');
  await send('touchStart', [[175, h - 90, 1], [...jump, 2]]); await page.waitForFunction(() => !spiel.me.ground);
  await send('touchStart', [[175, h - 90, 1], [...jump, 2], [...fire, 3]]); await page.waitForFunction(() => spiel.world.shots.length > 0);
  await send('touchEnd', []); await page.waitForTimeout(500);
  const g = (await state(page)).gun; await send('touchStart', [[...await middle(page, 'swap'), 4]]); await page.waitForFunction((x) => spiel.me.gun !== x, g); await send('touchEnd', []);
  await send('touchStart', [[...await middle(page, 'special'), 5]]); await page.waitForFunction(() => spiel.me.specialCool > 0); await send('touchEnd', []);
  const boxes = await page.locator('[data-key]').evaluateAll((all) => all.map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, r.width]; }));
  for (const [l, t, r, u, w] of boxes) { assert.ok(l >= 0 && t >= 0 && r <= size.viewport.width && u <= h && w >= 60, `Taste ${[l, t, r, u]}`); }
  for (let i = 0; i < boxes.length; i++) for (let j = 0; j < i; j++) { const [A, B] = [boxes[i], boxes[j]]; const d = Math.hypot((A[0] + A[2] - B[0] - B[2]) / 2, (A[1] + A[3] - B[1] - B[3]) / 2); assert.ok(d > (A[4] + B[4]) / 2, 'Tasten überlappen sich'); }
});
await check('iPhone: zwei Finger zoomen nie, Pause geht mit dem zweiten Finger', PHONE, async (page) => {
  await start(page, true); const send = await touch(page);
  for (const [y1, y2] of [[200, 200], [4, 200], [330, 60]]) { await send('touchStart', [[300, y1, 1], [500, y2, 2]]); for (let i = 1; i < 12; i++) await send('touchMove', [[300 - i * 15, y1, 1], [500 + i * 15, y2, 2]]); await send('touchEnd', []); assert.equal((await state(page)).scale, 1); }
  await send('touchStart', [[120, 300, 1]]); const b = await page.locator('#pause').boundingBox(); await send('touchStart', [[120, 300, 1], [b.x + 20, b.y + 20, 2]]); await page.waitForFunction(() => spiel.mode === 'pause'); await send('touchEnd', []);
  await page.getByRole('button', { name: 'Weiter' }).tap(); await page.waitForFunction(() => spiel.mode === 'play');
});
await check('iPhone: alles passt auf den Schirm, Listen lassen sich schieben', PHONE, async (page) => {
  for (const n of ['title', 'campaign', 'horde', 'rush', 'heroes', 'arsenal', 'records', 'feats', 'settings', 'map', 'profile', 'modes', 'duel', 'jagd']) {
    await page.evaluate((x) => spiel.menus.show(x), n);
    const bad = await page.evaluate(() => [...document.querySelectorAll('#menu button')].filter((b) => { const r = b.getBoundingClientRect(); const box = b.closest('.body, .info, .guns, .col'); if (box && box.scrollHeight > box.clientHeight) return r.left < 0 || r.right > innerWidth; return r.left < 0 || r.right > innerWidth + 0.5 || r.top < 0 || r.bottom > innerHeight + 0.5; }).map((b) => b.textContent));
    assert.deepEqual(bad, [], n); if (n === 'title') { const [top, bottom] = await page.evaluate(() => [document.querySelector('.logo').getBoundingClientRect().top, document.querySelector('.me').getBoundingClientRect().bottom]); assert.ok(top >= 0 && bottom <= 390, `Titel ragt hinaus: ${top} bis ${bottom}`); }
  }
});
for (const [name, size] of [['iPhone', PHONE], ['iPad', PAD], ['kleines iPhone', { ...PHONE, viewport: { width: 667, height: 375 } }]]) await check(`${name}: Weltkarte, jedes Level lässt sich treffen`, size, async (page) => {
  await page.evaluate(() => { for (let w = 1; w < 6; w++) for (let i = 1; i < 6; i++) spiel.save.best[`${w}-${i}`] = { score: 10, time: 100, combo: 1, kills: 1 }; spiel.menus.show('map'); });
  const all = await page.locator('.spot').evaluateAll((list) => list.map((b) => { const r = b.getBoundingClientRect(); const x = r.x + r.width / 2; const y = r.y + r.height / 2; return { ok: document.elementFromPoint(x, y) === b, x, y, r: r.width / 2 }; })); assert.equal(all.length, 25); assert.ok(all.every((b) => b.ok));
  for (let i = 0; i < 25; i++) for (let j = 0; j < i; j++) assert.ok(Math.hypot(all[i].x - all[j].x, all[i].y - all[j].y) > (all[i].r + all[j].r) * 0.98, `Level ${i} und ${j} überlappen sich`);
  await page.getByRole('button', { name: 'Level 5-5' }).tap(); await page.getByText('Das Letzte Gericht').waitFor();
});
await check('Profil: Werte stimmen, Wege führen hin und zurück', PHONE, async (page) => {
  await page.evaluate(() => { Object.assign(spiel.save.best, { '1-1': { score: 1200, time: 100, combo: 1, kills: 1 }, horde: { score: 300, wave: 2, time: 5, combo: 1, kills: 1 } }); spiel.save.stats.time = 3600 * 75; spiel.menus.show('title'); });
  await page.getByRole('button', { name: 'Dein Profil' }).tap(); await page.getByText('1.500', { exact: true }).waitFor(); await page.getByText('1 h 15 min').waitFor();
  for (const [b, title] of [['Level: 1 von 25', 'Weltkarte'], ['Figuren: ', 'Charaktere'], ['Waffen: ', 'Waffenarsenal'], ['Erfolge: ', 'Erfolge']]) { await page.getByRole('button', { name: b }).tap(); await page.getByRole('heading', { name: title }).waitFor(); await page.getByRole('button', { name: 'Zurück' }).tap(); await page.getByRole('heading', { name: 'Dein Profil' }).waitFor(); }
});
await check('Werfen: Taste G und Finger, Wurfwaffe im Arsenal tauschen', PHONE, async (page) => {
  await page.evaluate(() => { spiel.save.stats.bosses = 2; spiel.menus.show('arsenal', { id: 'kaese' }); }); await page.getByRole('button', { name: 'Mitnehmen' }).tap(); assert.equal(await page.evaluate(() => spiel.save.toss), 'kaese'); await page.evaluate(() => spiel.menus.show('title'));
  await start(page, true); const send = await touch(page); await page.evaluate(() => { spiel.me.bombs = 2; }); await send('touchStart', [[...await middle(page, 'toss'), 1]]); await page.waitForFunction(() => spiel.world.shots.some((s) => s.kind === 'cheese') && spiel.me.bombs === 1); await send('touchEnd', []); await page.waitForTimeout(500);
  await page.keyboard.press('KeyG', { delay: 80 }); await page.waitForFunction(() => spiel.me.bombs === 0);
});
await check('ohne Speicher und mit kaputtem Speicher spielbar', PC, async (page) => { await start(page); }, () => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('gesperrt'); } }); });
await check('kaputter Spielstand', PC, async (page) => { await start(page); }, () => { try { localStorage.setItem('wurst-neubau', '{"hero":7,"stats":[],"guns":{},"best":5,"runs":[null]}'); } catch { /* data url */ } });
await check('iPhone: nach Level 1 geht es mit Level 2 weiter, auch über das Menü', PHONE, async (page) => {
  await page.getByRole('button', { name: 'Kampagne' }).tap();
  if (await page.getByRole('button', { name: 'Level 2 gesperrt' }).isEnabled()) throw new Error('Level 2 ist schon offen');
  await page.evaluate(() => spiel.menus.show('title')); await start(page, true);
  await page.evaluate(() => { spiel.world.bossDown = true; spiel.world.outro = 2; }); await page.getByRole('button', { name: 'Nächstes Level' }).tap();
  await page.waitForFunction(() => spiel.mode === 'play' && spiel.world.level.id === '1-2', null, { timeout: 30000 });
  await page.evaluate(() => { for (const a of spiel.world.arenas) a.state = 'done'; spiel.me.x = spiel.world.goal.x; spiel.me.y = spiel.world.goal.y; }); await page.getByText('Feierabend!').waitFor({ timeout: 15000 });
  await page.getByRole('button', { name: 'Hauptmenü' }).tap(); await page.reload(); await page.waitForFunction(() => window.spiel?.menus); await page.getByRole('button', { name: 'Kampagne' }).tap();
  const two = page.getByRole('button', { name: 'Level 2', exact: true }); if (await two.getAttribute('aria-pressed') !== 'true') throw new Error('Auswahl nicht gespeichert');
  if (!(await page.evaluate(() => spiel.save.best['1-2']?.score > 0))) throw new Error('Bestwert fehlt');
  await page.screenshot({ path: '/tmp/k2.png' }); await page.evaluate(() => spiel.menus.show('records')).catch(() => {}); await page.screenshot({ path: '/tmp/k3.png' });
});
await check('iPhone: nach Welt 1 geht es in Welt 2 weiter, und man kann zurück', PHONE, async (page) => {
  await page.evaluate(() => { for (let i = 1; i < 6; i++) spiel.save.best[`1-${i}`] = { score: 1, time: 100, combo: 1, kills: 1 }; spiel.menus.show('campaign'); });
  for (const width of [844, 667]) { await page.setViewportSize({ width, height: width === 844 ? 390 : 375 }); for (let n = 1; n < 6; n++) { const q = await page.getByRole('button', { name: `Level ${n}` }).boundingBox(); assert.ok(q.x + q.width <= width && q.width >= 30, `Level ${n} bei ${width}: ${JSON.stringify(q)}`); } const h = await page.getByRole('button', { name: 'Schwer', exact: true }).boundingBox(); assert.ok(h.x + h.width <= width, `Schwer bei ${width}`); } await page.setViewportSize({ width: 844, height: 390 });
  await page.getByRole('button', { name: 'Weltkarte' }).tap(); assert.ok(await page.getByRole('button', { name: 'Level 2-2, gesperrt' }).isDisabled()); await page.getByRole('button', { name: 'Level 2-1' }).tap(); await page.getByText('Fließband ins Glück').waitFor(); await page.screenshot({ path: '/tmp/w2.png' });
  const r = await page.getByRole('button', { name: 'Los geht’s' }).boundingBox(); assert.ok(r.y + r.height <= 390); await page.getByRole('button', { name: 'Los geht’s' }).tap(); await page.waitForFunction(() => spiel.mode === 'play' && spiel.world.level.id === '2-1', null, { timeout: 30000 });
  await page.evaluate(() => { spiel.app.quit(); spiel.menus.show('campaign'); }); await page.getByRole('button', { name: 'Weltkarte' }).tap(); await page.getByRole('button', { name: 'Level 1-1' }).tap(); await page.getByText('Grün ist die Hölle').waitFor();
});
await check('iPhone: Schwierigkeit in der Kampagne und mitten im Level ändern', PHONE, async (page) => {
  await page.getByRole('button', { name: 'Kampagne' }).tap(); const b = (n) => page.getByRole('button', { name: n, exact: true });
  if (await b('Leicht').getAttribute('aria-pressed') !== 'true') throw new Error('Leicht ist nicht voreingestellt');
  for (const n of ['Schwer', 'Los geht’s']) { const r = await b(n).boundingBox(); if (r.y + r.height > 390) throw new Error(`${n} liegt unter dem Rand`); } await page.screenshot({ path: '/tmp/e1.png' }); await b('Schwer').tap(); await page.getByRole('button', { name: 'Los geht’s' }).tap(); await page.waitForFunction(() => spiel.mode === 'play', null, { timeout: 30000 });
  const hard = await page.evaluate(() => spiel.world.boss.maxHp); await page.getByRole('button', { name: 'Pause' }).tap(); await page.screenshot({ path: '/tmp/e2.png' }); await page.getByRole('button', { name: 'Schwierigkeit und Einstellungen' }).tap(); await b('Leicht').tap(); await page.screenshot({ path: '/tmp/e3.png' });
  const easy = await page.evaluate(() => [spiel.world.boss.maxHp, spiel.world.ease.name, spiel.save.settings.ease]); if (!(easy[0] < hard / 2) || easy[1] !== 'Leicht' || easy[2] !== 'leicht') throw new Error(easy.join());
  await b('Zurück').tap(); await b('Weiter').tap(); if (await page.evaluate(() => spiel.mode) !== 'play') throw new Error('Geht nicht weiter');
});
await check('jedes Level lässt sich von vorn bis hinten zeichnen', PC, async (page) => {
  for (const id of ['1-1', '1-2', '1-3', '1-4', '1-5', '2-1', '2-2', '2-3', '2-4', '2-5', '3-1', '3-2', '3-3', '3-4', '3-5', '4-1', '4-2', '4-3', '4-4', '4-5', '5-1', '5-2', '5-3', '5-4', '5-5', 'jagd', 'duell-1', 'duell-2', 'duell-3', 'horde', 'rush']) {
    await page.evaluate((id) => spiel.app.start(id), id); await page.waitForFunction((id) => spiel.mode === 'play' && spiel.world.level.id === id, id, { timeout: 30000 });
    // Every trap, every enemy and every kind of shot comes into the picture, and the clock runs.
    await page.evaluate(() => { const g = spiel; const w = g.world; for (let x = 60; x < w.grid.w * 24; x += 300) { const y = w.grid.floorBelow(x, 0); g.me.x = x; g.me.y = y ?? 300; g.me.vy = 0; g.me.hp = g.me.maxHp; g.me.dead = false; for (let i = 0; i < 24; i++) { g.tick(); if (g.mode !== 'play') return; if (i % 6 === 0) g.render.draw(w, g.me); } } });
  }
});
await check('iPhone: Überleben startet, zählt Wellen und endet mit dem Ergebnis', PHONE, async (page) => {
  await page.getByRole('button', { name: 'Spielarten' }).tap(); await page.getByRole('button', { name: 'Überleben' }).tap(); await page.screenshot({ path: '/tmp/h1.png' }); await page.getByRole('button', { name: 'Los geht’s' }).tap();
  await page.waitForFunction(() => spiel.mode === 'play' && spiel.world.arenas[0].wave === 1, null, { timeout: 30000 }); await page.waitForTimeout(700); await page.getByText('Welle 1: noch').waitFor(); await page.screenshot({ path: '/tmp/h2.png' });
  await page.evaluate(() => { spiel.me.safe = 0; spiel.world.damage(spiel.me, 999, { x: 0 }); }); await page.getByText('Welle 1 erreicht').waitFor({ timeout: 15000 }); await page.screenshot({ path: '/tmp/h3.png' });
  await page.getByRole('button', { name: 'Nochmal' }).tap(); await page.waitForFunction(() => spiel.mode === 'play' && spiel.world.level.id === 'horde', null, { timeout: 30000 });
  if (await page.evaluate(() => spiel.save.level) !== '1-1') throw new Error('Kampagne verstellt');
});
await check('iPhone: Battle Arena gegen den Computer, von der Auswahl bis zum Ergebnis', PHONE, async (page) => {
  await page.getByRole('button', { name: 'Spielarten' }).tap(); await page.waitForTimeout(100); await page.screenshot({ path: '/tmp/a0.png' }); await page.getByRole('button', { name: 'Battle Arena' }).tap(); await page.getByRole('button', { name: 'Arena Großküche' }).tap(); await page.waitForTimeout(100); await page.screenshot({ path: '/tmp/a1.png' });
  const go = page.getByRole('button', { name: 'Los geht’s' }); const box = await go.boundingBox(); assert.ok(box.y + box.height <= 390, 'Knopf im Bild'); await go.tap(); await page.waitForFunction(() => spiel.mode === 'play', null, { timeout: 40000 });
  assert.deepEqual(await page.evaluate(() => [spiel.world.players.length, spiel.world.level.id]), [4, 'duell-2']);
  await page.evaluate(() => { spiel.input.read = () => ({}); for (let i = 0; i < 1500; i++) { spiel.me.hp = Math.max(spiel.me.hp, 60); spiel.tick(); } }); await page.waitForTimeout(100); await page.screenshot({ path: '/tmp/a2.png' }); assert.match(await page.locator('#hud').textContent(), /du: \d+ von 10/);
  await page.evaluate(() => { spiel.me.frags = 10; for (let i = 0; i < 230 && spiel.mode === 'play'; i++) spiel.tick(); }); await page.getByText('Gewonnen!').first().waitFor(); await page.waitForTimeout(100); await page.screenshot({ path: '/tmp/a3.png' }); assert.equal(await page.evaluate(() => spiel.save.stats.duelWins), 1);
});
await check('iPhone: High Score Challenge zählt Punkte und merkt sich den Bestwert', PHONE, async (page) => {
  await page.getByRole('button', { name: 'Spielarten' }).tap(); await page.getByRole('button', { name: 'High Score Challenge' }).tap(); await page.waitForTimeout(100); await page.screenshot({ path: '/tmp/j1.png' }); await page.getByRole('button', { name: 'Los geht’s' }).tap(); await page.waitForFunction(() => spiel.mode === 'play', null, { timeout: 40000 });
  await page.evaluate(() => { spiel.input.read = () => ({}); for (let i = 0; i < 3000; i++) { spiel.me.hp = spiel.me.maxHp; if (i % 300 === 0) for (const f of spiel.world.foes) spiel.world.damage(f, 999, { by: spiel.me.id }); spiel.tick(); } }); await page.waitForTimeout(100); await page.screenshot({ path: '/tmp/j2.png' });
  await page.evaluate(() => { spiel.world.tick = 180 * 60 - 5; for (let i = 0; i < 260 && spiel.mode === 'play'; i++) spiel.tick(); }); await page.getByText('Zeit ist um!').waitFor(); const best = await page.evaluate(() => spiel.save.best.jagd.score); assert.ok(best > 0); await page.getByRole('button', { name: 'Hauptmenü' }).tap(); await page.getByRole('button', { name: 'Bestwerte' }).tap(); await page.getByText(/High Score Challenge: [\d.]+ Punkte/).waitFor();
});
await check('iPhone: im Überleben bleibt die Figur im Bild, auch ganz am Rand', PHONE, async (page) => {
  await page.evaluate(() => spiel.app.start('horde')); await page.waitForFunction(() => spiel.mode === 'play', null, { timeout: 40000 });
  for (const way of [1, -1]) { const at = await page.evaluate((x) => { spiel.input.read = () => ({ x }); for (let i = 0; i < 700; i++) { spiel.me.hp = spiel.me.maxHp; spiel.tick(); } spiel.render.draw(spiel.world, spiel.me); return [spiel.me.x - spiel.render.cam.x, spiel.render.vw]; }, way); assert.ok(at[0] > 0 && at[0] < at[1], at.join()); }
});
await check('iPhone: Boss-Rennen startet, bringt den nächsten Boss und endet mit der Zeit', PHONE, async (page) => {
  await page.screenshot({ path: '/tmp/r0.png' }); await page.getByRole('button', { name: 'Spielarten' }).tap(); await page.getByRole('button', { name: 'Boss-Rennen' }).tap(); await page.screenshot({ path: '/tmp/r1.png' }); const go = page.getByRole('button', { name: 'Los geht’s' }); const box = await go.boundingBox(); if (box.y + box.height > 390) throw new Error('Knopf unter dem Rand'); await go.tap();
  await page.waitForFunction(() => spiel.mode === 'play', null, { timeout: 30000 }); const seen = [];
  for (let n = 0; n < 8; n++) { await page.evaluate(() => { const g = spiel; for (let i = 0; i < 900 && !(g.world.boss.awake && g.world.boss.state === 'rest'); i++) { g.me.hp = g.me.maxHp; g.tick(); } }); await page.waitForTimeout(150); seen.push(await page.locator('.boss:not([hidden]) .big').first().textContent()); if (n === 3) await page.screenshot({ path: '/tmp/r2.png' }); await page.evaluate(() => { const g = spiel; g.world.boss.hp = 0; for (let i = 0; i < 230; i++) { g.me.hp = g.me.maxHp; g.tick(); } }); if (n === 0) { await page.waitForTimeout(100); await page.getByText('Runde 1 von 8 geschafft').waitFor(); await page.screenshot({ path: '/tmp/r3.png' }); } }
  assert.equal(new Set(seen).size, 8, seen.join()); await page.getByText('Alle Bosse in').waitFor({ timeout: 15000 }); await page.screenshot({ path: '/tmp/r4.png' }); for (const el of [page.getByText('Alle Bosse in'), page.getByRole('button', { name: 'Nochmal' })]) { const b = await el.boundingBox(); assert.ok(b.y >= 0 && b.y + b.height <= 390, 'Ergebnis ragt hinaus'); }
});
await check('Bild läuft flüssig genug', PC, async (page) => {
  await start(page); const ms = await page.evaluate(() => { const t = performance.now(); for (let i = 0; i < 60; i++) { spiel.tick(); spiel.render.draw(spiel.world, spiel.me); } return (performance.now() - t) / 60; }); console.log(`     ${ms.toFixed(1)} ms je Bild ohne Grafikkarte`); assert.ok(ms < 60);
});
await browser.close();
process.exit(failed ? 1 : 0);
