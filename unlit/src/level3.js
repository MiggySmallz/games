// MAP 3: THE RELIEF. A steamer lifted out of the sea by the ice, and the long way up to her bell.
//   s = distance along the ice front, y = height above the frozen sea, z = toward the camera.
// The ice front is a wide hollow curve, like the inside of a bowl (see `at`).
// White snow grips. Blue ice does not. Sloping ice throws a falling barrel further down.
import { kit } from './kit.js';
const { items, add, rock, box, plank } = kit();

export const BEND = 90, MID = 24;
export const at = (s) => { const a = (s - MID) / BEND; return { x: MID + BEND * Math.sin(a), z: BEND * (1 - Math.cos(a)), th: -a }; };

const ICE = { mu: 0.1 }, SNOW = { mu: 0.8, snow: 1 }, IRON = { mu: 0.4 }, WOOD = { mu: 0.55 };
// a block of ice frozen to the face: flat top, ragged underside
const shelf = (s, top, w, d = 1, tilt = 0, extra = ICE) =>
  rock([[s - w / 2, top - tilt], [s - w / 2 + 0.1, top - d * 0.6 - tilt], [s - w * 0.1, top - d], [s + w * 0.22, top - d * 0.9], [s + w / 2 - 0.1, top - d * 0.5 + tilt], [s + w / 2, top + tilt]], extra);

// ---------------------------------------------------------------- 0. THE FROZEN SEA, closed in at both ends
add('floor', [[-13, -2.5], [63, -2.5], [63, 0], [-13, 0]], { mu: 0.45 });
add('cliff', [[-17, -2.5], [-12, -2.5], [-12.6, 30], [-14, 60], [-17, 60]], ICE);
add('cliff', [[62, -2.5], [67, -2.5], [67, 60], [64, 60], [62.6, 30]], ICE);

// ---------------------------------------------------------------- 1. THE FLOES
rock([[3, -0.4], [7.2, -0.4], [7.2, 1.3], [6.0, 1.25], [3.4, 0.15]], SNOW);
rock([[8.2, -0.4], [10.2, -0.4], [9.9, 2.6], [8.4, 2.6]], SNOW);
rock([[12.2, -0.4], [14.4, -0.4], [13.9, 4.1], [12.5, 3.9]], ICE);
rock([[15.7, -0.4], [18.0, -0.4], [17.4, 5.8], [15.95, 5.9]], ICE);
rock([[17.4, -0.4], [19.8, -0.4], [19.8, 4.3], [17.4, 4.1]], SNOW); // drifted snow, so the gap is never a trap

// ---------------------------------------------------------------- 2. THE CREVASSE
rock([[19.4, -0.4], [28.8, -0.4], [28.8, 8.4], [20.1, 8.4], [19.5, 7.9]], SNOW);
rock([[21.6, 12.6], [24.4, 11.2], [25.4, 11.8], [25.4, 25.2], [21.0, 25.2], [20.4, 20]], SNOW);
// the right-hand wall is the edge of a whole glacier: anything that falls off the bow slides down it, into the crevasse
add('glacier', [[28.6, -2.5], [46, -2.5], [46, 33.6], [29.3, 29.6], [28.6, 28.6]], { mu: 0.02 });
add('glacier', [[46, -2.5], [62.6, -2.5], [62.6, 38.6], [46, 33.6]], { mu: 0.02 });
const RIME = { mu: 0.5, snow: 1 }; // footholds: just enough grip to stand
const hold = (side, top) => (side > 0 ? rock([[28.7, top - 1.3], [28.7, top], [27.95, top - 0.08], [27.8, top - 0.4]], RIME) : rock([[25.3, top - 1.3], [26.2, top - 0.4], [26.05, top - 0.08], [25.3, top]], RIME));
hold(1, 10.8); hold(-1, 13.0); hold(1, 15.1); hold(-1, 17.3); hold(1, 19.4); hold(-1, 21.5); hold(1, 23.5);

// ---------------------------------------------------------------- 3. THE ICICLES
shelf(17.6, 26.4, 1.3, 1.8);
shelf(14.0, 27.4, 1.15, 2.4, 0.04);
shelf(10.6, 29.2, 1.2, 1.7);
shelf(7.0, 30.0, 1.25, 2.6, -0.05);
shelf(3.6, 31.8, 1.3, 1.9);
rock([[-3.0, 33.3], [-2.4, 32.2], [-0.8, 31.5], [0.3, 32.2], [0.6, 33.3]], SNOW);

