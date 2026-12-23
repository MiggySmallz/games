// The phone: messages, contacts, a map, your recipe book, the business, the calendar and what to do next.
import { ITEMS } from '../data/items.js';
import { CUSTOMERS, PEOPLE, WORKERS } from '../data/people.js';
import { GROUND, PROPS } from '../data/places.js';
import { CROPS, EFFECTS, INGREDIENTS } from '../data/plants.js';
import { PROPERTY, QUESTS, RANKS } from '../data/progress.js';
import { SEASON_DAYS, clock, isProduct, makeProduct, money, productName, rankOf, season, seasonDay, stackName, unitValue } from '../core.js';
import { bar, btn, cap, cell, face, fx, fxList, h, hearts, ic, named, plural, primary, row, uic, unknown } from './dom.js';
import { unlocks, WEATHER } from './big.js';
import { banned, empty, laundry, reaction, reply } from './work.js';
import { tastes } from './meet.js';

export const SENDER = { council: ['Office of Reasonable Behaviour', 'inspector'], lookout: ['Hawk', 'worker:lookout:0'] };
export const sender = (id) => (PEOPLE[id] ? [PEOPLE[id].name, id] : SENDER[id] ?? ['Unknown number', null]);
const pic = (who, s = 1, o) => { try { if (who) return face(who, s, o); } catch { /* no portrait for them */ } return h('div', { style: 'width:64px;height:64px;display:grid;place-items:center;background:#5b8fc7' }, uic('phone', 3)); };
const place = (game, id) => game.placeName?.(id) ?? game.spotName?.(id) ?? id;
const dayName = (g, d) => (d === g.s.day ? 'today' : d === g.s.day + 1 ? 'tomorrow' : d === g.s.day - 1 ? 'yesterday' : `day ${d}`);
const live = (g) => g.s.orders.filter((o) => o.state === 'accepted').sort((a, b) => a.day - b.day || a.from - b.from);
const orderLine = (g, game, o) => [h('b', null, `${o.n} `), o.want ? ['with ', fx(o.want)] : 'of anything good', ' for ', h('b', null, money(o.price)), `. ${cap(place(game, o.spot))}, ${dayName(g, o.day)}, ${clock(o.from)} to ${clock(o.to)}.`];

function messages(ctx) {
  const { g, game, redraw, st } = ctx, all = [...g.s.messages].reverse(), fresh = (st.fresh ??= new Set(all.filter((m) => !m.read).map((m) => m.id))); for (const m of g.s.messages) m.read = true;
  const due = live(g), pay = due.reduce((t, o) => t + o.price, 0);
  return [due.length > 0 && h('div.stack', null, h('div.between', null, h('h3', null, 'To deliver'), h('span', null, `${money(pay)} waiting`)), h('div.list', null, due.map((o) => h('div.item.shop', null, pic(o.who), h('div', null, h('b', null, PEOPLE[o.who].name), h('p', null, orderLine(g, game, o)), o.want && !g.s.bag.some((s) => isProduct(s) && s.fx.includes(o.want)) && h('p.sm.badt', null, `Nothing ${EFFECTS[o.want].name} in your bag yet.`)), h('div.act', null, btn('Map', () => { ctx.st.page = 'map'; ctx.st.look = o.spot; redraw(); }, { k: 'map' + o.id }))))), h('h3', { style: 'margin-top:8px' }, 'Messages')),
    all.length ? h('div.list', null, all.slice(0, 40).map((m) => {
      const o = m.order && g.s.orders.find((q) => q.id === m.order), [name, who] = sender(m.who);
      return h('div.msg', { class: fresh.has(m.id) ? 'new' : '' }, pic(who), h('div.between', { style: 'gap:2px 10px' }, h('b', null, name), h('span.sm', { style: 'opacity:.8' }, `${m.day === g.s.day ? '' : cap(dayName(g, m.day)) + ' '}${clock(m.min)}`)), h('p', null, m.text),
        o?.state === 'new' ? h('div.btns', null, primary(`Accept, ${money(o.price)}`, () => { game.acceptOrder(g, o.id); redraw(); }, { k: 'yes' + o.id, icon: 'tick' }), btn('No thanks', () => { game.declineOrder(g, o.id); redraw(); }, { k: 'no' + o.id })) : o ? h('p.sm', { class: o.state === 'missed' ? 'badt' : 'good' }, { accepted: 'You said yes.', done: 'Delivered.', missed: 'You never turned up.', declined: 'Not happening.' }[o.state]) : null);
    })) : empty('No messages. Win over a customer and they\'ll text you.')];
}

