import { Game, TAU } from './game.js';
import { WEAPONS, PASSIVES, AFFIX, COMBOS, POWERS, ENEMIES, RARITY, ZONES, STARTERS, FIRST_UNLOCKED, COMBO_TIERS } from './data.js';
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
save = { runs: 0, wins: 0, best: 0, kills: 0, combo: 0, open: [...FIRST_UNLOCKED], ...save, opts: { vol: 0.8, mus: 0.7, sfx: 0.9, shake: calm ? 0.2 : 1, flash: !calm, ...save.opts } }; const opts = save.opts;
const store = () => { if (window.LUGGAGE?.test) return; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private window */ } };
let g, view, rend, mode = 'boot', demo = true, icons = {}, back = 'title', last = 0; const audio = new Audio(opts);
const clock = (s) => `${(s / 60) | 0}:${String(Math.floor(s) % 60).padStart(2, '0')}`, kg = (n) => `${Math.round(n * 10) / 10} kg`, flight = (r) => `LL${String(r).padStart(2, '0')}`;
const def = (it) => (it.w ? WEAPONS[it.w] : PASSIVES[it.i]), nameOf = (it) => [...(it.aff || []).map((a) => AFFIX[a].n), def(it).n].join(' '), icon = (it) => icons['i_' + (it.w || it.i)];

// ---------------------------------------------------------------- split-flap lettering
const flaps = new Map(), AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function flap(e, text, spin = 9) { text = text.toUpperCase(); if (e.dataset.t === text) return; const old = e.dataset.t || ''; e.dataset.t = text; e.setAttribute('aria-label', text); while (e.children.length > text.length) e.lastChild.remove(); [...text].forEach((ch, i) => { let c = e.children[i]; if (!c) { c = el('i'); c.ariaHidden = 'true'; e.append(c); } c.className = ch === ' ' ? 'sp' : ''; if (!spin || calm || old[i] === ch || ch === ' ') c.textContent = ch; }); if (spin && !calm) flaps.set(e, { text, old, n: 0, spin }); else flaps.delete(e); }
let flapT = 0; function runFlaps(dt) { if ((flapT -= dt) > 0) return; flapT = 0.036; for (const [e, f] of flaps) { f.n++; let busy = false; [...f.text].forEach((ch, i) => { const c = e.children[i]; if (!c || ch === ' ' || f.old[i] === ch) return; if (f.n >= f.spin * 0.5 + i * 0.55) c.textContent = ch; else { c.textContent = AZ[(Math.random() * 36) | 0]; busy = true; } }); if (busy && !demo) audio.s('flap', 0.5); if (!busy) flaps.delete(e); } }

