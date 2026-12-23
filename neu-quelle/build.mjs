// Bundles everything into one page without any outside files: dist/index.html.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const { outputFiles } = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'esm', target: 'es2021', write: false, charset: 'utf8' });
const font = (name, dir, weight) => `@font-face { font-family: "${name}"; font-weight: ${weight}; src: url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/${dir}/files/${dir}-latin-${weight}-normal.woff2`).toString('base64')}) format("woff2"); }`;
let html = readFileSync('src/ui/index.html', 'utf8')
  .replace('/*FONTS*/', () => [font('Bowlby One', 'bowlby-one', 400), font('Barlow Condensed', 'barlow-condensed', 600), font('Barlow Condensed', 'barlow-condensed', 700)].join('\n'))
  .replace('/*STYLE*/', () => readFileSync('src/ui/style.css', 'utf8'))
  .replace('/*SCRIPT*/', () => outputFiles[0].text.replaceAll('</script', '<\\/script'));
const version = createHash('sha256').update(html).digest('hex').slice(0, 10);
html = html.replace('/*VERSION*/', version);
if (/claude/i.test(html)) throw new Error('unwanted name in the public page');
mkdirSync('dist', { recursive: true });
writeFileSync('dist/index.html', html);
writeFileSync('dist/version.txt', version);
copyFileSync('icon-180.png', 'dist/icon-180.png');
console.log(`dist/index.html ${Math.round(html.length / 1024)} KB`);