function contacts(ctx) {
  const { g, game, st, redraw } = ctx, met = Object.keys(PEOPLE).filter((id) => g.s.people[id].met), order = (id) => (g.s.people[id].customer ? 0 : PEOPLE[id].customer ? 1 : 2);
  met.sort((a, b) => order(a) - order(b) || g.s.people[b].fond - g.s.people[a].fond); const mine = CUSTOMERS.filter((id) => g.s.people[id].customer).length;
  return [h('div.between', null, h('p', null, `${mine} of ${CUSTOMERS.length} customers won over.`), h('span.sm', null, `${plural(Object.keys(PEOPLE).length - met.length, 'person', 'people')} still to meet`)),
    met.length ? h('div.list', null, met.map((id) => {
      const c = PEOPLE[id], p = g.s.people[id], t = tastes(g, id), open = st.who === id, here = game.spotAt?.(id, g.s.min) ?? p.spot, d = p.dealer && g.s.workers.find((w) => w.id === p.dealer);
      return h('button.item', { k: 'p' + id, class: open ? 'on' : '', 'aria-expanded': String(open), onclick: () => { st.who = open ? null : id; redraw(); } }, pic(id, 1, { mood: p.fond >= 40 ? 'happy' : 'plain', fx: p.fx.map((f) => f.id) }),
        h('div.stack', { style: 'gap:4px' }, h('div', null, h('b', null, c.name), h('span.sm', null, `, ${/^[A-Z][A-Z&]/.test(c.job) ? c.job : c.job[0].toLowerCase() + c.job.slice(1)}`)), p.customer ? h('div.inl', { style: 'flex-wrap:wrap' }, hearts(p.fond), d && h('span.sm', null, `Looked after by ${d.name}`)) : h('span.sm', null, c.customer ? (rankOf(g) < c.rank ? `Won't buy until you're ${RANKS[c.rank].name}` : 'Not a customer yet. Offer a taste.') : c.office ? 'Sells property' : 'Runs a shop'),
          p.customer && h('span.fxs', null, h('span.sm', null, 'Likes'), t.likes.map((f) => fx(f)), Array.from({ length: t.left }, () => unknown())), open && [t.hates.length > 0 && h('span.fxs', null, h('span.sm', null, 'Hates'), t.hates.map((f) => fx(f))), c.picky > 0 && p.customer && h('span.sm', null, `Expects ${['', 'decent', 'lovely', 'prize-winning'][c.picky]} produce or better.`)]),
        h('span.sm', { style: 'text-align:right;max-width:8.5em' }, here === 'away' ? 'Nowhere to be found' : `Usually at ${place(game, here)} now`));
    })) : empty('Nobody yet. Go and say hello to someone.')];
}

