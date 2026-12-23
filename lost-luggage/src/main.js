import { Game, TAU } from './game.js';
import { WEAPONS, PASSIVES, YOU, TUNE, tuneOf, AFFIX, COMBOS, POWERS, ENEMIES, RARITY, ZONES, MODES, STARTERS, FIRST_UNLOCKED, COMBO_TIERS, FLIGHTS } from './data.js';
import { makeAtlas, iconURL } from './art.js';
import { Renderer } from './gl.js';
import { View } from './view.js';
import { Audio } from './audio.js';
import f5 from '@fontsource/barlow-condensed/files/barlow-condensed-latin-500-normal.woff2';
import f6 from '@fontsource/barlow-condensed/files/barlow-condensed-latin-600-normal.woff2';
import f7 from '@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2';

const $ = (id) => document.getElementById(id), KEY = 'lost-luggage', el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let save; try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { save = {}; }
if (typeof save.best === 'number') save.best = { mayhem: save.best }; // before there were two modes
// best and won are from when a shift was nine flights. Since it became fifteen, trips holds the records: { far, wins, best } for each mode.
// trips can also hold fast and quick, best times from when a flight was much shorter. They can't be compared, so they aren't used
save = { runs: 0, wins: 0, kills: 0, combo: 0, open: [...FIRST_UNLOCKED], ...save, best: { ...save.best }, won: { ...save.won }, trips: { ...save.trips }, opts: { vol: 0.8, mus: 0.7, sfx: 0.9, shake: calm ? 0.2 : 1, flash: !calm, ...save.opts } }; const opts = save.opts;
const store = () => { if (window.LUGGAGE?.test) return; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private window */ } };
let g, view, rend, shift = 'regular', offers = [], ready = 0, cutting = 0, mode = 'boot', demo = true, icons = {}, back = 'title', last = 0; const audio = new Audio(opts);
const clock = (s) => `${(s / 60) | 0}:${String(Math.floor(s) % 60).padStart(2, '0')}`, kg = (n) => `${Math.round(n * 10) / 10} kg`, flight = (r) => `LL${String(r).padStart(2, '0')}`;
// Things you can be handed: { w } a weapon, { u, w } a boost to one, { y } a boost to you, { i } a souvenir or dash trick, { meal }.
const MEAL = { n: 'Airport Meal', d: '+25 health, right now' }, def = (it) => (it.meal ? MEAL : it.y ? YOU[it.y] : it.w ? WEAPONS[it.w] : PASSIVES[it.i]);
const nameOf = (it) => [...(it.aff || []).map((a) => AFFIX[a].n), def(it).n].join(' '), pic = (k) => icons[k] || icons.i_package || '', icon = (it) => pic(it.y ? YOU[it.y].icon : it.meal ? 'i_meal' : 'i_' + (it.w || it.i));
const tidy = (v) => Math.round(v * 1000) / 1000, effect = (it) => (it.u ? tuneOf(it.w, it.u) : YOU[it.y]).t(tidy(it.v)), low = (s) => s[0].toLowerCase() + s.slice(1);
// what you have of a boost already, and what you would have after taking it
function change(it) { const own = it.u ? g.has(it.w)?.up?.[it.u] || 0 : g.p.you?.[it.y] || 0, D = it.u ? tuneOf(it.w, it.u) : YOU[it.y], sum = Math.min(D.cap, own + it.v); if (it.y === 'hp') return `${tidy(g.s.hp)} to ${tidy(g.s.hp + sum - own)}`; if (it.y === 'kg') return `${kg(g.s.kg)} to ${kg(g.s.kg + sum - own)}`; if (!own) return ''; const f = (v) => (D.whole || it.y === 'regen' ? '+' + Math.round(v * 100) / 100 : `+${Math.round(v * 1000) / 10}%`); return `${f(own)} to ${f(sum)}`; }

