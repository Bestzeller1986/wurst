// All sounds and all music are made by the synthesizer in the browser. No files, no downloads.
const NOTE = (n) => 440 * 2 ** ((n - 69) / 12);
let ctx = null; let out = null; let music = null; let sound = null; let hiss = null; let echo = null;
const vol = { music: 0.6, sound: 0.8 };
let muted = false;

export function unlock() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!ctx) {
    ctx = new Ctx();
    out = ctx.createDynamicsCompressor(); out.threshold.value = -16; out.ratio.value = 5; out.connect(ctx.destination);
    music = ctx.createGain(); sound = ctx.createGain(); music.connect(out); sound.connect(out);
    echo = ctx.createDelay(0.6); echo.delayTime.value = 0.23; const back = ctx.createGain(); back.gain.value = 0.3; const wet = ctx.createGain(); wet.gain.value = 0.3; echo.connect(back); back.connect(echo); echo.connect(wet); wet.connect(music);
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    apply();
    setInterval(schedule, 60);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
const apply = () => { if (!ctx) return; music.gain.setTargetAtTime(muted ? 0 : vol.music * 0.42, ctx.currentTime, 0.05); sound.gain.setTargetAtTime(muted ? 0 : vol.sound * 0.75, ctx.currentTime, 0.02); };
export const setVolume = (m, s) => { vol.music = m; vol.sound = s; apply(); };
export const setMuted = (m) => { muted = m; apply(); };
export const audioState = () => ({ state: ctx?.state ?? 'none', track, step });

function tone(to, type, f0, f1, at, len, gain, attack = 0.004) {
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(Math.max(20, f0), at); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + len);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + attack); g.gain.exponentialRampToValueAtTime(0.0008, at + len);
  o.connect(g); g.connect(to); o.start(at); o.stop(at + len + 0.02);
}
function noise(to, kind, f0, f1, at, len, gain, q = 0.8) {
  const s = ctx.createBufferSource(); s.buffer = hiss; s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(f0, at); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), at + len);
  const g = ctx.createGain(); g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(0.0008, at + len);
  s.connect(f); f.connect(g); g.connect(to); s.start(at, Math.random() * 0.8); s.stop(at + len + 0.02);
}
/** A squeaky voice without words. */
function voice(pitch, shape, at = 0, gain = 0.2) {
  let t = ctx.currentTime + at;
  for (const [semi, len, vowel] of shape) {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; const f = pitch * 2 ** (semi / 12);
    o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 0.86, t + len);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.015); g.gain.setValueAtTime(gain, t + len * 0.6); g.gain.linearRampToValueAtTime(0, t + len);
    for (const [freq, q, k] of { a: [[800, 7, 1], [1200, 9, 0.7]], o: [[450, 7, 1], [850, 9, 0.6]], i: [[320, 7, 1], [2300, 10, 0.6]], u: [[320, 7, 1], [750, 8, 0.4]] }[vowel]) { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = freq; b.Q.value = q; const kk = ctx.createGain(); kk.gain.value = k * 2.4; o.connect(b); b.connect(kk); kk.connect(g); }
    g.connect(sound); o.start(t); o.stop(t + len + 0.02); t += len * 0.92;
  }
}
const PITCH = { sausage: 330, bruce: 150, bob: 105, manni: 82, nick: 290, schraube: 230, nebel: 170, kalle: 260, uschi: 195 };