// ---- Map: four dots to a tile, drawn once, with the live things pinned on top.
let sheet = null; const M = 4;
const TINT = { void: '#17131f', grass: '#5d8f55', path: '#c9a877', cobble: '#a9a7a4', sand: '#e6cb93', wetsand: '#cfaa74', sea: '#3b809b', deep: '#2b5a80', planks: '#a8754c', farm: '#7a5142', tarmac: '#6d7082', rockface: '#6b6079', flowers: '#7fae5c', wall: '#443a52' };
const ROOF = { cottage: '#c4715a', farmhouse: '#d98b32', church: '#8d8fa6', townhall: '#6a7f8e', library: '#8a6fae', clinic: '#7fb3b3', station: '#54607a', pub: '#8a4444', chippy: '#d9534f', arcade: '#9b70bd', bnb: '#c75f8b', hotel: '#d6c08f', manor: '#7577a3', boathouse: '#5b8fc7', lighthouse: '#fff8e3', postoffice: '#d9534f', shop_grocer: '#5d9c4f', shop_sweets: '#ee92a8', shop_hardware: '#d98b32', estates: '#a8324a' };
function drawSheet(map) {
  if (sheet) return sheet; const c = (sheet = document.createElement('canvas')); c.width = map.w * M; c.height = map.h * M; const x = c.getContext('2d'), dot = (col, a, b, w, k) => { x.fillStyle = col; x.fillRect(a, b, w, k); };
  for (let j = 0; j < map.h; j++) for (let i = 0; i < map.w; i++) { const k = GROUND[map.ground[j * map.w + i]]; dot(TINT[k] ?? '#5d8f55', i * M, j * M, M, M); if ((i * 7 + j * 13) % 5 === 0 && (k === 'grass' || k === 'sea' || k === 'deep')) dot(k === 'grass' ? '#6f9f5f' : '#4a93a8', i * M + 1, j * M + 2, 2, 1); if (k === 'planks') dot('#8a5d3e', i * M, j * M, M, 1); if (k === 'farm') dot('#5a3a3a', i * M, j * M + 1, M, 1); }
  for (const p of map.props) {
    const d = PROPS[p.type], X = p.x * M, Y = p.y * M, w = d.w * M, k = d.h * M, roof = ROOF[p.type];
    if (roof) { dot('#2a2233', X - 1, Y - 3, w + 2, k + 4); dot(roof, X, Y - 2, w, k - 1); dot('#ffffff40', X, Y - 2, w, 1); dot('#ece0c0', X, Y + k - 4, w, 3); dot('#2a2233', X + (w >> 1) - 1, Y + k - 3, 3, 3); }
    else if (p.type === 'tree' || p.type === 'pine') { dot('#1f4545', X, Y - 2, 4, 5); dot(p.type === 'pine' ? '#2f6b4a' : '#3f7a4c', X, Y - 3, 3, 4); dot('#82b858', X, Y - 3, 2, 1); } else if (d.hide) dot('#2f6b4a', X, Y + 1, w, 3); else if (p.type === 'fence' || p.type === 'wall') dot('#6b3f3c', X, Y + 1, M, 2); else if (d.solid !== false) dot('#4a4a5e', X + 1, Y + 1, Math.max(2, w - 2), Math.max(2, k - 2));
  }
  return c;
}
// Place names, most useful first, leaving out any that would land on top of another.
const NAMES = { grocer: 'Hobb\'s', sweets: 'Tansy\'s', hardware: 'Fergus', estates: 'Desmond', station: 'Wardens', chippy: 'Chippy', church: 'Church', pub: 'Pub', arcade: 'Arcade', townhall: 'Town hall', library: 'Library', clinic: 'Clinic', manor: 'Manor', postoffice: 'Post', bnb: 'B&B', smuggler: 'Old jetty', jetty: 'Jetty', woods: 'Woods' };
function labels(g, map, T, taken) {
  const all = [...Object.entries(NAMES).filter(([id]) => map.spots[id] && (id !== 'smuggler' || g.s.flags.metBarnacle)).map(([id, n]) => [n, map.spots[id].x, map.spots[id].y - (/jetty|Woods/i.test(n) ? 0 : { sweets: 3.8, estates: 3.8 }[id] ?? 2.4)]), ...map.zones.filter((n) => !/^(woods|sea|backs|churchwalk|stand)$/.test(n.id)).sort((a, b) => b.w * b.h - a.w * a.h).map((n) => [n.name, n.x + n.w / 2, n.y + n.h / 2])], out = [];
  for (const [n, x, y] of all) { const w = n.length * 9 + 4, k = 20, cx = x * T, cy = y * T; if (taken.some(([a, b, c, d]) => Math.abs(a - cx) < (c + w) / 2 && Math.abs(b - cy) < (d + k) / 2) || cx - w / 2 < 0 || cx + w / 2 > map.w * T) continue; taken.push([cx, cy, w, k]); out.push(h('div.zone', { style: `left:${cx}px;top:${cy}px` }, n)); }
  return out;
}
function mapPage(ctx) {
  const { g, game, st, redraw } = ctx, map = game.MAPS.world, z = (st.zoom ??= innerWidth <= 700 ? 1 : 2), T = M * z, cv = h('canvas.px', { width: map.w * M, height: map.h * M }), p = g.s.player; cv.getContext('2d').drawImage(drawSheet(map), 0, 0);
  const taken = [], pin = (x, y, label, col, big) => (taken.push([x * T, y * T + (label ? 12 : 0), label ? label.length * 9 + 14 : 16, label ? 46 : 16]), h('div.pin', { class: big ? 'big' : '', style: `left:${x * T}px;top:${y * T}px;--pc:${col}` }, h('i'), label && h('span', null, label))), pins = [];
  for (const id of CUSTOMERS) { const q = g.s.people[id]; if (q.customer && !q.away && q.x) pins.push(pin(q.x, q.y, z > 1 ? PEOPLE[id].name.split(' ')[id === 'colin' ? 1 : 0].replace(/^(Lady|Mr|Reverend|Professor|Trainee|Mayor)$/, (t) => ({ Mr: 'Grimshaw', Lady: 'Philippa', Reverend: 'Cuthbert', Professor: 'Fig', Trainee: 'Pip', Mayor: 'Stern' })[t]) : null, '#ee92a8')); }
  if (g.s.workers.some((w) => w.role === 'lookout')) for (const w of g.s.wardens) if (!w.away) pins.push(pin(w.x, w.y, null, '#d9534f'));
  for (const o of live(g)) { const s = map.spots[o.spot]; if (s) pins.push(pin(s.x, s.y, `${PEOPLE[o.who].name.split(' ')[0]} ${o.day === g.s.day ? clock(o.from) : 'tomorrow'}`, '#f5be45', true)); }
  const q = game.questTarget?.(g), door = map.doors.find((d) => d.to === p.map) ?? map.doors.find((d) => d.to === 'house'), me = p.map === 'world' ? p : { x: door.x + 0.5, y: door.y + 1 }; if (q && q.map === 'world') pins.push(pin(q.x + 0.5, q.y + 0.5, 'Goal', '#ffe98a', true));
  pins.push(pin(me.x, me.y, 'You', '#ffffff', true));
  const inner = h('div.mapin', { style: `width:${map.w * T}px;height:${map.h * T}px` }, cv, z > 1 && labels(g, map, T, taken), pins), box = h('div.mapbox', { tabindex: 0, 'aria-label': 'Map of Mizzle Bay' }, inner), at = (st.look && map.spots[st.look]) || me;
  setTimeout(() => { box.scrollLeft = at.x * T - box.clientWidth / 2; box.scrollTop = at.y * T - box.clientHeight / 2; });
  return { flush: [box, h('div.between', { style: 'padding:6px 12px' }, h('span.sm', null, g.s.workers.some((w) => w.role === 'lookout') ? 'Pink: customers. Red: wardens. Yellow: deliveries.' : 'Pink: customers. Yellow: deliveries.'), btn(z > 1 ? 'Zoom out' : 'Zoom in', () => { st.zoom = z > 1 ? 1 : 2; redraw(); }, { k: 'zoom' }))] };
}

