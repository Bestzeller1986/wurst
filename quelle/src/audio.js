// Small synthesised sounds, so the game needs no sound files.
let ctx = null;
let muted = false;
export const setMuted = (value) => { muted = value; };

/** Browsers only allow sound after a tap or key press. */
export function wakeAudio() {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch { ctx = null; }
}

function tone(from, to, length, { type = 'square', volume = 0.06, delay = 0 } = {}) {
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0005, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length);
}

const SOUNDS = {
  jump: () => tone(260, 560, 0.14),
  coin: () => { tone(880, 890, 0.07); tone(1320, 1330, 0.16, { delay: 0.06 }); },
  hurt: () => tone(320, 90, 0.28, { type: 'sawtooth' }),
  fall: () => tone(500, 60, 0.5, { type: 'triangle', volume: 0.12 }),
  defeat: () => tone(420, 130, 0.13, { type: 'triangle', volume: 0.14 }),
  break: () => { tone(170, 40, 0.2, { type: 'sawtooth', volume: 0.1 }); tone(90, 35, 0.26, { volume: 0.08 }); },
  punch: () => tone(200, 110, 0.08, { type: 'triangle', volume: 0.12 }),
  charge: () => tone(90, 300, 0.4, { type: 'sawtooth', volume: 0.05 }),
  bonk: () => tone(240, 50, 0.3, { type: 'triangle', volume: 0.2 }),
  stun: () => { tone(300, 700, 0.15, { type: 'sine', volume: 0.1 }); tone(700, 240, 0.25, { type: 'sine', volume: 0.1, delay: 0.15 }); },
  checkpoint: () => [523, 659, 784].forEach((f, i) => tone(f, f, 0.12, { delay: i * 0.08 })),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, 0.18, { delay: i * 0.11, volume: 0.08 })),
};

export function play(event) {
  if (!muted && ctx?.state === 'running') SOUNDS[event]?.();
}
