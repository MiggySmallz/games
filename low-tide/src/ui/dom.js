// Small helpers every panel is built from.
import { icon, iconUrl, uiIcon } from '../art/icons.js';
import { portrait } from '../art/portraits.js';
import { EFFECTS, QUALITY, WRAPS, CROPS } from '../data/plants.js';
import { isProduct, stackName, unitValue, money } from '../core.js';

// h('div.a.b', { onclick, style, k }, ...children). k names the node so focus survives a redraw.
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.'), el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (name === 'button') el.type = 'button';
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className += ' ' + v;
    else if (k === 'style') el.style.cssText += ';' + v;
    else if (k === 'k') el.dataset.k = v;
    else if (k === 'value' || k === 'disabled' || k === 'checked') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids); return el;
}
export function add(el, kids) { for (const c of [kids].flat(Infinity)) if (c != null && c !== false && c !== '') el.append(c); return el; }
export const text = (el, v) => { v = String(v); if (el._t !== v) { el._t = v; el.textContent = v; } };           // only touches the page when it changed
export const cls = (el, c, on) => { on = !!on; const m = (el._c ??= {}); if (m[c] !== on) { m[c] = on; el.classList.toggle(c, on); } };
export const css = (el, p, v) => { const m = (el._s ??= {}); if (m[p] !== v) { m[p] = v; el.style.setProperty(p, v); } };

const urls = new Map();
const urlOf = (name) => { if (!urls.has(name)) { const c = uiIcon(name); urls.set(name, typeof c === 'string' ? c : c.toDataURL()); } return urls.get(name); };
const img = (src, s, alt = '') => h('img.px', { src, width: 16 * s, height: 16 * s, alt, draggable: 'false' });
export const ic = (stackOrId, s = 2) => img(iconUrl(stackOrId), s);
export const uic = (name, s = 2) => img(urlOf(name), s);
export const iconCanvas = icon;

export function face(who, s = 2, opt = {}) {
  const c = h('canvas.px.face', { width: 64, height: 64, style: `width:${64 * s}px;height:${64 * s}px` }), x = c.getContext('2d');
  x.imageSmoothingEnabled = false; x.drawImage(portrait(who, { mood: 'plain', fx: [], ...opt }), 0, 0); return c;
}

export const fx = (id, note) => h('span.fx', { title: EFFECTS[id]?.look }, h('i', { style: 'background:' + (EFFECTS[id]?.color ?? '#6b6079') }), EFFECTS[id]?.name ?? '???', note && h('small', null, note));
export const unknown = () => h('span.fx.unk', { title: 'You\'ll find out by trying it.' }, h('i'), '???');
export const fxList = (ids) => h('span.fxs', null, ids.map((f) => fx(f)));

// One square that may hold a stack.
export function cell(st, { i, sel, off, onclick, s = 2, k, num, label, ...rest } = {}) {
  return h('button.cell', { class: (sel ? 'sel ' : '') + (off ? 'off' : ''), onclick, k: k ?? (i != null ? 'c' + i : null), 'aria-label': label ?? (st ? `${st.n} ${st.label ?? ''}` : 'Empty'), 'aria-pressed': sel == null ? null : String(!!sel), ...rest },
    num != null && h('span.num', null, num), st && ic(st, s), st && st.n > 1 && h('span.n', null, st.n), st && st.q > 1 && h('i.q', { style: 'background:' + QUALITY[st.q].color }));
}
export const named = (g, st) => ({ ...st, label: stackName(g, st) });

// Everything worth knowing about a stack, for the bag and pickers.
export function describe(g, st, { itemText } = {}) {
  const bits = [];
  if (isProduct(st)) bits.push(h('p.sm', null, `${QUALITY[st.q].name}. ${WRAPS[st.wrap].name}. Made from ${CROPS[st.base].name}.`), fxList(st.fx));
  else { if (st.q != null) bits.push(h('p.sm', null, QUALITY[st.q].name + '.')); bits.push(h('p', null, itemText)); }
  const v = unitValue(st);
  if (v >= 1) bits.push(h('p.sm', null, isProduct(st) ? 'Worth about ' : 'The grocer pays ', h('b', null, money(v)), ' each', st.n > 1 ? `, ${money(v * st.n)} the lot.` : '.'));
  return bits;
}

export const btn = (label, onclick, o = {}) => h('button.btn', { onclick, k: o.k ?? (typeof label === 'string' ? label : null), ...o, class: o.class ?? '' }, o.icon && uic(o.icon, 1), label);
export const primary = (label, onclick, o = {}) => btn(label, onclick, { ...o, class: 'primary ' + (o.class ?? '') });

// Minus, number, plus. Holding a button keeps counting.
export function stepper(value, min, max, onchange, o = {}) {
  let v = value, t; const out = h('output', null, v);
  const set = (n) => { n = Math.max(min, Math.min(max, n)); if (n === v) return; v = n; out.textContent = v; onchange(v); };
  const hold = (d) => { const go = (wait) => { t = setTimeout(() => { set(v + d * (wait < 60 ? 5 : 1)); go(Math.max(45, wait * 0.82)); }, wait); }; go(380); };
  const b = (d, label, name) => h('button.btn.sq', { 'aria-label': name, k: 'step' + d, onclick: () => set(v + d), onpointerdown: () => hold(d), onpointerup: () => clearTimeout(t), onpointerleave: () => clearTimeout(t), onpointercancel: () => clearTimeout(t) }, label);
  return h('div.stepper', null, b(-1, '-', 'One fewer'), out, b(1, '+', 'One more'), o.all !== false && max > 1 && btn('All', () => set(max), { k: 'stepall' }));
}
export function slider(value, min, max, oninput, o = {}) {
  const el = h('input.slide', { type: 'range', min, max, step: o.step ?? 1, k: o.k ?? 'slide', 'aria-label': o.label, oninput: () => { fill(); oninput(+el.value); } });
  const fill = () => el.style.setProperty('--p', `${max > min ? ((el.value - min) / (max - min)) * 100 : 100}%`);
  el.value = value; fill(); el.set = (v) => { el.value = v; fill(); oninput(+el.value); }; return el;
}
export const hearts = (fond, max = 100) => { const n = Math.round((fond / max) * 5); return h('span.hearts', { role: 'img', 'aria-label': `Fondness ${n} of 5` }, [0, 1, 2, 3, 4].map((i) => h('i', { class: i < n ? 'on' : '' }, uic('heart', 1)))); };
export const bar = (p, c = '') => h('div.bar', { class: c }, h('i', { style: `width:${Math.max(0, Math.min(1, p)) * 100}%` }));
export const row = (l, r, c = '') => h('div.row', { class: c }, h('span', null, l), h('span', null, r));
export const tabs = (list, cur, pick) => h('div.tabs', { role: 'tablist' }, list.map(([id, label]) => h('button.tab', { role: 'tab', 'aria-selected': String(id === cur), class: id === cur ? 'on' : '', k: 'tab' + id, onclick: () => pick(id) }, label)));
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
