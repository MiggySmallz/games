// The shops and the estate agent.
import { ITEMS, SHOPS } from '../data/items.js';
import { PEOPLE } from '../data/people.js';
import { PROPERTY, RANKS } from '../data/progress.js';
import { clock, countItem, isProduct, money, rankOf, stackName } from '../core.js';
import { btn, face, h, ic, primary, tabs, uic } from './dom.js';
import { drawSnap } from './skin.js';
import { empty, reply } from './work.js';

export const purse = (g, cashOnly) => h('div.inl', { style: 'flex-wrap:wrap;gap:6px' }, h('span.money.cash', { title: 'Loose cash' }, uic('cash', 2), h('b', null, money(g.s.cash))), !cashOnly && h('span.money.bank', { title: 'In the bank' }, uic('bank', 2), h('b', null, money(g.s.bank))));

function shop(ctx) {
  const { g, game, data, st, redraw } = ctx, id = data.shop, sh = SHOPS[id], keeper = PEOPLE[sh.keeper], open = game.shopOpen(g, id), funds = sh.from === 'cash' ? g.s.cash : g.s.cash + g.s.bank;
  st.tab ??= 'buy'; const act = (r, good) => { st.ok = r.ok; st.why = r.ok ? good(r) : r.text ?? r.why; redraw(); };
  const head = { title: sh.name, skin: 'board', w: 820, awning: id, icon: face(sh.keeper, 1), sub: purse(g, sh.from === 'cash') };
  if (!open) return { ...head, body: h('p', null, `Closed. ${sh.name} opens at ${clock(sh.opens)} and shuts at ${clock(sh.closes)}.`), foot: primary('Come back later', ctx.close) };
  const stock = game.shopStock(g, id), have = stock.filter((q) => !q.locked && !q.owned), locked = stock.filter((q) => q.locked), owned = stock.filter((q) => q.owned);
  const buyRow = (q) => {
    const one = q.upgrade || ITEMS[q.item]?.kind === 'placeable', n = q.item ? countItem(g.s.bag, q.item) : 0, buy = (k) => act(game.buy(g, id, q.id, k), (r) => `${keeper.name}: "${r.text ?? 'There you go.'}"`);
    return h('div.item.shop', null, q.item ? ic(q.item, 2) : uic('star', 2), h('div', null, h('div', null, h('b', null, q.name), '  ', h('b.price', { class: q.price > funds ? 'badt' : 'good' }, money(q.price))), h('p.sm', null, q.text, q.note && h('span.badt', null, ' ' + q.note + '.'), n > 0 && ` You have ${n}.`)),
      h('div.act', null, !one && h('span.sm', null, 'Buy'), (one ? [1] : [1, 5, 10]).map((k) => btn(one ? 'Buy' : `${k}`, () => buy(k), { k: q.id + k, class: k === 1 ? 'primary' : '', disabled: q.price * k > funds, 'aria-label': `Buy ${k} ${q.name}, ${money(q.price * k)}` }))));
  };
  const buying = h('div.list', null, have.map(buyRow), owned.map((q) => h('div.item.shop.lock', null, uic('tick', 2), h('div', null, h('b', null, q.name), h('p.sm', null, q.text)), h('span', null, 'Yours'))), locked.length > 0 && h('h3', { style: 'margin:10px 0 2px' }, 'Not for you yet'), locked.map((q) => h('div.item.shop.lock', null, uic('lock', 2), h('div', null, h('b', null, q.name), h('p.sm', null, q.locked)), h('span.price', null, money(q.price)))));
  const selling = () => {
    const bag = g.s.bag.map((s, i) => ({ s, i, each: s ? game.sellPrice(s, g) : 0 })), ok = bag.filter((q) => q.each > 0), odd = bag.filter((q) => isProduct(q.s)), total = ok.reduce((t, q) => t + q.each * q.s.n, 0);
    const sell = (i, k) => act(game.sell(g, i, k), (r) => `Sold ${r.n} for ${money(r.cash)}, straight into the bank.`);
    return h('div.stack', null, ok.length > 1 && h('div.between.tint', null, h('span', null, `Everything legal comes to ${money(total)}.`), btn('Sell it all', () => { let cash = 0; for (const q of ok) { const r = game.sell(g, q.i, q.s.n); if (r.ok) cash += r.cash; } st.ok = true; st.why = `Sold the lot for ${money(cash)}, straight into the bank.`; redraw(); }, { class: 'primary' })),
      ok.length ? h('div.list', null, ok.map(({ s, i, each }) => { const n = s.n; return h('div.item.shop', null, ic(s, 2), h('div', null, h('b', null, `${s.n} ${stackName(g, s)}`), h('p.sm', null, `${money(each)} each`)), h('div.act', null, btn('1', () => sell(i, 1), { k: `s${i}a`, 'aria-label': 'Sell 1' }), n > 5 && btn('5', () => sell(i, 5), { k: `s${i}b`, 'aria-label': 'Sell 5' }), btn(`All, ${money(each * n)}`, () => sell(i, n), { k: `s${i}c`, class: 'sea' }))); })) : empty('Nothing she\'d want. She buys legal veg and things you find lying about.'),
      odd.length > 0 && h('div.list', null, odd.map(({ s, i }) => h('div.item.shop.lock', null, ic(s, 2), h('div', null, h('b', null, `${s.n} ${stackName(g, s)}`), h('p.sm', null, 'She is a law-abiding woman.')), btn('Try it', () => sell(i, 1), { k: `s${i}t` })))));
  };
  return { ...head, body: [sh.buys && tabs([['buy', 'Buy'], ['sell', 'Sell']], st.tab, (t) => { st.tab = t; st.why = null; redraw(); }), sh.from === 'cash' && h('p.sm', null, 'Loose cash only, dear.'), st.tab === 'sell' ? selling() : buying], foot: h('div.say', null, reply(st) ?? h('p.sm', { style: 'opacity:.85' }, st.tab === 'sell' ? 'She pays into your bank account.' : sh.from === 'cash' ? '' : 'Loose cash goes first, then the bank.')) };
}

