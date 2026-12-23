// Meeting people: a chat, a free taste, and a handover.
import { EFFECTS, QUALITY } from '../data/plants.js';
import { PEOPLE } from '../data/people.js';
import { money, productName, stackName } from '../core.js';
import { btn, cell, face, fx, fxList, h, hearts, ic, named, plural, primary, slider, stepper, uic } from './dom.js';
import { banned, empty, reply, strip } from './work.js';

const big = () => (innerWidth <= 700 ? 2 : innerHeight < 520 ? 2 : 4);
const fxOf = (g, id) => (g.s.people[id]?.fx ?? []).map((f) => f.id);
// What you've worked out about someone. Tastes come out as they warm to you, and an order gives one away.
export function tastes(g, id) {
  const c = PEOPLE[id], p = g.s.people[id]; if (!c.customer || !p.customer) return { likes: [], hates: [], left: (c.likes ?? []).length };
  const told = (g.s.ui?.told ?? {})[id] ?? [], likes = c.likes.filter((f, i) => told.includes(f) || p.fond >= [0, 25, 50][i]); return { likes, hates: p.fond >= 35 ? c.hates : [], left: c.likes.length - likes.length };
}
const who = (g, id, note) => h('div', null, h('h2', null, PEOPLE[id].name), h('div.inl', null, h('span.sm', null, PEOPLE[id].job), g.s.people[id].customer && hearts(g.s.people[id].fond), note));
const chipHead = { skin: 'chip', w: 820 };
export const oddsWord = (p) => (p >= 0.9 ? 'They\'d bite your hand off' : p >= 0.7 ? 'Very likely' : p >= 0.45 ? 'Could go either way' : p >= 0.2 ? 'Pushing your luck' : 'They\'ll be insulted');

// After a taste or a sale: how it went down, on their face.
function result(ctx, id, r) {
  const { g, close } = ctx;
  return { ...chipHead, w: 760, title: PEOPLE[id].name, heading: who(g, id), body: h('div.talk', null, face(id, big(), { mood: r.mood, fx: r.fx ?? fxOf(g, id) }), h('div.stack', null, r.stamp && h('div', null, h('span.stamp', { class: r.good ? 'good' : '' }, r.stamp)), h('p.line', { style: 'min-height:0' }, r.text), r.fx?.length > 0 && h('ul.notes', null, r.fx.map((f) => h('li', null, EFFECTS[f].look))), r.rows)), foot: [r.again && btn('Try another price', r.again), primary(r.good ? 'Pleasure doing business' : 'Right then', close, { k: 'done' })] };
}

function talk(ctx) {
  const { g, game, data, st, go, close } = ctx, id = data.id, c = PEOPLE[id]; g.rt.talking = id; const t = (st.t ??= game.talk(g, id)), can = t.can ?? {}, o = can.order && game.dealInfo(g, id).order, opts = [];
  if (o) opts.push(primary(h('span', null, `Hand over the order: ${o.n} ${o.want ? 'with ' + EFFECTS[o.want].name : 'of anything'}, ${money(o.price)}`), () => go('deal', { id }), { k: 'order' }));
  if (can.shop) opts.push(primary('See what\'s for sale', () => go('shop', { shop: c.shop })));
  if (can.office) opts.push(primary('See the properties', () => go('office')));
  if (can.sample) opts.push(btn('Offer a free taste', () => go('sample', { id }), { icon: 'heart', class: o ? '' : 'primary' }));
  if (can.deal) opts.push(btn('Sell them something', () => go('deal', { id }), { icon: 'cash', class: o ? '' : 'primary' }));
  const why = !can.sample && !can.deal && !o && c.customer && (t.why?.deal ?? t.why?.sample);
  return { ...chipHead, title: c.name, heading: who(g, id), onclose: () => { g.rt.talking = null; },
    body: h('div.talk', null, face(id, big(), { mood: g.s.people[id].fx.length ? 'silly' : g.s.people[id].fond >= 40 ? 'happy' : 'plain', fx: fxOf(g, id) }), h('div.stack', null, h('p.line', null, t.text ?? t.why), h('div.choices', null, opts, btn('Goodbye', close, { class: opts.length ? '' : 'primary' })), why && h('p.sm', { style: 'opacity:.85' }, /^Rank/.test(why) ? `Not interested yet. They'll hear you out at ${why}.` : why))) };
}

function sample(ctx) {
  const { g, game, data, st, redraw } = ctx, id = data.id; if (st.r) return result(ctx, id, st.r);
  const list = banned(g).map((q) => ({ ...q, p: game.sampleOdds(g, id, q.st) }));
  const give = (i) => { const r = game.offerSample(g, id, i); if (!r.ok) { st.why = r.why; redraw(); return; } const joined = r.joined; st.r = { good: joined, mood: joined ? 'silly' : r.score < 0.35 ? 'cross' : 'shock', fx: r.fx, text: r.text, stamp: joined ? 'New customer' : null, rows: joined ? h('p', null, 'They\'ll text when they want some. Keep an eye on your phone.') : h('p', null, 'Not won over yet. Try something else tomorrow.') }; redraw(); };
  return { ...chipHead, w: 700, title: 'A free taste', heading: who(g, id), body: h('div.stack', null, h('p', null, 'One is enough. If they like it, they\'re a customer for good. One try a day.'), list.length ? h('div.list', null, list.map(({ st: s, i, p }, n) => h('button.item', { k: 's' + i, onclick: () => give(i), 'data-first': n === 0 ? '' : null }, ic(s, 2), h('div.stack', { style: 'gap:4px' }, h('b', null, `${stackName(g, s)}, ${QUALITY[s.q].name.toLowerCase()}`), fxList(s.fx)), h('div', { style: 'text-align:right' }, h('b.price', null, `${Math.round(p * 100)}%`), h('p.sm', null, 'chance'))))) : empty('You have no banned produce on you.'), reply(st)) };
}