const last = new Map();
export function play(name, e = {}) {
  if (!ctx || ctx.state !== 'running' || muted) return;
  const t = ctx.currentTime;
  const gap = { spark: 0.05, splat: 0.05, scrap: 0.04, kill: 0.04, burn: 0.2, clang: 0.05, step: 0.1, flap: 0.12, smash: 0.05 }[name] ?? 0.025;
  if (t - (last.get(name) ?? -1) < gap) return;
  last.set(name, t);
  const S = sound; const r = 0.94 + Math.random() * 0.12;
  const thump = (g = 0.5, f = 150, len = 0.18) => tone(S, 'sine', f * r, 38, t, len, g);
  const gun = { pistole: () => { noise(S, 'lowpass', 5200, 500, t, 0.11, 0.42); thump(0.35, 230, 0.09); }, mp: () => { noise(S, 'bandpass', 2600 * r, 700, t, 0.07, 0.5); thump(0.22, 200, 0.06); }, sturm: () => { noise(S, 'lowpass', 4200 * r, 400, t, 0.1, 0.42); thump(0.32, 180, 0.08); }, schrot: () => { noise(S, 'lowpass', 3800, 160, t, 0.34, 0.75); thump(0.7, 170, 0.25); noise(S, 'bandpass', 2200, 1800, t + 0.34, 0.05, 0.2); noise(S, 'bandpass', 1500, 1200, t + 0.44, 0.06, 0.2); }, sniper: () => { noise(S, 'lowpass', 8000, 200, t, 0.5, 0.6); tone(S, 'sawtooth', 1900, 120, t, 0.28, 0.16); thump(0.6, 210, 0.3); }, granat: () => { tone(S, 'sine', 320, 90, t, 0.16, 0.5); noise(S, 'lowpass', 900, 200, t, 0.12, 0.35); }, rakete: () => { noise(S, 'bandpass', 500, 2400, t, 0.55, 0.5); thump(0.5, 140, 0.22); }, flamme: () => noise(S, 'bandpass', 620 * r, 420, t, 0.16, 0.2), tesla: () => { tone(S, 'square', 1500 * r, 300, t, 0.12, 0.09); noise(S, 'highpass', 3800, 5000, t, 0.12, 0.2); }, ente: () => { tone(S, 'square', 820, 1240, t, 0.07, 0.12); tone(S, 'square', 1240, 640, t + 0.07, 0.12, 0.12); }, foen: () => { noise(S, 'bandpass', 900 * r, 1300, t, 0.13, 0.22, 1.4); tone(S, 'sawtooth', 210 * r, 220 * r, t, 0.1, 0.03); }, ziegel: () => { thump(0.6, 150, 0.16); noise(S, 'lowpass', 1400, 300, t, 0.12, 0.45); }, hack: () => { noise(S, 'lowpass', 1100, 180, t, 0.24, 0.8, 3); thump(0.6, 130, 0.2); }, nudel: () => { noise(S, 'highpass', 1200, 5200, t, 0.13, 0.32); noise(S, 'lowpass', 6000, 900, t + 0.1, 0.07, 0.6); }, schrauber: () => { tone(S, 'sawtooth', 420 * r, 900, t, 0.09, 0.08); noise(S, 'bandpass', 3000, 2400, t, 0.05, 0.25); }, sterne: () => { for (const k of [0, 0.03, 0.06]) noise(S, 'highpass', 3600 * r, 6400, t + k, 0.08, 0.2); tone(S, 'sine', 1300, 500, t, 0.16, 0.08); }, kaktus: () => { tone(S, 'sine', 260, 520, t, 0.12, 0.35); noise(S, 'lowpass', 1000, 300, t, 0.1, 0.35); }, suppe: () => { tone(S, 'sine', 180, 70, t, 0.2, 0.55); noise(S, 'bandpass', 700, 240, t, 0.2, 0.4, 3); }, senfkanone: () => { noise(S, 'bandpass', 900 * r, 300, t, 0.07, 0.34, 2); tone(S, 'square', 190 * r, 90, t, 0.05, 0.1); } };
  const boom = (k) => { noise(S, 'lowpass', 2400, 70, t, 0.55 * k, 0.8); tone(S, 'sine', 120, 28, t, 0.5 * k, 0.8); noise(S, 'highpass', 2500, 900, t, 0.12, 0.2); };
  ({
    shot: () => gun[e.weapon]?.(),
    boom: () => boom(Math.min(1.5, (e.radius ?? 60) / 60)), veg: () => { boom(0.7); noise(S, 'bandpass', 500, 200, t, 0.2, 0.4, 3); }, shadow: () => { tone(S, 'sine', 900, 60, t, 0.35, 0.4); noise(S, 'bandpass', 3000, 300, t, 0.3, 0.3); }, quack: () => { boom(0.6); tone(S, 'square', 700, 380, t, 0.16, 0.12); },
    swing: () => noise(S, 'bandpass', 700, 2200, t, 0.12, 0.28, 1.5), saw: () => { tone(S, 'sawtooth', 95 * r, 130, t, 0.1, 0.16); noise(S, 'bandpass', 1800, 2400, t, 0.09, 0.12); },
    press: () => { thump(0.8, 120, 0.22); noise(S, 'bandpass', 900, 300, t, 0.16, 0.5); tone(S, 'square', 210, 190, t, 0.12, 0.06); }, fall: () => { thump(0.4, 120, 0.12); noise(S, 'lowpass', 700, 200, t, 0.16, 0.3); }, groan: () => voice(88 * r, [[0, 0.22, 'u'], [-3, 0.4, 'o']], 0, 0.22), bell: () => { tone(S, 'square', 880, 880, t, 0.09, 0.07); tone(S, 'square', 660, 660, t + 0.12, 0.09, 0.07); }, horn: () => { tone(S, 'sawtooth', 233, 226, t, 0.6, 0.16); tone(S, 'sawtooth', 311, 302, t, 0.6, 0.14); noise(S, 'lowpass', 900, 200, t, 1, 0.4); }, gust: () => noise(S, 'bandpass', 380, 900, t, 0.9, 0.4, 1.4), coffee: () => noise(S, 'bandpass', 900, 400, t, 0.1, 0.16),
    cannon: () => { boom(1.1); tone(S, 'square', 180, 60, t, 0.18, 0.12); }, rifle: () => { noise(S, 'highpass', 4200, 700, t, 0.14, 0.5); tone(S, 'square', 900, 120, t, 0.12, 0.12); noise(S, 'lowpass', 600, 120, t + 0.06, 0.4, 0.2); }, whistle: () => tone(S, 'sine', 1500, 420, t, 0.78, 0.07), beam: () => { tone(S, 'sawtooth', 220, 880, t, 0.5, 0.18); tone(S, 'square', 110, 440, t, 0.5, 0.1); noise(S, 'bandpass', 1800, 3200, t, 0.45, 0.24, 2); }, patch: () => [0, 5].forEach((n, i) => tone(S, 'triangle', NOTE(74 + n), NOTE(74 + n), t + i * 0.06, 0.12, 0.09)), firework: () => { noise(S, 'highpass', 1600, 500, t, 0.3, 0.26); thump(0.4, 130, 0.2); noise(S, 'highpass', 6000, 4000, t + 0.12, 0.4, 0.08); },
    smash: () => { thump(0.6, 190, 0.14); noise(S, 'lowpass', 1800, 300, t, 0.1, 0.4); }, spark: () => noise(S, 'highpass', 3000 * r, 2000, t, 0.04, 0.12), splat: () => noise(S, 'lowpass', 900 * r, 200, t, 0.09, 0.22), acidsplat: () => noise(S, 'bandpass', 700, 250, t, 0.18, 0.28, 3), clang: () => { for (const f of [1240, 1870, 2630]) tone(S, 'triangle', f * r, f * r, t, 0.16, 0.09); },
    kill: () => { noise(S, 'lowpass', 1500, 140, t, 0.16, 0.42); tone(S, 'square', 330 * r, 70, t, 0.2, 0.12); if (Math.random() < 0.4) voice(e.kind === 'griller' || e.kind === 'keiler' ? 95 : 270 * r, [[5, 0.07, 'a'], [-3, 0.13, 'u']], 0, 0.09); },
    jump: () => tone(S, 'square', 210 * r, 430, t, 0.11, 0.07), airjump: () => tone(S, 'square', 330 * r, 720, t, 0.12, 0.07), land: () => { if (e.hard) thump(0.3, 110, 0.1); }, step: () => noise(S, 'lowpass', 600 * r, 260, t, 0.04, 0.07), slide: () => noise(S, 'bandpass', 1400, 400, t, 0.26, 0.2), flap: () => noise(S, 'lowpass', 420 * r, 180, t, 0.09, 0.3),
    ouch: () => { thump(0.4, 170, 0.12); voice(PITCH[e.hero] ?? 200, [[4, 0.08, 'a'], [-2, 0.12, 'u']]); }, death: () => { voice(PITCH[e.hero] ?? 200, [[6, 0.14, 'a'], [2, 0.16, 'o'], [-6, 0.4, 'u']], 0, 0.26); [0, 1, 2].forEach((i) => tone(S, 'square', 330 - i * 70, 150 - i * 30, t + 0.12 + i * 0.13, 0.16, 0.08)); },
    special: () => { voice(PITCH[e.hero] ?? 200, [[0, 0.09, 'i'], [5, 0.09, 'a'], [9, 0.24, 'a']], 0, 0.28); tone(S, 'sawtooth', 150, 900, t, 0.3, 0.1); }, whirl: () => noise(S, 'bandpass', 800, 1600, t, 0.12, 0.16),
    reload: () => { noise(S, 'bandpass', 2400, 2000, t, 0.03, 0.22); noise(S, 'bandpass', 1500, 1300, t + 0.13, 0.04, 0.22); }, loaded: () => { noise(S, 'bandpass', 3000, 2400, t, 0.03, 0.26); tone(S, 'square', 880, 880, t, 0.04, 0.04); }, swap: () => noise(S, 'bandpass', 1900, 2900, t, 0.05, 0.2),
    scrap: () => { const f = 1050 * 2 ** (Math.floor(Math.random() * 3) / 6); tone(S, 'triangle', f, f, t, 0.07, 0.13); tone(S, 'triangle', f * 1.5, f * 1.5, t + 0.05, 0.12, 0.11); }, heal: () => [0, 4, 7, 12].forEach((n, i) => tone(S, 'triangle', NOTE(72 + n), NOTE(72 + n), t + i * 0.05, 0.16, 0.15)),
    lob: () => { noise(S, 'bandpass', 700, 2100, t, 0.16, 0.3); }, crit: () => { tone(S, 'square', 880, 1760, t, 0.09, 0.1); }, whip: () => {}, splash: () => { boom(0.7); noise(S, 'highpass', 2600, 1400, t + 0.05, 0.4, 0.22); }, stink: () => { tone(S, 'sawtooth', 120, 58, t, 0.5, 0.2); noise(S, 'lowpass', 700, 200, t, 0.5, 0.4); }, mush: () => noise(S, 'lowpass', 900 * r, 200, t, 0.06, 0.25), refill: () => tone(S, 'triangle', NOTE(84), NOTE(84), t, 0.08, 0.05), gold: () => [0, 7, 12, 19].forEach((n, i) => tone(S, 'square', NOTE(74 + n), NOTE(74 + n), t + i * 0.05, 0.18, 0.08)), gun: () => { noise(S, 'highpass', 2200, 1200, t, 0.05, 0.3); tone(S, 'square', 300, 620, t + 0.05, 0.1, 0.09); }, frag: () => [0, 4, 7].forEach((n, i) => tone(S, 'square', NOTE(64 + n), NOTE(64 + n), t + i * 0.05, 0.14, 0.09)), timeup: () => { tone(S, 'square', 620, 610, t, 0.5, 0.12); tone(S, 'square', 466, 460, t + 0.12, 0.6, 0.1); }, double: () => [0, 0, 7, 12].forEach((n, i) => tone(S, 'square', NOTE(69 + n), NOTE(69 + n), t + i * 0.08, 0.16, 0.1)),
    chest: () => [0, 4, 7, 11, 12, 16].forEach((n, i) => tone(S, 'square', NOTE(67 + n), NOTE(67 + n), t + i * 0.07, 0.22, 0.08)), check: () => [0, 7, 12].forEach((n, i) => tone(S, 'square', NOTE(69 + n), NOTE(69 + n), t + i * 0.09, 0.2, 0.08)),
    alert: () => { tone(S, 'square', 660, 880, t, 0.07, 0.07); if (Math.random() < 0.5) voice(260 * r, [[0, 0.06, 'o'], [4, 0.1, 'i']], 0.05, 0.1); }, beep: () => tone(S, 'square', 1300, 1300, t, 0.04, 0.1), buzz: () => tone(S, 'sawtooth', 190, 320, t, 0.24, 0.1), snort: () => { noise(S, 'bandpass', 300, 180, t, 0.18, 0.6, 3); noise(S, 'bandpass', 320, 160, t + 0.2, 0.2, 0.6, 3); }, chomp: () => { thump(0.4, 260, 0.08); noise(S, 'highpass', 1800, 1000, t, 0.05, 0.26); }, spit: () => tone(S, 'sine', 420, 160, t, 0.1, 0.26), puff: () => noise(S, 'lowpass', 900, 220, t, 0.4, 0.34), flameloop: () => noise(S, 'bandpass', 500, 380, t, 0.26, 0.4), burn: () => noise(S, 'highpass', 2600, 1600, t, 0.08, 0.07), toast: () => { tone(S, 'square', 1600, 1100, t, 0.04, 0.08); noise(S, 'bandpass', 2600, 900, t, 0.05, 0.2); },
    crack: () => noise(S, 'highpass', 1800, 900, t, 0.08, 0.3), snap: () => { noise(S, 'bandpass', 900, 300, t, 0.16, 0.5, 2); thump(0.3, 160, 0.1); }, charge: () => noise(S, 'highpass', 5000, 7000, t, 0.06, 0.12), bolt: () => { noise(S, 'highpass', 2600, 500, t, 0.16, 0.6); boom(1.2); noise(S, 'lowpass', 220, 60, t + 0.1, 1.5, 0.6); }, roll: () => { noise(S, 'lowpass', 500, 260, t, 0.5, 0.3); thump(0.3, 120, 0.12); },
    rail2: () => { noise(S, 'bandpass', 1500 * r, 1200, t, 0.05, 0.14, 6); thump(0.16, 110, 0.06); },
    mash: () => { boom(0.7); noise(S, 'bandpass', 420, 160, t, 0.22, 0.45, 3); }, bounce: () => { tone(S, 'sine', 160, 620, t, 0.22, 0.4); tone(S, 'square', 220, 840, t, 0.16, 0.06); }, blub: () => tone(S, 'sine', 130 * r, 320, t, 0.09, 0.22), sting: () => { noise(S, 'highpass', 3200, 2200, t, 0.05, 0.16); tone(S, 'square', 1200 * r, 700, t, 0.06, 0.06); },
    crumble: () => { noise(S, 'lowpass', 700, 120, t, 0.32, 0.5); }, chip: () => noise(S, 'bandpass', 1500 * r, 800, t, 0.05, 0.3), creak: () => tone(S, 'sawtooth', 130, 90, t, 0.24, 0.06), gate: () => { noise(S, 'lowpass', 500, 110, t, 0.5, 0.6); thump(0.5, 90, 0.4); }, poof: () => noise(S, 'lowpass', 1100, 260, t, 0.22, 0.26),
    quake: () => { boom(1.1); }, root: () => { noise(S, 'lowpass', 800, 160, t, 0.2, 0.42); thump(0.4, 110, 0.18); }, rumble: () => noise(S, 'lowpass', 140, 90, t, 0.9, 0.9), leap: () => tone(S, 'sine', 90, 260, t, 0.3, 0.4), toss: () => noise(S, 'bandpass', 500, 1400, t, 0.2, 0.36), grunt: () => voice(70, [[0, 0.12, 'u'], [3, 0.16, 'o']], 0, 0.3), roar: () => { voice(62, [[0, 0.3, 'o'], [5, 0.5, 'a'], [0, 0.4, 'o']], 0, 0.55); noise(S, 'bandpass', 420, 170, t, 1.1, 0.7, 1.4); }, fart: () => { for (let i = 0; i < 9; i++) tone(S, 'sawtooth', 96 - i * 4 + Math.random() * 12, 60, t + i * 0.085, 0.09, 0.3); }, warn: () => [0, 0.15].forEach((d) => tone(S, 'square', 740, 740, t + d, 0.09, 0.1)),
    bosshurt: () => { boom(1.4); voice(66, [[7, 0.3, 'a'], [0, 0.6, 'u']], 0, 0.5); }, bossdead: () => { boom(1.6); boom(1.2); }, done: () => {}, win: () => [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => { tone(S, 'square', NOTE(64 + n), NOTE(64 + n), t + i * 0.12, i > 5 ? 0.7 : 0.16, 0.09); tone(S, 'triangle', NOTE(52 + n), NOTE(52 + n), t + i * 0.12, i > 5 ? 0.7 : 0.16, 0.16); }),
    click: () => { tone(S, 'square', 520, 780, t, 0.05, 0.08); noise(S, 'highpass', 3000, 3000, t, 0.02, 0.1); }, move: () => tone(S, 'square', 420, 420, t, 0.025, 0.04), buy: () => { noise(S, 'bandpass', 2600, 2000, t, 0.05, 0.3); [0, 5, 12].forEach((n, i) => tone(S, 'triangle', NOTE(76 + n), NOTE(76 + n), t + 0.05 + i * 0.05, 0.14, 0.14)); }, no: () => tone(S, 'square', 190, 130, t, 0.16, 0.12), hello: () => voice(PITCH[e.hero] ?? 200, [[0, 0.09, 'a'], [4, 0.09, 'i'], [2, 0.16, 'o']], 0, 0.24), feat: () => [0, 7, 12, 19].forEach((n, i) => tone(S, 'square', NOTE(72 + n), NOTE(72 + n), t + i * 0.07, 0.24, 0.07)),
  })[name]?.();
}

