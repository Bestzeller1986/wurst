// xp and score are paid on defeat; fly: ignores the ground; heavy: hard to push.
export const FOES = {
  gob: { name: 'Gabel-Goblin', hp: 34, w: 22, h: 40, dmg: 12, speed: 1.6, xp: 10, score: 100, scrap: 1 },
  kroete: { name: 'Spuckkröte', hp: 48, w: 34, h: 30, dmg: 11, speed: 0, xp: 14, score: 150, scrap: 2 },
  brumm: { name: 'Brummsel', hp: 22, w: 26, h: 22, dmg: 10, speed: 1.5, xp: 10, score: 120, scrap: 1, fly: true },
  zwiebel: { name: 'Knallzwiebel', hp: 20, w: 24, h: 32, dmg: 30, speed: 2.9, xp: 12, score: 130, scrap: 1 },
  deckel: { name: 'Deckelritter', hp: 70, w: 26, h: 44, dmg: 16, speed: 1.1, xp: 22, score: 250, scrap: 3 },
  keiler: { name: 'Keiler Kevin', hp: 200, w: 58, h: 42, dmg: 24, speed: 6, xp: 45, score: 500, scrap: 6, heavy: true },
  pflanze: { name: 'Fräulein Schnapp', hp: 60, w: 30, h: 44, dmg: 18, speed: 0, xp: 16, score: 160, scrap: 2, rooted: true },
  pilz: { name: 'Sporenheini', hp: 40, w: 32, h: 36, dmg: 6, speed: 0, xp: 12, score: 140, scrap: 1, rooted: true },
  moskito: { name: 'Magnum-Mücke', hp: 26, w: 26, h: 24, dmg: 9, speed: 1.4, xp: 14, score: 160, scrap: 1, fly: true },
  kuerbis: { name: 'Kürbis-Kanonier', hp: 95, w: 38, h: 46, dmg: 34, speed: 0.6, xp: 28, score: 300, scrap: 4 },
  banane: { name: 'Bananen-Bandit', hp: 55, w: 22, h: 46, dmg: 13, speed: 1.3, xp: 18, score: 190, scrap: 2 },
  kokos: { name: 'Kopfnuss', hp: 80, w: 34, h: 34, dmg: 18, speed: 0.8, xp: 20, score: 220, scrap: 2 },
  moehre: { name: 'Bohr-Möhre', hp: 60, w: 22, h: 44, dmg: 18, speed: 2.4, xp: 20, score: 210, scrap: 2 },
  knobi: { name: 'Graf Knoblauch', hp: 32, w: 28, h: 26, dmg: 12, speed: 4.4, xp: 15, score: 170, scrap: 1, fly: true },
  drohne: { name: 'Dosen-Drohne', hp: 34, w: 30, h: 22, dmg: 14, speed: 2.2, xp: 16, score: 180, scrap: 2, fly: true },
  kaffee: { name: 'Kaffeeautomat Klaus', hp: 90, w: 30, h: 50, dmg: 8, speed: 0, xp: 22, score: 240, scrap: 3, rooted: true, heavy: true },
  mixer: { name: 'Rühr-Rambo', hp: 100, w: 30, h: 42, dmg: 15, speed: 1.2, xp: 26, score: 280, scrap: 3 },
  eis: { name: 'Eis am Kill', hp: 58, w: 24, h: 48, dmg: 9, speed: 1.2, xp: 20, score: 210, scrap: 2 },
  toast: { name: 'Toast-Terrorist', hp: 72, w: 32, h: 36, dmg: 12, speed: 0.9, xp: 24, score: 250, scrap: 3 },
  ratte: { name: 'Ratte Renate', hp: 26, w: 30, h: 22, dmg: 9, speed: 3, xp: 11, score: 130, scrap: 1 },
  zombie: { name: 'Gammel-Gurke', hp: 44, w: 24, h: 46, dmg: 11, speed: 0.75, xp: 13, score: 140, scrap: 1, undead: true },
  geist: { name: 'Milchgeist 1987', hp: 40, w: 28, h: 40, dmg: 10, speed: 1.7, xp: 17, score: 190, scrap: 2, fly: true, airy: true },
  pizza: { name: 'Pizza-Ninja', hp: 52, w: 26, h: 44, dmg: 10, speed: 1.8, xp: 22, score: 230, scrap: 2 },
  burger: { name: 'Burger-Brutalo', hp: 150, w: 44, h: 44, dmg: 18, speed: 0.8, xp: 34, score: 360, scrap: 5, heavy: true },
  skorpion: { name: 'Nacho-Skorpion', hp: 62, w: 42, h: 30, dmg: 13, speed: 1.5, xp: 20, score: 210, scrap: 2 },
  kaktus: { name: 'Kaktus-Karl', hp: 80, w: 28, h: 52, dmg: 9, speed: 0, xp: 20, score: 220, scrap: 2, rooted: true },
  geier: { name: 'Pleitegeier', hp: 46, w: 34, h: 30, dmg: 14, speed: 6, xp: 19, score: 220, scrap: 3, fly: true },
  mumie: { name: 'Klopapier-Mumie', hp: 105, w: 26, h: 50, dmg: 12, speed: 0.7, xp: 24, score: 260, scrap: 3 },
  raser: { name: 'Chili-Raser', hp: 92, w: 54, h: 38, dmg: 17, speed: 5, xp: 28, score: 300, scrap: 4, heavy: true },
  rosen: { name: 'Rosenkohl-Rekrut', hp: 48, w: 24, h: 34, dmg: 8, speed: 1.7, xp: 17, score: 190, scrap: 1 },
  spargel: { name: 'Spargel-Sniper', hp: 50, w: 20, h: 66, dmg: 15, speed: 1, xp: 24, score: 260, scrap: 3 },
  paprika: { name: 'Paprika-Pilot', hp: 64, w: 36, h: 32, dmg: 9, speed: 3.2, xp: 24, score: 260, scrap: 3, fly: true },
  panzer: { name: 'Kartoffel-Panzer', hp: 210, w: 66, h: 52, dmg: 17, speed: 0.6, xp: 42, score: 480, scrap: 6, heavy: true },
  sani: { name: 'Sellerie-Sani', hp: 58, w: 22, h: 52, dmg: 7, speed: 1.6, xp: 24, score: 300, scrap: 3 },
  koloss: { name: 'Kohlrabi-Koloss', hp: 480, w: 66, h: 108, dmg: 20, speed: 0.7, xp: 110, score: 1500, scrap: 16, heavy: true, elite: true },
  griller: { name: 'Grillmeister', hp: 420, w: 46, h: 66, dmg: 5, speed: 0.9, xp: 90, score: 1200, scrap: 14, heavy: true, elite: true },
};
export const BOSS = { name: 'DER BROKKOLOSSUS', title: 'Er ist gesund. Du gleich nicht mehr.', hp: 2600, w: 84, h: 150, xp: 400, score: 8000, end: 'Der Brokkolossus ist Suppe.' };
export const KING = { name: 'KÖNIG ROTKOHL', title: 'Seine Majestät lässt schön grillen.', hp: 3300, w: 84, h: 150, xp: 700, score: 14000, end: 'Der König ist jetzt Beilage. Welt 1 gehört dir.', king: true };
export const WOLF = { name: 'FLEISCHWOLF 3000', title: 'Garantie abgelaufen. Deine auch.', hp: 2900, w: 84, h: 150, xp: 1000, score: 18000, end: 'Reif für den Wertstoffhof. Welt 2 gehört dir.', wolf: true };
export const SPIT = { name: 'DER DÖNERMINATOR', title: 'Er kommt wieder. Mit alles und scharf.', hp: 3000, w: 84, h: 150, xp: 1300, score: 22000, end: 'Hasta la vista, Fladenbrot. Welt 3 gehört dir.', spit: true };
export const WORM = { name: 'DER WURMFORTSATZ', title: 'Der Blinddarm der Wüste. Leicht gereizt.', hp: 3100, w: 84, h: 150, xp: 1600, score: 26000, end: 'Erfolgreich entfernt. Welt 4 gehört dir.', worm: true };
export const TOFU = { name: 'GENERAL TOFU', title: 'Er schmeckt nach nichts. Er kann aber alles nachmachen.', hp: 3000, w: 84, h: 150, xp: 1400, score: 24000, end: 'Außen weich. Innen beleidigt.', tofu: true };
/** Which drawings and which plan a boss uses. */
export const lookOf = (def) => (def.tofu ? (def.titan ? 'titan' : 'tofu') : def.worm ? 'worm' : def.spit ? 'spit' : def.wolf ? 'wolf' : !!def.king);