// ---------------------------------------------------------------- 4. THE FROZEN FALL, with a long slide underneath
shelf(-4.8, 35.2, 1.3, 1.5);
shelf(-1.4, 37.3, 1.35, 1.4);
shelf(2.3, 39.0, 1.35, 1.5);
shelf(5.8, 41.1, 1.15, 1.5);
shelf(9.3, 42.4, 1.3, 1.4, 0.04);
shelf(12.8, 44.4, 1.3, 1.6);
{
  const p = [[4.2, 37.9], [7.2, 36.2], [10.2, 34.9], [13.2, 34.0], [15.2, 33.7]];
  for (let i = 0; i < p.length - 1; i++) add('chute', [[p[i][0], p[i][1] - 0.7], [p[i + 1][0], p[i + 1][1] - 0.7], p[i + 1], p[i]], { mu: 0.01 });
}
rock([[15.2, 47.6], [15.6, 46.4], [16.6, 45.8], [17.6, 46.5], [17.9, 47.6]], SNOW);

// ---------------------------------------------------------------- 5. THE PADDLE WHEEL
const ARM = 4.4, ARMS = 5;
export const spinners = [{
  k: 'paddle', s: 22.8, y: 51.6, w: -0.36, arm: ARM,
  shapes: Array.from({ length: ARMS }, (_, i) => i).flatMap((i) => {
    const a = (i * 2 * Math.PI) / ARMS, c = Math.cos(a), n = Math.sin(a);
    return [[[0.5, -0.13], [ARM, -0.13], [ARM, 0.13], [0.5, 0.13]], [[ARM - 0.1, -0.45], [ARM + 0.1, -0.45], [ARM + 0.1, 0.45], [ARM - 0.1, 0.45]]].map((q) => q.map(([x, y]) => [x * c - y * n, x * n + y * c]));
  }),
}];
box('sponson', 28.9, 52.0, 2.4, 0.8, 0, SNOW);

// ---------------------------------------------------------------- 6. THE DECK: iced over, and tilted toward the stern
export const DECK = { a: [30.1, 52.4], b: [49.6, 60.0] };
const dl = Math.hypot(DECK.b[0] - DECK.a[0], DECK.b[1] - DECK.a[1]), du = [(DECK.b[0] - DECK.a[0]) / dl, (DECK.b[1] - DECK.a[1]) / dl], deg = (Math.atan2(du[1], du[0]) * 180) / Math.PI;
const onDeck = (t, h) => [DECK.a[0] + du[0] * t - du[1] * h, DECK.a[1] + du[1] * t + du[0] * h];
add('hull', [onDeck(0, -4.6), onDeck(dl, -5.2), onDeck(dl, 0), onDeck(0, 0)], { mu: 0.05 });
// a fitting with ice banked up behind it: a slow barrel rests there, a falling one skids over the top and off the stern
const fit = (k, t, w, h) => { const [s, y] = onDeck(t, h / 2 - 0.05); box(k, s, y, w, h + 0.1, deg, IRON); const e = t + w / 2 - 0.02; add('bank', [onDeck(e, -0.1), onDeck(e + h * 2, -0.1), onDeck(e + h * 2, 0), onDeck(e, h - 0.02)], { mu: 0.05 }); };
fit('coaming', 3.4, 0.45, 0.42); fit('winch', 7.2, 0.9, 0.8); fit('coaming', 11.2, 0.45, 0.42); fit('skylight', 15.2, 1.1, 0.62); fit('coaming', 18.7, 0.4, 0.42);
rock([[49.5, 55], [53.4, 56.5], [53.6, 61.2], [49.8, 61.2]], SNOW);

// ---------------------------------------------------------------- 7. THE RIGGING
box('davit', 47.6, 63.3, 1.2, 0.4, 0, IRON);
box('block', 44.0, 65.2, 1.1, 0.5, 0, IRON);
plank('yard', [38.6, 67.3], [40.8, 67.7], 0.32, WOOD);
box('block', 43.2, 69.9, 1.0, 0.5, 0, IRON);
shelf(39.7, 71.9, 1.2, 1.9);
shelf(36.2, 73.3, 1.2, 1.4);
box('top', 39.4, 75.2, 2.2, 0.4, 0, SNOW);

