// icon(id or stack) -> 16 by 16 canvas. iconUrl(same) -> a data URL for the page. uiIcon(name), uiIconUrl(name).
import { ITEMS } from '../data/items.js';
import { CROPS } from '../data/plants.js';
import { Ico, ITEM, UI, PLANTS, seed, product, quality } from './icons-draw.js';
import { lru } from './people-kit.js';

const cache = lru(400), urls = lru(400), ui = new Map(), uiUrls = new Map();
const keyOf = (s) => (typeof s === 'string' ? s : s.item === 'product' ? `${s.base}|${[...(s.fx ?? [])].sort()}|${s.q ?? 1}|${s.wrap ?? 'loose'}` : `${s.item}|${s.q ?? 1}`);

function paint(what) {
  const p = new Ico(), st = typeof what === 'string' ? { item: what } : what, it = ITEMS[st.item];
  if (st.item === 'product') product(p, st);
  else if (it?.kind === 'seed') seed(p, it.plants, !!CROPS[it.plants].banned);
  else if (PLANTS[st.item]) PLANTS[st.item](p, {}); // crops, and a banned plant by its bare name
  else if (Object.hasOwn(ITEM, st.item)) ITEM[st.item](p);
  else if (Object.hasOwn(UI, st.item)) UI[st.item](p);
  else ITEM.unknown(p);
  p.outline();
  if (st.q != null && st.q !== 1) quality(p, st.q);
  return p.canvas();
}
export function icon(what) { if (!what) what = 'unknown'; const k = keyOf(what); return cache.get(k) ?? cache.set(k, paint(what)); }
export function iconUrl(what) { const k = keyOf(what || 'unknown'); return urls.get(k) ?? urls.set(k, icon(what).toDataURL()); }
export function uiIcon(name) { let c = ui.get(name); if (!c) { const p = new Ico(); (Object.hasOwn(UI, name) ? UI[name] : ITEM.unknown)(p); c = p.outline().canvas(); if (Object.hasOwn(UI, name)) ui.set(name, c); } return c; }
export function uiIconUrl(name) { let u = uiUrls.get(name); if (!u) { u = uiIcon(name).toDataURL(); if (Object.hasOwn(UI, name)) uiUrls.set(name, u); } return u; }
export const UI_ICONS = Object.keys(UI);