function recipes(ctx) {
  const { g, ui, st, redraw } = ctx, list = Object.entries(g.s.recipes).map(([key, r]) => ({ key, ...r, st: makeProduct(r.base, 1, 1, r.fx) })).sort((a, b) => unitValue(b.st) - unitValue(a.st));
  const seen = (id) => g.s.seenTurns[id + ':+'], ing = Object.keys(INGREDIENTS).filter((id) => ITEMS[id].rank <= rankOf(g));
  return [h('div.tabs', null, [['mine', 'Your mixes'], ['book', 'What does what']].map(([id, l]) => h('button.tab', { k: 'rt' + id, class: (st.rt ?? 'mine') === id ? 'on' : '', onclick: () => { st.rt = id; redraw(); } }, l))),
    (st.rt ?? 'mine') === 'mine' ? (list.length ? h('div.list', null, list.map((r) => h('div.item.shop', null, ic(r.st, 3), h('div.stack', { style: 'gap:5px' }, h('div', null, h('b', null, productName(g, r.st)), h('span.sm.good', null, `  ${money(unitValue(r.st))} each`)), h('div.inl', { style: 'gap:4px;flex-wrap:wrap' }, ic(makeProduct(r.base), 1), h('span.sm', null, CROPS[r.base].name), r.steps.map((s) => ['+', ic(s, 1), h('span.sm', null, ITEMS[s].name)])), fxList(r.fx)), h('div.act', null, btn('Rename', () => ui.open('rename', { key: r.key, stack: r.st }), { k: 'rn' + r.key }))))) : empty('Nothing yet. Put a barrel down, add something banned and one ingredient, and wait.'))
      : h('div.list', null, ing.map((id) => h('div.item', { style: 'grid-template-columns:auto minmax(0,1fr)' }, ic(id, 2), h('div.stack', { style: 'gap:6px' }, h('div.inl', { style: 'flex-wrap:wrap' }, h('b', null, ITEMS[id].name), h('span.sm', null, 'adds'), seen(id) ? fx(INGREDIENTS[id].adds) : unknown()), h('div.fxs', { style: 'gap:6px 14px' }, Object.entries(INGREDIENTS[id].turns).map(([f, t]) => (g.s.seenTurns[id + ':' + f] ? reaction(f, t, true) : h('span.inl', { style: 'gap:5px' }, unknown(), uic('arrow', 1), unknown()))))))))];
}
function rename({ g, game, data, st, redraw, close }) {
  const input = h('input.name', { maxlength: 24, value: st.v ?? productName(g, data.stack), k: 'name', 'aria-label': 'New name', autocomplete: 'off', spellcheck: 'false', 'data-first': '', oninput: () => { st.v = input.value; } });
  return { title: 'Rename it', skin: 'chip', cls: 'fit', w: 480, body: [input, reply(st)], foot: [btn('Suggest one', () => { st.v = input.value = game.suggestName(g, data.stack); }), primary('Save', () => { const r = game.nameProduct(g, data.key, input.value); if (r.ok) close(); else { st.why = r.why; redraw(); } })] };
}

