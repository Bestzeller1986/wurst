const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyX: 'power',
};

/** Keyboard and touch buttons. buttons maps an action to its element. */
export function createInput(buttons, isPlaying) {
  const keys = new Set();
  const fingers = new Map();
  let boxes = [];

  addEventListener('keydown', (e) => {
    const action = KEYS[e.code];
    if (!action || !isPlaying() || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    keys.add(e.code);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));

  const measure = () => {
    boxes = Object.entries(buttons).map(([action, el]) => ({ action, box: el.getBoundingClientRect() }));
  };
  /** The button under the finger, with a margin for thick thumbs. The nearest one wins. */
  const actionAt = (x, y) => {
    let found = null;
    let least = Infinity;
    for (const { action, box } of boxes) {
      const reach = box.width / 2 + 14;
      const d = Math.hypot(x - (box.left + box.width / 2), y - (box.top + box.height / 2));
      if (d < reach && d < least) { least = d; found = action; }
    }
    return found;
  };
  const show = () => {
    const now = new Set(fingers.values());
    for (const [action, el] of Object.entries(buttons)) el.classList.toggle('held', now.has(action));
  };
  const pad = buttons.left.parentElement;
  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    measure();
    fingers.set(e.pointerId, actionAt(e.clientX, e.clientY));
    show();
  });
  addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, actionAt(e.clientX, e.clientY));
    show();
  });
  for (const type of ['pointerup', 'pointercancel']) {
    addEventListener(type, (e) => { if (fingers.delete(e.pointerId)) show(); });
  }

  return {
    read() {
      const on = (action) => [...keys].some((k) => KEYS[k] === action) || [...fingers.values()].includes(action);
      return { left: on('left'), right: on('right'), jump: on('jump'), power: on('power') };
    },
    clear() { keys.clear(); fingers.clear(); show(); },
  };
}
