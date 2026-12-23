// World 1. Levels are put together from hand-made sections; the result is fixed and the same for everyone.
// Heights count from the ground: 1 is the tile directly above it.
const ROWS = 14;
const GROUND = 2;

class Builder {
  constructor() { this.cols = []; this.sections = []; }
  add(n, ground = true) {
    const from = this.cols.length;
    for (let i = 0; i < n; i++) {
      this.cols.push(Array.from({ length: ROWS }, (_, y) => (ground && y >= ROWS - GROUND ? '#' : ' ')));
    }
    return from;
  }
  put(x, height, c) { this.cols[x][ROWS - GROUND - height] = c; }
  rows() { return Array.from({ length: ROWS }, (_, y) => this.cols.map((c) => c[y]).join('')); }
}

const SECTIONS = {
  start(b) { b.put(b.add(8) + 2, 1, 'S'); },
  goal(b) { b.put(b.add(9) + 5, 1, 'F'); },
  checkpoint(b) { b.put(b.add(5) + 2, 1, 'c'); },
  /** Level ground with a row of coins. */
  coins(b, n = 4) {
    const x = b.add(n + 4);
    for (let i = 0; i < n; i++) b.put(x + 2 + i, 1, 'o');
  },
  /** A hole with coins along the jump. */
  gap(b, w = 2) {
    b.add(4);
    const x = b.add(w, false);
    for (let i = 0; i < w; i++) b.put(x + i, 3, 'o');
    b.add(4);
  },
  /** Single blocks to hop over. */
  hurdles(b, n = 3, h = 1) {
    for (let i = 0; i < n; i++) {
      const x = b.add(6);
      for (let k = 1; k <= h; k++) b.put(x + 3, k, 'B');
      b.put(x + 3, h + 2, 'o');
    }
    b.add(2);
  },
  /** Stairs up and down again. */
  stairs(b, n = 3) {
    b.add(2);
    for (let i = 1; i <= n; i++) {
      const x = b.add(3);
      for (let dx = 0; dx < 3; dx++) for (let k = 1; k <= i; k++) b.put(x + dx, k, 'B');
      b.put(x + 1, i + 1, 'o');
    }
    b.add(4);
  },
  /** Pillars standing in a long hole. */
  pillars(b, n = 4, heights = [1, 2, 1, 2]) {
    b.add(3);
    for (let i = 0; i < n; i++) {
      b.add(2, false);
      const x = b.add(3);
      const h = heights[i % heights.length];
      for (let dx = 0; dx < 3; dx++) for (let k = 1; k <= h; k++) b.put(x + dx, k, 'B');
      b.put(x + 1, h + 1, 'o');
    }
    b.add(2, false);
    b.add(4);
  },
  /** Floating blocks over a hole. */
  floating(b, n = 4, heights = [1, 2, 3, 2]) {
    b.add(3);
    for (let i = 0; i < n; i++) {
      b.add(2, false);
      const x = b.add(3, false);
      const h = heights[i % heights.length];
      for (let dx = 0; dx < 3; dx++) b.put(x + dx, h, 'B');
      b.put(x + 1, h + 1, 'o');
    }
    b.add(2, false);
    b.add(4);
  },
  spikes(b, w = 2, n = 1) {
    for (let i = 0; i < n; i++) {
      const x = b.add(5 + w);
      for (let k = 0; k < w; k++) b.put(x + 4 + k, 1, '^');
      b.put(x + 4, 4, 'o');
    }
    b.add(4);
  },
  /** Walkers on open ground. */
  walkers(b, n = 2) {
    for (let i = 0; i < n; i++) {
      const x = b.add(9);
      b.put(x + 6, 1, 'e');
      b.put(x + 6, 4, 'o');
    }
    b.add(3);
  },
  /** Flying enemies at different heights, with coins between them for good flyers. */
  bees(b, heights = [6, 9]) {
    for (const h of heights) {
      const x = b.add(9);
      b.put(x + 4, h, 'f');
      b.put(x + 1, h, 'o');
      b.put(x + 7, h, 'o');
    }
    b.add(2);
  },
  /** A thick ceiling: flyers have to come down. */
  ceiling(b, w = 12, room = 4, inside = '^') {
    const x = b.add(w + 6);
    for (let dx = 3; dx < w + 3; dx++) for (let k = room + 1; k <= ROWS - GROUND; k++) b.put(x + dx, k, '#');
    if (inside) b.put(x + 3 + Math.floor(w / 2), 1, inside);
    b.put(x + 5, 1, 'o');
    b.put(x + w, 1, 'o');
  },
  /** Two ceilings with a narrow way between floor and roof, a step in the middle. */
  squeeze(b) {
    const x = b.add(18);
    for (let dx = 3; dx < 15; dx++) for (let k = 6; k <= ROWS - GROUND; k++) b.put(x + dx, k, '#');
    for (let dx = 7; dx < 11; dx++) for (let k = 1; k <= 2; k++) b.put(x + dx, k, 'B');
    b.put(x + 8, 3, 'o');
    b.put(x + 9, 3, 'o');
  },
  /** A coin room behind a breakable wall, under a bridge that everybody can climb. */
  stash(b, wall = 'd', n = 6) {
    const x = b.add(n + 11);
    b.put(x + 3, 1, 'B');
    b.put(x + 3, 2, 'B');
    for (let dx = 4; dx < n + 7; dx++) b.put(x + dx, 3, 'B');
    b.put(x + 3, 1, ' ');
    b.put(x + 3, 2, ' ');
    // Steps up to the roof, hung over the entrance.
    b.put(x + 1, 1, 'B');
    b.put(x + 4, 1, wall);
    b.put(x + 4, 2, wall);
    b.put(x + n + 6, 1, 'B');
    b.put(x + n + 6, 2, 'B');
    for (let i = 0; i < n; i++) b.put(x + 5 + i, 1, 'o');
  },
  /** A wall right across the way: strong heroes run through it, the others climb over. */
  wall(b, c = 'd', h = 3) {
    const x = b.add(12);
    b.put(x + 3, 1, 'B');
    for (let k = 1; k <= h; k++) { b.put(x + 6, k, c); b.put(x + 7, k, c); }
    b.put(x + 6, h + 1, 'o');
    b.put(x + 7, h + 1, 'o');
  },
  /** High-up coins: easy for a flying sausage, hard for the others. */
  sky(b, n = 6) {
    const x = b.add(n + 6);
    for (let i = 0; i < n; i++) b.put(x + 3 + i, 8 + (i % 2), 'o');
    b.put(x + 3 + Math.floor(n / 2), 11, 'f');
  },
  /** A block path above spikes. */
  bridge(b, n = 3) {
    const x = b.add(5 * n + 7);
    for (let dx = 3; dx < 5 * n + 4; dx++) b.put(x + dx, 1, '^');
    for (let i = 0; i < n; i++) {
      for (let dx = 0; dx < 3; dx++) b.put(x + 4 + i * 5 + dx, 2, 'B');
      b.put(x + 5 + i * 5, 3, 'o');
    }
    b.put(x + 2, 1, 'B');
  },
  /** A walker patrolling on a raised block. */
  guard(b, h = 2) {
    const x = b.add(15);
    for (let dx = 4; dx < 12; dx++) for (let k = 1; k <= h; k++) b.put(x + dx, k, 'B');
    b.put(x + 8, h + 1, 'e');
    b.put(x + 5, h + 3, 'o');
    b.put(x + 10, h + 3, 'o');
  },
};