function calendar(ctx) {
  const { g, game, st, redraw } = ctx, first = g.s.day - seasonDay(g) + 1, sel = (st.day ??= g.s.day), ev = game.eventOn(sel), due = (d) => g.s.orders.filter((o) => o.state === 'accepted' && o.day === d);
  return [h('div.between', null, h('h3', null, cap(season(g))), h('div.inl', null, uic(g.s.tomorrow, 1), h('span', null, `Tomorrow: ${WEATHER[g.s.tomorrow].toLowerCase()}`))),
    h('div.cal', null, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => h('div.sm', { style: 'text-align:center' }, d)), Array.from({ length: SEASON_DAYS }, (_, i) => { const d = first + i, e = game.eventOn(d), n = due(d).length; return h('button.day', { k: 'd' + d, class: `${d < g.s.day ? 'past ' : ''}${d === g.s.day ? 'today ' : ''}${d === sel ? 'on' : ''}`, onclick: () => { st.day = d; redraw(); } }, h('b', null, i + 1), h('span.inl', { style: 'gap:3px' }, e && uic('star', 1), n > 0 && uic('heart', 1), g.s.raid?.day === d && g.s.raid.warned && uic('suspicion', 1), g.s.shipment?.due === d && uic('storm', 1)), e && h('span.ev', null, e.name)); })),
    h('div.tint.stack', null, h('h3', null, sel === g.s.day ? 'Today' : `${cap(season({ s: { day: sel } }))} ${seasonDay({ s: { day: sel } })}`), ev ? h('p', null, h('b', null, ev.name + '. '), ev.text) : h('p', null, 'Nothing planned. Suspicious in itself.'), due(sel).map((o) => h('p', null, PEOPLE[o.who].name, ': ', orderLine(g, game, o))), g.s.raid?.day === sel && g.s.raid.warned && h('p.badt', null, `A raid, at ${clock(g.s.raid.min)}.`), g.s.shipment?.due === sel && h('p', null, 'Your shipment is due.'))];
}