// ---------------------------------------------------------------- split-flap lettering
const flaps = new Map(), AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function flap(e, text, spin = 9) { text = text.toUpperCase(); if (e.dataset.t === text) return; const old = e.dataset.t || ''; e.dataset.t = text; e.setAttribute('aria-label', text); while (e.children.length > text.length) e.lastChild.remove(); [...text].forEach((ch, i) => { let c = e.children[i]; if (!c) { c = el('i'); c.ariaHidden = 'true'; e.append(c); } c.className = ch === ' ' ? 'sp' : ''; if (!spin || calm || old[i] === ch || ch === ' ') c.textContent = ch; }); if (spin && !calm) flaps.set(e, { text, old, n: 0, spin }); else flaps.delete(e); }
let flapT = 0; function runFlaps(dt) { if ((flapT -= dt) > 0) return; flapT = 0.036; for (const [e, f] of flaps) { f.n++; let busy = false; [...f.text].forEach((ch, i) => { const c = e.children[i]; if (!c || ch === ' ' || f.old[i] === ch) return; if (f.n >= f.spin * 0.5 + i * 0.55) c.textContent = ch; else { c.textContent = AZ[(Math.random() * 36) | 0]; busy = true; } }); if (busy && !demo) audio.s('flap', 0.5); if (!busy) flaps.delete(e); } }