function build(id, name, list) {
  const b = new Builder();
  const all = [['start'], ...list, ['goal']];
  for (const [section, ...args] of all) SECTIONS[section](b, ...args);
  return { id, name, rows: b.rows(), sections: all.map((s) => s.join(':')) };
}

const CP = ['checkpoint'];

export const LEVELS = [
  build(1, 'Erste Hüpfer', [
    ['coins', 5], ['hurdles', 2], ['gap', 2], ['coins', 3], ['stairs', 2], CP,
    ['gap', 2], ['walkers', 1], ['hurdles', 2], ['stairs', 3], CP, ['gap', 3], ['coins', 5], ['walkers', 1], ['wall', 'd', 2], ['sky', 4],
  ]),
  build(2, 'Blöcke, Blöcke, Blöcke', [
    ['hurdles', 3], ['stairs', 3], ['stash', 'd', 6], ['gap', 2], CP, ['hurdles', 2, 2], ['bees', [7]],
    ['pillars', 3, [1, 2, 1]], ['wall', 'd', 3], CP, ['hurdles', 4], ['stairs', 4], ['gap', 3], ['coins', 4],
  ]),
  build(3, 'Vorsicht, Pieks!', [
    ['spikes', 1], ['coins', 3], ['spikes', 2, 2], ['gap', 2], CP, ['bridge', 2], ['bees', [6]], ['stash', 'D', 7],
    ['spikes', 2, 2], CP, ['bridge', 3], ['walkers', 1], ['spikes', 1, 3], ['stairs', 2],
  ]),
  build(4, 'Schnecken-Parade', [
    ['walkers', 2], ['guard', 1], ['gap', 2], ['wall', 'd', 3], CP, ['walkers', 3], ['bees', [7]], ['guard', 2],
    ['stash', 'd', 7], CP, ['hurdles', 2], ['guard', 2], ['gap', 3], ['walkers', 2], ['coins', 4],
  ]),
  build(5, 'Inselhüpfen', [
    ['gap', 2], ['pillars', 4], ['coins', 3], CP, ['floating', 4], ['stash', 'D', 6], ['bees', [6, 9]],
    ['pillars', 5, [2, 1, 3, 2, 1]], CP, ['floating', 5, [1, 2, 1, 3, 2]], ['walkers', 1], ['gap', 3], ['gap', 3],
  ]),
  build(6, 'Kopf einziehen!', [
    ['hurdles', 2], ['ceiling', 12, 4], ['gap', 2], ['squeeze'], CP, ['bees', [8, 6]], ['ceiling', 16, 4, 'e'],
    ['wall', 'D', 3], ['stairs', 3], CP, ['squeeze'], ['spikes', 2, 2], ['ceiling', 14, 4], ['stash', 'd', 8], ['sky', 6], ['gap', 3],
  ]),
  build(7, 'Bienenalarm', [
    ['bees', [6, 8]], ['gap', 3], ['bees', [4, 9]], ['stash', 'D', 8], CP, ['floating', 3, [1, 2, 2]], ['bees', [7, 5, 10]],
    ['ceiling', 10, 4], CP, ['pillars', 4, [2, 2, 1, 3]], ['bees', [4, 7, 4]], ['wall', 'd', 3], ['sky', 8], ['walkers', 2], ['gap', 3],
  ]),
  build(8, 'Mit dem Kopf durch die Wand', [
    ['wall', 'd', 3], ['spikes', 2], ['wall', 'D', 3], ['stash', 'D', 9], CP, ['guard', 2], ['wall', 'D', 3], ['walkers', 2],
    ['bees', [6]], ['bridge', 4], CP, ['wall', 'd', 3], ['ceiling', 14, 4, 'e'], ['stash', 'd', 7], ['pillars', 4], ['wall', 'D', 3], ['stairs', 4],
  ]),
  build(9, 'Hoch hinaus', [
    ['stairs', 4], ['floating', 5, [2, 3, 3, 2, 1]], ['sky', 8], CP, ['bridge', 3], ['pillars', 5, [1, 3, 2, 3, 1]], ['bees', [5, 8]],
    ['wall', 'D', 3], CP, ['squeeze'], ['floating', 6, [1, 3, 2, 3, 1, 2]], ['stash', 'D', 8], ['spikes', 2, 3], ['guard', 2], ['gap', 3], ['stairs', 3],
  ]),
  build(10, 'Die große Wiesenprüfung', [
    ['hurdles', 3, 2], ['gap', 3], ['walkers', 2], ['bridge', 3], CP, ['ceiling', 14, 4], ['floating', 4, [2, 1, 3, 2]], ['wall', 'D', 3],
    ['bees', [4, 8]], CP, ['guard', 2], ['stash', 'D', 9], ['pillars', 5, [2, 3, 1, 3, 2]], CP, ['spikes', 2, 3], ['floating', 4, [3, 2, 1, 3]], ['walkers', 1],
  ]),
];