function goals(ctx) {
  const { g, game, st, redraw } = ctx, q = QUESTS[Math.min(g.s.quest, QUESTS.length - 1)], pr = game.questProgress?.(g), r = rankOf(g), next = RANKS[r + 1], s = g.s.stats;
  return [h('div.tint.stack', null, h('h3', null, q.title), h('p', null, q.text), pr && h('div', null, bar(pr.have / pr.need, 'gold'), h('p.sm', null, `${pr.have} of ${pr.need}`)), q.need.never ? null : h('div', null, btn('Show me on the map', () => { st.page = 'map'; redraw(); }))),
    h('div.stack', null, h('div.between', null, h('h3', null, `Rank ${r}: ${RANKS[r].name}`), next && h('span.sm', null, `${(next.xp - g.s.xp).toLocaleString('en-GB')} standing to go`)), bar(next ? (g.s.xp - RANKS[r].xp) / (next.xp - RANKS[r].xp) : 1, 'gold'), next && [h('p', null, `Next is ${next.name}, which opens up:`), h('div.fxs', { style: 'gap:6px 16px' }, unlocks(r + 1).map((u) => h('span.inl', { style: 'gap:6px' }, u.pic, u.name)))]),
    h('div', null, h('h3', null, 'So far'), row('Deals', s.deals), row('Best single deal', money(s.best)), row('Things invented', s.recipes), row('Escapes', s.escapes), row('Times caught', s.caught), row('Goals done', `${Math.min(g.s.quest, QUESTS.length - 1)} of ${QUESTS.length - 1}`))];
}