function deal(ctx) {
  const { g, game, data, st, redraw, close } = ctx, id = data.id; if (st.r) return result(ctx, id, st.r);
  const info = game.dealInfo(g, id); if (!info.ok) return { ...chipHead, w: 620, title: PEOPLE[id].name, heading: who(g, id), body: h('p', null, info.why), foot: primary('Right then', close) };
  const o = info.order, fits = (s) => !o?.want || s.fx.includes(o.want), list = banned(g), node = {};
  if (!list.some((q) => q.i === st.i)) { st.i = (list.find((q) => fits(q.st) && q.st.n >= info.max) ?? list.find((q) => fits(q.st)) ?? list[0])?.i ?? null; st.n = null; st.price = null; }
  const s = st.i != null ? g.s.bag[st.i] : null, most = s ? Math.min(s.n, info.max) : 0; if (s) st.n = Math.max(1, Math.min(st.n ?? most, most));
  const fair = s ? info.fair(s, st.n) : 0, top = Math.max(6, Math.ceil(fair * 2)); st.price ??= Math.max(1, o && s && fits(s) ? Math.max(fair, Math.round((o.price / o.n) * st.n)) : fair); st.price = Math.min(st.price, top);
  const show = () => { const p = info.odds(s, st.n, st.price); node.price.textContent = money(st.price); node.pc.textContent = Math.round(p * 100) + '%'; node.word.textContent = oddsWord(p); node.fill.style.width = p * 100 + '%'; node.bar.className = 'bar ' + (p >= 0.7 ? '' : p >= 0.4 ? 'gold' : 'red'); const b = node.go; if (b) b.textContent = `Ask for ${money(st.price)}`; };
  const sell = () => {
    const r = game.makeDeal(g, id, st.i, st.n, st.price); if (!r.ok) { st.why = r.why; redraw(); return; }
    if (r.accepted) st.r = { good: true, mood: r.score < 0.35 ? 'shock' : 'silly', fx: r.fx, text: r.text, stamp: 'Sold', rows: h('div.inl', { style: 'flex-wrap:wrap' }, h('span.money.cash', null, uic('cash', 2), h('b', null, '+' + money(r.cash))), r.tip > 0 && h('span.good', null, `with ${money(r.tip)} tip`), h('span', null, `+${r.xp} standing`)) };
    else if (r.left > 0) st.r = { mood: 'cross', text: r.text, rows: h('p', null, `They'll hear ${plural(r.left, 'more offer')}.`), again: () => { st.r = null; st.price = Math.max(1, Math.min(st.price, fair)); redraw(); } };
    else st.r = { mood: 'cross', text: r.text, stamp: 'No deal' };
    redraw();
  };
  const price = s && slider(st.price, 1, top, (v) => { st.price = v; show(); }, { k: 'price', label: 'Your price' });
  return { ...chipHead, title: PEOPLE[id].name, heading: who(g, id), slot: (n) => { if (list[n]) { st.i = list[n].i; st.n = st.price = null; redraw(); } },
    body: h('div.talk.deal', null, face(id, big() === 4 ? 3 : 1, { mood: 'plain', fx: fxOf(g, id) }), h('div.stack', null,
      o ? h('div.tint', null, h('p', null, 'Wants ', h('b', null, `${o.n}`), o.want ? [' with ', fx(o.want)] : ' of anything good', ' for ', h('b', null, money(o.price)), '.')) : h('p', null, `They weren't expecting you, so they'll take ${info.max} at most and pay a bit less.`),
      list.length ? h('div.cells', null, list.map(({ st: c, i }) => cell(named(g, c), { i, sel: i === st.i, off: !fits(c), title: stackName(g, c), onclick: () => { st.i = i; st.n = st.price = null; redraw(); } }))) : empty('You have nothing to sell them.'),
      s && [h('div', null, h('div.between', null, h('b', null, `${productName(g, s)}, ${QUALITY[s.q].name.toLowerCase()}`), stepper(st.n, 1, most, (v) => { st.n = v; st.price = null; redraw(); })), fxList(s.fx), !fits(s) && h('p.badt', null, 'Not what they asked for.'), o && st.n < o.n && h('p.sm', null, `They asked for ${o.n}.`)),
        h('div.tint.stack.ask', { style: 'gap:4px' }, h('div.between', null, node.price = h('b', { style: 'font-size:2em;line-height:1' }), h('div.btns', null, [['Bargain', 0.8], ['Fair', 1], ['Cheeky', 1.25]].map(([l, m]) => btn(l, () => price.set(Math.max(1, Math.round(fair * m))))))), price,
          h('div.odds', { 'aria-live': 'polite' }, node.pc = h('span.pc'), h('div', { style: 'flex:1' }, node.word = h('span'), node.bar = h('div.bar', null, node.fill = h('i')))))], reply(st))),
    foot: s && [btn('Not today', close), node.go = primary('Ask', sell, { k: 'go' })], after: () => s && show() };
}
export const PEOPLE_PANELS = { talk, sample, deal };
