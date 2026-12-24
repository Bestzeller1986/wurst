// A simple player that follows way points. It proves that the level can be finished, and shows roughly how hard it is.
import { T } from '../src/game/grid.js';

const ROUTES = {
  '5-1': [[14, 34], [22, 34], [35, 37], [45, 37], [47, 34], [56, 34], [62, 35, 'log'], [68, 33], [73, 35, 'log'], [79, 34], [82, 33], [110, 33], [115, 30], [121, 27], [126, 25], [138, 25], [140, 25, 'cannon'], [168, 24], [179, 24, 'arena', 0], [191, 24], [195, 27], [201, 28], [207, 26], [213, 28], [219, 28], [227, 28], [232, 25], [245, 25, 'arena', 1], [259, 25]],
  '5-2': [[14, 32], [22, 32], [27, 31], [32, 30], [49, 30], [57, 20, 'wind'], [76, 20], [78, 20, 'cannon'], [106, 26], [121, 26], ['mover', 0], [136, 26], [139, 25, 'log'], [142, 24, 'log'], [147, 25], [160, 25, 'arena', 0], [174, 25], [178, 25, 'log'], [183, 24], [188, 24, 'log'], [193, 23], [213, 23], [215, 23, 'cannon'], [237, 25], [247, 25, 'arena', 1], [259, 25]],
  '5-3': [[14, 34], [22, 34], [28, 33], [33, 33], [37, 33], [43, 33], [72, 33], [77, 30], [83, 27], [89, 24], [108, 24], [111, 25], ['mover', 2], [122, 24], [127, 26, 'log'], [131, 25], [134, 24], [147, 24, 'arena', 0], [160, 24], [165, 27], [170, 30], [198, 30], [203, 27], [208, 24], [213, 24], [215, 24, 'cannon'], [235, 25], [247, 25, 'arena', 1], [261, 25]],
  '5-4': [[14, 38], [20, 38], [25, 35], [31, 32], [56, 32], [64, 19, 'wind'], [86, 19], [91, 22], [96, 25], [124, 25], [127, 25], [131, 27, 'log'], [136, 25], [139, 24, 'mirage'], [143, 25], [147, 25], [158, 25, 'arena', 0], [170, 25], [174, 28], [186, 28], [213, 28, 'boss']],
  '5-5': [[14, 34], [22, 34], [28, 35, 'log'], [32, 33], [36, 32, 'mirage'], [41, 32], [47, 34], [49, 33], [73, 33], [79, 30], [85, 27], [90, 24], [108, 24], [110, 24, 'cannon'], [134, 26], [146, 26, 'arena', 0], [157, 26], [161, 29], [173, 29], [199, 29, 'boss']],
  '4-1': [[14, 34], [24, 34], [29, 32], [35, 30], [43, 32], [54, 34], [60, 33], [66, 33], [72, 33], [79, 34], [106, 34], [111, 31], [117, 28], [122, 26], [134, 26, 'arena', 0], [148, 26], [152, 28, 'log'], [157, 28, 'log'], [162, 26], [166, 28, 'log'], [170, 26], [174, 26], [204, 26], [209, 24], [215, 23], [231, 23, 'arena', 1], [248, 23]],
  '4-2': [[14, 32], [24, 32], [29, 31], [35, 29], [41, 31], [47, 29], [53, 31], [59, 31], [64, 31], [90, 31], [95, 28], [101, 25], [110, 25], ['mover', 0], [126, 25], ['mover', 1], [137, 25], [140, 25], [152, 25, 'arena', 0], [166, 25], [171, 28], [177, 29], [183, 27], [189, 29], [194, 29], [200, 30], [224, 30], [229, 27], [234, 24], [247, 24, 'arena', 1], [260, 24]],
  '4-3': [[14, 40], [24, 40], [29, 38, 'mirage'], [34, 37, 'mirage'], [40, 38, 'mirage'], [45, 38], [53, 39], [75, 39], [83, 27, 'wind'], [104, 27], [110, 26, 'mirage'], [116, 25, 'mirage'], [122, 26], [128, 26, 'mirage'], [135, 27], [148, 27, 'arena', 0], [160, 27], [165, 30], [170, 33], [192, 33], [197, 30], [202, 27], [208, 27], [212, 29, 'log'], [217, 27], [222, 26, 'mirage'], [228, 27], [234, 27], [247, 27, 'arena', 1], [260, 27]],
  '4-4': [[14, 34], [22, 34], [58, 34], [62, 33], [90, 33], [95, 30], [100, 27], [116, 27], [120, 29, 'log'], [125, 29, 'log'], [130, 27], [135, 29, 'log'], [140, 27], [144, 27], [156, 27, 'arena', 0], [168, 27], [173, 30], [198, 30], [203, 27], [208, 24], [226, 24], [232, 23, 'mirage'], [237, 24], [242, 24], [254, 24, 'arena', 1], [267, 24]],
  '4-5': [[14, 34], [24, 34], [29, 35, 'log'], [34, 33], [39, 32, 'mirage'], [43, 33], [49, 33], [70, 33], [78, 30], [84, 27], [90, 24], [108, 24], [113, 27], [119, 27], [125, 25], [131, 27], [136, 27], [142, 27], [154, 27, 'arena', 0], [166, 27], [170, 30], [182, 30], [186, 30], [212, 30, 'boss']],
  '3-1': [[14, 34], [28, 34], [31, 33, 'log'], [34, 32, 'log'], [37, 32, 'log'], [40, 33, 'log'], [46, 33], [69, 33], [74, 30], [80, 27], [86, 24], [102, 24], [106, 24], [112, 23], [115, 22, 'log'], [118, 22, 'log'], [122, 24], [128, 24], [140, 24, 'arena', 0], [154, 24], [158, 27], [163, 30], [168, 33], [192, 33], [196, 30], [202, 27], [208, 24], [218, 24], [233, 24, 'arena', 1], [250, 24]],
  '3-2': [[14, 34], [24, 34], [29, 33], [36, 33], [44, 33], [66, 33], [70, 30], [76, 27], [82, 25], [97, 25], ['mover', 2], [164, 25], [176, 25, 'arena', 0], [188, 25], [193, 28], [198, 31], [220, 31], [224, 28], [230, 25], [244, 25, 'arena', 1], [260, 25]],
  '3-3': [[11, 28], [18, 28], [23, 31], [29, 31], [35, 30], [41, 31], [47, 30], [53, 31], [60, 31], [78, 31], [82, 28], [88, 25], [99, 25], [102, 25], [107, 24], [112, 25], [116, 26], [120, 25], [132, 25, 'arena', 0], [144, 25], [148, 28], [155, 29], [161, 28], [167, 29], [173, 30], [179, 30], [187, 29], [193, 28], [199, 29], [205, 28], [212, 26], [236, 26, 'arena', 1], [255, 26]],
  '3-4': [[14, 34], [25, 34], [28, 35, 'log'], [33, 35, 'log'], [38, 35, 'log'], [42, 33], [46, 33], [67, 33], [76, 23, 'wind'], [97, 23], [100, 25, 'log'], [105, 25, 'log'], [110, 23], [114, 25, 'log'], [119, 23], [124, 23], [136, 23, 'arena', 0], [148, 23], [153, 26], [158, 29], [180, 29], [189, 20, 'wind'], [201, 20], [204, 22, 'log'], [209, 22, 'log'], [214, 20], [218, 22, 'log'], [224, 21], [238, 21, 'arena', 1], [253, 21]],
  '3-5': [[14, 34], [23, 34], [29, 32], [33, 31, 'log'], [36, 32, 'log'], [41, 33], [63, 33], [68, 30], [74, 27], [80, 24], [97, 24], [103, 23], ['mover', 2], [116, 24], [120, 24], [132, 24, 'arena', 0], [144, 24], [149, 27], [155, 30], [178, 30], [184, 30], [210, 30, 'boss']],
  '2-2': [[14, 34], [26, 34], [30, 34], [35, 33], [41, 32], [48, 33], [74, 33], [80, 30], [86, 27], [92, 24], [106, 24], [111, 24], [116, 23], [122, 24], [129, 24], [134, 24], [147, 24, 'arena', 0], [160, 24], [164, 27], [169, 30], [174, 33], [198, 33], [203, 32], [209, 30], [213, 28], [218, 27], [236, 27, 'arena', 1], [252, 27]],
  '2-3': [[14, 36], [25, 36], [27, 35, 'log'], [30, 34, 'log'], [33, 34, 'log'], [36, 35, 'log'], [42, 35], [64, 35], [68, 32], [74, 29], [80, 26], [97, 26], ['mover', 4], [115, 25], [118, 24, 'log'], [121, 24, 'log'], [124, 25, 'log'], [130, 25], [142, 25, 'arena', 0], [154, 25], [158, 28], [164, 31], [170, 34], [198, 34], [201, 33, 'log'], [204, 32, 'log'], [208, 31], [211, 30, 'log'], [214, 29, 'log'], [218, 28], [222, 28], [239, 28, 'arena', 1], [256, 28]],
  '2-4': [[14, 34], [23, 34], [26, 35, 'log'], [31, 35, 'log'], [36, 35, 'log'], [40, 33], [44, 33], [67, 33], [76, 23, 'wind'], [97, 23], [100, 25, 'log'], [105, 25, 'log'], [110, 23], [114, 25, 'log'], [119, 25, 'log'], [122, 24], [126, 24], [138, 24, 'arena', 0], [150, 24], [155, 27], [161, 30], [166, 34], [186, 34], [195, 24, 'wind'], [205, 24], [208, 26, 'log'], [213, 26, 'log'], [218, 25], [222, 26, 'log'], [228, 25], [242, 25, 'arena', 1], [257, 25]],
  '2-5': [[14, 34], [22, 34], [27, 33], [34, 32], [38, 33], [41, 33], [66, 33], [70, 30], [76, 27], [82, 24], [97, 24], [99, 24, 'log'], [102, 23, 'log'], [106, 23], [110, 26, 'log'], [115, 23], [120, 24], [132, 24, 'arena', 0], [144, 24], [149, 27], [155, 30], [176, 30], [182, 30], [206, 30, 'boss']],
  '2-1': [[14, 34], [22, 34], [27, 34], [35, 33], [44, 34], [66, 34], [71, 31], [77, 28], [81, 25], [98, 25], [103, 25], [110, 24], [117, 24], [126, 24], [138, 24, 'arena', 0], [150, 24], [155, 27], [161, 30], [166, 33], [188, 33], [193, 31], [200, 29], [205, 27], [210, 27], [241, 27, 'arena', 1], [257, 27]],
  '1-5': [[13, 34], [19, 34], [22, 33], [26, 32], [29, 33], [34, 33], [60, 33], [66, 30], [72, 27], [76, 24], [93, 24], [96, 24], [101, 23], [106, 24], [110, 24], [121, 24, 'arena', 0], [135, 24], [136, 22], [143, 20], [136, 18], [143, 16], [136, 14], [143, 12], [148, 9], [177, 9], [182, 14], [190, 20], [200, 28], [212, 28], [230, 28, 'boss']],
  '1-4': [[14, 30], [25, 30], [35, 27], [44, 27], [46, 24], [50, 21], [46, 18], [50, 15], [56, 12], [73, 12], ['mover', 0], [152, 12], [164, 12, 'arena', 0], [177, 12], [180, 15], [186, 19], [180, 23], [186, 26], [189, 30], [207, 30], [215, 30], [219, 28], [223, 26], [227, 28], [231, 30], [243, 30, 'arena', 1], [258, 30]],
  '1-3': [[16, 40], [19, 39, 'log'], [22, 39, 'log'], [25, 39, 'log'], [29, 38], [41, 38], [50, 28, 'wind'], [66, 28], [68, 27, 'log'], [71, 26, 'log'], [75, 27, 'log'], [80, 26], [84, 27, 'log'], [88, 26, 'log'], [92, 29], [103, 29, 'arena', 0], [112, 29], [119, 18, 'wind'], [139, 18], ['mover', 8], [154, 22], [157, 24, 'log'], [161, 26], [178, 26], [185, 17, 'wind'], [188, 17], [197, 22, 'wind'], [224, 22, 'arena', 1], [243, 22]],
  rush: [[30, 26, 'boss']], horde: [[14, 26], [53, 26, 'loop']], '1-1': [[13, 28], [30, 25], [37, 25], [49, 27], [54, 27], [59, 27], ['mover', 0], [70, 25], [79, 25], [87, 22], [92, 26], [101, 26], [107, 26], [111, 26], [116, 26], [119, 29], [122, 34], [127, 32], [134, 34], [137, 31], [143, 34], [146, 31], [151, 28], [146, 25], [151, 22], [155, 22], [165, 22], [177, 22], [180, 19], [185, 23], [191, 20], [198, 17], [205, 17], [224, 17, 'arena'], [235, 17], [241, 20], [248, 23], [252, 26], [258, 28], [270, 28, 'boss']],
  '1-2': [[16, 26], [19, 26], [22, 26, 'log'], [26, 26, 'log'], [31, 25], [41, 25], [47, 24], [51, 23], [55, 24], [60, 26], [73, 26], [78, 23, 'throw'], [83, 19], [98, 19], [102, 27, 'log'], [107, 27, 'log'], ['mover', 4], [121, 25], [126, 25], [139, 25, 'arena', 0], [149, 25], [153, 24], [157, 23], [161, 23], [168, 23], [172, 20], [176, 20], [182, 27, 'log'], [187, 27, 'log'], [192, 27, 'log'], [197, 27, 'log'], [202, 26], [225, 26], [236, 26, 'arena', 1], [248, 26]] };
