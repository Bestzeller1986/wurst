// Rooms with a four-letter code. One device is the host, the others connect to it directly.
// The public PeerJS server only introduces the devices to each other. No account and no secret key are needed.
import { Peer } from 'peerjs';
import { HEROES, HERO_IDS } from '../data/heroes.js';
import { WEAPONS, GUNS, MELEE, TOSS, upgradesFor } from '../data/weapons.js';

export const VERSION = 8;
export const MAX = 4;
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ';
const PREFIX = 'wurst-raum-';
export const cleanCode = (text) => [...String(text).toUpperCase()].filter((c) => LETTERS.includes(c)).join('').slice(0, 4);

/** Never trust what comes over the wire: only known heroes, weapons and numbers get in. */
export function cleanMember(m) {
  const hero = HERO_IDS.includes(m?.hero) ? m.hero : 'sausage';
  const guns = (Array.isArray(m?.guns) ? m.guns : []).filter((id) => GUNS.includes(id) && !WEAPONS[id].hero).slice(0, 2);
  const ups = {};
  for (const id of [...GUNS, ...MELEE, ...TOSS]) for (const k of upgradesFor(id)) { const v = Math.floor(Number(m?.ups?.[id]?.[k])); if (v > 0) (ups[id] ??= {})[k] = Math.min(3, v); }
  return { hero, guns: guns.length ? guns : ['pistole'], melee: MELEE.includes(m?.melee) ? m.melee : 'faust', toss: TOSS.includes(m?.toss) ? m.toss : 'gurke', own: !!m?.own, ups, name: String(m?.name ?? '').slice(0, 14) || HEROES[hero].name, key: String(m?.key ?? '').slice(0, 24) };
}
function options() {
  // Only for tests: ?peer=localhost:9000 uses an own introduction server.
  const own = new URLSearchParams(location.search).get('peer');
  if (!own) return {};
  const [host, port] = own.split(':');
  return { host, port: +port, path: '/', secure: false, config: { iceServers: [] } };
}

export class Room {
  /** on: {change(), start(message), data(slot, message), close(reason), lost(slot), back(slot)} */
  constructor(on) { this.on = on; this.role = null; this.code = ''; this.members = []; this.slot = 0; this.playing = false; this.lines = new Map(); }

  host(me, again = 0) {
    this.role = 'host'; this.slot = 0; this.members = [{ ...cleanMember(me), here: true }];
    this.code = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
    const peer = this.peer = new Peer(PREFIX + this.code, options());
    peer.on('open', () => { this.open = true; this.on.change(); });
    peer.on('error', (e) => {
      if (peer !== this.peer) return;
      if (e.type === 'unavailable-id' && again < 5) { peer.destroy(); this.host(me, again + 1); return; }
      if (!this.open) this.close(e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error' ? 'Kein Kontakt zum Vermittlungsdienst. Bist du online?' : 'Der Raum konnte nicht geöffnet werden.');
    });
    // Losing the introduction server does not hurt running games, but new friends could not join.
    peer.on('disconnected', () => { if (peer === this.peer && !peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch { /* already gone */ } }, 1500); });
    peer.on('connection', (line) => { line.on('data', (m) => this.fromGuest(line, m)); line.on('close', () => this.gone(line)); line.on('error', () => this.gone(line)); });
  }
  fromGuest(line, m) {
    if (!m || typeof m !== 'object') return;
    const slot = [...this.lines].find(([, l]) => l === line)?.[0];
    if (m.t === 'hello') {
      if (m.v !== VERSION) { line.send({ t: 'no', why: 'Ihr habt verschiedene Fassungen des Spiels. Bitte beide die Seite neu laden.' }); return; }
      const who = cleanMember(m.me);
      const known = who.key ? this.members.findIndex((x, i) => i > 0 && x.key === who.key) : -1;
      if (known > 0) {
        this.lines.set(known, line); this.members[known].here = true;
        line.send({ t: 'you', slot: known }); this.tell();
        if (this.playing) this.on.back(known, line);
        return;
      }
      if (this.playing) { line.send({ t: 'no', why: 'Die Runde läuft schon. Warte, bis sie im Raum zurück sind.' }); return; }
      if (this.members.length >= MAX) { line.send({ t: 'no', why: 'Der Raum ist voll. Mehr als vier geht nicht.' }); return; }
      const n = this.members.push({ ...who, here: true }) - 1;
      this.lines.set(n, line); line.send({ t: 'you', slot: n }); this.tell();
    } else if (slot === undefined) return;
    else if (m.t === 'me' && !this.playing) { this.members[slot] = { ...cleanMember({ ...m.me, key: this.members[slot].key }), here: true }; this.tell(); } else if (m.t === 'bye') { this.gone(line, true); } else this.on.data(slot, m);
  }
  gone(line, forGood = false) {
    const slot = [...this.lines].find(([, l]) => l === line)?.[0];
    if (slot === undefined) return;
    this.lines.delete(slot);
    if (this.playing) { this.members[slot].here = false; if (forGood) this.members[slot].key = ''; this.on.lost(slot); this.tell(); return; }
    this.drop(slot); this.tell();
  }
  drop(slot) {
    this.members.splice(slot, 1);
    this.lines = new Map([...this.lines].map(([s, l]) => [s > slot ? s - 1 : s, l]));
    for (const [s, l] of this.lines) l.send({ t: 'you', slot: s });
  }
  /** Sends the list of players to everybody. */
  tell() { const list = this.members.map(({ hero, name, here }) => ({ hero, name, here })); for (const l of this.lines.values()) l.send({ t: 'room', list }); this.on.change(); }
  start(seed, level, ease) {
    this.playing = true;
    const crew = this.members.map(({ hero, guns, melee, toss, own, ups, name }) => ({ hero, guns, melee, toss, own, ups, name }));
    const message = { t: 'go', seed, level, ease, crew };
    for (const l of this.lines.values()) l.send(message);
    return (this.running = message);
  }
  /** After a round everybody is back in the room; those who left are taken off the list. */
  finish() {
    this.playing = false;
    if (this.role !== 'host') return;
    for (let i = this.members.length - 1; i > 0; i--) if (!this.members[i].here) this.drop(i);
    this.tell();
  }
  send(slot, message) { const l = this.lines.get(slot); if (l?.open && (l.dataChannel?.bufferedAmount ?? 0) < 200000) l.send(message); }

