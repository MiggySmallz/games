// Boxes, buttons and menus. Everything here is ordinary page elements over the canvas.
import { TYPES, CARDS } from './data/cards.js';
import { SPECIES, ORDER } from './data/species.js';
import { MAPS, SHARDS, TOWNS } from './data/maps.js';
import { maxHp, known, xpNeed, scale } from './sim/mon.js';
import { ITEMS, slipHeal } from './sim/world.js';
import { portrait } from './art/creatures.js';
import { sfx, vol, setVol } from './audio.js';

export const root = document.getElementById('ui');
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (v == null || v === false) continue; if (k === 'on') e.addEventListener('click', (ev) => { ev.stopPropagation(); v(ev); }); else if (k === 'style') e.style.cssText = v; else if (k === 'text') e.textContent = v; else e.setAttribute(k, v === true ? (k.startsWith('aria-') ? 'true' : '') : v); }
  e.append(...kids.flat().filter((k) => k != null && k !== false)); return e;
}
export const btn = (text, on, props = {}) => h('button', { type: 'button', ...props, on: (e) => { sfx('tap'); on(e); } }, text);
export function pic(sp, size = 160) { const c = document.createElement('canvas'); c.width = c.height = size; c.getContext('2d').drawImage(portrait(sp, size), 0, 0); c.setAttribute('role', 'img'); c.setAttribute('aria-label', SPECIES[sp].n); return c; }
export const pill = (t) => h('span', { class: 'pill', style: `background:${TYPES[t].ink}` }, TYPES[t].n);
export function bar(f, xp) { const i = h('i', { class: xp ? '' : f < .25 ? 'low' : f < .5 ? 'mid' : '' }); i.style.transform = `scaleX(${Math.max(0, Math.min(1, f))})`; return h('div', { class: 'bar' + (xp ? ' xp' : '') }, i); }
export const layers = []; // open boxes, top one last
export function open(el, onKey) { root.append(el); const l = { el, onKey }; layers.push(l); (el.querySelector('[data-first]') || el.querySelector('button:not(:disabled)'))?.focus({ preventScroll: true }); return () => { const i = layers.indexOf(l); if (i >= 0) layers.splice(i, 1); el.remove(); const t = layers.at(-1); t?.el.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); }; }

