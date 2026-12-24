// Keyboard, mouse and touch become one simple input object per tick.
const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', KeyJ: 'fire', KeyX: 'fire', KeyK: 'melee', KeyC: 'melee', KeyE: 'swap', KeyQ: 'swap', KeyL: 'special', KeyF: 'special', KeyV: 'special', ShiftLeft: 'special', KeyR: 'reload', KeyG: 'toss', KeyH: 'toss',
};

export class Input {
  constructor(screen, layer, onPause) {
    this.screen = screen; this.layer = layer;
    this.keys = new Set(); this.mouse = { x: 0, y: 0, on: false }; this.once = {};
    this.touch = new Map(); this.stick = null; this.buttons = [];
    this.active = false; this.touchMode = matchMedia('(pointer: coarse)').matches;
    addEventListener('keydown', (e) => {
      if (!this.active) return;
      if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (!e.repeat) onPause(); return; }
      const digit = /^Digit([1-9])$/.exec(e.code);
      if (digit) this.once.pick = +digit[1] - 1;
      const k = KEYS[e.code];
      if (!k) return;
      e.preventDefault();
      this.setMode(false);
      if (!e.repeat) this.keys.add(e.code);
      if (/^Key[JX]$|^Arrow/.test(e.code)) this.mouse.on = false;
    });
    addEventListener('keyup', (e) => this.keys.delete(e.code));
    screen.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; this.mouse.x = e.clientX; this.mouse.y = e.clientY; if (Math.abs(e.movementX) + Math.abs(e.movementY) > 1) { this.mouse.on = true; if (this.active) this.setMode(false); } });
    screen.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; e.preventDefault(); this.mouse.on = true; this.mouse.x = e.clientX; this.mouse.y = e.clientY; this.keys.add(`Mouse${e.button}`); });
    addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') this.keys.delete(`Mouse${e.button}`); });
    screen.addEventListener('contextmenu', (e) => e.preventDefault());
    layer.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('wheel', (e) => { if (this.active && Math.abs(e.deltaY) > 4) this.once.swap = true; }, { passive: true });
    addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') this.setMode(true); }, true);
    layer.addEventListener('pointerdown', (e) => this.down(e));
    addEventListener('pointermove', (e) => { if (this.touch.has(e.pointerId)) this.drag(e); });
    for (const type of ['pointerup', 'pointercancel']) addEventListener(type, (e) => this.up(e));
    addEventListener('blur', () => this.clear());
  }
  setMode(touch) { if (touch !== this.touchMode) { this.touchMode = touch; document.body.classList.toggle('touch', touch); this.onMode?.(); } }
  clear() { this.keys.clear(); this.touch.clear(); this.stick = null; this.once = {}; this.paint(); }

  /** buttons: elements with data-key. Whatever lies nearest to the finger counts, so nobody has to aim. */
  bind(buttons, stickEl) { this.buttons = [...buttons]; this.stickEl = stickEl; }
  hit(x, y) {
    let best = null; let least = 1.35;
    for (const el of this.buttons) { const r = el.getBoundingClientRect(); if (!r.width) continue; const d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) / (r.width / 2); if (d < least) { least = d; best = el.dataset.key; } }
    return best;
  }
  down(e) {
    if (e.pointerType === 'mouse') return;
    e.preventDefault();
    const key = this.hit(e.clientX, e.clientY);
    if (key) this.touch.set(e.pointerId, { key });
    else if (e.clientX < innerWidth * 0.5 && !this.stick) { this.stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }; this.touch.set(e.pointerId, { stick: true }); } else this.touch.set(e.pointerId, { key: null });
    this.paint();
  }
  drag(e) {
    const f = this.touch.get(e.pointerId);
    if (f.stick && this.stick) {
      const R = 46;
      let dx = e.clientX - this.stick.x0; let dy = e.clientY - this.stick.y0; const d = Math.hypot(dx, dy);
      // The base follows the thumb, so turning around is always a short way.
      if (d > R) { this.stick.x0 += dx * (1 - R / d); this.stick.y0 += dy * (1 - R / d); dx *= R / d; dy *= R / d; }
      this.stick.x = dx / R; this.stick.y = dy / R;
    } else if (!f.stick) { const key = this.hit(e.clientX, e.clientY); if (key) f.key = key; }
    this.paint();
  }
  up(e) { const f = this.touch.get(e.pointerId); if (!f) return; this.touch.delete(e.pointerId); if (f.stick) this.stick = null; this.paint(); }
  paint() {
    const on = new Set([...this.touch.values()].map((f) => f.key));
    for (const el of this.buttons) el.classList.toggle('on', on.has(el.dataset.key));
    const s = this.stickEl;
    if (!s) return;
    s.classList.toggle('on', !!this.stick);
    s.style.transform = this.stick ? `translate(${this.stick.x0}px, ${this.stick.y0}px)` : '';
    s.firstElementChild.style.transform = this.stick ? `translate(${this.stick.x * 46}px, ${this.stick.y * 46}px)` : '';
  }

  /** from: the hero's shoulder on the screen, for aiming with the mouse. */
  read(from) {
    const held = new Set([...this.keys].map((c) => KEYS[c]));
    for (const f of this.touch.values()) if (f.key) held.add(f.key);
    if (this.keys.has('Mouse0')) held.add('fire');
    if (this.keys.has('Mouse2')) held.add('melee');
    const out = { x: (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), y: (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0), jump: held.has('jump'), fire: held.has('fire'), melee: held.has('melee'), swap: held.has('swap') || !!this.once.swap, special: held.has('special'), toss: held.has('toss'), reload: held.has('reload'), pick: this.once.pick, aim: null, auto: this.touchMode };
    this.once = {};
    if (this.stick) { out.x = Math.abs(this.stick.x) > 0.28 ? this.stick.x : 0; out.y = this.stick.y; }
    if (!this.touchMode && this.mouse.on) out.aim = Math.atan2(this.mouse.y - from[1], this.mouse.x - from[0]);
    return out;
  }
}
