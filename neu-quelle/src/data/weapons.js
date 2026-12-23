// Times are in ticks (60 per second), lengths in pixels. Every weapon can be upgraded in three steps per value.
const lvl = (n) => ({ stat: 'level', goal: n, text: `Erreiche Stufe ${n}` });
export const WEAPONS = {
  pistole: { name: 'Kleinlaut', cls: 'Pistole', kind: 'bullet', dmg: 13, rate: 13, mag: 12, reload: 55, range: 420, speed: 13, spread: 0.02, kick: 1.5, text: 'Klein, laut, zuverlässig. Wie Tante Erna.', unlock: null },
  mp: { name: 'Rasselbande', cls: 'Maschinenpistole', kind: 'bullet', dmg: 8, rate: 4, mag: 36, reload: 75, range: 340, speed: 13, spread: 0.1, kick: 1, text: 'Trifft alles. Manchmal sogar das Ziel.', unlock: { stat: 'found.mp', goal: 1, text: 'Versteckt in den Baumkronen von Level 1' } },
  schrot: { name: 'Türöffner', cls: 'Schrotflinte', kind: 'bullet', dmg: 9, pellets: 8, rate: 42, mag: 6, reload: 95, range: 210, speed: 14, spread: 0.24, kick: 6, push: 6, text: 'Klopft nur einmal an.', unlock: { stat: 'found.schrot', goal: 1, text: 'Liegt in der Höhle von Level 1' } },
  sturm: { name: 'Klartext', cls: 'Sturmgewehr', kind: 'bullet', dmg: 14, rate: 7, mag: 30, reload: 85, range: 480, speed: 15, spread: 0.04, kick: 1.6, text: 'Sagt, was Sache ist. Dreißigmal.', unlock: lvl(2) },
  sniper: { name: 'Fernweh', cls: 'Präzisionsgewehr', kind: 'rail', dmg: 85, rate: 62, mag: 4, reload: 110, range: 900, speed: 0, spread: 0, kick: 8, push: 8, text: 'Geht durch alles durch. Auch durch Ausreden.', unlock: lvl(5) },
  granat: { name: 'Kartoffelpost', cls: 'Granatwerfer', kind: 'grenade', dmg: 60, radius: 74, rate: 38, mag: 5, reload: 105, range: 600, speed: 9.5, spread: 0.03, kick: 5, text: 'Heiß, mehlig und mit Zeitzünder.', unlock: { stat: 'bosses', goal: 1, text: 'Besiege den Brokkolossus' } },
  rakete: { name: 'Paketbote', cls: 'Raketenwerfer', kind: 'rocket', dmg: 100, radius: 92, rate: 60, mag: 2, reload: 130, range: 900, speed: 7, spread: 0, kick: 9, text: 'Klingelt nicht. Wirft es durchs Fenster.', unlock: lvl(7) },
  flamme: { name: 'Flambierer', cls: 'Flammenwerfer', kind: 'flame', dmg: 4, rate: 2, mag: 110, reload: 120, range: 150, speed: 6.5, spread: 0.16, kick: 0.3, burn: 150, text: 'Medium, durch oder Asche?', unlock: { stat: 'found.flamme', goal: 1, text: 'Versteckt hinter einer brüchigen Wand in Level 1' } },
  tesla: { name: 'Toaster-Tesla', cls: 'Elektrowaffe', kind: 'arc', dmg: 17, rate: 14, mag: 18, reload: 90, range: 230, speed: 0, spread: 0, kick: 1, text: 'Springt von Gegner zu Gegner. Knusprig von beiden Seiten.', unlock: lvl(6) },
  ente: { name: 'Quietsch-Kommando', cls: 'Fantasiewaffe', kind: 'duck', dmg: 48, radius: 60, rate: 34, mag: 4, reload: 110, range: 900, speed: 5, spread: 0.2, kick: 2, text: 'Badeenten mit Verfolgungswahn.', unlock: { stat: 'found.ente', goal: 1, text: 'Versteckt hinter dem Wasserfall von Level 1' } },
  senfkanone: { name: 'Senfgatling „Extrascharf“', cls: 'Sausages Spezialwaffe', kind: 'mustard', dmg: 9, rate: 4, mag: 60, reload: 90, range: 330, speed: 10, spread: 0.09, kick: 1, slow: 90, hero: 'sausage', text: 'Klebt, brennt und macht Gegner langsam. Nur für Würste.', unlock: null },

  faust: { name: 'Blanke Fäuste', cls: 'Nahkampf', kind: 'melee', dmg: 18, rate: 18, range: 40, push: 4, text: 'Immer dabei. Kostet nichts. Tut weh.', unlock: null },
  schlaeger: { name: 'Argument', cls: 'Baseballschläger', kind: 'melee', dmg: 30, rate: 26, range: 54, push: 9, deflect: true, text: 'Schlägt auch Kugeln zurück.', unlock: null },
  hammer: { name: 'Hausmeister', cls: 'Vorschlaghammer', kind: 'melee', dmg: 72, rate: 50, range: 60, push: 12, shake: 8, text: 'Repariert alles. Endgültig.', unlock: lvl(3) },
  saege: { name: 'Vegetarierschreck', cls: 'Kettensäge', kind: 'melee', dmg: 9, rate: 5, range: 52, push: 1, saw: true, text: 'Hält der Boss für eine Gemüsereibe.', unlock: lvl(4) },
  elektro: { name: 'Weidezaun', cls: 'Elektroschocker', kind: 'melee', dmg: 24, rate: 24, range: 56, push: 3, stun: 70, text: 'Legt Gegner kurz lahm.', unlock: { stat: 'kills', goal: 60, text: 'Besiege insgesamt 60 Gegner' } },
};
export const GUNS = Object.keys(WEAPONS).filter((id) => WEAPONS[id].kind !== 'melee');
export const MELEE = Object.keys(WEAPONS).filter((id) => WEAPONS[id].kind === 'melee');

export const UPGRADES = { dmg: 'Schaden', mag: 'Magazin', reload: 'Nachladen', range: 'Reichweite' };
export const UPGRADE_PRICE = [40, 90, 180];
const GAIN = { dmg: 0.15, mag: 0.25, reload: -0.13, range: 0.12 };

/** The weapon's values with upgrades applied. ups: {dmg: 0..3, ...} */
export function tuned(id, ups = {}) {
  const w = { id, ...WEAPONS[id] };
  for (const [key, gain] of Object.entries(GAIN)) if (w[key]) w[key] *= 1 + gain * (ups[key] ?? 0);
  if (w.mag) w.mag = Math.round(w.mag);
  return w;
}
export const upgradesFor = (id) => Object.keys(UPGRADES).filter((key) => WEAPONS[id][key]);