/** level: an id, or a list of way points of your own. */
export function makeBot(level = '1-1') {
  const WAY = ROUTES[level] ?? level;
  let k = 0; let stuck = 0; let best = 1e9; let hold = 0; let last = null; let back = 0;
  // After a fall or a death: go on from the closest point.
  const find = (p) => { let least = 1e9; WAY.forEach(([a, b], i) => { if (typeof a !== 'number') return; const d = Math.hypot((a + 0.5) * T - p.x, (b * T - p.y) * 2); if (d < least) { least = d; k = i; } }); stuck = 0; best = 1e9; };
  // A jump needs a fresh press: let go for a moment when the key is held but nothing happens.
  let held = 0;
  return {
    get at() { return k; },
    act(w, p) { const out = this.think(w, p); held = out.jump && p.ground ? held + 1 : 0; if (held > 4) { out.jump = false; held = 0; } return out; },
    think(w, p) {
      if (last && Math.hypot(p.x - last[0], p.y - last[1]) > 100) find(p);
      last = [p.x, p.y];
      const out = { x: 0, y: 0, jump: false, fire: false, melee: false, special: p.specialCool <= 0, swap: false, aim: null };
      if (p.shell) return out;
      const foes = w.targets('hero').filter((f) => Math.hypot(f.x - p.x, f.y - p.y) < 330 && w.grid.clear(p.x, p.y - 28, f.x, f.y - f.h / 2)).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
      const foe = foes[0];
      if (foe) { out.aim = Math.atan2(foe.y - foe.h / 2 - p.y + 28, foe.x - p.x); out.fire = true; out.melee = Math.abs(foe.x - p.x) < 50 && w.tick % 24 === 0; }
      if (foe && !foe.def.fly && Math.abs(foe.x - p.x) < 230 && Math.abs(foe.y - p.y) < 60 && !foe.isBoss) { out.x = Math.abs(foe.x - p.x) < 90 && !w.grid.solidPx(p.x - Math.sign(foe.x - p.x) * 40, p.y - 20) && w.grid.solidPx(p.x - Math.sign(foe.x - p.x) * 40, p.y + 8) ? -Math.sign(foe.x - p.x) : 0; if (++stuck < 500) { out.jump = w.shots.some((s) => s.side === 'foe' && Math.hypot(s.x - p.x, s.y - p.y) < 60); return out; } }
      let [x, y, how] = WAY[k];
      if (x === 'mover') { const m = w.movers[y]; if (m.cart && p.x > m.x - 20 && p.x < m.x + m.w + 20 && m.x < m.x0 + m.dx - 10) { out.special = false; if (p.on === m) { hold = w.grid.solidPx(p.x + 46, p.y + 12) || w.grid.solidPx(p.x + 46, p.y - 12) ? 34 : 0; const c = m.x + 40 - p.x; out.x = hold ? 1 : Math.abs(c) > 8 ? Math.sign(c) : 0; } else { hold--; out.x = p.x > m.x + m.w - 14 ? 0 : 1; } out.jump = hold > 0; return out; }
        if (m.cart && p.ground && !p.on) { if (p.x > m.x0 + m.dx + 10) { k++; return out; } out.x = m.x === m.x0 ? 1 : p.x > m.x0 - 30 ? -1 : 0; return out; }
        if (p.on === m) { if (m.x > m.x0 + m.dx - 10) { k++; } return out; } if (p.ground && p.x > m.x0 + m.dx + 10) { k++; return out; } x = (m.x + m.w / 2) / T - 0.5; y = m.y / T; if (p.ground && !p.on?.sinks && m.x > m.x0 + T) return out; }
      const boss = w.boss ?? {};
      if (boss.awake) k = WAY.length - 1; // the arena is closed now, no way back
      if (boss.awake) {
        // Keep away, jump over waves, stand on planks when it stinks.
        const d = p.x - boss.x; const wall = p.x < boss.from + 60 || p.x > boss.to - 60;
        out.x = Math.abs(d) < 150 && !wall ? Math.sign(d) : Math.abs(d) > 300 ? -Math.sign(d) : 0;
        if (wall && Math.abs(d) < 120) { out.x = -Math.sign(d); out.jump = true; }
        if (boss.roots.some((r) => r.t < 24 && Math.abs(r.x - p.x) < 40)) out.x = 1;
        const near = w.shots.some((s) => s.side === 'foe' && (s.kind === 'wave' || s.kind === 'blade' || s.kind === 'weed' || s.kind === 'cube') && Math.abs(s.x - p.x) < (s.kind === 'wave' ? 70 : 84));
        if (near || w.clouds.length || boss.state === 'beam' && boss.t < 52 && boss.t > 30) hold = 18;
        if (boss.marks?.some((x) => boss.state === 'salvo' && boss.t < 60 && Math.abs(x - p.x) < 56)) out.x = -Math.sign(boss.marks.find((x) => Math.abs(x - p.x) < 56) - p.x) || 1;
        if (boss.state === 'dive' && Math.abs(d) < 130) out.x = p.x < boss.from + 90 ? 1 : p.x > boss.to - 90 ? -1 : Math.sign(d) || 1;
        if (boss.state === 'suck' && Math.abs(d) < 400) out.x = Math.sign(d) || 1;
        if (hold-- > 0) out.jump = true; return out;
      }
      // Wait on firm ground until the mirage is there and stays for a while.
      if (how === 'mirage') { const m = w.movers.find((q) => q.mirage && Math.abs(q.x / T + q.w / T / 2 - x - 0.5) < 2.1); const age = (w.tick + m.at) % 300; if (p.ground && p.on !== m && age > 110) { out.x = p.on?.mirage || p.plank ? 0 : p.x > m.x - 60 ? -1 : 0; return out; } }
      if (how === 'cannon' && p.reloadShell > 0) { k++; stuck = 0; best = 1e9; return out; }
      if (how === 'wind') { const z = w.winds.find((q) => p.x < q.x + q.w + 8 && q.x - p.x < 90); if (z && p.y > y * T - 14) { const m = z.x + z.w / 2 - p.x; out.x = Math.abs(m) > 8 ? Math.sign(m) : 0; out.jump = p.ground; return out; } }
      const goal = (x + 0.5) * T; const dx = goal - p.x; const near = Math.abs(dx);
      const done = near < 16 && p.ground && Math.abs(p.y - y * T) < (how === 'log' ? 66 : 30) || (how === 'throw' && p.y < y * T);
      if (how === 'arena' ? w.arenas[WAY[k][3] ?? 0].state === 'done' : done) { k = how === 'loop' ? 0 : Math.min(WAY.length - 1, k + 1); stuck = 0; best = 1e9; return out; }
      const far = Math.hypot(dx, p.y - y * T); if (far < best - 4) { best = far; stuck = Math.min(stuck, 0); } else stuck++;
      // Right below a step that is too high: take the one before it first.
      if (p.ground && k > 0 && near < 40 && p.y - y * T > 90 && typeof WAY[k - 1][0] === 'number' && WAY[k - 1][1] > y) { k--; stuck = 0; best = 1e9; return out; }
      if (near > 8) out.x = Math.sign(dx);
      if (back > 0) { back--; out.x = -out.x; }
      if (stuck > 300) { find(p); back = 45; }
      const ahead = p.x + out.x * (p.w / 2 + 16);
      const wall = w.grid.solidPx(ahead, p.y - 6); const hole = !w.grid.solidPx(ahead, p.y + 6) && w.grid.at(Math.floor(ahead / T), Math.floor((p.y + 6) / T)) !== '=' && y * T <= p.y + 4;
      const higher = y * T < p.y - 12 && near < 95;
      if (p.sticky) { hold = hold > 0 ? hold - 1 : 30; out.jump = hold > 2; return out; }
      if (p.plank && y * T > p.y + 30 && near < 60) { out.y = 1; out.x = 0; out.jump = w.tick % 12 < 2; return out; }
      if (p.ground) hold = wall || hole || higher ? 34 : 0;
      if (hold > 0) { hold--; out.jump = true; }
      if (!p.ground && p.hero.doubleJump && hold <= 0 && y * T < p.y - 10 && p.vy > 2) hold = 20;
      return out;
    },
  };
}
