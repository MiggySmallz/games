// Shared helpers every part of the rules uses. Nothing here touches the page.
//
// g = { s, ev, rt }
//   s   the saved game: plain JSON only, no class instances, Maps or functions
//   ev  things that just happened, for sound, particles and menus to react to
//   rt  scratch space that is never saved and can be rebuilt from s at any time
import { ITEMS } from './data/items.js';
import { CROPS, EFFECTS, QUALITY, WRAPS } from './data/plants.js';
import { RANKS } from './data/progress.js';

export const DAY_START = 360, CURFEW = 1260, DAY_END = 1560;   // minutes since midnight: 6:00, 21:00, 2:00
export const MIN_PER_SEC = 1200 / 720;                         // a 20-hour day lasts 12 real minutes
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'], SEASON_DAYS = 14;
export const HOTBAR = 8;

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const key = (x, y) => x + ',' + y;
export const DIRS = [{ x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }, { x: 0, y: -1 }]; // 0 down, 1 left, 2 right, 3 up
export const dirTo = (dx, dy) => (Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : dy < 0 ? 3 : 0);

// The random numbers live in the save, so a run can be replayed. Use these, not Math.random, in the rules.
export function rand(g) { let a = (g.s.rng = (g.s.rng + 0x6d2b79f5) | 0); a = Math.imul(a ^ (a >>> 15), a | 1); a ^= a + Math.imul(a ^ (a >>> 7), a | 61); return ((a ^ (a >>> 14)) >>> 0) / 4294967296; }
export const randInt = (g, a, b) => a + Math.floor(rand(g) * (b - a + 1));
export const pick = (g, list) => list[Math.floor(rand(g) * list.length)];
export const chance = (g, p) => rand(g) < p;
export const newId = (g) => ++g.s.lastId;

export const emit = (g, t, data) => { g.ev.push({ t, ...data }); };
export const toast = (g, text, tone = 'info', icon) => emit(g, 'toast', { text, tone, icon }); // tone: info good bad