// ---------------------------------------------------------------- input
const keys = new Set(), mouse = { x: innerWidth / 2, y: innerHeight / 2 }, act = {}, touch = { on: false }; const typing = (e) => e.target.matches?.('input');
addEventListener('keydown', (e) => {
  if (typing(e) && e.key !== 'Escape') return; const k = e.code; if (mode === 'play' && ['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault(); if (e.repeat) return; keys.add(k);
  if (mode === 'play') { if (k === 'Space' || k.startsWith('Shift')) act.dash = true; if (k === 'KeyE' || k === 'KeyF') act.take = true; if (k === 'KeyQ') act.chuck = true; if (/^Digit[1-9]$/.test(k)) act.sel = +k[5] - 1 < g.p.weapons.length ? +k[5] - 1 : g.p.sel; }
  if (k === 'Escape' || (k === 'KeyP' && (mode === 'play' || mode === 'pause'))) { if (mode === 'play') pause(); else if (mode === 'pause') resume(); else if (mode === 'how' || mode === 'opts') go(back); }
});
addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); if (mode === 'play' && !window.LUGGAGE?.test) pause(); });
addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') { if (e.pointerId === touch.id) { touch.x = e.clientX - touch.x0; touch.y = e.clientY - touch.y0; } return; } mouse.x = e.clientX; mouse.y = e.clientY; });
$('c').addEventListener('pointerdown', (e) => { audio.start(); if (e.pointerType === 'touch') { touch.on = true; if (e.clientX < innerWidth * 0.6 && touch.id === undefined) { Object.assign(touch, { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0 }); Object.assign($('stick').style, { display: 'block', left: e.clientX + 'px', top: e.clientY + 'px' }); } else act.dash = true; } else if (e.button === 2) act.dash = true; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (e.pointerId === touch.id) { touch.id = undefined; touch.x = touch.y = 0; $('stick').style.display = 'none'; } });
addEventListener('contextmenu', (e) => { if (mode === 'play') e.preventDefault(); }); addEventListener('wheel', (e) => { if (mode === 'play' && g.p.weapons.length) act.sel = g.p.sel + Math.sign(e.deltaY); }, { passive: true });
function world(mx, my) { const v = view.eye; if (!v) return { x: g.p.x, y: g.p.y }; const k = v.W / innerWidth, x = (mx * k - v.W / 2) / v.zoom, y = (my * k - v.H / 2) / v.zoom, c = Math.cos(v.rot), s = Math.sin(v.rot); return { x: v.x + x * c + y * s, y: v.y - x * s + y * c }; }
function input() {
  const has = (...k) => k.some((q) => keys.has(q)); let mx = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft'), my = has('KeyS', 'ArrowDown') - has('KeyW', 'ArrowUp'), t = world(mouse.x, mouse.y);
  if (touch.on) { if (touch.id !== undefined) { mx = touch.x / 44; my = touch.y / 44; } const e = g.closest(g.p.x, g.p.y, 520) || g.closest(g.p.x, g.p.y, 520, null, true); t = e ? { x: e.x, y: e.y } : { x: g.p.x + g.p.vx, y: g.p.y + g.p.vy + 0.01 }; }
  const i = { mx, my, tx: t.x, ty: t.y, dash: act.dash, take: act.take || (touch.on && act.dash && g.want), chuck: act.chuck, sel: act.sel }; act.dash = act.take = act.chuck = false; act.sel = undefined; return i;
}
// the fight behind the title screen plays itself
function autopilot() { const p = g.p, t = g.t, e = g.closest(p.x, p.y, 480) || g.closest(p.x, p.y, 700, null, true); let ax = Math.cos(t * 0.5) + (g.W * 0.36 - p.x) * 0.004, ay = Math.sin(t * 0.7) + (g.H / 2 - p.y) * 0.004; g.near(p.x, p.y, 130, (o, q) => { if (o.k === 'case') return; ax += ((p.x - o.x) / q) * 1.3; ay += ((p.y - o.y) / q) * 1.3; }); p.hp = g.s.hp; return { mx: ax, my: ay, tx: e ? e.x : p.x + 100, ty: e ? e.y : p.y, dash: Math.random() < 0.004 }; }
function startDemo() { demo = true; g = new Game({ on: listen, start: 'fireworks' }); for (const w of ['disco', 'marbles', 'adapter', 'cat', 'umbrella']) g.take({ w, rar: 2, aff: ['volatile'], lv: 2 }); g.r = 4; g.next(); g.time = 1e9; g.len = 2e9; view.quiet = true; }

// ---------------------------------------------------------------- what the rules announce
let news = 0; const newsQ = [];
function say(text, sub = '', col = '', hold = 2.1, now) { if (demo) return; if (now) { newsQ.length = 0; news = 0; } newsQ.push({ text, sub, col, hold }); if (newsQ.length > 3) newsQ.shift(); }
function runNews(dt) { news -= dt; if (news > 0) return; const n = newsQ.shift(), e = $('news'); if (!n) { if (e.classList.contains('on')) { e.classList.remove('on'); flap(e.firstElementChild, '', 0); } return; } news = n.hold; e.classList.add('on'); e.style.setProperty('--c', n.col || 'var(--sign)'); flap(e.firstElementChild, n.text, 8); e.lastElementChild.textContent = n.sub; }
function feed(img, text, col) { if (demo) return; const d = el('div'), i = el('img'); i.src = img; i.alt = ''; d.append(i, el('span', '', text)); if (col) d.style.color = col; $('feed').append(d); while ($('feed').children.length > 6) $('feed').firstChild.remove(); setTimeout(() => d.remove(), 3200); }
function listen(k, d) {
  if (!view) return; if (k === 'round') { view.reset(g || this); return; } view.on(k, d); if (demo) return;
  switch (k) {
    case 'take': { const it = d.it, w = it.w && g.has(it.w); feed(icon(it), nameOf(it) + (d.up ? (w ? `, now level ${w.lv}` : `, ×${g.p.passives[it.i]}`) : ''), RARITY[it.rar || 0].c); break; }
    case 'combo': say(d.n, d.d, '#8fe36b', 2.8); break; case 'power': say(d.n, d.d, d.c, 1.6, true); break; case 'event': say(d.n, d.d, '', 2.6); break;
    case 'tier': say(d.n, d.i > 1 ? 'Power-up dropped' : '', '#ff7bc0', 1.2); break; case 'confiscate': say('Confiscated', `They took your ${def(d.w).n}. Hurt them to get it back`, '#5fc0ff', 2.8, true); break; case 'returned': say('Returned to owner', def(d.it).n, '#8fe36b', 1.8); break;
    case 'strike': if (g.t - (g.struck || -99) > 12) { g.struck = g.t; say('Strike', '', '#fff', 0.9); } break; case 'revive': say('Claim approved', 'Your travel insurance paid out', '#8fe36b', 2.4, true); break; case 'escaped': say('It got away', '', '#c9c6dc', 1.4); break; case 'nope': feed(icons.i_package, d.why); break;
    case 'clear': say(d.boss ? 'Collected' : 'Flight closed', d.boss ? 'Grab everything it dropped' : 'All luggage cleared', '#8fe36b', d.boss ? 3 : 1.6, true); break;
    case 'spawn': if (d.big) say(ENEMIES[d.k].n, ENEMIES[d.k].boss, '#ff2f86', 2.6, true); break;
    case 'shop': if (g.won && !g.kept) { save.wins++; over(true); } else openShop(); break; case 'dead': deadT = 2.1; break;
  }
}
let deadT = 0;