// ---------------------------------------------------------------- 8. THE TOPMAST
box('block', 35.8, 77.2, 1.15, 0.5, 0, IRON);
plank('yard', [31.4, 79.4], [32.8, 79.7], 0.32, WOOD);
shelf(35.5, 81.7, 1.05, 1.5);
box('block', 32.3, 82.9, 1.1, 0.5, 0, IRON);
shelf(28.4, 85.1, 1.15, 1.6);
plank('yard', [31.1, 87.1], [32.5, 86.9], 0.32, WOOD);
box('top', 28.3, 89.0, 1.7, 0.4, 0, SNOW);
box('block', 24.7, 90.4, 1.1, 0.5, 0, IRON);
shelf(28.3, 92.5, 1.15, 1.5);
box('block', 24.8, 94.1, 1.05, 0.5, 0, IRON);
plank('yard', [27.2, 96.3], [28.7, 96.1], 0.3, WOOD);
box('nest', 23.7, 98.1, 3.0, 0.5, 0, SNOW);

export const END = { s: 23.1, y: 98.35, r: 1.0 };
export const START = { s: -4, y: 0.7 };
const up = 0.59;
export const ROUTE = [
  [-4, 0.6], [1.6, 0.6], [6.6, 1.3 + up], [9.2, 2.6 + up], [13.2, 4 + up], [16.6, 5.85 + up], [20.9, 8.4 + up],
  [27, 8.4 + up], [28.12, 10.8 + up], [25.88, 13 + up], [28.12, 15.1 + up], [25.88, 17.3 + up], [28.12, 19.4 + up], [25.88, 21.5 + up], [28.12, 23.5 + up], [24.6, 25.2 + up],
  [17.6, 26.4 + up], [14, 27.4 + up], [10.6, 29.2 + up], [7, 30 + up], [3.6, 31.8 + up], [-1.2, 33.3 + up],
  [-4.8, 35.2 + up], [-1.4, 37.3 + up], [2.3, 39 + up], [5.8, 41.1 + up], [9.3, 42.4 + up], [12.8, 44.4 + up], [16.5, 47.6 + up],
  [18.6, 51.8, 'via'], [22.0, 56.0, 'via'], [26.6, 54.6, 'via'], [28.9, 52.4 + up],
  [...onDeck(4.3, 0.55)], [...onDeck(8.7, 0.62)], [...onDeck(12.1, 0.55)], [...onDeck(16.8, 0.58)], [...onDeck(19.5, 0.55)], [51.4, 61.2 + up],
  [47.6, 63.5 + up], [44, 65.45 + up], [39.9, 67.55 + up], [43.2, 70.15 + up], [39.7, 71.9 + up], [36.2, 73.3 + up], [39.4, 75.4 + up],
  [35.8, 77.45 + up], [32.2, 79.57 + up], [35.5, 81.7 + up], [32.3, 83.15 + up], [28.4, 85.1 + up], [31.8, 87 + up], [28.3, 89.2 + up],
  [24.7, 90.65 + up], [28.3, 92.5 + up], [24.8, 94.35 + up], [27.9, 96.2 + up], [24.6, 98.35 + up], [23.1, 98.35 + up],
];
export const LANTERNS = [
  { id: 'wake3', s: -4, y: 0, r: 99 },
  { id: 'tracks', s: -10.6, y: 0, hidden: true },
  { id: 'floes', s: 22.4, y: 8.4 },
  { id: 'crevasse', s: 22.4, y: 25.2 },
  { id: 'icicles', s: -1.4, y: 33.3 },
  { id: 'rudder', s: 16.4, y: 47.6 },
  { id: 'wheel', s: 28.7, y: 52.4 },
  { id: 'bow', s: 52.4, y: 61.2 },
  { id: 'maintop', s: 39.6, y: 75.4 },
  { id: 'crosstrees', s: 28.3, y: 89.2 },
];
export const LEVEL3 = { C: 0, items, spinners, start: START, route: ROUTE, lanterns: LANTERNS, end: END, deck: DECK };