  join(code, me, again = 0) {
    this.role = 'guest'; this.code = code; this.mine = me;
    const peer = this.peer = new Peer(options());
    let answered = false;
    const fail = (why) => { if (peer !== this.peer) return; if (this.playing && again < 6) { this.retry(again); return; } this.close(why); };
    const late = setTimeout(() => { if (!answered) fail('Keine Antwort. Stimmt der Code, und ist der Raum noch offen?'); }, 15000);
    peer.on('error', (e) => { clearTimeout(late); if (answered && e.type !== 'peer-unavailable') return; fail(e.type === 'peer-unavailable' ? 'Diesen Raum gibt es nicht. Prüf den Code.' : 'Keine Verbindung. Bist du online?'); });
    peer.on('open', () => {
      const line = this.line = peer.connect(PREFIX + code, { reliable: true });
      line.on('open', () => line.send({ t: 'hello', v: VERSION, me }));
      line.on('data', (m) => {
        if (peer !== this.peer || !m) return;
        answered = true; clearTimeout(late); again = 0;
        if (m.t === 'no') this.close(m.why); else if (m.t === 'you') { this.slot = m.slot; this.on.change(); } else if (m.t === 'room') { this.members = m.list; this.open = true; this.on.change(); } else if (m.t === 'go') { this.playing = true; this.on.start(m); } else this.on.data(0, m);
      });
      line.on('close', () => fail('Der Raum wurde geschlossen.'));
    });
  }
  retry(again) { this.peer?.destroy(); this.peer = null; this.on.lost(0); this.timer = setTimeout(() => this.join(this.code, this.mine, again + 1), 1200 + again * 900); }
  /** A guest's own message to the host. */
  say(message) { if (this.line?.open) this.line.send(message); }
  setMe(me) {
    this.mine = me;
    if (this.role === 'host') { this.members[0] = { ...cleanMember(me), here: true }; this.tell(); } else this.say({ t: 'me', me });
  }
  close(why) {
    if (!this.role) return;
    if (this.role === 'guest') this.say({ t: 'bye' });
    clearTimeout(this.timer);
    const { peer } = this; this.peer = null; this.role = null; this.open = this.playing = false; this.members = []; this.lines = new Map(); this.line = null;
    // Give a last message the time to leave.
    setTimeout(() => peer?.destroy(), 150);
    this.on.close(why);
  }
}
