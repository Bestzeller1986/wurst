// Where hands and barrels are. Kept free of drawing code, so the simulation runs without a browser.
const SHOULDER = { sausage: [4, -28], bruce: [1, -36], bob: [2, -34], manni: [8, -37], nick: [1, -43], schraube: [2, -31], nebel: [1, -36], kalle: [3, -30], uschi: [4, -37] };
const GRIP = { sausage: 10, bruce: 12, bob: 14, manni: 17, nick: 10, schraube: 12, nebel: 11, kalle: 13, uschi: 15 };
const MUZZLE = { pistole: [16, 1], mp: [25, 1], schrot: [33, 1], sturm: [35, 0], sniper: [47, 0], granat: [28, 0], rakete: [31, -2], flamme: [36, 1], tesla: [28, -2], ente: [27, -4], senfkanone: [36, 6], foen: [25, -3], ziegel: [30, -2], hack: [31, -1], nudel: [16, -2], schrauber: [29, -1], sterne: [12, 0], kaktus: [28, -4], suppe: [30, -4] };

export const shoulderOf = (p) => [p.x + SHOULDER[p.hero.id][0] * p.face, p.y + (p.slide > 0 ? -18 : SHOULDER[p.hero.id][1])];
export function muzzle(p, weapon, a) {
  const [sx, sy] = shoulderOf(p);
  const [mx, my] = MUZZLE[weapon] ?? [30, 0];
  const reach = mx + GRIP[p.hero.id];
  const flip = Math.cos(a) < 0 ? -1 : 1;
  return [sx + Math.cos(a) * reach - Math.sin(a) * my * flip, sy + Math.sin(a) * reach + Math.cos(a) * my * flip];
}
