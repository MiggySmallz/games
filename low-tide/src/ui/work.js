// Your own things: the bag, the barrel, the packing bench, chests, the stand and the big crate for shipments.
import { ITEMS } from '../data/items.js';
import { EFFECTS, INGREDIENTS, MAX_FX, WRAPS } from '../data/plants.js';
import { PROPERTY } from '../data/progress.js';
import { HOTBAR, clock, contrabandIn, countItem, fxKey, isProduct, maxStack, money, productName, putIn, sameStack, stackName, takeAt, unitValue } from '../core.js';
import { bar, btn, cell, describe, fx, fxList, h, ic, named, plural, primary, row, slider, stepper, uic, unknown } from './dom.js';

export const empty = (t) => h('p.sm', { style: 'opacity:.85' }, t);
// Banned stacks in the bag, as [{ st, i }].
export const banned = (g, test = () => true) => g.s.bag.map((st, i) => ({ st, i })).filter(({ st }) => isProduct(st) && test(st));
export const strip = (g, list, sel, pick, on) => h('div.cells', null, list.map(({ st, i }) => cell(named(g, st), { i, sel: i === sel, off: on && !on(st), onclick: () => pick(i), title: stackName(g, st) })));
export const reply = (st) => st.why && h('p.say', { class: st.ok ? 'good' : 'badt', role: 'status' }, st.why);