// ---------------------------------------------------------------- screens
function go(id) { mode = id; for (const s of document.querySelectorAll('.screen')) s.classList.toggle('on', s.id === id); document.body.classList.toggle('playing', id === 'play'); if (id === 'title') { flap($('logo'), 'Lost luggage', 26); $('best').textContent = save.best ? `Best: flight ${save.best}${save.wins ? `, ${save.wins} won` : ''}` : 'Now boarding'; } const f = document.querySelector('.screen.on .go') || document.querySelector('.screen.on button'); if (id !== 'play') { f?.focus({ preventScroll: true }); $(id)?.scrollTo(0, 0); } else document.activeElement?.blur(); }
function tag(it, o = {}) {
  const D = def(it), own = it.w ? g?.has?.(it.w) : 0, b = el(o.act ? 'button' : 'div', 'tag'); b.style.setProperty('--r', RARITY[it.rar || 0].c); const im = el('img'); im.src = icon(it); im.alt = ''; b.append(im, el('b', '', nameOf(it)), el('span', 'k', `${kg(g?.kgOf ? g.kgOf(it) : D.kg)}${it.w ? (o.lv ? `, level ${it.lv}` : '') : o.count > 1 ? `, you have ${o.count}` : ''}`), el('p', '', D.d));
  if (it.aff?.length) b.append(el('p', 'aff', it.aff.map((a) => AFFIX[a].d).join('. ')));
  if (!o.mine && !o.start && it.w) { if (own) b.append(el('p', 'mate', own.lv >= 6 ? 'Yours is already at the top level' : `Makes yours level ${Math.min(6, own.lv + it.lv)}, for no extra weight`)); else { const c = Object.values(COMBOS).find((c) => c.w.includes(it.w) && c.w.some((k) => k !== it.w && g.has(k))); if (c) b.append(el('p', 'mate', `With your ${WEAPONS[c.w.find((k) => k !== it.w)].n}: ${c.d.toLowerCase()}`)); } }
  if (o.price) { const c = el('div', 'cost'); c.append(el('span', '', `${o.price} coins`)); if (!g.fits(it)) c.append(el('span', 'mate', 'Too heavy')); b.append(c); } else if (!o.mine && !o.start && !g.fits(it)) b.append(el('p', 'mate', 'This would put you over your limit')); if (o.act) b.onclick = o.act; return b;
}
function pocket() { audio.start(); const l = [...STARTERS].sort(() => Math.random() - 0.5).slice(0, 3); $('starts').replaceChildren(...l.map((w) => tag({ w, rar: 0, aff: [], lv: 1 }, { start: 1, act: () => begin(w) }))); go('pocket'); $('starts').firstChild.focus(); }
function begin(start) { audio.start(); audio.s('synergy'); demo = false; view.quiet = false; $('feed').replaceChildren(); newsQ.length = 0; news = 0; kitKey = ''; deadT = 0; let first = true; g = null; g = new Game({ on: (k, d) => { if (k === 'round' && first) return; listen(k, d); }, unlocked: save.open, start }); first = false; view.reset(g); go('play'); intro(); }
function intro() { say(`Flight ${flight(g.r)}`, `${ZONES[g.zone]}. ${g.boss ? 'Something big is on the belt' : `Survive for ${Math.round(g.time)} seconds`}`, '', 2.4, true); audio.s('chime'); }
function openShop() { g.stock(); picked = false; audio.s('ui'); shop(); go('shop'); }
let picked = false;
function shop() {
  $('coins').textContent = `${g.coins} coins`; $('board').textContent = `Board flight ${flight(g.r + 1)}`; $('gifth').textContent = picked ? 'Enjoy your free gift' : 'Pick one, free';
  $('gifts').replaceChildren(...g.gifts.map((it) => { const b = tag(it, { act: () => { if (picked) return; picked = true; it.got = 1; g.take(it); audio.s('buy'); shop(); } }); if (picked) { b.disabled = true; b.classList.add(it.got ? 'sel' : 'gone'); } return b; }));
  $('goods').replaceChildren(...g.goods.map((q, i) => { const b = tag(q.it, { price: q.price, act: () => { if (g.buy(i)) { audio.s('buy'); shop(); } else audio.s('nope'); } }); if (q.sold) { b.disabled = true; b.classList.add('gone'); } else if (g.coins < q.price) b.classList.add('poor'); return b; }));
  const m = g.mealCost(), rr = g.rerollCost(); $('meal').textContent = `Airport meal, +40 health: ${m} coins`; $('meal').disabled = g.coins < m || g.p.hp >= g.s.hp; $('reroll').textContent = `Restock the shelf: ${rr} coins`; $('reroll').disabled = g.coins < rr;
  $('bagh').textContent = `Your bag: ${kg(g.kg)} of ${kg(g.s.kg)}. Health ${Math.ceil(g.p.hp)} of ${g.s.hp}`; $('bag').replaceChildren(...g.p.weapons.map((w, i) => { const b = el('button'), im = el('img'); im.src = icon(w); im.alt = ''; b.style.setProperty('--r', RARITY[w.rar].c); b.append(im, el('b', '', `${def(w).n}, level ${w.lv}`), el('span', '', g.p.weapons.length > 1 ? `${kg(g.kgOf(w))}. Click to sell` : kg(g.kgOf(w)))); b.title = w.aff.map((a) => AFFIX[a].d).join('. '); b.onclick = () => { if (g.sell(i)) { audio.s('coin'); shop(); } else audio.s('nope'); }; return b; })); $('soft').replaceChildren(...Object.entries(g.p.passives).map(([i, n]) => el('span', '', PASSIVES[i].n + (n > 1 ? ` ×${n}` : ''))));
}
function nextFlight() { g.next(); newsQ.length = 0; go('play'); intro(); }
function pause() { go('pause'); $('pkit').textContent = `Your bag: ${kg(g.kg)} of ${kg(g.s.kg)}`; $('pitems').replaceChildren(...g.p.weapons.map((w) => tag(w, { mine: 1, lv: 1 })), ...Object.entries(g.p.passives).map(([i, n]) => tag({ i, rar: PASSIVES[i].rare || 0 }, { mine: 1, count: n }))); }
function resume() { audio.start(); go('play'); }
function over(won) {
  save.runs++; const better = g.r > save.best; save.best = Math.max(save.best, g.r); save.kills += g.kills; save.combo = Math.max(save.combo, g.bestCombo); const locked = Object.keys(WEAPONS).filter((k) => !save.open.includes(k)).sort(() => Math.random() - 0.5), got = locked.slice(0, won ? 3 : g.r >= 4 ? 2 : 1); save.open.push(...got); store();
  const by = { plane: 'a passing aeroplane', bag: 'a falling bag' }[g.hurtBy] || ENEMIES[g.hurtBy]?.n || 'yourself'; $('overh').textContent = won ? 'Shift complete' : `Flight ${flight(g.r)} left without you`; $('overp').textContent = won ? 'Customs has nothing further to declare. The belt has stopped. You can go home.' : `Lost to ${by}.${better && save.runs > 1 ? ' That is your furthest yet.' : ''}`;
  const top = Object.entries(g.by).filter(([k]) => WEAPONS[k]).sort((a, b) => b[1] - a[1])[0]; $('stats').replaceChildren(...[[g.kills, 'bags destroyed'], [clock(g.t), 'on shift'], [g.bestCombo, 'longest streak'], [g.earned, 'coins found'], [top ? WEAPONS[top[0]].n : 'None', 'did the most damage']].map(([a, b]) => { const d = el('div', '', String(a)); d.append(el('span', '', b)); return d; }));
  $('found').replaceChildren(...(got.length ? [el('h3', '', 'New in Lost Property. You can find these from now on'), (() => { const r = el('div', 'row'); r.append(...got.map((w) => tag({ w, rar: 1, aff: [], lv: 1 }, { start: 1 }))); return r; })()] : [])); $('more').hidden = !won; if (got.length) audio.s('pickup3'); go('over');
}
$('play').onclick = pocket; $('again').onclick = pocket; $('board').onclick = nextFlight; $('resume').onclick = resume; $('quit').onclick = () => over(false); $('menu').onclick = () => { startDemo(); go('title'); }; $('more').onclick = () => { g.kept = true; openShop(); };
$('meal').onclick = () => { const m = g.mealCost(); if (g.coins >= m) { g.coins -= m; g.heal(40); audio.s('nom'); shop(); } }; $('reroll').onclick = () => { const c = g.rerollCost(); if (g.coins >= c) { g.coins -= c; g.reroll++; g.shelf(); audio.s('flap', 3); shop(); } };
for (const b of document.querySelectorAll('[data-go]')) b.onclick = () => { back = mode; go(b.dataset.go); }; for (const b of document.querySelectorAll('[data-back]')) b.onclick = () => go(back);
document.addEventListener('click', (e) => { if (e.target.closest('button')) { audio.start(); audio.s('ui'); } }); for (const k of ['vol', 'mus', 'sfx', 'shake']) { $('o-' + k).value = opts[k]; $('o-' + k).oninput = (e) => { opts[k] = +e.target.value; audio.levels(); store(); }; } $('o-flash').checked = opts.flash; $('o-flash').onchange = (e) => { opts.flash = e.target.checked; store(); };