function office(ctx) {
  const { g, game, st, redraw } = ctx, rank = rankOf(g);
  const card = ([id, p]) => {
    const own = g.s.owned[id], lock = rank < p.rank, poor = g.s.bank < p.price, c = drawSnap(id), pic = h('canvas.px', { width: 44, height: 30, style: 'width:132px;height:90px;border:6px solid #fff8e3;box-shadow:0 0 0 3px var(--ink);box-sizing:content-box;margin:3px' }); pic.getContext('2d').drawImage(c, 0, 0);
    return h('div.item.shop', { class: lock ? 'lock' : '' }, pic, h('div', null, h('h3', null, p.name), h('p', null, p.text), h('p.sm', null, [p.income && `Earns ${money(own ? game.propertyIncome(g, id) : p.income)} a day.`, p.launder && `Cleans up to ${money(own ? game.launderLimit(g, id) : p.launder)} of loose cash a day.`].filter(Boolean).join(' '))),
      h('div.act', { style: 'flex-direction:column;align-items:flex-end' }, own ? h('span.stamp.good', { style: 'font-size:1.2em;animation:none' }, 'Yours') : [h('b.price', { class: poor && !lock ? 'badt' : '' }, money(p.price)), lock ? h('span.inl.sm', { style: 'gap:5px' }, uic('lock', 1), `Rank ${p.rank}: ${RANKS[p.rank].name}`) : btn('Buy it', () => { const r = game.buyProperty(g, id); st.ok = r.ok; st.why = r.ok ? `${p.name} is yours. Desmond has already lost the paperwork.` : r.why; redraw(); }, { k: 'buy' + id, class: 'primary', disabled: poor, title: poor ? 'Not enough in the bank' : null })]));
  };
  return { title: 'Lease and Sons', skin: 'paper', w: 860, awning: 'office', icon: face('desmond', 1), sub: h('div.inl', { style: 'flex-wrap:wrap' }, purse(g), h('span.sm', null, 'He only takes clean money.')), body: h('div.list', null, Object.entries(PROPERTY).filter(([, p]) => p.price).map(card)), foot: h('div.say', null, reply(st)) };
}
export const SHOP_PANELS = { shop, office };