// Drag a stack with a mouse or finger. drop gets the k of the cell it landed on.
function dragging(from, st, drop) {
  return (e) => {
    if (!st || e.button) return; const x0 = e.clientX, y0 = e.clientY, id = e.pointerId; let ghost = null, over = null;
    const at = (v) => document.elementFromPoint(v.clientX, v.clientY)?.closest('.cell[data-k]');
    const mv = (v) => { if (v.pointerId !== id) return; if (!ghost && Math.hypot(v.clientX - x0, v.clientY - y0) > 9) { ghost = h('div.ghost', null, ic(st, 3)); document.getElementById('ui').append(ghost); } if (!ghost) return; ghost.style.transform = `translate(${v.clientX - 24}px,${v.clientY - 24}px)`; const c = at(v); if (c !== over) { over?.classList.remove('drop'); over = c; over?.classList.add('drop'); } };
    const up = (v) => { if (v.pointerId !== id) return; for (const [n, f] of [['pointermove', mv], ['pointerup', up], ['pointercancel', up]]) removeEventListener(n, f); over?.classList.remove('drop'); if (!ghost) return; ghost.remove(); const hush = (q) => { q.stopPropagation(); q.preventDefault(); }; addEventListener('click', hush, true); setTimeout(() => removeEventListener('click', hush, true), 60); // the drop isn't also a click
      const c = v.type === 'pointerup' && at(v); if (c && c.dataset.k !== from) drop(c.dataset.k); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  };
}
// Put stack a on top of slot b: join them if they match, otherwise swap.
function shift(la, a, lb, b) {
  const x = la[a], y = lb[b]; if (!x || (la === lb && a === b)) return;
  if (y && sameStack(x, y) && maxStack(y) > 1) { const n = Math.min(x.n, maxStack(y) - y.n); if (n) { y.n += n; x.n -= n; if (!x.n) la[a] = null; return; } }
  la[a] = y; lb[b] = x;
}
const textOf = (st) => ITEMS[st.item]?.text;

// ---- Bag
function bag({ g, game, data, st, redraw }) {
  st.sel ??= data.sel ?? g.s.held; const b = g.s.bag, it = b[st.sel], def = it && ITEMS[it.item];
  const pick = (i) => { if (st.move != null) { shift(b, st.move, b, i); st.sel = i; st.move = null; } else st.sel = i; st.sure = false; st.why = null; redraw(); };
  const free = b.findIndex((c) => !c), edible = it && (isProduct(it) || def?.energy);
  return { title: 'Your bag', skin: 'wood', w: 820, slot: (i) => { if (it && st.sel !== i) { shift(b, st.sel, b, i); st.sel = i; redraw(); } else pick(i); },
    sub: h('p.sm', null, contrabandIn(b) ? `${plural(contrabandIn(b), 'banned thing')} in here. Wrapped ones are easier to miss.` : 'Nothing in here to upset a warden.'),
    body: h('div.two', { class: 'bagtwo' },
      h('div.stack', null, h('div.grid.bag', null, b.map((c, i) => cell(c && named(g, c), { i, sel: i === st.sel, num: i < HOTBAR ? i + 1 : null, s: 2, onclick: () => pick(i), onpointerdown: dragging('c' + i, c, (k) => { shift(b, i, b, +k.slice(1)); st.sel = +k.slice(1); redraw(); }) }))),
        h('p.sm', { style: 'opacity:.85' }, st.move != null ? 'Now choose where it goes.' : 'The first 8 are your bar. Drag things to move them.')),
      h('div.tint.stack', null, it ? [h('div.inl', null, ic(it, 3), h('div', null, h('h3', null, stackName(g, it)), it.n > 1 && h('span.sm', null, `You have ${it.n}`))), describe(g, it, { itemText: textOf(it) }), isProduct(it) && h('ul.notes.sm', null, it.fx.map((f) => h('li', null, EFFECTS[f].look))), reply(st),
        h('div.btns', null, edible && btn('Eat', () => { const r = game.eat(g, st.sel); st.why = r.text ?? r.why; st.ok = r.ok; redraw(); }, { class: 'primary' }), btn(st.move != null ? 'Cancel' : 'Move', () => { st.move = st.move != null ? null : st.sel; redraw(); }, { k: 'move' }), it.n > 1 && btn('Split', () => { if (free < 0) { st.why = 'No room to split it.'; st.ok = false; } else b[free] = takeAt(b, st.sel, it.n >> 1); redraw(); }),
          def?.kind !== 'tool' && btn(st.sure ? 'Really bin it?' : 'Bin', () => { if (st.sure) { b[st.sel] = null; st.sure = false; } else st.sure = true; redraw(); }, { k: 'bin', class: st.sure ? 'bad' : '' }))] : empty('An empty pocket.'))) };
}

// ---- Mixing barrel
export const reaction = (from, to, seen) => h('span.inl', { style: 'gap:5px' }, fx(from), uic('arrow', 1), seen ? fx(to) : unknown());
function mix({ g, game, data, st, redraw, ui }) {
  const o = g.s.objs.find((q) => q.id === data.obj), j = o?.job; if (!o) return null;
  const base = { title: 'Mixing barrel', skin: 'wood', w: 860, icon: ic('barrel', 3) };
  if (j) {
    const p = j.stack;
    return { ...base, w: 560, body: h('div.stack.big', null, j.done ? [h('div.pop', null, ic(p, 5)), h('h3', null, `${p.n} ${g.s.recipes[fxKey(p.base, p.fx)] ? productName(g, p) : 'of something new'}`), h('p', null, 'It\'s stopped bubbling. That\'s how you know.')] : [h('div.inl', null, ic(p, 4), uic('arrow', 2), ic(j.ingredient, 4)), h('h3', null, `${p.n} ${productName(g, p)} with ${ITEMS[j.ingredient].name.toLowerCase()}`), h('div', { style: 'width:100%' }, bar(1 - j.left / j.total, 'gold')), h('p', null, `Ready at about ${clock(g.s.min + j.left)}. You can leave it.`)], reply(st)),
      foot: j.done ? primary('Lift the lid', () => { const r = game.collectMix(g, o.id); st.ok = r.ok; st.why = r.ok ? null : r.why; redraw(); }) : btn('Leave it to bubble', () => ui.close()) };
  }
  const list = banned(g, (c) => c.wrap === 'loose'), ings = [...new Set(g.s.bag.filter((c) => c && INGREDIENTS[c.item]).map((c) => c.item))], L = g.s.ui?.lastMix;
  if (!list.some((q) => q.i === st.p)) st.p = (L && list.find((q) => fxKey(q.st.base, q.st.fx) === L.key) || list[0])?.i ?? null;
  if (!ings.includes(st.ing)) st.ing = L && ings.includes(L.ing) ? L.ing : ings[0] ?? null;
  const p = st.p != null && g.s.bag[st.p], have = st.ing ? countItem(g.s.bag, st.ing) : 0, most = p ? Math.min(game.BATCH ?? 20, p.n, have * 2) : 0; st.n = Math.max(1, Math.min(st.n ?? most, most));
  const pre = p && st.ing ? game.mixPreview(g, p, st.ing) : null, same = pre && pre.fx.join() === p.fx.join();
  const start = () => { const r = game.startMix(g, o.id, st.p, st.ing, st.n); st.ok = r.ok; st.why = r.ok ? null : r.why; if (r.ok) (g.s.ui ??= {}).lastMix = { key: fxKey(p.base, p.fx), ing: st.ing }; redraw(); };
  const learned = (id) => Object.keys(INGREDIENTS[id].turns).filter((f) => g.s.seenTurns[id + ':' + f]);
  const cost = game.mixCost?.(st.n) ?? st.n;
  return { ...base, body: [
    h('div.two', null,
      h('div.stack', null, h('h3', null, 'Put in'), list.length ? strip(g, list, st.p, (i) => { st.p = i; st.n = null; redraw(); }) : empty('You have no loose banned produce. Grow some first.'), p && h('div.stack', { style: 'gap:6px' }, h('b', null, productName(g, p)), fxList(p.fx))),
      h('div.stack', null, h('h3', null, 'Add'), ings.length ? h('div.cells', null, ings.map((id) => cell({ item: id, n: countItem(g.s.bag, id), label: ITEMS[id].name }, { k: 'i' + id, sel: id === st.ing, title: ITEMS[id].name, onclick: () => { st.ing = id; st.n = null; redraw(); } }))) : empty('No ingredients. Tansy sells them by the square.'), st.ing && h('div.stack', { style: 'gap:6px' }, h('b', null, ITEMS[st.ing].name), h('p.sm', null, ITEMS[st.ing].text), learned(st.ing).length > 0 && h('div.fxs', null, learned(st.ing).map((f) => reaction(f, INGREDIENTS[st.ing].turns[f], true)))))),
    pre && h('div.tint.stack', null, h('div.between', null, h('h3', null, same ? 'That wouldn\'t change anything' : pre.known ? 'You\'ll get' : 'You might get'), pre.known && !same && h('span.good', null, `Worth ${money(pre.value)} each, was ${money(unitValue(p))}`)),
      pre.known ? h('div.stack', { style: 'gap:6px' }, h('b', null, productName(g, { base: p.base, fx: pre.fx })), fxList(pre.fx)) : h('div.fxs', null, p.fx.map((f) => { const t = pre.turns.find((q) => q.from === f); return t?.seen ? reaction(f, t.to, true) : g.s.seenTurns[st.ing + ':' + f] === undefined && INGREDIENTS[st.ing].turns[f] && !p.fx.includes(INGREDIENTS[st.ing].turns[f]) ? reaction(f, null, false) : fx(f); }), !pre.full && !same && (pre.addsSeen ? h('span.inl', { style: 'gap:5px' }, '+', fx(pre.adds)) : h('span.inl', { style: 'gap:5px' }, '+', unknown()))),
      pre.full && h('p.sm', null, `${MAX_FX} effects is the most one plant can hold.`), !pre.known && h('p.sm', null, 'Mix it once and you\'ll know for next time.'))],
    foot: [h('div.say', null, reply(st)), most > 0 && !same && [stepper(st.n, 1, most, (v) => { st.n = v; sum(); }), primary('', start, { k: 'go' })]].flat(),
    after: () => sum() };
  function sum() { const b = document.querySelector('#ui [data-k="go"]'); if (b) { const c = game.mixCost?.(st.n) ?? st.n; b.textContent = `Mix ${st.n} (uses ${c}, takes ${game.mixTime?.(st.n) ?? 30 + 2 * st.n} min)`; } void cost; }
}

// ---- Packing bench
function pack({ g, game, st, redraw }) {
  const list = banned(g, (c) => c.wrap === 'loose'), own = (w) => countItem(g.s.bag, WRAPS[w].uses); if (!list.some((q) => q.i === st.p)) st.p = list[0]?.i ?? null;
  st.w ??= own('jar') || !own('pie') ? 'jar' : 'pie'; const p = st.p != null && g.s.bag[st.p], most = p ? Math.min(p.n, own(st.w)) : 0; st.n = Math.max(1, Math.min(st.n ?? most, most));
  return { title: 'Packing bench', skin: 'wood', w: 680, icon: ic('bench', 3), body: [h('h3', null, 'What are you wrapping?'), list.length ? strip(g, list, st.p, (i) => { st.p = i; st.n = null; st.why = null; redraw(); }) : empty('Nothing loose to wrap.'),
    h('div.list', null, ['jar', 'pie'].map((w) => h('button.item', { class: st.w === w ? 'on' : '', k: 'w' + w, 'aria-pressed': String(st.w === w), onclick: () => { st.w = w; st.n = null; redraw(); } }, ic(WRAPS[w].uses, 2), h('div', null, h('b', null, WRAPS[w].name), h('p.sm', null, `Sells for ${Math.round((WRAPS[w].mult - 1) * 100)}% more. A search misses it ${Math.round(WRAPS[w].miss * 100)}% of the time.`)), h('span', null, own(w) ? `You have ${own(w)}` : 'None left')))),
    p && h('p', null, `${productName(g, p)}: ${money(unitValue(p))} each now, `, h('b.good', null, money(unitValue({ ...p, wrap: st.w }))), ' wrapped.')],
    foot: [h('div.say', null, reply(st)), most > 0 && stepper(st.n, 1, most, (v) => { st.n = v; const b = document.querySelector('#ui [data-k="go"]'); if (b) b.textContent = `Wrap ${v}`; }), primary(most > 0 ? `Wrap ${st.n}` : 'Wrap', () => { const r = game.pack(g, st.p, st.w, st.n); st.ok = r.ok; st.why = r.ok ? `Wrapped ${r.stack?.n ?? st.n}.` : r.why; st.n = null; redraw(); }, { k: 'go', disabled: most < 1 })] };
}

// ---- Two lists side by side: chests, and stocking the stand or a dealer.
function between(ctx, { left, right, leftName, rightName, okFor = () => true, title, icon, extra, sub }) {
  const { g, st, redraw } = ctx, amount = (s) => (st.amt === 'one' ? 1 : st.amt === 'half' ? Math.ceil(s.n / 2) : s.n);
  const send = (from, to, i, n) => { const s = from[i]; if (!s) return; if (to === right && !okFor(s)) { st.ok = false; st.why = 'That can\'t go in there.'; return; } const part = { ...structuredClone(s), n: n ?? amount(s) }, over = putIn(to, part); takeAt(from, i, part.n - over); st.why = over ? 'It\'s full.' : null; st.ok = false; };
  const all = (from, to, test) => { from.forEach((s, i) => { if (s && test(s)) send(from, to, i, s.n); }); redraw(); };
  const side = (list, other, tag, cols) => h('div.grid', { style: cols ? `--cols:${cols}` : '' }, list.map((s, i) => cell(s && named(g, s), { k: tag + i, off: s && list === left && !okFor(s), title: s ? stackName(g, s) : null, onclick: () => { send(list, other, i); redraw(); }, onpointerdown: dragging(tag + i, s, (k) => { const to = k[0] === 'l' ? left : right; if (to === list) shift(list, i, list, +k.slice(1)); else if (to !== right || okFor(s)) { const y = to[+k.slice(1)]; if (to !== right && y && !okFor(y)) return; shift(list, i, to, +k.slice(1)); } redraw(); }) })));
  return { title, icon, sub, skin: 'wood', w: 860, body: [h('div.two', null, h('div.stack', null, h('div.between', null, h('h3', null, leftName)), side(left, right, 'l', 6)), h('div.stack', null, h('h3', null, rightName), side(right, left, 'r', 6))), extra, reply(st)],
    foot: [h('div.tabs', { style: 'margin-right:auto' }, [['all', 'Whole stack'], ['half', 'Half'], ['one', 'One']].map(([a, l]) => h('button.tab', { class: (st.amt ?? 'all') === a ? 'on' : '', k: 'amt' + a, 'aria-pressed': String((st.amt ?? 'all') === a), onclick: () => { st.amt = a; redraw(); } }, l))),
      btn('Take all', () => all(right, left, () => true)), btn('Put in matching', () => all(left, right, (s) => okFor(s) && right.some((r) => r && sameStack(r, s)))), btn('Put in crops', () => all(left, right, (s) => okFor(s) && (isProduct(s) || ITEMS[s.item]?.kind === 'crop')))] };
}
const chest = (ctx) => { const o = ctx.g.s.objs.find((q) => q.id === ctx.data.obj); if (!o) return null; o.items ??= Array(24).fill(null); return between(ctx, { left: ctx.g.s.bag, right: o.items, leftName: 'Your bag', rightName: 'Chest', title: 'Chest', icon: ic('chest', 3), sub: h('p.sm', null, o.map === 'cellar' ? 'Safe down here. Raids never find the cellar.' : 'Tap a stack to move it across. Raids check chests first.') }); };

// ---- Turning loose cash into clean money. Also used by the phone.
export function laundry({ g, game, st, redraw }, id) {
  const left = Math.floor(game.launderLeft(g, id)), most = Math.min(left, g.s.cash), q = g.s.laundry[id]?.queued ?? 0, k = 'wash' + id; st[k] = Math.min(st[k] ?? most, most);
  const lab = h('b'), set = (v) => { st[k] = v; lab.textContent = money(v); }; set(st[k]);
  return h('div.tint.stack', null, h('div.between', null, h('h3', null, id === 'stand' ? 'Slip some cash through the till' : PROPERTY[id].name), h('span.sm', null, left ? `Room for ${money(left)} more today` : 'Full for today')), q > 0 && h('p.sm', null, `${money(q)} will be in the bank tomorrow morning.`),
    most > 0 ? h('div.inl', null, slider(st[k], 0, most, set, { step: most > 200 ? 10 : 1, k, label: 'Loose cash to put through' }), lab, btn('Put it through', () => { const r = game.launder(g, id, st[k]); st.ok = r.ok; st.why = r.ok ? 'Clean money by morning.' : r.why; st[k] = null; redraw(); }, { k: 'go' + k, class: 'sea' })) : left > 0 && empty('You have no loose cash to clean.'));
}
function stand(ctx) {
  const { g, game } = ctx, m = game.eventToday(g)?.market;
  const v = between(ctx, { left: g.s.bag, right: g.s.stand, leftName: 'Your bag', rightName: 'On the stand', okFor: (s) => ITEMS[s.item]?.kind === 'crop', title: 'Vegetable stand', icon: uic('cash', 3), sub: h('p.sm', null, m ? 'Market Saturday. Veg goes for half as much again.' : 'Legal veg sells by itself overnight, for clean money.'), extra: laundry(ctx, 'stand') });
  return { ...v, skin: 'board', awning: 'grocer' };
}

// ---- Shipments
function shipcrate(ctx) {
  const { g, game, st, redraw, close } = ctx, s = g.s.shipment, o = s ?? game.shipmentOffer(g), act = (r, good) => { st.ok = r?.ok !== false; st.why = st.ok ? good : r.why; redraw(); };
  const base = { title: 'Out to sea', skin: 'board', w: 700, icon: ic('chest', 3) };
  if (!o) return { ...base, body: [h('p', null, 'No boats asking for anything today. Look again tomorrow.'), reply(st)], foot: primary('Close the lid', close) };
  const sea = s?.state === 'sailing', fits = (c) => (!o.want || c.fx.includes(o.want)) && c.q >= (o.minQ ?? 0), list = banned(g), due = o.due - g.s.day, risk = Math.round(game.cutterOdds(g) * 100);
  return { ...base, body: [h('div.tint.stack', null, h('p', null, h('b', null, `${o.n}`), ' with ', o.want ? fx(o.want) : 'any effect', o.minQ ? `, ${['scruffy', 'decent', 'lovely', 'prize-winning'][o.minQ]} or better` : ''), h('p', null, 'Pays about ', h('b', null, money(o.pay)), ' in cash. Better produce pays more. ', sea ? '' : due > 0 ? `The boat waits ${plural(due, 'more day')}.` : 'The boat goes tonight, with or without it.'), s && [bar(s.loaded / o.n, 'gold'), h('p.sm', null, `${s.loaded} of ${o.n} in the crate`)]),
    sea ? h('p', null, g.s.weather === 'storm' ? 'She\'s waiting for the storm to pass.' : 'She sails tonight. Fingers crossed, lamps off.') : s && [h('h3', null, 'Load from your bag'), list.length ? h('div.list', null, list.map(({ st: c, i }) => h('div.item.shop', { class: fits(c) ? '' : 'lock' }, ic(c, 2), h('div', null, h('b', null, `${c.n} ${stackName(g, c)}`), h('div', null, fxList(c.fx))), h('div.act', null, fits(c) ? btn('Load', () => act(game.loadShipment(g, i, c.n), 'Loaded.'), { k: 'load' + i, class: 'primary' }) : h('span.sm', null, 'Not what they want'))))) : empty('You have nothing to load.')], !sea && risk > 0 && h('p.sm.badt', null, `The coastguard is watching you. There's a ${risk}% chance they stop the boat and take a third.`), reply(st)],
    foot: sea ? primary('Good luck to her', close) : s ? [s.loaded > 0 && btn('Unload', () => act(game.unloadShipment(g), 'Back in your bag.')), primary(s.loaded >= o.n ? 'Send the boat' : `Needs ${o.n - s.loaded} more`, () => act(game.sendShipment(g), null), { disabled: s.loaded < o.n, k: 'send' })] : [btn('Turn it down', () => act(game.declineShipment(g), 'Another boat will ask soon.')), primary('Take the order', () => act(game.acceptShipment(g), 'It\'s yours. Fill the crate.'))] };
}
export const WORK_PANELS = { bag, mix, pack, chest, stand, shipcrate };
export { between };