// ---------------------------------------------------------------- heads-up display
let kitKey = '', hudT = {}; const set = (e, k, v) => { const id = k + (e.id || e.className); if (hudT[id] !== v) { hudT[id] = v; if (k === 'text') e.textContent = v; else e.style.setProperty(k, v); } };
const H = { hp: document.querySelector('#hp .bar i'), h: document.querySelector('#hp .h'), c: document.querySelector('#hp .c'), bb: document.querySelector('#boss .bar i'), bn: document.querySelector('#boss b'), cb: document.querySelector('#combo b'), cs: document.querySelector('#combo span'), ci: document.querySelector('#combo i'), sc: document.querySelector('#scale i'), st: document.querySelector('#scale span'), it: document.querySelector('#kit .items') };
H.hp.id = 'h1'; H.bb.id = 'h2'; H.bn.id = 'h3'; H.cb.id = 'h4'; H.cs.id = 'h5'; H.ci.id = 'h6'; H.sc.id = 'h7'; H.st.id = 'h8'; H.h.id = 'h9'; H.c.id = 'h10';
function hud() {
  const p = g.p, f = Math.max(0, p.hp / g.s.hp); set(H.hp, 'width', (f * 100).toFixed(1) + '%'); H.hp.classList.toggle('low', f < 0.3); set(H.h, 'text', `${Math.ceil(p.hp)} of ${g.s.hp}`); set(H.c, 'text', `${g.coins} coins`);
  const b = g.bossE; $('timer').hidden = !!b || (g.boss && g.phase === 'fight'); $('boss').hidden = !b; if (b) { set(H.bn, 'text', ENEMIES[b.k].n); set(H.bb, 'width', (Math.max(0, b.hp / b.max) * 100).toFixed(1) + '%'); } else { set($('where'), 'text', `Flight ${flight(g.r)}, ${ZONES[g.zone]}`); flap($('clock'), clock(Math.max(0, Math.ceil(g.time))), 0); }
  const on = g.combo > 4; $('combo').classList.toggle('on', on); if (on) { set(H.cb, 'text', String(g.combo)); set(H.cs, 'text', g.tier ? COMBO_TIERS[g.tier - 1][1] : 'in a row'); set(H.ci, 'width', Math.max(0, g.comboT / 2.6) * 110 + 'px'); }
  const act = Object.keys(p.pow).filter((k) => p.pow[k] > 0), pk = act.join(); if ($('pows').dataset.k !== pk) { $('pows').dataset.k = pk; $('pows').replaceChildren(...act.map((k) => { const d = el('div'), i = el('img'); i.src = icons['p_' + k]; i.alt = POWERS[k].n; d.append(i); d.style.setProperty('--c', POWERS[k].c); return d; })); } act.forEach((k, i) => $('pows').children[i].style.setProperty('--f', Math.min(100, (p.pow[k] / POWERS[k].t) * 100) + '%'));
  const key = p.weapons.map((w) => w.id + '.' + w.lv + '.' + w.rar).join() + '|' + p.sel; if (key !== kitKey) { kitKey = key; H.it.replaceChildren(...p.weapons.map((w, i) => { const d = el('div', i === p.sel && p.weapons.length > 1 ? 'sel' : ''), im = el('img'); im.src = icon(w); im.alt = def(w).n; d.style.setProperty('--r', RARITY[w.rar].c); d.append(im); if (w.lv > 1) d.append(el('b', '', String(w.lv))); return d; })); }
  set(H.sc, 'width', Math.min(100, (g.kg / g.s.kg) * 100).toFixed(1) + '%'); $('scale').classList.toggle('over', g.over > 0); set(H.st, 'text', `${kg(g.kg)} of ${kg(g.s.kg)}${g.over > 0 ? ', and slowing you down' : ''}`);
  const w = g.want, e = $('want'), id = w ? w.id + ':' + g.kg : ''; if (e.dataset.k !== id) { e.dataset.k = id; e.classList.toggle('on', !!w); if (w) { const o = Math.round((g.kg + g.kgOf(w.it) - g.s.kg) * 10) / 10; e.replaceChildren(el('kbd', '', 'E'), ` Take the ${nameOf(w.it)}. You'd be ${kg(o)} over. `, el('kbd', '', 'Q'), ` Throw your ${def(p.weapons[p.sel] || w.it).n}`); } }
}

