// speed: pixels per tick, jump: launch speed, hp: life. A tile is 24 pixels.
export const HEROES = {
  sausage: {
    name: 'Sausage', title: 'Die Legende in Pelle', hp: 100, speed: 3.6, jump: 11, h: 50, w: 20, weight: 1, melee: 1,
    about: 'Hält sich für unsterblich, weil sie kein Haltbarkeitsdatum lesen kann.',
    plus: 'Fliegt bis zu 10 Sekunden', minus: 'Denkt nie nach',
    special: 'Senf-Tornado', specialText: 'Dreht durch und spritzt kochenden Senf in alle Richtungen.', cooldown: 11, signature: 'senfkanone', unlock: null,
  },
  bruce: {
    name: 'Bruce', title: 'Der mit der Tolle', hp: 110, speed: 4.1, jump: 11.2, h: 54, w: 20, weight: 1, melee: 1.3,
    about: 'Trainiert sogar seine Augenbrauen. Haut erst zu, fragt dann nicht nach.',
    plus: 'Schnell, starke Fäuste, Doppelsprung', minus: 'Eitel bis zur Schmerzgrenze',
    special: 'Blitzfaust', specialText: 'Schießt als Blitz nach vorn und zerlegt alles auf dem Weg.', signature: 'foen', cooldown: 7, doubleJump: true, unlock: null,
  },
  bob: {
    name: 'Bob', title: 'Kopf durch die Wand', hp: 170, speed: 3, jump: 10.8, h: 54, w: 28, weight: 2, melee: 1.6,
    about: 'Hat mal einen Zug aufgehalten. Er dachte, das wäre sein Bus.',
    plus: 'Viel Leben, kaum umzuwerfen', minus: 'Langsam, auch im Kopf',
    special: 'Rammbob', specialText: 'Rennt mit dem Kopf voraus durch Mauern und Gegner.', signature: 'ziegel', cooldown: 9, unlock: null,
  },
  manni: {
    name: 'Manni Mettigel', title: 'Halb Tier, halb Buffet', hp: 200, speed: 2.7, jump: 10.8, h: 62, w: 34, weight: 3, melee: 2,
    about: 'Entstand auf einer Betriebsfeier 1987 und ist seitdem wütend.',
    plus: 'Härteste Schläge, meistes Leben', minus: 'Großes Ziel, sehr langsam',
    special: 'Zwiebelbeben', specialText: 'Stampft auf. Alles am Boden fliegt hoch und weint.', signature: 'hack', cooldown: 9, unlock: { stat: 'kills', goal: 100, text: 'Besiege insgesamt 100 Gegner' },
  },
  nick: {
    name: 'Nudel-Nick', title: 'Al dente und auf der Flucht', hp: 65, speed: 5, jump: 11.8, h: 60, w: 14, weight: 0.7, melee: 0.8,
    about: 'Ausgeliefert hat er noch nie etwas. Aber er war immer der Erste, der weg war.',
    plus: 'Rasend schnell, Dreifachsprung', minus: 'Hält fast nichts aus',
    special: 'Zeit-Spaghetti', specialText: 'Alles außer Nick läuft drei Sekunden in Zeitlupe.', signature: 'nudel', cooldown: 13, doubleJump: true, tripleJump: true, unlock: { stat: 'fastWin', goal: 1, text: 'Schaffe ein Level in unter 5 Minuten' },
  },
  schraube: {
    name: 'Dr. Schraube', title: 'Garantie abgelaufen', hp: 90, speed: 3.4, jump: 11, h: 50, w: 20, weight: 1, melee: 0.8,
    about: 'Drei Doktortitel, alle selbst gedruckt. Der Toaster hört auf Sie.',
    plus: 'Lädt schneller nach, baut Helfer', minus: 'Schwach im Nahkampf',
    special: 'Toasti 3000', specialText: 'Stellt einen Toaster auf, der auf alles schießt, was sich bewegt.', signature: 'schrauber', cooldown: 12, reload: 0.6, unlock: { stat: 'scrapTotal', goal: 250, text: 'Sammle insgesamt 250 Schrott' },
  },
  nebel: {
    name: 'Nebel', title: 'Niemand hat ihn eingeladen', hp: 80, speed: 3.9, jump: 11.4, h: 56, w: 18, weight: 0.8, melee: 1.2,
    about: 'Spricht nur in Rätseln. Meistens, weil er die Frage nicht verstanden hat.',
    plus: 'Teleport durch Gegner und Kugeln', minus: 'Wenig Leben',
    special: 'Schattenschritt', specialText: 'Verschwindet und taucht mit einer Explosion weiter vorn wieder auf.', signature: 'sterne', cooldown: 4.5, unlock: { stat: 'deathless', goal: 1, text: 'Schaffe ein Level, ohne zu sterben' },
  },
  kalle: {
    name: 'Kalle Kaktus', title: 'Umarmt gern. Leider.', hp: 105, speed: 3.5, jump: 11, h: 54, w: 22, weight: 1, melee: 1.1,
    about: 'Sieben Kaffee, null Hemmungen. Lacht über Witze, bevor sie erzählt werden.',
    plus: 'Stacheln verletzen Angreifer', minus: 'Unruhige Hände, streut beim Schießen',
    special: 'Stachel-Konfetti', specialText: 'Feuert 24 Stacheln in alle Richtungen.', signature: 'kaktus', cooldown: 7, thorns: 14, unlock: { stat: 'secrets', goal: 3, text: 'Finde 3 Verstecke' },
  },
  uschi: {
    name: 'Panzer-Uschi', title: 'Einbauküche mit Beinen', hp: 150, speed: 2.8, jump: 10.8, h: 58, w: 28, weight: 3, melee: 1.4,
    about: 'Hat ihre Rüstung aus einem Backofen geschweißt. Umluft inklusive.',
    plus: 'Rüstung schluckt ein Drittel Schaden', minus: 'Langsam und schwer',
    special: 'Ofen auf', specialText: 'Vier Sekunden unverwundbar, Kugeln prallen zurück.', signature: 'suppe', cooldown: 14, armor: 0.67, unlock: { stat: 'bosses', goal: 1, text: 'Besiege den Brokkolossus' },
  },
};
export const HERO_IDS = Object.keys(HEROES);
