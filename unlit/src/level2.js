// MAP 2: THE LETTERS. An open, winding walk along a peninsula instead of a tower.
//   s = distance along the path, y = height above the sea, z = toward the camera.
// The path itself meanders through 3D space (see `at`), and the physics follows it.
import { kit } from './kit.js';
const { items, add, rock, ledge, box, stand, plank } = kit();

// ---------------------------------------------------------------- the winding path
const S0 = -40, S1 = 280, STEP = 0.25;
const heading = (s) => 0.8 * Math.sin(s / 36) + 0.2 * Math.sin(s / 17 + 1);
const table = [];
{ let x = 0, z = 0; for (let s = S0; s <= S1; s += STEP) { table.push([x, z]); const h = heading(s + STEP / 2); x += Math.cos(h) * STEP; z -= Math.sin(h) * STEP; } }
export function at(s) {
  const f = Math.max(0, Math.min(table.length - 1.001, (s - S0) / STEP)), i = Math.floor(f), t = f - i, a = table[i], b = table[i + 1];
  return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, th: heading(s) };
}

// ---------------------------------------------------------------- water
const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
export const waterY = (s) => 5.6 * smooth((s - 72) / 53);
export function water(s) {
  if (s < 12.2 || s > 125.5) return null;
  return { y: waterY(s), v: s > 72 ? -5.2 : -3 };
}

// ---------------------------------------------------------------- the ground
export const GROUND = [
  [-18, 7.5], [-12.4, 6.6], [-11.8, 1.2], [12.0, 1.2], [12.3, -4.5], [72, -4.5], [100, -2], [124.6, 1.4], [125.2, 25.6],
  [131, 26.6], [136, 29.4], [141, 30.4], [147, 33.6], [150, 35.8], [153, 37.2], [167.4, 37.8], [168, 47.6], [171.8, 48.2],
  [172.4, 41], [195.2, 41.6], [196, 59.6], [204, 61.4], [212, 64.8], [219, 66], [236, 66.2],
];
for (let i = 0; i < GROUND.length - 1; i++) {
  const [a, ya] = GROUND[i], [b, yb] = GROUND[i + 1], lo = Math.min(ya, yb) - 2.5;
  add('ground', [[a, lo], [b, lo], [b, yb], [a, ya]]);
}

// ---------------------------------------------------------------- 1. THE QUAY
stand('crate', 4.6, 1.2, 1.1, 0.9);
stand('crate', 8.4, 1.2, 1.3, 1.3);
add('skiff', [[14.6, -0.4], [17.4, -0.4], [18.0, 0.65], [14.0, 0.65]], { s: 16, y: 0.1 });

// ---------------------------------------------------------------- 2. THE DROWNED VILLAGE
plank('porch', [18.5, 2.5], [21.2, 2.5], 0.3);
add('roof', [[20.6, 3.5], [26.6, 3.5], [26.6, 3.9], [23.6, 6.4], [20.6, 3.9]], { house: 1 });
box('dormer', 22.4, 5.0, 1.2, 1.5);
box('stack', 25.2, 5.9, 0.9, 2.2);
box('lamppost', 29.4, 5.5, 1.1, 0.4);
plank('porch', [31.6, 5.4], [34.2, 5.4], 0.3);
add('roof', [[33.6, 7.2], [40.2, 7.2], [40.2, 7.6], [36.9, 10.0], [33.6, 7.6]], { house: 2 });
box('dormer', 35.3, 8.5, 1.3, 1.5);
box('stack', 38.9, 9.4, 0.9, 2.2);
add('roof', [[42.2, 8.0], [46.6, 8.0], [46.6, 10.0], [42.2, 8.5]], { house: 3 });
plank('cornice', [46.8, 12.0], [50.2, 12.0], 0.4);
plank('cornice', [44.2, 14.2], [46.2, 14.2], 0.4);
plank('cornice', [46.4, 16.4], [50.8, 16.4], 0.4);
box('gargoyle', 52.3, 17.6, 1.2, 0.5);

// the ropeworks roof: a long slate slide with a lip that throws you over the gap
{
  const p = [[53.6, 16.2], [56, 14.4], [58.5, 12.5], [61, 11.0], [63.2, 10.2], [65, 10.1], [66.8, 10.7], [68.2, 11.6]];
  for (let i = 0; i < p.length - 1; i++) add('slide', [[p[i][0], p[i][1] - 0.7], [p[i + 1][0], p[i + 1][1] - 0.7], p[i + 1], p[i]], { mu: 0.012 });
}