export function say(who, lines, fast) {
  return new Promise((done) => {
    let i = 0, n = 0, timer; const txt = h('p'), more = h('div', { class: 'more' }), box = h('div', { id: 'say', class: 'panel', role: 'dialog', 'aria-live': 'polite', on: () => go() }, who && h('div', { class: 'who' }, who), txt, more);
    const show = () => { n = fast ? 999 : 0; clearInterval(timer); more.hidden = true; more.style.display = 'none'; timer = setInterval(() => { n += 2; txt.textContent = lines[i].slice(0, n); if (who && n % 6 === 0) sfx('talk', who.charCodeAt(0) % 9 - 4); if (n >= lines[i].length) { clearInterval(timer); more.style.display = ''; } }, 24); };
    const go = () => { if (n < lines[i].length) { n = lines[i].length; return; } sfx('tap'); if (++i < lines.length) show(); else { clearInterval(timer); close(); done(); } };
    const close = open(box, (k) => { if (k === 'ok' || k === 'back') { go(); return true; } }); show();
  });
}
export function ask(text, options, pics) {
  return new Promise((done) => {
    const box = h('div', { id: 'say', class: 'panel', role: 'dialog', style: 'cursor:default' }, h('p', {}, text), h('div', { class: 'opts' }, options.map((o, i) => btn(pics ? [Object.assign(pic(pics[i], 200), { style: 'display:block;width:min(120px,24vw);margin:auto' }), h('span', {}, o)] : o, () => { close(); done(i); }, { class: !i && !pics ? 'main' : '', style: pics ? 'flex:1 1 130px;font-size:17px' : '' }))));
    const close = open(box);
  });
}
export const describe = (id, m, blow) => { // what a card does, with real numbers for this creature
  const c = CARDS[id], k = scale(m.lv), out = [], n = (v) => Math.round(v * k);
  if (c.hit) out.push(`${blow ?? Math.round(c.hit * SPECIES[m.sp].atk * k * (c.t === SPECIES[m.sp].t ? 1.1 : 1))}${c.times ? ' ×' + c.times : ''} damage`);
  if (c.guard) out.push(`${n(c.guard)} guard`); if (c.heal) out.push(`Heal ${n(c.heal)}`); if (c.drain) out.push('Drains'); if (c.scorch) out.push(`Scorch ${c.scorch}`); if (c.chip) out.push(`Chip ${c.chip}`); if (c.damp) out.push(`Damp ${c.damp}`); if (c.hone) out.push(`Hone ${c.hone}`); if (c.heat) out.push(`+${c.heat} heat`); if (c.draw) out.push(`Draw ${c.draw}`);
  return out;
};
export function sheet(title, body, { close: label = 'Close', wide } = {}) {
  return new Promise((done) => { const shut = () => { close(); done(); }; const el = h('div', { class: 'veil', on: (e) => { if (e.target === el) shut(); } }, h('div', { class: 'panel sheet', role: 'dialog', 'aria-label': title }, h('div', { class: 'top' }, h('h2', {}, title), btn(label, shut)), body(() => { shut(); }))); const close = open(el, (k) => { if (k === 'back') { shut(); return true; } }); });
}
export function monRow(m, acts = []) {
  const s = SPECIES[m.sp], M = maxHp(m); return h('div', { class: 'row' }, pic(m.sp), h('div', {}, h('div', {}, h('span', { class: 'name' }, s.n), pill(s.t)), h('div', { class: 'num' }, `Level ${m.lv}, ${m.hp <= 0 ? 'cracked' : `${m.hp} of ${M} health`}`), bar(m.hp / M), bar(m.xp / xpNeed(m.lv), 1)), h('div', { class: 'acts' }, acts));
}
export function cardPicker(m) {
  const s = SPECIES[m.sp];
  return sheet(`${s.n}'s cards`, () => {
    const body = h('div', { class: 'body' }); const draw = () => body.replaceChildren(h('p', { style: 'margin-bottom:12px' }, `Pick up to four. ${m.deck.length} of 4 chosen.`), h('div', { class: 'know' }, known(m).map((id) => { const c = CARDS[id], on = m.deck.includes(id); return btn([`${c.n} (${c.c} heat)`, h('span', {}, describe(id, m).join(', '))], () => { if (on) { if (m.deck.length > 1) m.deck.splice(m.deck.indexOf(id), 1); else sfx('no'); } else if (m.deck.length < 4) m.deck.push(id); else sfx('no'); draw(); }, { 'aria-pressed': on, style: `border-color:${TYPES[c.t].col}` }); })), h('p', { style: 'margin-top:12px' }, s.cards.filter(([l]) => l > m.lv).slice(0, 1).map(([l, id]) => `Learns ${CARDS[id].n} at level ${l}.`).join(''))); draw(); return body;
  }, { close: 'Done' });
}
const GLOSS = [['Scorch', 'Burns at the end of each turn, then fades by one.'], ['Chip', 'Takes 40% more damage.'], ['Damp', 'Deals 30% less damage.'], ['Hone', 'Hits 12% harder for each point, all battle.'], ['Guard', 'Soaks up damage until your next turn.']];
export function menu(s, cfg, start, actions) {
  let tab = start || 'Shelf'; const body = h('div', { class: 'body' }), tabs = h('div', { class: 'tabs', role: 'tablist' });
  const team = () => { const box = h('div'); s.team.forEach((m, i) => box.append(monRow(m, [i > 0 && btn('Move up', () => { [s.team[i - 1], s.team[i]] = [s.team[i], s.team[i - 1]]; draw(); }), btn('Cards', () => cardPicker(m).then(draw)), s.items.slip > 0 && m.hp < maxHp(m) && btn(`Slip (${s.items.slip})`, () => { s.items.slip--; m.hp = Math.min(maxHp(m), Math.max(0, m.hp) + Math.round(maxHp(m) * slipHeal(s))); sfx('heal'); draw(); })]))); if (!s.team.length) box.append(h('p', {}, 'Your shelf is empty. Aunt Maud can help with that.')); return box; };
  const book = () => { const n = Object.keys(s.caught).length; return h('div', {}, h('p', { style: 'margin-bottom:10px' }, `${n} of ${ORDER.length} kilnfolk kept. ${s.shards.length} of ${SHARDS} gold-edged shards found.`), h('div', { class: 'book' }, ORDER.map((sp) => { const e = h('div', { class: s.caught[sp] ? '' : 'un', title: s.caught[sp] ? SPECIES[sp].note : '' }, pic(sp, 120), s.caught[sp] || s.seen[sp] ? SPECIES[sp].n : 'Unknown'); return s.caught[sp] ? h('div', { style: 'padding:0;display:contents' }, btn([pic(sp, 120), h('span', {}, SPECIES[sp].n)], () => sheet(SPECIES[sp].n, () => h('div', { class: 'body', style: 'text-align:center' }, Object.assign(pic(sp, 400), { style: 'width:min(260px,60vw)' }), h('p', {}, pill(SPECIES[sp].t)), h('p', { style: 'max-width:26em;margin:10px auto' }, SPECIES[sp].note), h('p', {}, SPECIES[sp].evo ? `Refired at level ${SPECIES[sp].evo[1]}.` : ''))), { style: 'padding:4px;font-size:16px' })) : e; }))); };
  const help = () => h('div', {}, h('dl', { class: 'keys' }, ...[['Walk', 'WASD, arrow keys, or tap where you want to go'], ['Talk, open, look', 'E, Space or Enter, or tap the thing'], ['Menu', 'M or Esc'], ['Play a card', '1 to 8, or tap it'], ['End your turn', 'E'], ...GLOSS].flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])), h('h3', { style: 'margin:18px 0 6px' }, 'Glazes'), h('p', {}, 'Ember beats Moss, Moss beats Brine, Brine beats Ember. Gale beats Dusk, Dusk beats Slate, Slate beats Gale. A winning glaze does half as much again.'), h('p', { style: 'margin-top:8px' }, 'Whoever played the last card stands in front and takes the next hit. After turn 12 everyone is tired, and guard and healing are halved.'));
  const range = (k, label) => { const i = h('input', { type: 'range', min: 0, max: 100, value: Math.round(vol[k] * 100), 'aria-label': label }); i.addEventListener('input', () => { vol[k] = cfg[k] = i.value / 100; setVol(); actions.saveCfg(); }); i.addEventListener('change', () => sfx('coin')); return h('label', { class: 'set' }, label, i); };
  const settings = () => { const c = h('input', { type: 'checkbox' }); c.checked = cfg.motion; c.addEventListener('change', () => { cfg.motion = c.checked; actions.saveCfg(); }); return h('div', {}, range('music', 'Music'), range('fx', 'Sounds'), h('label', { class: 'set' }, 'Shake and weather', c), h('div', { class: 'opts' }, btn('Save now', () => { actions.save(); sfx('mark'); }), btn('Save and go to title', () => { actions.title(); }))); };
  const pages = { Shelf: team, Kilnbook: book, 'How to play': help, Settings: settings };
  const draw = () => { tabs.replaceChildren(...Object.keys(pages).map((k) => btn(k, () => { tab = k; draw(); }, { role: 'tab', 'aria-selected': k === tab }))); body.replaceChildren(pages[tab]()); };
  draw(); return sheet(MAPS[s.map].n, () => h('div', { style: 'display:contents' }, tabs, body));
}
export function shop(s) {
  return sheet('Sundries', () => { const b = h('div', { class: 'body' }); const draw = () => b.replaceChildren(h('p', { class: 'num', style: 'margin-bottom:6px' }, `You have ${s.coins} coins.`), ...Object.entries(ITEMS).map(([k, i]) => h('div', { class: 'row', style: 'grid-template-columns:1fr auto' }, h('div', {}, h('span', { class: 'name' }, i.n), h('div', {}, i.d), h('div', { class: 'num' }, `${i.cost} coins each. You hold ${s.items[k]}.`)), h('div', { class: 'acts' }, [1, 5].map((n) => btn(`Buy ${n}`, () => { s.coins -= i.cost * n; s.items[k] += n; sfx('coin'); draw(); }, { disabled: s.coins < i.cost * n })))))); draw(); return b; });
}
export function kiln(s, go) {
  return sheet('The kiln', (shut) => {
    const b = h('div', { class: 'body' }); const draw = () => {
      const towns = TOWNS.filter((t) => s.towns[t] && t !== s.map);
      b.replaceChildren(h('p', { style: 'margin-bottom:8px' }, 'Everyone is warm and mended. Four can travel with you; the rest wait here.'), h('h3', {}, 'With you'), h('div', {}, s.team.map((m, i) => monRow(m, [btn('Cards', () => cardPicker(m).then(draw)), s.team.length > 1 && btn('Leave here', () => { s.team.splice(i, 1); s.box.push(m); draw(); })]))), h('h3', { style: 'margin-top:14px' }, 'On the shelf'), s.box.length ? h('div', {}, s.box.map((m, i) => monRow(m, [btn('Bring along', () => { s.box.splice(i, 1); m.hp = maxHp(m); s.team.push(m); draw(); }, { disabled: s.team.length >= 4 })]))) : h('p', {}, 'Nobody yet.'),
        towns.length ? h('div', {}, h('h3', { style: 'margin-top:14px' }, 'Ride the clay cart'), h('div', { class: 'opts' }, towns.map((t) => btn(MAPS[t].n, () => { shut(); go(t); })))) : '');
    }; draw(); return b;
  });
}
