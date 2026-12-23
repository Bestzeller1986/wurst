// Draws the home-screen icon into icon-180.png.
import { build } from 'esbuild';
import { chromium } from 'playwright';

const js = (await build({ entryPoints: ['src/art.js'], bundle: true, format: 'iife', globalName: 'art', write: false })).outputFiles[0].text;
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const page = await browser.newPage({ viewport: { width: 180, height: 180 } });
await page.setContent('<body style="margin:0"><canvas width="180" height="180" style="display:block"></canvas>');
await page.addScriptTag({ content: js });
await page.evaluate(() => {
  const c = document.querySelector('canvas').getContext('2d');
  c.fillStyle = '#49b6e8'; c.fillRect(0, 0, 180, 180);
  c.fillStyle = '#62b446'; c.beginPath(); c.ellipse(90, 190, 150, 60, 0, 0, 7); c.fill();
  c.translate(78, 236); c.scale(152, 152);
  art.drawHero(c, 'sausage', null, { t: 0.2 });
});
await page.screenshot({ path: 'icon-180.png' });
await browser.close();