// ---------------------------------------------------------------- the loop
function frame(real) {
  const live = mode === 'play' || demo; let dt = 0;
  if (live) { const slow = view.slow > 0 ? 0.28 : 1; dt = view.stop > 0 && !demo ? 0 : real * slow; let left = Math.min(dt, 0.05); while (left > 1e-5) { const h = Math.min(left, 1 / 60); g.update(h, demo ? autopilot() : input()); left -= h; if (mode !== 'play' && !demo) break; } if (demo && g.phase === 'shop') { g.next(); } view.update(dt, real); }
  if (!demo && mode === 'play') { hud(); runNews(real); if (g.phase === 'dead' && deadT > 0 && (deadT -= real) <= 0) over(false); }
  const fighting = mode === 'play' && g.phase !== 'dead'; audio.music(fighting ? (g.boss && g.phase === 'fight' ? 'boss' : 'fight') : 'lounge'); audio.heat += ((fighting ? Math.min(1, 0.12 + g.combo / 90 + g.r * 0.035 + (g.p.hp < g.s.hp * 0.3 ? 0.2 : 0)) : 0) - audio.heat) * Math.min(1, real * 1.4); if (audio.lp) audio.lp.frequency.setTargetAtTime(mode === 'pause' ? 500 : g.p.pow.stop > 0 && fighting ? 700 : 16000, audio.c.currentTime, 0.08);
  runFlaps(real); if (live || mode !== 'boot') view.draw(g, live ? real : 0.0001, demo ? null : mode === 'play' ? { x: g.p.tx, y: g.p.ty } : null);
}
addEventListener('resize', () => rend?.resize());
(async () => {
  await Promise.all([[f5, 500], [f6, 600], [f7, 700]].map(async ([src, weight]) => { const f = new FontFace('Barlow Condensed', `url(${src})`, { weight: String(weight) }); await f.load(); document.fonts.add(f); }));
  const atlas = makeAtlas(); for (const k in atlas.uv) if (/^[ip]_/.test(k)) icons[k] = iconURL(k); rend = new Renderer($('c'), atlas); view = new View(rend, audio, opts);
  startDemo(); view.reset(g); document.body.classList.add('ready'); go('title');
  window.LUGGAGE = { game: () => g, view, audio, rend, save, frame, begin, go, over, openShop, nextFlight, mode: () => mode, act, keys, mouse };
  last = performance.now(); const loop = (n) => { requestAnimationFrame(loop); const d = Math.min(0.1, Math.max(0, (n - last) / 1000)); last = n; if (!window.LUGGAGE.manual) frame(d); }; requestAnimationFrame(loop);
})().catch((e) => { $('load').textContent = 'The game could not start: ' + e.message; console.error(e); });