// ---------------------------------------------------------------- 3. THE VIADUCT
box('deck', 76.8, 10.95, 9.0, 0.9);
box('pier', 84.6, 12.9, 1.8, 0.9);
box('sleeper', 87.8, 14.5, 1.1, 0.3, 8);
box('sleeper', 90.2, 15.6, 1.1, 0.3, 14);
box('sleeper', 92.6, 16.9, 1.2, 0.3, 10);
box('carriage', 98.8, 17.2, 8.0, 2.5, 11);
box('signal', 105.2, 21.0, 1.7, 0.35);
box('signal', 107.8, 23.0, 1.7, 0.35);
box('deck', 113.6, 23.9, 7.4, 0.9);
box('pier', 120.6, 25.0, 1.6, 0.9);

// ---------------------------------------------------------------- 4. THE MILL
stand('drywall', 138.6, 29.7, 0.7, 1.5);
stand('cart', 144.6, 32.2, 2.2, 1.3);
plank('thatch', [146.6, 37.4], [149.0, 37.4], 0.35);
plank('thatch', [149.0, 40.2], [152.2, 40.2], 0.4);
box('hoist', 152.3, 43.4, 3.0, 0.35);
plank('thatch', [165.1, 45.5], [168.2, 45.5], 0.35); // landing stage on the far side
const ARM = 5;
export const spinners = [{
  k: 'sail', s: 159.6, y: 46.8, w: -0.34, arm: ARM,
  // four arms, each with a crossbar at the tip that keeps a barrel from rolling off
  shapes: [0, 1, 2, 3].flatMap((i) => { const a = (i * Math.PI) / 2, c = Math.cos(a), n = Math.sin(a); return [[[0.5, -0.16], [ARM, -0.16], [ARM, 0.16], [0.5, 0.16]], [[ARM - 0.12, -0.6], [ARM + 0.12, -0.6], [ARM + 0.12, 0.6], [ARM - 0.12, 0.6]]].map((q) => q.map(([x, y]) => [x * c - y * n, x * n + y * c])); }),
}];

// ---------------------------------------------------------------- 5. THE TREE
ledge(174.0, 43.5, 1.6, 0.9);
ledge(173.6, 45.9, 1.2, 0.8);
for (const [s, y, w, d] of [[176.6, 50.4, 2.4, 6], [180.4, 52.6, 2.2, -5], [184.8, 54.6, 2.4, 6], [181.0, 57.0, 2.0, 4], [185.4, 59.2, 2.2, -4], [190.4, 60.8, 3.0, 5]]) box('branch', s, y, w, 0.42, d);

// ---------------------------------------------------------------- 6. THE HOUSE ON THE HILL
stand('drywall', 207.6, 62.7, 0.7, 1.5);
stand('homewall', 230.4, 65.8, 1.0, 6);

export const END = { s: 226.4, y: 66.1, r: 1.8 };
export const START = { s: -2, y: 1.9 };
export const ROUTE = [
  [-2, 1.8], [6.5, 1.8], [10.6, 1.8], [16, 1.3], [19.1, 3.1], [25.2, 7.6], [29.4, 6.3], [32.8, 6.0], [35.3, 9.9], [38.9, 11.1], [48.4, 12.6], [45.2, 14.8], [48.6, 17.0], [52.3, 18.4], [55, 16, 'via'], [61, 11.7, 'via'], [68.2, 12.4, 'via'],
  [76.5, 12.0], [84.6, 14.0], [87.8, 15.3], [90.2, 16.4], [92.6, 17.7], [99, 19.1], [105.2, 21.8], [107.8, 23.8], [111.6, 24.9], [120.6, 26.0], [129, 26.8], [141, 31.0],
  [147.6, 38.0], [150.4, 40.8], [152.4, 44.2], [155.2, 45.6, 'via'], [156.3, 48.8, 'via'], [159.6, 50.6, 'via'], [163, 49.4, 'via'], [166.4, 46.2], [170, 48.6], [176.6, 51.2], [180.4, 53.4], [184.8, 55.4], [181, 57.8], [185.4, 60.0], [190.4, 61.6], [200, 61.2], [214, 65.7], [226, 66.8],
];
export const LANTERNS = [
  { id: 'wake2', s: -2, y: 1.2, r: 99 },
  { id: 'bench', s: -8.6, y: 1.2, hidden: true },
  { id: 'roofs', s: 33.4, y: 5.4 },
  { id: 'church', s: 47.4, y: 16.4 },
  { id: 'rails', s: 79.6, y: 11.4 },
  { id: 'signalbox', s: 114.6, y: 24.35 },
  { id: 'hill', s: 131.6, y: 26.9 },
  { id: 'mill', s: 170.2, y: 48.0 },
  { id: 'tree', s: 199.4, y: 60.4 },
];
export const LEVEL2 = { C: 0, items, spinners, water, start: START, route: ROUTE, lanterns: LANTERNS, end: END, ground: GROUND };
