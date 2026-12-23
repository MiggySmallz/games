// Title, pause, settings, and the moments that deserve the whole screen.
import { CUSTOMERS, PEOPLE, WORKERS } from '../data/people.js';
import { CROPS } from '../data/plants.js';
import { ITEMS } from '../data/items.js';
import { LETTER, PROPERTY, QUESTS, RAID_AT, RANKS, UPGRADES } from '../data/progress.js';
import { cap, h, btn, primary, face, fx, fxList, ic, plural, row, slider, uic } from './dom.js';
import { LOGO, drawLogo } from './skin.js';
import { clock, isProduct, money, rankOf, season, seasonDay, stackName, unitValue, weekday, year } from '../core.js';

export const WEATHER = { sun: 'Clear', rain: 'Rain', fog: 'Fog', storm: 'Storm' };
const dateLine = (day, g) => `${weekday({ s: { day } })} ${seasonDay({ s: { day } })} ${cap(season({ s: { day } }))}${year(g) > 1 ? `, year ${year(g)}` : ''}`;
export const council = (title, form) => h('div.council', null, h('div.crest'), h('div', null, h('p.sm', null, 'Mizzle Bay Council'), h('h2', null, title)), h('div.form', null, form));

// ---- Title
function titleScreen(ui) {
  const { opts } = ui, cv = h('canvas.logo', { role: 'img', 'aria-label': 'Low Tide' }), has = opts.hasSave?.();
  const go = () => { ui.hideTitle(); }, start = () => { if (opts.onNewGame() !== false) go(); };
  const el = h('div.title', null,
    h('div', { style: 'display:grid;justify-items:center;gap:12px' }, h('h1', { style: 'line-height:0' }, cv), h('p.logo-sub', null, 'A quiet farm by a tired sea. What you grow after dark is nobody\'s business.')),
    h('div.menu', null,
      has && primary('Continue', () => { if (opts.onContinue() === false) ui.toast('That save won\'t open.', 'bad'); else go(); }),
      btn('New game', () => (has ? ui.open('sure', { title: 'Start again?', text: 'Your saved farm will be replaced. There is no getting it back.', yes: 'Start again', act: start }) : start()), { class: has ? '' : 'primary' }),
      btn('Settings', () => ui.open('settings'))),
    h('p.credit', null, 'Typeface: Jersey, by the Soft Type Project'));
  let t = 0, last = -1; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const size = () => { const wide = innerHeight < 520 ? innerWidth * 0.45 : innerWidth - 24, s = Math.max(2, Math.min(7, Math.floor(Math.min(wide / LOGO.w, (innerHeight * (innerHeight < 520 ? 0.86 : 0.52)) / LOGO.h)))); cv.style.width = LOGO.w * s + 'px'; cv.style.height = LOGO.h * s + 'px'; };
  size(); el.tick = (dt) => { t += dt; const f = Math.floor(t * 3); if (f !== last) { last = f; drawLogo(cv, t, calm); size(); } }; el.tick(0); return el;
}

// ---- What a new rank opens up
export function unlocks(r) {
  const out = [];
  for (const id of CUSTOMERS) if (PEOPLE[id].rank === r) out.push({ pic: uic('heart', 2), name: PEOPLE[id].name, note: 'might buy from you' });
  for (const [id, it] of Object.entries(ITEMS)) if (it.rank === r && it.price) out.push({ pic: ic(id, 2), name: it.name, note: it.kind === 'seed' && it.banned ? 'at Auntie Barnacle\'s' : 'in the shops' });
  for (const u of Object.values(UPGRADES)) if (u.rank === r) out.push({ pic: uic('star', 2), name: u.name, note: 'at Fergus Fixings' });
  for (const p of Object.values(PROPERTY)) if (p.rank === r) out.push({ pic: uic('bank', 2), name: p.name, note: 'for sale at the estate agent\'s' });
  for (const w of Object.values(WORKERS)) if (w.rank === r) out.push({ pic: uic('phone', 2), name: w.name, note: 'for hire' });
  return out;
}

const confetti = () => (matchMedia('(prefers-reduced-motion:reduce)').matches ? [] : Array.from({ length: 34 }, (_, i) => h('i.conf', { style: `left:${(i * 37) % 100}%;background:${['#ffd84a', '#ee92a8', '#62abb0', '#86ba5a', '#fff8e3', '#d9534f'][i % 6]};animation-duration:${2.6 + (i % 7) * 0.45}s;animation-delay:-${(i * 0.61) % 4}s` })));
const lostList = (g, lost) => (Array.isArray(lost) ? lost.filter(Boolean).map((st) => `${st.n} ${stackName(g, st)}`) : lost ? [plural(+lost, 'item')] : []);