function empire(ctx) {
  const { g, game, st, redraw } = ctx, act = (r, good) => { st.ok = r?.ok !== false; st.why = st.ok ? r?.text ?? good : r.why; redraw(); }, tab = (st.et ??= 'business');
  const owned = Object.keys(PROPERTY).filter((id) => g.s.owned[id]), income = owned.reduce((t, id) => t + game.propertyIncome(g, id), 0), wages = game.dailyWages(g), left = g.s.empire?.left?.length ?? 0;
  const top = [h('div.tabs', null, [['business', 'Business'], ['people', 'People']].map(([id, l]) => h('button.tab', { k: 'et' + id, class: tab === id ? 'on' : '', onclick: () => { st.et = id; st.why = null; redraw(); } }, l))), reply(st)];
  if (tab === 'business') {
    const up = (id) => { const i = game.improvement(g, id); return i && h('div.between.tint', { style: 'margin-top:-12px;padding-top:0' }, h('span.sm', null, `Next: ${i.name.toLowerCase()}. ${cap([i.launder && `room for ${money(i.launder)} a day`, i.income && `earns ${money(i.income)}`].filter(Boolean).join(', '))}.`), btn(`Do it up, ${money(i.cost)}`, () => act(game.improve(g, id)), { k: 'up' + id, disabled: g.s.bank < i.cost, title: g.s.bank < i.cost ? 'Not enough in the bank' : null })); };
    const tea = game.donationCost(g), gave = g.s.empire?.gave === g.s.day;
    return [top, h('div', null, row('Your businesses earn', `${money(income)} a day`), row('Wages', `${money(wages)} a day`)), owned.filter((id) => PROPERTY[id].launder).map((id) => [laundry(ctx, id), up(id)]),
      h('div.tint.between', null, h('div', { style: 'flex:1 1 14em' }, h('h3', null, 'The wardens\' tea fund'), h('p.sm', null, 'A clean, generous gift. The town forgets a little about you.')), btn(gave ? 'Given today' : `Give ${money(tea)}`, () => act(game.donate(g)), { k: 'tea', disabled: gave || g.s.bank < tea || g.s.suspicion < 1 })), h('p.sm', { style: 'opacity:.85' }, 'Desmond at the estate agent\'s sells more places like these.')];
  }
  return [top, left > 0 && h('div.tint.between', null, h('span', null, 'Some of your things are waiting by the door.'), btn('Collect them', () => act(game.collectLeft(g), 'All yours.'), { k: 'left' })), g.s.workers.length > 0 && [h('div.list', null, g.s.workers.map((w) => workerCard(ctx, w, act))), h('h3', null, 'Hire someone')],
    h('div.list', null, Object.entries(WORKERS).map(([role, w]) => { const i = game.hireInfo(g, role), full = i.have >= i.max; return h('div.item.shop', { class: i.why ? 'lock' : '' }, pic(`worker:${role}:${Math.min(i.have, i.max - 1)}`), h('div', null, h('b', null, w.name), h('p', null, w.text), h('p.sm', null, `${money(i.cost)} to start${i.wage ? `, then ${money(i.wage)} a day` : ''}.${full ? '' : ` ${i.have} of ${i.max} hired.`}`)), h('div.act', null, i.why ? h('span.sm', { style: 'max-width:11em;text-align:right' }, full ? 'All hired' : i.why) : btn('Hire', () => act(game.hire(g, role)), { k: 'hire' + role, class: 'primary' }))); })),
    h('p.sm', { style: 'opacity:.85' }, 'Wages are paid each night, loose cash first. Anyone who goes unpaid two nights running will leave.')];
}
const short = (id) => PEOPLE[id].name.replace(/^(Reverend|Professor|Trainee Warden|Mayor|Lady|Mr) /, '').replace(/^(Philippa|Prudence) .*/, '$1');
function workerCard(ctx, w, act) {
  const { g, game, st, redraw } = ctx, open = st.w === w.id, more = open ? { dealer: dealerBits, mixer: mixerBits, farmhand: placeBits }[w.role]?.(ctx, w, act) : null;
  return h('div.item', { style: 'grid-template-columns:auto minmax(0,1fr);align-items:start' }, pic(w.look), h('div.stack', { style: 'gap:8px' }, h('div.between', null, h('div', { style: 'flex:1 1 9em' }, h('b', null, `${w.name}, ${WORKERS[w.role].name.toLowerCase()}`), h('p', { class: w.unpaid ? 'badt' : '' }, game.workerStatus(g, w.id))), h('div.btns', null, w.cash > 0 && primary(`Collect ${money(w.cash)}`, () => act(game.collectDealer(g, w.id), 'In your pocket.'), { k: 'col' + w.id }), btn(open ? 'Done' : 'Manage', () => { st.w = open ? null : w.id; st.sure = false; redraw(); }, { k: 'mg' + w.id, 'aria-expanded': String(open) }))), more,
    open && h('div', null, btn(st.sure ? `Really let ${w.name} go?` : 'Let them go', () => { if (st.sure) { st.sure = false; act(game.fire(g, w.id)); } else { st.sure = true; redraw(); } }, { k: 'fire', class: st.sure ? 'bad' : '' }))));
}
function placeBits({ g, game }, w, act) { const all = game.workplaces(g, w.role); return [h('b', null, 'Works in'), h('div.btns', null, all.map((m) => btn(cap(m.name), () => act(game.setWorkplace(g, w.id, m.id), `${w.name} will be in ${m.name}.`), { k: 'wp' + m.id, class: w.map === m.id ? 'sea' : '', 'aria-pressed': String(w.map === m.id) }))), h('p.sm', null, w.role === 'farmhand' ? 'Keep a chest there with seeds in it. The harvest goes in the same chest.' : 'They need a barrel and a chest there. Put plants and ingredients in the chest.')]; }
function dealerBits({ g, game }, w, act) {
  const mine = game.dealerCustomers(g, w.id), max = game.DEALER_MAX, list = banned(g), stock = w.items.filter(Boolean);
  return [h('b', null, `Looks after ${mine.length} of ${max}`), h('div.btns', null, CUSTOMERS.filter((id) => g.s.people[id].customer).map((id) => { const d = g.s.people[id].dealer, on = d === w.id; return btn(short(id), () => act(game.assignCustomer(g, on ? null : w.id, id), on ? 'You look after them again.' : `${w.name} will see to them.`), { k: 'as' + id, class: on ? 'sea' : '', 'aria-pressed': String(on), disabled: !on && (!!d || mine.length >= max) }); })),
    h('b', null, 'Carrying'), stock.length ? h('div.inl', { style: 'flex-wrap:wrap' }, h('div.cells', null, stock.map((s, i) => cell(named(g, s), { k: 'wi' + i, title: stackName(g, s) }))), btn('Take it back', () => act(game.unstockDealer(g, w.id), 'Back in your bag.'), { k: 'un' })) : empty('Empty pockets.'),
    h('b', null, 'Hand over from your bag'), list.length ? h('div.cells', null, list.map(({ st: s, i }) => cell(named(g, s), { k: 'gv' + i, title: 'Hand over ' + stackName(g, s), onclick: () => act(game.stockDealer(g, w.id, i, s.n), 'Handed over.') }))) : empty('You have no banned produce on you.')];
}
function mixerBits(ctx, w, act) {
  const { g, game } = ctx, r = w.recipe, wrap = r?.wrap ?? null, key = r?.base && Object.keys(g.s.recipes).find((k) => g.s.recipes[k].base === r.base && g.s.recipes[k].steps.join() === r.steps.join()), list = Object.entries(g.s.recipes);
  const set = (k, wr) => act(game.setRecipe(g, w.id, g.s.recipes[k].steps, { base: g.s.recipes[k].base, wrap: wr }), `${w.name} has written it on their hand.`);
  return [placeBits(ctx, w, act), h('b', null, 'Makes'), list.length ? h('div.list', null, list.map(([k, q]) => { const p = makeProduct(q.base, 1, 1, q.fx); return h('button.item', { k: 'rc' + k, class: k === key ? 'on' : '', style: 'background:#1e2c49', 'aria-pressed': String(k === key), onclick: () => set(k, wrap) }, ic(p, 2), h('div', null, h('b', null, productName(g, p)), h('p.sm', null, `${CROPS[q.base].name}, then ${q.steps.map((s) => ITEMS[s].name.toLowerCase()).join(', ')}`)), h('span', null, money(unitValue(p)))); })) : empty('Invent something first, then they can copy it.'),
    key && [h('b', null, 'Then wraps it'), h('div.btns', null, [[null, 'Leave loose'], ['jar', 'In jars'], ['pie', 'In pies']].map(([id, l]) => btn(l, () => set(key, id), { k: 'wr' + id, class: wrap === id ? 'sea' : '', 'aria-pressed': String(wrap === id) })))]];
}

