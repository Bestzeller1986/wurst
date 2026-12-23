# Bruce, Bob & Sausage

Action-Jump-and-Run für PC, iPad und iPhone: https://bestzeller1986.github.io/wurst/

- `index.html`, `icon-180.png`, `version.txt`: das fertige Spiel (gebaut, nicht von Hand ändern). `neu/` ist dieselbe Fassung unter der Vorschau-Adresse.
- `neu-quelle/`: Quelltext. `npm install`, `npm run build`, danach `dist/*` ins Hauptverzeichnis und nach `neu/` kopieren.
- Tests: `npm test`, `node tests/browser.mjs`, `node tests/together.mjs` (mehrere Spieler).
- `alt/` und `quelle/`: das frühere Spiel mit zehn Leveln, weiter spielbar unter `/wurst/alt/`.

Mehrspieler: Die Geräte verbinden sich direkt miteinander. Der öffentliche Dienst PeerJS (0.peerjs.com) vermittelt nur den Raum-Code. Es gibt keine Konten und keine geheimen Schlüssel. Spielstände liegen im Browser des jeweiligen Geräts.