export const BIG = {
  titleScreen,

  sure: ({ data, close }) => ({ title: data.title, w: 440, cls: 'fit', body: h('p', null, data.text), foot: [btn('Never mind', close, { 'data-first': '' }), btn(data.yes, () => { close(); data.act(); }, { class: 'bad' })] }),

  settings: ({ ui, close, redraw }) => {
    const s = ui.settings, save = () => ui.applySettings(), vol = (k, label) => h('label.stack', { style: 'gap:0' }, h('span', null, label), slider(Math.round(s[k] * 100), 0, 100, (v) => { s[k] = v / 100; save(); }, { step: 5, k, label }));
    const yes = (label, k, note, on) => h('div.between', null, h('div', null, h('p', null, label), h('p.sm', { style: 'opacity:.8' }, note)), btn(s[k] ? 'On' : 'Off', () => { s[k] = s[k] ? (typeof s[k] === 'number' ? 0 : false) : on; save(); redraw(); }, { k, class: s[k] ? 'sea' : '', 'aria-pressed': String(!!s[k]), 'aria-label': label }));
    return { title: 'Settings', skin: 'board', w: 520, body: [vol('music', 'Music'), vol('sound', 'Sounds'), yes('Screen shake', 'shake', 'A nudge when something hits you.', 1), yes('Flashing', 'flash', 'Coloured flashes when you\'re being chased.', true),
      h('div.between', null, h('p', null, 'Text size'), h('div.btns', null, [[1, 'Normal'], [1.15, 'Large'], [1.3, 'Largest']].map(([v, l]) => btn(l, () => { s.textSize = v; save(); redraw(); }, { class: s.textSize === v ? 'sea' : '', 'aria-pressed': String(s.textSize === v) })))),
      ui.opts.hasSave?.() && h('div.between.tint', null, h('div', null, h('p', null, 'Delete your farm'), h('p.sm', null, 'Wipes the save on this device.')), btn('Delete', () => ui.open('sure', { title: 'Delete your farm?', text: 'Everything goes: the farm, the money, the names you gave things. This can\'t be undone.', yes: 'Delete it all', act: () => { ui.opts.onReset?.(); ui.showTitle(); } }), { class: 'bad' }))], foot: primary('Done', close) };
  },

  pause: ({ g, ui, close }) => ({ title: 'Paused', skin: 'board', w: 460, sub: h('p.sm', null, `${dateLine(g.s.day, g)}, ${clock(g.s.min)}. The game saves each morning.`), body: [
    h('div.menu', { style: 'width:100%;margin:0' }, primary('Carry on', close), btn('Bag', () => ui.open('bag')), btn('Phone', () => ui.open('phone')), btn('How to play', () => ui.open('help')), btn('Settings', () => ui.open('settings')), btn('Save and quit', () => { ui.opts.onSave?.(); ui.opts.onTitle?.(); ui.showTitle(); }))] }),

  help: ({ close, ui }) => { const touch = document.getElementById('ui').classList.contains('touch'), k = touch ? [['Walk', 'Put your left thumb down and slide'], ['Do it', 'The big yellow button'], ['Sneak', 'The small button above it'], ['Choose an item', 'Tap the bar at the bottom'], ['Look at an item', 'Tap it again']] : [['Walk', 'WASD or arrow keys'], ['Do it', 'E, Space, Enter or click'], ['Sneak', 'Hold Shift, or C to stay low'], ['Choose an item', '1 to 8, or the mouse wheel'], ['Bag', 'B'], ['Phone, map', 'P, M'], ['Menu', 'Esc']];
    return { title: 'How to play', skin: 'board', w: 560, body: [h('div', null, k.map(([a, b]) => row(a, b))), h('ul.notes', null, ['Grow banned plants out of sight of the lane. Hedges and tall crops hide them.', 'Customers text you. Accept, then meet them with the goods.', 'Loose cash can be taken. Put it through your vegetable stand and it\'s yours for good.', 'After 21:00 wardens chase anyone they see. Break their line of sight, or hide.'].map((t) => h('li', null, t)))], foot: primary('Got it', close) }; },

  letter: ({ g, close }) => { g.s.flags.letter = true; return { title: 'Gran\'s letter', w: 600, body: h('div.stack', { style: 'gap:14px;padding:0 6px' }, LETTER.split('\n\n').map((t, i, a) => h('p', { style: i === a.length - 1 ? 'font-size:1.6em;font-weight:600;color:var(--blue)' : '' }, t))), foot: primary('Fold it away', close) }; },

  sleep: ({ g, ui, close, game }) => {
    const s = g.s, dry = Object.entries(s.soil).filter(([k, q]) => q.crop && !q.crop.ready && !q.wet && !(k.startsWith('world') && s.weather === 'rain')).length, seen = game.visibleContraband?.(g)?.length ?? 0, orders = s.orders.filter((o) => o.state === 'accepted' && o.day === s.day && o.to > s.min).length;
    const w = [orders && `${plural(orders, 'customer')} still waiting for you today.`, dry && `${plural(dry, 'plant')} ${dry === 1 ? 'needs' : 'need'} water.`, seen && `${plural(seen, 'banned plant')} standing out on the farm.`, s.suspicion >= RAID_AT && 'You\'re far too interesting. Expect a raid tomorrow.'].filter(Boolean);
    return { title: 'Go to bed?', w: 480, cls: 'fit', body: [h('p', null, `It's ${clock(s.min)}. Tomorrow looks ${{ sun: 'clear', rain: 'wet', fog: 'foggy', storm: 'stormy' }[s.tomorrow]}.`), w.length > 0 && h('ul.notes.badt', null, w.map((t) => h('li', null, t)))], foot: [btn('Not yet', close), primary('Sleep', () => { close(); ui.fade(() => ui.opts.onSleep()); }, { icon: 'moon' })] };
  },

  notice: ({ g, game, close }) => {
    const soon = []; for (let d = g.s.day; d < g.s.day + 7; d++) { const e = game.eventOn(d); if (e) soon.push(row(e.name, d === g.s.day ? 'Today' : `${weekday({ s: { day: d } })} ${seasonDay({ s: { day: d } })}`), h('p.sm', { style: 'margin:0 0 6px' }, e.text)); }
    const RULES = ['Whistling is permitted on alternate Thursdays, indoors, by appointment.', 'Kites must remain on the ground.', 'The pier is closed for enjoyment. It remains open for walking.', 'Smiling at strangers now requires form 12C.', 'Residents are reminded that the sea is not a toy.', 'Any vegetable heard laughing must be handed in.', 'The bandstand has been replaced by a sign describing the bandstand.'];
    return { title: 'Public notices', head: false, w: 620, body: [council('Public notices', `Day ${g.s.day}`), h('div.tint', null, h('h3', null, 'By order'), h('p', null, RULES[g.s.day % RULES.length])), h('div.tint', null, h('h3', null, 'Tomorrow\'s weather'), h('div.inl', null, uic(g.s.tomorrow, 2), h('span', null, WEATHER[g.s.tomorrow] + '. Do not enjoy it.'))), h('div', null, h('h3', null, 'This week'), soon.length ? soon : h('p', null, 'Nothing. The council is very proud.'))], foot: primary('Move along', close) };
  },

  morning: ({ g, data, game, close }) => {
    const d = data.summary ?? {}, ev = game.eventToday(g), notes = d.notes ?? [];
    return { over: 'solid', modal: true, title: 'Daily declaration', head: false, w: 640, body: [council('Daily declaration', `Form 7B, day ${d.day}`),
      h('div.two', null, h('div', null, row('Loose cash taken', money(d.cash ?? 0)), row('Paid into the bank', money(d.bank ?? 0)), row('Spent', money(d.spent ?? 0)), row('Produce sold', d.sold ?? 0), row('Harvested', d.harvested ?? 0), row('Cash put through the till', money(d.laundered ?? 0))),
        h('div.tint.stack', null, h('h3', null, 'Good morning'), h('div.inl', null, uic(g.s.weather, 2), h('span', null, `${dateLine(g.s.day, g)}. ${{ sun: 'Clear skies.', rain: 'Raining, so no watering outdoors.', fog: 'Thick fog. Wardens can\'t see far.', storm: 'A storm. Boats stay in.' }[g.s.weather]}`)), ev && h('p', null, h('b', null, ev.name + '. '), ev.text), h('p.sm', null, `You have ${money(g.s.cash)} loose and ${money(g.s.bank)} in the bank.`))),
      notes.length > 0 && h('div', null, h('h3', { style: 'margin-bottom:6px' }, 'Overnight'), h('ul.notes', null, notes.map((n) => h('li', null, typeof n === 'string' ? n : n.text))))], foot: primary('Start the day', close, { icon: 'sun' }) };
  },

  rank: ({ g, data, close, st }) => {
    const r = data.rank, list = unlocks(r); st.c ??= confetti();
    return { over: 'rays coral', behind: st.c, title: 'New rank', skin: 'board', modal: true, head: false, w: 620, body: [h('div.stack.big', null, h('div.pop', null, uic('star', 6)), h('p', null, 'The bay has a new name for you'), h('h2', { style: 'font-size:2.1em;color:#ffe98a' }, RANKS[r].name)),
      list.length > 0 && h('div.list', null, list.map((u) => h('div.item', { style: 'grid-template-columns:auto minmax(0,1fr)' }, u.pic, h('div', null, h('b', null, u.name), ' ', h('span', { style: 'opacity:.85' }, u.note)))))], foot: primary('Lovely', close) };
  },

  caught: ({ g, data, close }) => {
    const lost = lostList(g, data.lost), missed = data.missed;
    return { over: 'solid', modal: true, title: 'You\'ve been caught', head: false, w: 580, body: [council('Notice of unreasonable behaviour', `No. ${1000 + g.s.stats.caught * 37}`),
      h('div.talk', null, face('warden', innerWidth < 700 || innerHeight < 520 ? 2 : 3, { mood: 'cross' }), h('div.stack', null, h('p.line', { style: 'min-height:0' }, lost.length ? 'You were found in possession of a good time.' : 'You were found outdoors with no good reason, which is a reason.'), data.by && h('p', null, `Signed, ${data.by}.`), h('div', null, h('span.stamp', null, 'Caught')))),
      h('div', null, row('Fine, from loose cash', money(data.fine ?? 0)), row('Taken', lost.length ? lost.join(', ') : 'Nothing'), missed > 0 && row('Overlooked', plural(missed, 'stack'), 'good')), h('p.sm', null, 'Money in the bank is safe. So are your chests, for now.')], foot: primary('Fair enough', close) };
  },

  discover: ({ g, data, game, close, st }) => {
    const p = data.stack; st.name ??= game.suggestName(g, p); st.c ??= confetti();
    const input = h('input.name', { maxlength: 24, value: st.name, k: 'name', 'aria-label': 'Its name', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'done', oninput: () => { st.name = input.value; } });
    const done = () => { const r = game.nameProduct(g, data.key, input.value.trim() || game.suggestName(g, p)); if (r?.ok === false) { st.why = r.why; input.focus(); return; } close(); };
    return { over: 'rays', behind: st.c, modal: true, skin: 'chip', head: false, w: 560, title: 'A new discovery', body: h('div.stack.big', null, h('h2', null, 'Nobody has ever made this'), h('p', null, 'Possibly for good reason.'), h('div.pop', null, ic(p, innerHeight < 520 ? 3 : 7)), fxList(p.fx), h('p', null, 'Worth about ', h('b', null, money(unitValue({ ...p, wrap: 'loose' }))), ' each. What will you call it?'), input),
      foot: [btn('Another idea', () => { st.name = input.value = game.suggestName(g, p); }), primary('That\'s the one', done, { 'data-first': '' })] };
  },

  ending: ({ g, close, st }) => { st.c ??= confetti(); const s = g.s.stats, c = CUSTOMERS.filter((id) => g.s.people[id].customer);
    return { over: 'rays gold', behind: st.c, modal: true, w: 760, head: false, title: 'The last frown', body: [council('The last frown', 'Form withdrawn'), h('div.talk', null, face('prudence', innerWidth < 700 ? 2 : 4, { mood: 'happy', fx: ['rainbow'] }), h('div.stack', null, h('p.line', { style: 'min-height:0' }, '"It has been 1,412 days," says Mayor Stern, "and I believe I am having a nice time. I notice I am smiling. I am noting it down."'), h('p', null, 'By lunch the wardens have been told to go and look at the sea. By tea the pier is open for enjoyment. Someone has put the bandstand back.'), h('p', null, 'A postcard comes from somewhere warm. "Heard about the hotel. Took you long enough. Gran."'), h('div', null, h('span.stamp.good', null, 'Fun permitted')))),
      h('div.crowd', null, c.map((id) => face(id, 1, { mood: 'silly' }))), h('div', null, row('Days in Mizzle Bay', g.s.day), row('Deals done', s.deals), row('Things invented', s.recipes), row('Wardens given the slip', s.escapes), row('Taken in loose cash', money(s.cash)))], foot: primary('Keep going', close) }; },
};