const PAGES = { messages: ['Messages', 'phone', messages], map: ['Map', 'map', mapPage], contacts: ['Contacts', 'heart', contacts], recipes: ['Recipes', 'star', recipes], empire: ['Empire', 'cash', empire], calendar: ['Calendar', 'sun', calendar], goals: ['Goals', 'tick', goals] };
function phone(ctx) {
  const { g, st, data, redraw } = ctx; st.page ??= data.page ?? g.rt.page ?? 'messages'; if (st.page !== 'goals') g.rt.page = st.page; const [title, , draw] = PAGES[st.page], c = draw(ctx), un = g.s.orders.filter((o) => o.state === 'new').length;
  return { title: 'Phone', skin: 'phone', cls: 'phone', slot: (i) => { const id = Object.keys(PAGES)[i]; if (id) { st.page = id; st.why = null; redraw(); } }, whole: (x) => h('div.wrap', null,
    h('nav.rail', { 'aria-label': 'Apps' }, Object.entries(PAGES).map(([id, [name, icon]]) => h('button', { k: 'pg' + id, class: id === st.page ? 'on' : '', 'aria-current': id === st.page ? 'page' : null, 'aria-label': name, 'data-first': id === st.page ? '' : null, onclick: () => { st.page = id; st.why = null; st.look = null; redraw(); } }, uic(icon, 2), h('span.nm', null, name), id === 'messages' && un > 0 && h('span.badge', null, un)))),
    h('div.page', null, h('div.bar1', null, h('h2', null, title), h('b', null, clock(g.s.min)), x), c.flush ?? h('div.body', { 'data-scroll': '' }, c))) };
}
export const PHONE_PANELS = { phone, rename };
