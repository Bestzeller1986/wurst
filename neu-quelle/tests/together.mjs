// Several real browser pages play together over real WebRTC connections: node build.mjs && node tests/together.mjs
import { chromium } from 'playwright';
import { PeerServer } from 'peer';
import { build } from 'esbuild';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const server = createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(q.url.includes('icon') ? '' : readFileSync(new URL('../dist/index.html', import.meta.url))); }).listen(8123, '127.0.0.1');
const own = process.env.REAL ? '' : 'peer=127.0.0.1:9123&';
const peers = own ? PeerServer({ host: '127.0.0.1', port: 9123, path: '/' }) : null;
const PAGE = process.env.PAGE ?? 'http://127.0.0.1:8123/';
const bot = (await build({ stdin: { contents: `import { makeBot } from './tests/bot.js'; window.makeBot = makeBot;`, resolveDir: new URL('..', import.meta.url).pathname }, bundle: true, write: false, format: 'iife' })).outputFiles[0].text;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--autoplay-policy=no-user-gesture-required', '--disable-features=WebRtcHideLocalIpsWithMdns', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
const errors = []; const t0 = Date.now(); const say = (x) => console.log(`ok   ${x} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
const open = async (name, query = '') => { const c = await browser.newContext({ viewport: { width: 640, height: 320 } }); const p = await c.newPage(); p.on('pageerror', (e) => errors.push(`${name}: ${e.stack}`)); await p.goto(`${PAGE}?${own}${query}#pruefen`); await p.waitForFunction(() => window.spiel); await p.evaluate((n) => { spiel.save.name = n; }, name); return p; };
const playing = (p) => p.waitForFunction(() => spiel.mode === 'play', null, { timeout: 60000 });
try {
  const N = +(process.env.N ?? 4);
  const host = await open('Gastgeber');
  await host.getByRole('button', { name: 'Zu viert spielen' }).click(); await host.getByRole('button', { name: 'Raum öffnen' }).click(); await host.waitForSelector('.roomcode', { timeout: 20000 });
  const code = await host.locator('.roomcode').textContent(); assert.match(code, /^[A-Z]{4}$/); say(`Raum ${code} offen`);
  const wrong = await open('Falsch'); await wrong.getByRole('button', { name: 'Zu viert spielen' }).click(); await wrong.locator('.code').fill(code === 'ZZZZ' ? 'YYYY' : 'ZZZZ'); await wrong.getByRole('button', { name: 'Beitreten' }).click(); await wrong.getByText('Diesen Raum gibt es nicht').waitFor({ timeout: 20000 }); say('falscher Code wird erklärt');
  const guests = [];
  for (let i = 1; i < N; i++) { const g = await open(`Gast ${i}`, i === 1 ? `raum=${code}` : ''); if (i > 1) { await g.getByRole('button', { name: 'Zu viert spielen' }).click(); await g.locator('.code').fill(code.toLowerCase()); } await g.getByRole('button', { name: 'Beitreten' }).click(); await g.waitForSelector('.roomcode', { timeout: 20000 }); guests.push(g); }
  await host.waitForFunction((n) => spiel.room.members.length === n, N);
  if (N === 4) { await wrong.locator('.code').fill(code); await wrong.getByRole('button', { name: 'Beitreten' }).click(); await wrong.getByText('Der Raum ist voll').waitFor({ timeout: 20000 }); say('fünfter wird abgewiesen'); }
  await wrong.close();
  await guests[0].getByRole('button', { name: /^Figur/ }).click(); await guests[0].getByRole('button', { name: 'Bob', exact: true }).click(); await guests[0].getByRole('button', { name: 'Auswählen' }).click(); await guests[0].getByRole('button', { name: 'Zurück' }).click();
  await host.waitForFunction(() => spiel.room.members[1].hero === 'bob'); await host.screenshot({ path: '/tmp/lobby.png' }); say('Figurenwahl kommt beim Gastgeber an');
  await host.getByRole('button', { name: /Los geht/ }).click(); const all = [host, ...guests]; await Promise.all(all.map(playing)); say(`${N} Spieler im Level`);
  const before = await host.evaluate(() => spiel.world.players[1].x);
  await guests[0].keyboard.down('KeyD'); await guests[0].waitForTimeout(700); await guests[0].keyboard.up('KeyD'); await host.waitForFunction((x) => spiel.world.players[1].x > x + 40, before, { timeout: 8000 }); say('Gast läuft, Gastgeber sieht es');
  // Everybody lets go of the wheel: bots play on, in real time, with real connections.
  await Promise.all(all.map((p) => p.addScriptTag({ content: bot }).then(() => p.evaluate(() => { const b = makeBot(); spiel.input.read = () => (spiel.me.dead ? {} : b.act(spiel.world, spiel.me)); }))));
  await host.waitForTimeout(12000); await host.screenshot({ path: '/tmp/koop1.png' }); await guests[0].screenshot({ path: '/tmp/koop2.png' });
  const views = await Promise.all(all.map((p) => p.evaluate(() => ({ kills: spiel.world.kills, foes: spiel.world.foes.length, x: spiel.world.players.map((q) => Math.round(q.x)) })))); console.log('    ', JSON.stringify(views)); assert.ok(views[0].kills > 0); for (const v of views) assert.ok(Math.abs(v.kills - views[0].kills) <= 2);
  say('gleicher Spielstand auf allen Geräten');
  // The line breaks and comes back.
  await guests[0].evaluate(() => { spiel.room.line.close(); }); await host.waitForFunction(() => spiel.world.players[1].away, null, { timeout: 10000 }); await host.waitForFunction(() => !spiel.world.players[1].away && !spiel.world.players[1].dead, null, { timeout: 25000 }); say('Gast verbindet sich nach Abbruch von selbst neu');
  if (N > 2) { await guests[1].keyboard.press('Escape'); await guests[1].getByRole('button', { name: 'Runde verlassen' }).click(); await host.waitForFunction(() => spiel.world.players[2].away, null, { timeout: 8000 }); await guests[1].waitForSelector('.logo'); say('Gast geht, die Runde läuft weiter'); }
  // Jump to the end: the boss falls for everybody.
  await host.evaluate(() => { const w = spiel.world; w.foes = []; for (const a of w.arenas) a.state = 'done'; w.checkpoint = { x: w.boss.from + 90, y: w.boss.floor }; for (const p of w.players) if (!p.away) { p.dead = true; p.wait = 1; } w.boss.hp = 40; });
  const stay = [host, guests[0], ...guests.slice(2)]; await Promise.all(stay.map((p) => p.waitForFunction(() => spiel.mode === 'result', null, { timeout: 60000 }))); say('Sieg über den Boss bei allen');
  const xp = await Promise.all(stay.map((p) => p.evaluate(() => spiel.save.xp))); assert.ok(xp.every((x) => x === xp[0] && x > 0), xp.join());
  await Promise.all(stay.map((p) => p.getByRole('button', { name: 'Zurück zum Raum' }).click())); await host.waitForFunction((n) => spiel.room.members.length === n && document.querySelector('.roomcode'), stay.length); say('danach alle zurück im Raum');
  // The same room once more, this time against each other.
  await Promise.all(stay.map((p) => p.evaluate(() => { spiel.input.read = () => ({}); })));
  await host.getByRole('button', { name: /^Spielart/ }).click(); await host.getByRole('button', { name: 'Arena Fallobstwiese' }).click(); await host.getByRole('button', { name: /Los geht/ }).click(); await Promise.all(stay.map(playing)); assert.deepEqual(await Promise.all(stay.map((p) => p.evaluate(() => [spiel.world.level.id, spiel.world.players.length]))), stay.map(() => ['duell-3', stay.length]));
  await host.evaluate(() => { const w = spiel.world; w.damage(w.players[1], 9999, { by: w.players[0].id, x: 0 }); w.players[1].safe = 0; w.damage(w.players[1], 9999, { by: w.players[0].id, x: 0 }); w.players[0].frags = 10; });
  await Promise.all(stay.map((p) => p.waitForFunction(() => spiel.mode === 'result', null, { timeout: 30000 }))); const ends = await Promise.all(stay.map((p) => p.evaluate(() => [spiel.run.result.won, spiel.run.result.board.find((q) => q.won).name]))); assert.deepEqual(ends.map(([won]) => won), stay.map((_, i) => i === 0)); assert.equal(new Set(ends.map(([, n]) => n)).size, 1); say('Battle Arena: alle sehen denselben Sieger');
  await Promise.all(stay.map((p) => p.getByRole('button', { name: 'Zurück zum Raum' }).click())); await host.waitForFunction((n) => spiel.room.members.length === n && document.querySelector('.roomcode'), stay.length);
  await host.getByRole('button', { name: 'Raum verlassen' }).click(); await guests[0].getByText('Der Raum wurde geschlossen').waitFor({ timeout: 15000 }); say('Raum schließen wird erklärt');
  assert.deepEqual(errors, []);
} catch (e) { console.log('FAIL', e.message.split('\n').slice(0, 5).join(' '), errors.slice(0, 3)); process.exitCode = 1; }
await browser.close(); server.close(); setTimeout(() => process.exit(), 100);
