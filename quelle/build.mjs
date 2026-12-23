// Bundles everything into one file: dist/index.html.
import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const { outputFiles } = await build({ entryPoints: ['src/main.js'], bundle: true, format: 'esm', target: 'es2021', write: false, charset: 'utf8' });
const font = readFileSync('node_modules/@fontsource/lilita-one/files/lilita-one-latin-400-normal.woff2').toString('base64');
const html = readFileSync('src/index.html', 'utf8')
  .replace('/*FONT*/', () => `@font-face { font-family: "Lilita One"; src: url(data:font/woff2;base64,${font}) format("woff2"); }`)
  .replace('/*SCRIPT*/', () => `\n${outputFiles[0].text.replaceAll('</script', '<\\/script')}`);
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
// The public web page: no artifact tags, kept out of search engines, full screen from the iPhone home screen.
const web = html
  .replace(/<meta name="claude:search"[^>]*>\n/, '<meta name="robots" content="noindex">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Sausage">\n<link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png">\n');
if (/claude/i.test(web)) throw new Error('the web page must not mention Claude');
mkdirSync('dist/web', { recursive: true });
writeFileSync('dist/web/index.html', web);
copyFileSync('icon-180.png', 'dist/web/icon-180.png');
console.log(`dist/index.html ${Math.round(html.length / 1024)} KB`);
