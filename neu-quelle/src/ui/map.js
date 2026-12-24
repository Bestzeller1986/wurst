// The world map: five strips of scenery next to each other, and a path over all levels.
import { LEVEL_LIST } from '../data/levels.js';
import { INK } from '../art/parts.js';

export const WIDE = 1000;
export const HIGH = 420;
const STRIP = WIDE / 5;
/** Where the five levels of a world lie on its strip, from bottom to top. Every second world runs from top to bottom, so that the path never jumps. */
const SPOTS = [[46, 356], [140, 306], [54, 246], [146, 186], [84, 118]];
/** Which level shows its scenery on the map. */
const LOOKS = ['1-2', '2-1', '3-1', '4-1', '5-1'];

export function spot(id) {
  const world = Number(id[0]) - 1; const n = Number(id.slice(2)) - 1;
  const [x, y] = world % 2 ? [SPOTS[n][0], SPOTS[4 - n][1]] : SPOTS[n];
  return [world * STRIP + x, y];
}

/** Paints one strip after the other, so that the page is there at once. isOpen: which levels can be played. Returns a function that stops it. */
export function paintMap(canvas, preview, isOpen, pictures) {
  const c = canvas.getContext('2d'); let world = 0; let timer = 0;
  c.fillStyle = '#0f2430'; c.fillRect(0, 0, WIDE, HIGH);
  const path = () => {
    for (const [width, open, shut] of [[13, INK, INK], [7, '#fff6e0', '#4a4658']]) for (let i = 1; i < LEVEL_LIST.length; i++) {
      const [ax, ay] = spot(LEVEL_LIST[i - 1].id); const [bx, by] = spot(LEVEL_LIST[i].id);
      c.strokeStyle = isOpen(LEVEL_LIST[i].id) ? open : shut; c.lineWidth = width; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
    }
  };
  const strip = () => {
    const shot = pictures[world] ??= (() => { const el = document.createElement('canvas'); el.width = 640; el.height = 360; preview(el, LOOKS[world]); return el; })();
    const x = world * STRIP; const open = isOpen(`${world + 1}-1`);
    c.save(); c.beginPath(); c.rect(x, 0, STRIP, HIGH); c.clip();
    c.drawImage(shot, 180, 0, 360 * (STRIP / HIGH), 360, x, 0, STRIP, HIGH);
    c.fillStyle = open ? 'rgba(20, 13, 28, .34)' : 'rgba(20, 13, 28, .84)'; c.fillRect(x, 0, STRIP, HIGH); c.restore();
    c.fillStyle = INK; c.fillRect(x - 2, 0, 4, HIGH); path();
    if (++world < 5) timer = setTimeout(strip, 0);
  };
  strip();
  return () => clearTimeout(timer);
}