// Music: 16 steps per bar. Numbers are semitones above the root, null is a rest.
const _ = null;
const TRACKS = {
  war: { bpm: 132, swing: 0, root: 38, chords: [0, 0, 0, 5, 3, 3, 1, 0], bass: [0, _, 0, _, 7, _, 0, 0, 0, _, 0, _, 7, _, 5, 3], lead: [[12, _, _, 12, 12, _, 15, _, 19, _, _, _, 17, _, 15, _], [12, _, 14, _, 15, _, 17, _, 19, _, 20, _, 19, _, _, _], [24, _, _, 24, 22, _, 19, _, 20, _, _, 19, 17, _, _, _], [15, _, 17, 15, 14, _, 12, _, 11, _, _, 14, 12, _, _, _]], kick: 'x...x...x...x...', snare: 'x.xxx.x.x.xxxxxx', hat: '....x.......x...', tom: 'x.......x.....x.', voice: 'horn' },
  sky: { bpm: 144, swing: 0, root: 43, chords: [0, 0, 5, 5, 3, 3, 7, 7], bass: [0, _, 0, 0, 12, _, 0, _, 7, _, 7, 0, 10, _, 7, _], lead: [[12, _, _, _, 19, _, _, 17, 16, _, 17, _, 19, _, _, _], [24, _, _, 22, _, 19, _, _, 17, _, _, 16, _, 12, _, _], [12, _, 16, _, 19, _, 24, _, 26, _, 24, _, 19, _, _, _], [28, _, _, 26, 24, _, 22, _, 19, _, 17, _, 16, _, _, _]], kick: 'x..x..x.x..x..x.', snare: '....x.......x..x', hat: 'x.x.x.x.x.x.x.x.', tom: '............x.xx', voice: 'horn' },
  finale: { bpm: 164, swing: 0, root: 36, chords: [0, 0, 8, 8, 5, 5, 7, 11], bass: [0, 0, 12, 0, 0, 12, 0, 0, 7, 0, 12, 0, 8, 7, 5, 3], lead: [[24, _, 24, 24, _, 27, _, 24, _, 31, _, _, 30, _, 27, _], [24, _, _, 23, 24, _, 26, 27, _, 26, 24, _, 23, _, 20, _], [12, 15, 19, 24, 15, 19, 24, 27, 19, 24, 27, 31, 24, _, _, _], [32, _, 31, _, 27, _, 24, _, 26, _, 23, _, 19, _, 23, _]], kick: 'x.x.x.xxx.x.x.xx', snare: '....x..x....x.xx', hat: 'x.x.x.x.x.x.x.x.', tom: 'x..x..x...x..x..', crash: 1, voice: 'horn' },
  menu: { bpm: 112, swing: 0.16, root: 41, chords: [0, 0, 5, 5, 0, 0, 7, 0], bass: [0, _, _, _, 7, _, _, _, 0, _, _, 0, 7, _, 10, _], lead: [[12, _, _, 15, _, 16, _, 19, _, _, 16, _, 12, _, _, _], [_, _, 19, _, 21, _, 19, _, 16, _, 15, _, 12, _, _, _], [24, _, _, 22, _, 19, _, 16, _, _, 19, _, 15, 16, 12, _], [_, _, 12, _, 15, _, 16, _, 12, _, _, _, 7, _, 12, _]], kick: 'x...x...x...x...', snare: '....x.......x..x', hat: 'x.x.x.x.x.x.x.xx', voice: 'reed' },
  jungle: { bpm: 126, swing: 0.04, root: 38, chords: [0, 0, 3, 5, 0, 0, 8, 7], bass: [0, _, _, 0, _, _, 0, _, 0, _, 3, _, _, 5, _, 7], lead: [[12, _, 15, _, 17, _, _, 19, _, _, 17, _, 15, _, 12, _], [10, _, 12, _, _, 15, _, _, 12, _, _, _, _, _, _, _], [19, _, _, 22, _, 19, _, 17, _, 15, _, 17, _, _, 12, _], [15, _, 17, _, 15, _, 12, _, 10, _, 7, _, 12, _, _, _]], kick: 'x..x..x.x..x..x.', snare: '....x..x....x...', hat: 'x.xxx.xxx.xxx.xx', tom: '..x...x..x.x..xx', voice: 'marimba' },
  cave: { bpm: 104, swing: 0, root: 36, chords: [0, 0, 1, 0, 0, 0, 6, 5], bass: [0, _, _, _, _, _, _, 0, _, _, 0, _, _, _, 1, _], lead: [[12, _, _, _, _, _, 13, _, _, _, _, _, 19, _, _, _], [_, _, _, _, 18, _, _, _, _, 13, _, _, _, _, _, _], [24, _, _, _, _, _, 19, _, _, _, 18, _, _, _, _, _], [_, _, _, 12, _, _, _, _, 13, _, _, _, 7, _, _, _]], kick: 'x.......x..x....', snare: '........x.......', hat: '..x...x...x...x.', tom: 'x.....x....x....', voice: 'bell' },
  storm: { bpm: 148, swing: 0.06, root: 38, chords: [0, 0, 3, 3, 5, 5, 7, 6], bass: [0, _, 0, 0, _, 0, _, 3, 0, _, 0, 0, _, 5, 6, 5], lead: [[12, _, 15, _, 17, _, 15, 12, _, _, 10, _, 12, _, _, _], [_, _, 19, _, 17, _, 15, _, 17, 15, 12, _, _, _, 10, _], [12, _, 12, 15, _, _, 19, _, 22, _, 19, _, 17, _, 15, _], [24, _, _, 22, _, _, 19, _, 17, _, 18, _, 19, _, _, _]], kick: 'x..x..x.x..x..x.', snare: '....x.......x..x', hat: 'xxxxxxxxxxxxxxxx', tom: '..x..x....x..x..', voice: 'reed' },
  mine: { bpm: 126, swing: 0.16, root: 36, chords: [0, 0, 0, 3, 5, 5, 0, 7], bass: [0, _, 0, _, 7, _, 0, _, 3, _, 0, _, 5, _, 7, _], lead: [[_, _, 12, _, _, 15, _, _, 19, _, _, 18, _, _, 15, _], [12, _, _, _, 10, _, 12, _, _, _, 7, _, _, _, _, _], [_, _, 24, _, 22, _, 19, _, _, 18, _, 15, _, _, 12, _], [15, _, _, 12, _, _, 10, _, 12, _, _, _, 7, _, 10, _]], kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', tom: 'x.....x..x....x.', voice: 'reed' },
  siege: { bpm: 138, swing: 0, root: 38, chords: [0, 0, 1, 0, 5, 5, 3, 1], bass: [0, 0, _, 0, 0, _, 1, _, 0, 0, _, 0, 3, _, 1, _], lead: [[12, _, _, 13, _, _, 12, _, 8, _, _, 7, _, _, _, _], [12, _, 15, _, 17, _, 15, _, 13, _, 12, _, _, _, _, _], [19, _, _, 20, _, _, 19, _, 17, _, 15, _, 13, _, _, _], [24, _, 20, _, 19, _, 17, _, 15, _, 13, _, 12, _, _, _]], kick: 'x.x...x.x.x...x.', snare: '....x..x....x...', hat: 'x.x.x.x.x.x.x.xx', tom: '.......x......xx', voice: 'reed' },
  factory: { bpm: 132, swing: 0, root: 36, chords: [0, 0, 0, 0, 3, 3, 1, 0], bass: [0, _, 0, 12, _, 0, _, 0, 10, _, 0, _, 0, 7, _, 6], lead: [[12, _, 12, _, 15, _, _, 12, _, 18, _, 17, _, 15, _, _], [_, _, 24, _, _, 22, _, _, 19, _, 18, _, 15, _, 12, _], [12, 12, _, 15, _, 12, _, 10, 12, 12, _, 18, _, 17, _, 15], [19, _, _, _, 18, _, _, _, 17, _, 15, _, 12, _, _, _]], kick: 'x...x...x...x.x.', snare: '....x..x....x..x', hat: 'x.xxx.x.x.xxx.x.', tom: '..x...xx..x...x.', voice: 'reed' },
  frost: { bpm: 112, swing: 0.08, root: 40, chords: [0, 0, 8, 7, 0, 0, 3, 5], bass: [0, _, _, 0, _, _, 7, _, 0, _, _, 3, _, _, 5, _], lead: [[24, _, 19, _, 22, _, 15, _, _, _, 19, _, _, _, _, _], [_, _, 27, _, 24, _, _, 22, _, 19, _, _, 15, _, _, _], [12, _, 19, _, 24, _, 19, _, 26, _, 24, _, 19, _, _, _], [22, _, _, _, 20, _, _, _, 19, _, _, 15, _, 14, 12, _]], kick: 'x.....x.x.....x.', snare: '....x.......x...', hat: 'x.x.xxx.x.x.xxx.', tom: '..x.......x.....', voice: 'bell' },
  furnace: { bpm: 144, swing: 0.04, root: 35, chords: [0, 0, 0, 3, 5, 5, 6, 7], bass: [0, 0, _, 0, _, 0, 3, _, 0, 0, _, 0, _, 6, 5, 3], lead: [[12, _, 15, 12, _, 18, _, 17, _, 15, _, 12, _, _, _, _], [24, _, _, 22, _, 19, _, _, 18, _, 17, _, 15, _, 12, _], [12, 12, _, 15, 15, _, 17, 17, _, 18, _, 17, _, 15, _, 12], [19, _, 22, _, 24, _, 22, _, 19, _, 18, _, 15, _, _, _]], kick: 'x..xx..xx..xx..x', snare: '....x.......x.xx', hat: 'xxx.xxx.xxx.xxx.', tom: '......x..x....x.', voice: 'horn' },
  desert: { bpm: 112, swing: 0.1, root: 38, chords: [0, 0, 1, 0, 0, 5, 1, 0], bass: [0, _, 0, _, _, 0, 4, _, 5, _, 4, _, 1, _, 0, _], lead: [[12, _, 13, 16, _, 17, 16, 13, 12, _, _, 13, 16, _, _, _], [19, _, 20, 19, 17, _, 16, _, 17, 16, 13, _, 12, _, _, _], [24, _, _, 23, 24, 25, _, 24, 20, _, 19, _, 17, 16, _, _], [16, 17, 19, _, 20, _, 19, 17, 16, _, 13, _, 12, _, _, _]], kick: 'x.....x.x.....x.', snare: '...x..x...x.x...', hat: 'x.x.xxx.x.x.xxx.', tom: 'x..x..x..x..x.x.', voice: 'horn' },
  road: { bpm: 158, swing: 0, root: 35, chords: [0, 0, 0, 0, 3, 3, 5, 1], bass: [0, 0, 0, 12, 0, 0, 10, 0, 0, 0, 0, 7, 0, 6, 5, 3], lead: [[12, _, _, 12, _, 15, _, 17, _, 18, 17, _, 15, _, 12, _], [24, _, _, 22, _, _, 19, _, 18, _, 17, _, 15, _, 12, _], [12, 12, _, 15, 12, _, 17, 12, _, 18, _, 17, _, 15, 13, _], [27, _, 24, _, 22, _, 24, _, _, _, 19, _, 22, _, _, _]], kick: 'x.x.x.x.x.x.x.xx', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', tom: '..x..x..x..x..xx', voice: 'horn' },
  undead: { bpm: 104, swing: 0.16, root: 38, chords: [0, 0, 5, 0, 0, 3, 7, 6], bass: [0, _, _, 0, _, 3, _, _, 5, _, 6, _, 7, _, 3, _], lead: [[12, _, _, 15, _, _, 18, _, 17, _, _, 15, _, 12, _, _], [24, _, 22, _, _, 18, _, _, 19, _, 15, _, _, _, _, _], [12, _, 12, _, 18, _, _, 17, _, _, 15, _, 19, _, 18, _], [22, _, _, 19, _, _, 18, _, _, 15, _, _, 12, _, _, _]], kick: 'x..x..x...x..x..', snare: '....x.......x..x', hat: 'x.xxx.xxx.xxx.xx', tom: '.......x......x.', voice: 'bell' },
  rail: { bpm: 150, swing: 0, root: 40, chords: [0, 0, 0, 0, 5, 5, 3, 1], bass: [0, 0, 12, 0, 0, 10, 0, 0, 7, 0, 0, 12, 0, 10, 7, 3], lead: [[_, _, 12, _, _, 15, _, _, 12, _, _, 17, _, 15, _, _], [24, _, _, _, 22, _, _, 19, _, _, _, _, 17, _, 19, _], [12, _, 15, _, 17, _, 18, _, 17, _, 15, _, 12, _, 10, _], [19, _, _, 22, _, _, 24, _, _, 27, _, _, 24, _, _, _]], kick: 'x...x...x...x.x.', snare: '....x.......x...', hat: '..x...x...x.x.x.', tom: 'x.xx.xx.x.xx.xx.', voice: 'horn' },
  swamp: { bpm: 116, swing: 0.2, root: 40, chords: [0, 0, 5, 0, 0, 3, 7, 0], bass: [0, _, _, 3, _, _, 5, _, 6, _, 5, _, 3, _, 0, _], lead: [[12, _, _, 15, _, 17, 18, 17, _, 15, _, 12, _, _, _, _], [_, _, 10, _, 12, _, _, 15, _, _, 12, _, 10, _, 7, _], [19, _, _, 18, _, 17, _, 15, _, _, 17, _, 12, _, _, _], [_, 12, _, 15, _, 12, _, 10, _, 12, _, _, _, _, 5, 6]], kick: 'x.....x.x.....x.', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx', tom: '...x...x...x..x.', voice: 'reed' },
  boss: { bpm: 158, swing: 0, root: 33, chords: [0, 0, 0, 1, 0, 0, 3, 1], bass: [0, 0, 12, 0, 0, 10, 0, 0, 12, 0, 0, 6, 5, 0, 3, 1], lead: [[24, _, _, 23, _, _, 24, _, 27, _, 24, _, 23, _, 20, _], [24, _, _, 23, _, _, 24, _, 30, _, 29, _, 27, _, 23, _], [12, 15, 18, 15, 12, 15, 18, 21, 24, 21, 18, 21, 24, _, _, _], [27, _, 24, _, 23, _, 20, _, 18, _, 15, _, 12, _, 13, _]], kick: 'x.xxx.x.x.xxx.xx', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', crash: 1, voice: 'horn' },
  win: { bpm: 120, swing: 0.1, root: 41, chords: [0, 5, 7, 0], bass: [0, _, 7, _, 0, _, 7, _, 0, _, 7, _, 0, _, 12, _], lead: [[12, _, 16, _, 19, _, 24, _, _, _, 19, _, 24, _, _, _], [21, _, 17, _, 21, _, 24, _, _, _, 21, _, 17, _, _, _], [23, _, 19, _, 23, _, 26, _, _, _, 23, _, 19, _, _, _], [24, _, _, 24, _, 24, 28, _, _, _, _, _, 24, _, _, _]], kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', voice: 'reed' },
};
let track = null; let step = 0; let next = 0; let heat = 0; let heatNow = 0; let bus = null;
export function setMusic(name) {
  if (name === track) return;
  track = name; step = 0;
  if (!ctx) return;
  if (bus) { const old = bus; old.gain.setTargetAtTime(0, ctx.currentTime, 0.15); setTimeout(() => old.disconnect(), 1500); }
  bus = null; next = ctx.currentTime + 0.12;
}
/** 0 = calm, 1 = a fight is on: more drums, more melody. */
export const setHeat = (v) => { heat = v; };
function schedule() {
  if (!ctx || ctx.state !== 'running' || !track) return;
  const m = TRACKS[track];
  if (!bus) { bus = ctx.createGain(); bus.connect(music); bus.connect(echo); if (next < ctx.currentTime) next = ctx.currentTime + 0.05; }
  if (next < ctx.currentTime - 0.3) next = ctx.currentTime + 0.05;
  const len = 60 / m.bpm / 4;
  while (next < ctx.currentTime + 0.2) { heatNow += (heat - heatNow) * 0.12; bar(m, step, next + (step % 2 ? len * m.swing : 0), len); step++; next += len; }
}
function bar(m, s, t, len) {
  const i = s % 16; const b = Math.floor(s / 16); const chord = m.chords[b % m.chords.length]; const root = m.root + chord;
  const hot = track === 'boss' ? 1 : track === 'menu' || track === 'win' ? 0.7 : heatNow;
  const full = track === 'menu' || track === 'win' || track === 'boss' || b >= 2;
  const hit = (p) => p && p[i] === 'x';
  if (hit(m.kick) && (full || i % 8 === 0)) { tone(bus, 'sine', 140, 42, t, 0.16, 0.7); }
  if (hit(m.snare) && hot > 0.25) { noise(bus, 'highpass', 1500, 900, t, 0.13, 0.26 + hot * 0.12); tone(bus, 'triangle', 210, 120, t, 0.09, 0.25); }
  if (hit(m.hat)) noise(bus, 'highpass', 7500, 7000, t, i % 4 === 2 ? 0.07 : 0.03, 0.07 + hot * 0.06);
  if (hit(m.tom)) tone(bus, 'sine', [190, 240, 160][i % 3], 95, t, 0.15, 0.3);
  if (m.crash && b % 4 === 0 && i === 0) noise(bus, 'highpass', 4000, 2600, t, 0.9, 0.22);
  const n = m.bass[i];
  if (n !== null && n !== undefined) {
    const f = NOTE(root + n);
    if (track === 'boss') { const o = ctx.createBiquadFilter(); o.type = 'lowpass'; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(260, t + len * 1.4); o.connect(bus); tone(o, 'sawtooth', f, f, t, len * 1.5, 0.34); tone(o, 'square', f * 1.5, f * 1.5, t, len * 1.2, 0.12); } else { tone(bus, 'triangle', f, f, t, len * 2.6, 0.5); tone(bus, 'square', f, f, t, len * 1.1, 0.05 + hot * 0.05); }
  }
  const phrase = m.lead[b % m.lead.length][i];
  if (phrase !== null && phrase !== undefined && full && (b % 16 < 12 || hot > 0.5)) {
    const f = NOTE(m.root + phrase + (m.chords[b % m.chords.length] === 5 && track === 'menu' ? 5 : 0) + 12);
    if (m.voice === 'marimba') { tone(bus, 'sine', f, f, t, 0.28, 0.3); tone(bus, 'sine', f * 4, f * 4, t, 0.06, 0.1); if (hot > 0.5) tone(bus, 'square', f * 0.5, f * 0.5, t, 0.16, 0.05); } else if (m.voice === 'bell') { tone(bus, 'sine', f, f, t, 1.1, 0.18); tone(bus, 'sine', f * 2.76, f * 2.76, t, 0.5, 0.05); } else if (m.voice === 'horn') { tone(bus, 'sawtooth', f * 0.5, f * 0.5, t, len * 2.2, 0.11, 0.012); tone(bus, 'sawtooth', f * 0.503, f * 0.503, t, len * 2.2, 0.1, 0.012); } else { tone(bus, 'square', f, f, t, len * 1.7, 0.09, 0.012); tone(bus, 'triangle', f * 0.5, f * 0.5, t, len * 1.7, 0.16, 0.012); }
  }
  if (i === 0 && track !== 'boss') for (const k of [0, track === 'cave' ? 6 : 7, 15]) tone(bus, 'triangle', NOTE(root + 12 + k), NOTE(root + 12 + k), t, len * 15, track === 'cave' ? 0.055 : 0.035, len * 4);
}