export const season = (g) => SEASONS[Math.floor((g.s.day - 1) / SEASON_DAYS) % 4];
export const seasonDay = (g) => ((g.s.day - 1) % SEASON_DAYS) + 1;
export const year = (g) => Math.floor((g.s.day - 1) / (SEASON_DAYS * 4)) + 1;
export const weekday = (g) => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][(g.s.day - 1) % 7];
export const curfew = (g) => g.s.min >= CURFEW;
export const dark = (g) => clamp((g.s.min - 1080) / 150, 0, 1); // 0 by day, 1 from 20:30
export const clock = (min) => { const m = Math.floor(min / 10) * 10 % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
export const money = (n) => '£' + Math.round(n).toLocaleString('en-GB');
export const rankOf = (g) => { let r = 0; while (r + 1 < RANKS.length && g.s.xp >= RANKS[r + 1].xp) r++; return r; };

export function addXp(g, n) { const a = rankOf(g); g.s.xp += Math.round(n); g.s.stats.xp += Math.round(n); const b = rankOf(g); if (b > a) emit(g, 'rank', { rank: b }); }
export function addSuspicion(g, n, why) { const a = g.s.suspicion; g.s.suspicion = clamp(a + n, 0, 100); if (Math.abs(g.s.suspicion - a) >= 1) emit(g, 'suspicion', { from: a, to: g.s.suspicion, why }); }
export function useEnergy(g, n) { const p = g.s.player; if (p.energy <= 0 && n > 0) { emit(g, 'tired'); return false; } p.energy = clamp(p.energy - n, 0, p.maxEnergy); return true; }
export function earnCash(g, n) { g.s.cash += Math.round(n); g.s.stats.cash += Math.round(n); g.s.today.cash += Math.round(n); }
export function earnBank(g, n) { g.s.bank += Math.round(n); g.s.today.bank += Math.round(n); }
// Pay from 'cash', 'bank', or 'any' (loose cash first, then the bank).
export function canPay(g, n, from = 'any') { return (from === 'cash' ? g.s.cash : from === 'bank' ? g.s.bank : g.s.cash + g.s.bank) >= n; }
export function pay(g, n, from = 'any') { if (!canPay(g, n, from)) return false; n = Math.round(n); const c = from === 'bank' ? 0 : from === 'cash' ? n : Math.min(n, g.s.cash); g.s.cash -= c; g.s.bank -= n - c; g.s.today.spent += n; return true; }

// ---- Stacks. An ordinary one is { item, n }, plus q (0-3) for legal crops.
// Banned produce is { item:'product', n, base, fx:[effect ids], q, wrap }.
export const isProduct = (st) => st?.item === 'product';
export const fxKey = (base, fx) => base + ':' + [...fx].sort().join('+');
export const productKey = (st) => fxKey(st.base, st.fx);
export const sameStack = (a, b) => !!a && !!b && a.item === b.item && (a.q ?? 0) === (b.q ?? 0) && (!isProduct(a) || (a.wrap === b.wrap && productKey(a) === productKey(b)));
export const maxStack = (st) => (ITEMS[st.item]?.kind === 'tool' ? 1 : 99);
export const makeProduct = (base, n = 1, q = 1, fx = [CROPS[base].fx], wrap = 'loose') => ({ item: 'product', n, base, fx: [...fx], q, wrap });
export const unitValue = (st) => {
  if (isProduct(st)) return CROPS[st.base].value * (1 + st.fx.reduce((t, f) => t + EFFECTS[f].mult, 0)) * QUALITY[st.q].mult * WRAPS[st.wrap].mult;
  return (ITEMS[st.item]?.sell ?? 0) * (st.q == null ? 1 : QUALITY[st.q].mult);
};
export function productName(g, st) { return g.s.names[productKey(st)] || (st.fx.length === 1 && st.fx[0] === CROPS[st.base].fx ? CROPS[st.base].name : 'Odd ' + CROPS[st.base].name); }
export function stackName(g, st) { return isProduct(st) ? productName(g, st) : ITEMS[st.item]?.name ?? st.item; }

// Lists are fixed-length arrays of stack or null: the bag, chests, a dealer's stock.
export function roomFor(list, st) { let n = 0; for (const c of list) n += !c ? maxStack(st) : sameStack(c, st) ? maxStack(st) - c.n : 0; return n; }
export function putIn(list, st) { // returns how many did not fit
  let left = st.n; const m = maxStack(st);
  for (const c of list) if (left && c && sameStack(c, st) && c.n < m) { const k = Math.min(left, m - c.n); c.n += k; left -= k; }
  for (let i = 0; i < list.length && left; i++) if (!list[i]) { const k = Math.min(left, m); list[i] = { ...structuredClone(st), n: k }; left -= k; }
  return left;
}
export function takeAt(list, i, n = 1) { const c = list[i]; if (!c) return null; const k = Math.min(n, c.n), out = { ...structuredClone(c), n: k }; c.n -= k; if (c.n <= 0) list[i] = null; return out; }
export const countItem = (list, item) => list.reduce((t, c) => t + (c && c.item === item ? c.n : 0), 0);
export function takeItem(list, item, n = 1) { if (countItem(list, item) < n) return false; for (let i = 0; i < list.length && n; i++) if (list[i]?.item === item) n -= takeAt(list, i, n).n; return true; }
export function give(g, st, quiet) { const left = putIn(g.s.bag, st), got = st.n - left; if (got && !quiet) emit(g, 'gain', { stack: { ...st, n: got } }); if (left) toast(g, 'Your bag is full.', 'bad'); return left; }
export const held = (g) => g.s.bag[g.s.held];
export const contrabandIn = (list) => list.reduce((t, c) => t + (isProduct(c) ? c.n : 0), 0);
export const hasUpgrade = (g, id) => !!g.s.owned[id];