// ---------------------------------------------------------------- input
const keys = new Set(), mouse = { x: innerWidth / 2, y: innerHeight / 2 }, act = {}, touch = { on: false }; const typing = (e) => e.target.matches?.('input');
addEventListener('keydown', (e) => {
  if (typing(e) && e.key !== 'Escape') return; const k = e.code; if (mode === 'play' && ['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault(); if (e.repeat) return; keys.add(k);
  if (mode === 'play') { if (k === 'Space' || k.startsWith('Shift')) act.dash = true; }
  if (mode === 'level' && k === 'Space') e.preventDefault(); // a dash you were already pressing must not pick a card
  if (mode === 'level' && /^(Digit|Numpad)[1-3]$/.test(k)) choose(+k.at(-1) - 1);
  if (k === 'Escape' || (k === 'KeyP' && (mode === 'play' || mode === 'pause'))) { if (mode === 'play') pause(); else if (mode === 'pause') resume(); else if (mode === 'how' || mode === 'opts' || mode === 'pocket') go(mode === 'pocket' ? 'title' : back); }
});
addEventListener('keyup', (e) => { keys.delete(e.code); if (mode === 'level' && e.code === 'Space') e.preventDefault(); }); addEventListener('blur', () => { keys.clear(); if (mode === 'play' && !window.LUGGAGE?.test) pause(); });
addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') { if (e.pointerId === touch.id) { touch.x = e.clientX - touch.x0; touch.y = e.clientY - touch.y0; } return; } mouse.x = e.clientX; mouse.y = e.clientY; });
$('c').addEventListener('pointerdown', (e) => { audio.start(); if (e.pointerType === 'touch') { touch.on = true; if (e.clientX < innerWidth * 0.6 && touch.id === undefined) { Object.assign(touch, { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }); Object.assign($('stick').style, { display: 'block', left: e.clientX + 'px', top: e.clientY + 'px' }); } else act.dash = true; } else if (e.button === 2) act.dash = true; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (e.pointerId === touch.id) { touch.id = undefined; touch.x = touch.y = 0; $('stick').style.display = 'none'; } });
addEventListener('contextmenu', (e) => { if (mode === 'play') e.preventDefault(); });
function world(mx, my) { const v = view.eye; if (!v) return { x: g.p.x, y: g.p.y }; const k = v.W / innerWidth, x = (mx * k - v.W / 2) / v.zoom, y = (my * k - v.H / 2) / v.zoom, c = Math.cos(v.rot), s = Math.sin(v.rot); return { x: v.x + x * c + y * s, y: v.y - x * s + y * c }; }
function input() {
  const has = (...k) => k.some((q) => keys.has(q)); let mx = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft'), my = has('KeyS', 'ArrowDown') - has('KeyW', 'ArrowUp'), t = world(mouse.x, mouse.y);
  if (touch.on) { if (touch.id !== undefined) { mx = touch.x / 44; my = touch.y / 44; } const e = g.closest(g.p.x, g.p.y, 520) || g.closest(g.p.x, g.p.y, 520, null, true); t = e ? { x: e.x, y: e.y } : { x: g.p.x + g.p.vx, y: g.p.y + g.p.vy + 0.01 }; }
  const i = { mx, my, tx: t.x, ty: t.y, dash: !!act.dash }; act.dash = false; return i;
}
// the fight behind the title screen plays itself
function autopilot() { const p = g.p, t = g.t, e = g.closest(p.x, p.y, 480) || g.closest(p.x, p.y, 700, null, true); let ax = Math.cos(t * 0.5) + (g.W * 0.36 - p.x) * 0.004, ay = Math.sin(t * 0.7) + (g.H / 2 - p.y) * 0.004; g.near(p.x, p.y, 130, (o, q) => { if (o.k === 'case') return; ax += ((p.x - o.x) / q) * 1.3; ay += ((p.y - o.y) / q) * 1.3; }); p.hp = g.s.hp; return { mx: ax, my: ay, tx: e ? e.x : p.x + 100, ty: e ? e.y : p.y, dash: Math.random() < 0.004 }; }
function startDemo() { demo = true; g = new Game({ on: listen, start: 'fireworks' }); g.pending = 0; for (const w of ['disco', 'marbles', 'adapter', 'cat', 'umbrella']) g.take({ w, rar: 2, aff: ['volatile'] }); g.r = 3; g.next(); view.quiet = true; }

// ---------------------------------------------------------------- what the rules announce
let news = 0; const newsQ = [];
function say(text, sub = '', col = '', hold = 2.1, now) { if (demo) return; if (now) { newsQ.length = 0; news = 0; } newsQ.push({ text, sub, col, hold }); if (newsQ.length > 3) newsQ.shift(); }
function runNews(dt) { news -= dt; if (news > 0) return; const n = newsQ.shift(), e = $('news'); if (!n) { if (e.classList.contains('on')) { e.classList.remove('on'); flap(e.firstElementChild, '', 0); } return; } news = n.hold; e.classList.add('on'); e.style.setProperty('--c', n.col || 'var(--sign)'); flap(e.firstElementChild, n.text, 8); e.lastElementChild.textContent = n.sub; }
function feed(img, text, col) { if (demo) return; const d = el('div'), i = el('img'); i.src = img; i.alt = ''; d.append(i, el('span', '', text)); if (col) d.style.color = col; $('feed').append(d); while ($('feed').children.length > 6) $('feed').firstChild.remove(); setTimeout(() => d.remove(), 3200); }
function listen(k, d) {
  if (!view) return; if (k === 'round') { view.reset(g || this); return; } view.on(k, d); if (demo) return;
  switch (k) {
    case 'take': { const it = d.it, n = it.i && g.p.passives[it.i]; feed(icon(it), it.u ? `${def(it).n}: ${low(effect(it))}` : it.y ? effect(it) : it.meal ? MEAL.d : nameOf(it) + (n > 1 ? `, ×${n}` : ''), RARITY[it.rar || 0].c); break; }
    case 'combo': say(d.n, d.d, '#8fe36b', 2.8); break; case 'power': say(d.n, d.d, d.c, 1.6, true); break; case 'event': say(d.n, d.d, '', 2.6); break;
    case 'tier': say(d.n, d.i > 1 ? 'Power-up dropped' : '', '#ff7bc0', 1.2); break; case 'confiscate': say('Impounded', `Customs has your ${WEAPONS[d.w.w].n}. Hurt them to get it back`, '#5fc0ff', 2.8, true); break; case 'returned': say('Returned to owner', WEAPONS[(d.w || d.it).w].n, '#8fe36b', 1.8); break;
    case 'strike': if (g.t - (g.struck || -99) > 12) { g.struck = g.t; say('Strike', '', '#fff', 0.9); } break; case 'revive': say('Claim approved', 'Your travel insurance paid out', '#8fe36b', 2.4, true); break; case 'escaped': say('It got away', '', '#c9c6dc', 1.4); break; case 'nope': feed(icons.i_package, d.why); break;
    case 'wave': say(`Wave ${d.n} of ${d.of}`, d.n === d.of ? 'The last one before the boss' : 'More bags on the belt', '', 2.2, true); break;
    case 'clear': say('Collected', `${clock(g.clock)} on the clock. Pick your new item`, '#8fe36b', 3, true); break; case 'say': say(d.n, d.d); break;
    case 'spawn': if (d.big && !ENEMIES[d.k].second) say(ENEMIES[d.k].n, ENEMIES[d.k].boss, '#ff2f86', 2.6, true); break;
    case 'landed': break; case 'level': ready = d.boss ? 0 : 0.18; break; case 'dead': deadT = 2.1; break;
  }
}
let deadT = 0;

// ---------------------------------------------------------------- screens
function go(id) { mode = id; for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id); document.body.classList.toggle('playing', id === 'play'); if (id === 'title') { flap($('logo'), 'Lost luggage', 26); for (const m in MODES) { const T = save.trips[m]; $('b-' + m).textContent = T?.wins ? `Won ${T.wins}×.${T.best ? ` Fastest ${clock(T.best)}` : ''}` : T?.far ? `Best: flight ${T.far} of ${FLIGHTS}` : MODES[m].d; } } const f = document.querySelector('.screen.on .go') || document.querySelector('.screen.on button'); if (id !== 'play') { f?.focus({ preventScroll: true }); $(id)?.scrollTo(0, 0); } else document.activeElement?.blur(); }
function tag(it, o = {}) {
  const D = def(it), small = it.u || it.y, b = el(o.act ? 'button' : 'div', small || it.meal ? 'tag small' : 'tag'); b.style.setProperty('--r', RARITY[it.rar || 0].c); const im = el('img'); im.src = icon(it); im.alt = ''; const art = el('span', 'art'); art.append(im); if (it.u) { const m = el('img', 'badge'); m.src = pic(TUNE[it.u].icon); m.alt = ''; art.append(m); } b.append(art); const txt = el('span', 'txt'); b.append(txt);
  if (small) { const c = change(it); txt.append(el('b', '', effect(it)), el('span', 'k', D.n)); if (c) txt.append(el('span', 'k now', c)); }
  else {
    const had = it.i ? g?.p.passives[it.i] || 0 : 0; if (o.key && !it.meal) txt.append(el('span', D.dash ? 'lab dash' : 'lab', (had ? 'Another ' : 'New ') + (D.dash ? 'dash trick' : 'item')));
    txt.append(el('b', '', nameOf(it))); const k = it.w ? kg(g?.kgOf ? g.kgOf(it) : D.kg) + (o.mine ? `, level ${it.lv}` : '') : o.count ? `You have ${o.count}` : had ? `You have ${had}` : ''; if (k) txt.append(el('span', 'k', k)); b.append(el('p', '', D.d));
    if (it.aff?.length) b.append(el('p', 'aff', it.aff.map((a) => AFFIX[a].d).join('. '))); if (it.held) b.append(el('p', 'mate', 'Impounded. Hurt Customs to get it back'));
    if (o.mine && it.w) { const l = Object.entries(it.up || {}).filter(([, v]) => v).map(([k, v]) => tuneOf(it.w, k).t(tidy(v))); if (l.length) b.append(el('p', 'ups', l.join('. '))); }
    if (!o.mine && !o.start && it.w) { const c = Object.values(COMBOS).find((c) => c.w.includes(it.w) && c.w.some((k) => k !== it.w && g.has(k))); if (c) b.append(el('p', 'mate', `With your ${WEAPONS[c.w.find((k) => k !== it.w)].n}: ${low(c.d)}`)); }
  }
  if (o.key) b.append(el('kbd', '', String(o.key))); if (o.act) b.onclick = o.act; return b;
}
function pocket() { audio.start(); const l = [...STARTERS].sort(() => Math.random() - 0.5).slice(0, 3); $('starts').replaceChildren(...l.map((w) => tag({ w, rar: 0, aff: [], lv: 1 }, { start: 1, act: () => begin(w) }))); go('pocket'); $('starts').firstChild.focus(); }
function begin(start) { audio.start(); audio.s('synergy'); demo = false; view.quiet = false; $('feed').replaceChildren(); newsQ.length = 0; news = 0; kitKey = ''; deadT = 0; let first = true; g = null; g = new Game({ on: (k, d) => { if (k === 'round' && first) return; listen(k, d); }, unlocked: save.open, start, mode: shift }); g.clock = 0; first = false; view.reset(g); go('play'); intro(); }
function intro() { say(`Flight ${flight(g.r)}`, `${ZONES[g.zone]}. ${g.r === FLIGHTS ? 'The last one tonight. ' : ''}${g.waves} waves, then the boss lands`, '', 2.4, true); audio.s('chime'); }
// levelling up: the fight stops and you take one of three
function levelUp() { offers = g.offer(); const rich = g.rich > 0; flap($('lvh'), rich ? 'New item' : g.t < 1 ? 'Hand luggage' : `Level ${g.level - g.pending + 1 + g.rich}`, 6); $('lvp').textContent = rich ? 'You beat the boss. Take one new item' : g.t < 1 ? `Mayhem starts you off with ${g.pending} extra${g.pending > 1 ? 's' : ''}` : g.pending > 1 ? `Pick one. ${g.pending - 1} more after this` : 'Pick one'; $('offer').replaceChildren(...offers.map((it, i) => tag(it, { key: i + 1, act: () => choose(i) }))); $('lvk').textContent = `Your bag: ${kg(g.kg)} of ${kg(g.s.kg)}`; lock = performance.now() + 250; go('level'); }
let lock = 0;
function choose(i) { if (mode !== 'level' || !offers[i] || performance.now() < lock) return; g.choose(offers[i]); audio.s('buy'); if (g.pending) levelUp(); else { ready = 0; go('play'); } }
function nextFlight() { newsQ.length = 0; g.next(); go('play'); intro(); }
// between flights: a quick blink, then straight on
function depart() { if (cutting) return; cutting = 1; $('cut').classList.add('on'); setTimeout(() => { if (cutting && g.phase === 'landed') nextFlight(); $('cut').classList.remove('on'); cutting = 0; }, 260); }
function pause() {
  go('pause'); $('pkit').textContent = `Your bag: ${kg(g.kg)} of ${kg(g.s.kg)}`; const things = Object.entries(g.p.passives).filter(([, n]) => n), group = (title, list, cls) => { if (!list.length) return []; const r = el('div', cls); r.append(...list); return [el('h3', '', title), r]; }, tags = (dash) => things.filter(([i]) => !!PASSIVES[i].dash === dash).map(([i, n]) => tag({ i, rar: PASSIVES[i].rare || 0 }, { mine: 1, count: n }));
  $('pitems').replaceChildren(...g.p.weapons.map((w) => tag(w, { mine: 1 }))); const you = Object.entries(g.p.you || {}).filter(([, v]) => v).map(([k, v]) => { const d = el('div'), i = el('img'); i.src = pic(YOU[k].icon); i.alt = ''; d.append(i, el('span', '', YOU[k].t(tidy(v)))); return d; });
  $('pyou').replaceChildren(...group('You', you, 'you'), ...group('Dash tricks', tags(true), 'row'), ...group('Souvenirs', tags(false), 'row'));
}
function resume() { audio.start(); go('play'); }
function over(won, quit) {
  const T = (save.trips[g.mode] ||= { far: 0, wins: 0 }), was = T.far, wasFast = T.best, time = Math.floor(g.clock); T.far = Math.max(was, Math.min(g.r, FLIGHTS)); if (won) { T.wins++; T.best = wasFast ? Math.min(wasFast, time) : time; }
  save.runs++; save.kills += g.kills; save.combo = Math.max(save.combo, g.bestCombo); const locked = Object.keys(WEAPONS).filter((k) => !save.open.includes(k)).sort(() => Math.random() - 0.5), got = locked.slice(0, won ? 3 : g.r >= 6 ? 2 : 1); save.open.push(...got); store();
  const by = { plane: 'a passing aeroplane', bag: 'a falling bag' }[g.hurtBy] || ENEMIES[g.hurtBy]?.n || 'yourself', first = won ? 'Customs has nothing further to declare. The belt has stopped. You can go home.' : quit ? 'You handed in your badge.' : `Lost to ${by}.`;
  const record = won ? (!wasFast ? '' : time < wasFast ? ` That is your fastest yet, by ${clock(wasFast - time)}.` : ` Your fastest is ${clock(wasFast)}.`) : was && T.far > was ? ' That is your furthest yet.' : ''; $('overh').textContent = won ? 'Shift complete' : `Flight ${flight(g.r)} left without you`; $('overp').textContent = first + record;
  // the three that matter, on the big board
  $('result').replaceChildren(...[['Time', clock(g.clock)], ['Flight', g.r > FLIGHTS ? String(g.r) : `${g.r} of ${FLIGHTS}`], ['Level', String(g.level)]].map(([a, b]) => { const d = el('div'), f = el('div', 'flap'); d.append(el('span', '', a), f); flap(f, b, 14); return d; }));
  const top = Object.entries(g.by).filter(([k]) => WEAPONS[k]).sort((a, b) => b[1] - a[1])[0]; $('stats').replaceChildren(...[[g.r - (g.phase === 'landed' || g.phase === 'clear' ? 0 : 1), 'bosses beaten'], [g.kills, 'bags destroyed'], [g.bestCombo, 'longest streak'], [top ? WEAPONS[top[0]].n : 'None', 'did the most damage']].map(([a, b]) => { const d = el('div', '', String(a)); d.append(el('span', '', b)); return d; }));
  $('found').replaceChildren(...(got.length ? [el('h3', '', 'New in Lost Property. You can find these from now on'), (() => { const r = el('div', 'row'); r.append(...got.map((w) => tag({ w, rar: 1, aff: [], lv: 1 }, { start: 1 }))); return r; })()] : [])); $('more').hidden = !won; if (got.length) audio.s('pickup3'); go('over');
}
for (const b of document.querySelectorAll('[data-mode]')) b.onclick = () => { shift = b.dataset.mode; pocket(); }; $('again').onclick = pocket; $('resume').onclick = resume; $('quit').onclick = () => over(false, true); $('menu').onclick = () => { startDemo(); go('title'); }; $('more').onclick = () => { g.kept = true; nextFlight(); };
for (const b of document.querySelectorAll('[data-go]')) b.onclick = () => { back = mode; go(b.dataset.go); }; for (const b of document.querySelectorAll('[data-back]')) b.onclick = () => go(back);
document.addEventListener('click', (e) => { if (e.target.closest('button')) { audio.start(); audio.s('ui'); } }); for (const k of ['vol', 'mus', 'sfx', 'shake']) { $('o-' + k).value = opts[k]; $('o-' + k).oninput = (e) => { opts[k] = +e.target.value; audio.levels(); store(); }; } $('o-flash').checked = opts.flash; $('o-flash').onchange = (e) => { opts.flash = e.target.checked; store(); };

// ---------------------------------------------------------------- heads-up display
let kitKey = '', hudT = {}; const set = (e, k, v) => { const id = k + (e.id || e.className); if (hudT[id] !== v) { hudT[id] = v; if (k === 'text') e.textContent = v; else e.style.setProperty(k, v); } };
const H = { hp: document.querySelector('#hp .bar i'), h: document.querySelector('#hp .h'), c: document.querySelector('#hp .c'), mi: document.querySelector('#miles i'), bb: document.querySelector('#boss .bar i'), bn: document.querySelector('#boss b'), cb: document.querySelector('#combo b'), cs: document.querySelector('#combo span'), ci: document.querySelector('#combo i'), sc: document.querySelector('#scale i'), st: document.querySelector('#scale span'), it: document.querySelector('#kit .items') };
H.hp.id = 'h1'; H.bb.id = 'h2'; H.bn.id = 'h3'; H.cb.id = 'h4'; H.cs.id = 'h5'; H.ci.id = 'h6'; H.sc.id = 'h7'; H.st.id = 'h8'; H.h.id = 'h9'; H.c.id = 'h10'; H.mi.id = 'h11'; let pips = [];
function hud() {
  const p = g.p, f = Math.max(0, p.hp / g.s.hp); set($('where'), 'text', `Flight ${g.r > FLIGHTS ? g.r : `${g.r} of ${FLIGHTS}`}, ${ZONES[g.zone]}`); flap($('clock'), clock(g.clock), 0); set(H.hp, 'width', (f * 100).toFixed(1) + '%'); H.hp.classList.toggle('low', f < 0.3); set(H.h, 'text', `${Math.ceil(p.hp)} of ${g.s.hp}`); set(H.c, 'text', `Level ${g.level}`); set(H.mi, 'width', Math.min(100, (g.miles / g.need()) * 100).toFixed(1) + '%');
  const most = 1 + (g.s.skates || 0), full = p.dashes ?? (p.dashCd <= 0 ? most : 0), part = Math.max(0, Math.min(1, 1 - Math.max(0, p.dashCd) / (p.dashMax || 0.95))); if (pips.length !== most) { pips = Array.from({ length: most }, () => el('i')); $('dash').replaceChildren(el('span', '', 'Dash'), ...pips); } pips.forEach((e, i) => { e.style.setProperty('--f', (i < full ? 100 : i === full ? Math.round(part * 100) : 0) + '%'); e.classList.toggle('on', i < full); });
  const b = g.bossE; $('boss').hidden = g.phase !== 'fight'; $('boss').classList.toggle('soon', !b); if (!b) { set(H.bn, 'text', !g.wave ? 'Here it comes' : g.rest > 0 ? `Wave ${g.waveN} of ${g.waves} is coming` : `Wave ${g.waveN} of ${g.waves}. ${g.waveN < g.waves ? 'Next' : 'Boss'} in ${clock(Math.ceil(g.time))}`); set(H.bb, 'width', ((g.wave ? 1 - g.time / g.len : 1) * 100).toFixed(1) + '%'); } else { set(H.bn, 'text', ENEMIES[b.k].n); set(H.bb, 'width', (g.bossHp() * 100).toFixed(1) + '%'); }
  const on = g.combo > 4; $('combo').classList.toggle('on', on); if (on) { set(H.cb, 'text', String(g.combo)); set(H.cs, 'text', g.tier ? COMBO_TIERS[g.tier - 1][1] : 'in a row'); set(H.ci, 'width', Math.max(0, g.comboT / 2.6) * 110 + 'px'); }
  const act = Object.keys(p.pow).filter((k) => p.pow[k] > 0), pk = act.join(); if ($('pows').dataset.k !== pk) { $('pows').dataset.k = pk; $('pows').replaceChildren(...act.map((k) => { const d = el('div'), i = el('img'); i.src = icons['p_' + k]; i.alt = POWERS[k].n; d.append(i); d.style.setProperty('--c', POWERS[k].c); return d; })); } act.forEach((k, i) => $('pows').children[i].style.setProperty('--f', Math.min(100, (p.pow[k] / POWERS[k].t) * 100) + '%'));
  const key = p.weapons.map((w) => w.id + '.' + w.lv + '.' + w.rar + (w.held ? 'h' : '')).join(); if (key !== kitKey) { kitKey = key; H.it.replaceChildren(...p.weapons.map((w) => { const d = el('div', w.held ? 'held' : ''), im = el('img'); im.src = icon(w); im.alt = def(w).n + (w.held ? ', impounded' : ''); d.style.setProperty('--r', RARITY[w.rar].c); d.append(im); if (w.lv > 1) d.append(el('b', '', String(w.lv))); return d; })); }
  set(H.sc, 'width', Math.min(100, (g.kg / g.s.kg) * 100).toFixed(1) + '%'); set(H.st, 'text', `${kg(g.kg)} of ${kg(g.s.kg)}`);
}

// ---------------------------------------------------------------- the loop
function frame(real) {
  const live = mode === 'play' || demo; let dt = 0; if (mode === 'play' && g.phase !== 'dead') g.clock += real; // the shift clock is real time, so slow motion counts and menus don't
  if (live) { const slow = view.slow > 0 ? 0.28 : 1; dt = view.stop > 0 && !demo ? 0 : real * slow; let left = Math.min(dt, 0.05); while (left > 1e-5) { const h = Math.min(left, 1 / 60); g.update(h, demo ? autopilot() : input()); left -= h; if (mode !== 'play' && !demo) break; } if (demo) { g.pending = 0; if (g.phase === 'landed') g.next(); } view.update(dt, real); }
  if (!demo && mode === 'play') { hud(); runNews(real); if (g.phase === 'dead') { if (deadT > 0 && (deadT -= real) <= 0) over(false); } else if (g.pending && (g.phase !== 'clear' || g.clearT < 0.7)) { if ((ready -= real) <= 0) levelUp(); } else if (g.phase === 'landed') { if (g.won && !g.kept) { save.wins++; over(true); } else depart(); } }
  const fighting = (mode === 'play' || mode === 'level') && g.phase !== 'dead'; // the music changes when the boss is on its way
  audio.music(fighting ? (!g.wave && g.phase === 'fight' ? 'boss' : 'fight') : 'lounge'); audio.heat += ((fighting ? Math.min(1, 0.12 + g.combo / 90 + g.stage * 0.035 + (g.p.hp < g.s.hp * 0.3 ? 0.2 : 0)) : 0) - audio.heat) * Math.min(1, real * 1.4); if (audio.lp) audio.lp.frequency.setTargetAtTime(mode === 'pause' ? 500 : mode === 'level' ? 900 : g.p.pow.stop > 0 && fighting ? 700 : 16000, audio.c.currentTime, 0.08);
  runFlaps(real); if (live || mode !== 'boot') view.draw(g, live ? real : 0.0001, demo ? null : mode === 'play' ? { x: g.p.tx, y: g.p.ty } : null);
}
addEventListener('resize', () => rend?.resize());
(async () => {
  await Promise.all([[f5, 500], [f6, 600], [f7, 700]].map(async ([src, weight]) => { const f = new FontFace('Barlow Condensed', `url(${src})`, { weight: String(weight) }); await f.load(); document.fonts.add(f); }));
  const atlas = makeAtlas(); for (const k in atlas.uv) if (/^[ips]_/.test(k)) icons[k] = iconURL(k); rend = new Renderer($('c'), atlas); view = new View(rend, audio, opts);
  startDemo(); view.reset(g); document.body.classList.add('ready'); go('title');
  window.LUGGAGE = { game: () => g, view, audio, rend, save, frame, begin, go, over, levelUp, choose, nextFlight, unlock: () => (lock = 0), setShift: (m) => (shift = m), mode: () => mode, act, keys, mouse };
  last = performance.now(); const loop = (n) => { requestAnimationFrame(loop); const d = Math.min(0.1, Math.max(0, (n - last) / 1000)); last = n; if (!window.LUGGAGE.manual) frame(d); }; requestAnimationFrame(loop);
})().catch((e) => { $('load').textContent = 'The game could not start: ' + e.message; console.error(e); });
