// What's on screen while you walk about. Built once; update() only touches what changed.
import { PEOPLE } from '../data/people.js';
import { ITEMS } from '../data/items.js';
import { EFFECTS } from '../data/plants.js';
import { QUESTS } from '../data/progress.js';
import { HOTBAR, CURFEW, DAY_START, DAY_END, clock, curfew, money, season, seasonDay, stackName, weekday } from '../core.js';
import { h, text, cls, css, ic, uic, cell, face, cap } from './dom.js';
import { drawEye } from './skin.js';
import { sender } from './phone.js';

export const LOOKS = [[15, 'Nobody cares'], [35, 'A few looks'], [60, 'Being talked about'], [80, 'On a list'], [101, 'Raid coming']];
export const lookOf = (n) => LOOKS.findIndex(([m]) => n < m);

export function createHud(ui) {
  const { game } = ui, $ = {};
  const plate = h('div.plate.clock', null, $.now = h('span.now'), $.wx = h('span.wx'), $.date = h('span.date'), h('div.sun', { title: 'Curfew starts at 21:00' }, $.sun = h('i')));
  $.goal = h('button.goal', { title: 'Your goals', onclick: () => ui.open('phone', { page: 'goals' }) }, $.goalT = h('b'), $.goalP = h('p.sm'), $.goalN = h('span.sm'));
  $.eyeC = h('canvas.px', { style: 'width:60px;height:40px' });
  $.eye = h('div.plate.eye', { title: 'Suspicion: how closely the town is watching you' }, $.eyeC, h('div.lab', null, $.eyeT = h('span'), h('div.bar.red', null, $.eyeB = h('i'))));
  const tool = (name, icon, label, onclick) => { const b = h('button.tool', { onclick, 'aria-label': label, title: label }, uic(icon, 2)); b.append($[name + 'N'] = h('span.badge', { hidden: true })); return b; };
  const tools = h('div.tools', null, tool('bag', 'bag', 'Bag (B)', () => ui.open('bag')), tool('phone', 'phone', 'Phone (P)', () => ui.open('phone')), tool('menu', 'gear', 'Menu (Esc)', () => ui.open('pause')));
  $.moneys = h('div.moneys', null, h('div.money.cash', { title: 'Loose cash. Wardens take some if they catch you.' }, uic('cash', 2), $.cash = h('b'), h('small', null, 'loose')), h('div.money.bank', { title: 'Clean money in the bank. Safe.' }, uic('bank', 2), $.bank = h('b'), h('small', null, 'in the bank')));
  $.held = h('div.heldname'); $.energy = h('div.energy', { title: 'Energy' }, uic('energy', 1), h('div.bar.gold', null, $.en = h('i')));
  $.bar = h('div.hotbar'); $.hint = h('div.hint', { hidden: true }, h('kbd', null, 'E'), $.hintT = h('span')); $.banner = h('div.banner', { hidden: true, role: 'status' }); $.edge = h('div.edge'); $.gains = h('div.gains'); $.msgs = h('div.msgs');
  const el = h('div.hud', null, $.edge, h('div.tl', null, plate, $.goal), h('div.tr', null, $.moneys, $.eye, tools), h('div.bot', null, $.held, $.energy, $.bar), $.hint, $.gains, $.msgs, $.banner);
  const toasts = h('div.toasts', { role: 'status', 'aria-live': 'polite' });

  // ---- Short-lived notices. Repeats bump the one already showing.
  const live = [];
  function pop(host, key, make, secs) {
    const old = live.find((t) => t.key === key && !t.gone); if (old) { old.n++; old.left = secs; make(old); return old; }
    const t = { key, n: 1, left: secs, el: null }; make(t); host.append(t.el); live.push(t);
    const same = live.filter((o) => o.el.parentNode === host); if (same.length > (host === $.msgs ? 3 : 5)) { same[0].el.remove(); live.splice(live.indexOf(same[0]), 1); } return t;
  }
  function toast(str, tone = 'info', o = {}) {
    if (!str) return; pop(toasts, 't' + str, (t) => { if (!t.el) t.el = h(o.onclick ? 'button.toast' : 'div.toast', { class: tone, onclick: o.onclick && (() => { t.left = 0; o.onclick(); }) }, o.pic, h('span', null, str)); }, o.secs ?? Math.max(3, String(str).length * 0.075));
  }
  function gain(g, st, n = st.n) {
    pop($.gains, 'g' + st.item + (st.base ?? '') + (st.fx ?? '') + (st.wrap ?? ''), (t) => { if (!t.el) { t.sum = 0; t.el = h('div.gain', null, ic(st, 2), h('b', null, t.c = h('span')), h('span', null, stackName(g, st))); } t.sum += n; t.c.textContent = '+' + t.sum; }, 2.6);
  }
  // A text arriving: who, and the gist. The whole thing is on the phone.
  function text4(g, m) {
    const o = m.order && g.s.orders.find((q) => q.id === m.order), [name] = sender(m.who), line = o?.state === 'new' ? `Wants ${o.n}${o.want ? ' ' + EFFECTS[o.want].name : ''} for ${money(o.price)}` : m.text.length > 74 ? m.text.slice(0, 70).replace(/\W+\w*$/, '') + '...' : m.text;
    pop($.msgs, 'm' + m.id, (t) => { t.el = h('button.toast.text', { onclick: () => { t.left = 0; ui.open('phone', { page: 'messages' }); } }, PEOPLE[m.who] ? face(m.who, 1, {}) : uic('phone', 2), h('span', null, h('b', null, name), line)); }, 7);
  }
  const plus = (n, to) => { const p = h('span.plus', null, '+' + money(n)); p.style.top = to === 'bank' ? '46px' : '4px'; $.moneys.append(p); setTimeout(() => p.remove(), 1650); };

  let last = {}, was = null, eyeAt = 0, look = 0, slotKeys = [], heldFor = 0, hintKey = '', tiredAt = 0, T = 0, bannerFor = 0;
  function slots(g) {
    for (let i = 0; i < HOTBAR; i++) {
      const st = g.s.bag[i], key = st ? [st.item, st.n, st.q, st.base, st.fx, st.wrap].join() : '';
      if (slotKeys[i] !== key || !$.bar.children[i]) {
        slotKeys[i] = key; const c = cell(st && { ...st, label: stackName(g, st) }, { num: i + 1, s: innerWidth < 700 || innerHeight < 520 ? 2 : 3, title: st ? stackName(g, st) : null, onclick: () => { if (g.s.held === i && st) ui.open('bag', { sel: i }); else g.s.held = i; } });
        c.tabIndex = -1; $.bar.children[i] ? $.bar.children[i].replaceWith(c) : $.bar.append(c); if (i === 0 || i === g.s.held) last.held = null;
      }
    }
  }
  function banner(g) {
    const s = g.s, p = s.player;
    if (s.chase.on) return s.chase.lost > 0.4 ? ['chase', 'They can\'t see you. Keep going.'] : ['chase', 'Warden! Run or hide.'];
    if (p.hidden != null) return ['hide', (game.visibility?.(g) ?? 0) > 0.3 ? 'Hiding. They\'re close, stay still.' : 'Hidden. Nobody can see you.'];
    if (bannerFor > 0) return ['night', 'Curfew. Stay out of sight.'];
    return null;
  }

  function update(g, dt, title) {
    T += dt;
    for (let i = live.length - 1; i >= 0; i--) { const t = live[i]; t.left -= dt; if (t.left <= 0 && !t.gone) { t.gone = true; t.el.classList.add('out'); } if (t.left < -0.35) { t.el.remove(); live.splice(i, 1); } }
    if (!g || title) { was = null; return; }
    const s = g.s, p = s.player;
    if (was !== s) { was = s; last = {}; slotKeys = []; $.bar.replaceChildren(); last.min = s.min; last.cash = s.cash; last.bank = s.bank; bannerFor = 0; }
    cls(el, 'dim', ui.isOpen());
    // Clock
    text($.now, clock(s.min)); css($.sun, 'left', `${Math.round(((s.min - DAY_START) / (DAY_END - DAY_START)) * 1000) / 10}%`);
    const night = curfew(g), day = s.day + (night ? 'n' : '') + s.weather;
    if (last.day !== day) { last.day = day; $.wx.replaceChildren(uic(season(g), 2), uic(night && s.weather === 'sun' ? 'moon' : s.weather, 2)); $.wx.title = `${cap(season(g))}, ${{ sun: 'clear', rain: 'raining', fog: 'foggy', storm: 'stormy' }[s.weather]}`; $.date.textContent = `${weekday(g)} ${seasonDay(g)} ${cap(season(g))}${night ? ', curfew' : ''}`; }
    if (last.min < CURFEW && s.min >= CURFEW) bannerFor = 5; else if (last.min < CURFEW - 30 && s.min >= CURFEW - 30 && s.min < CURFEW) toast('Curfew in half an hour. After 21:00, wardens will chase you.', 'info'); else if (last.min < 1500 && s.min >= 1500) toast('It\'s one in the morning. You\'ll fall asleep where you stand at two.', 'bad');
    last.min = s.min; bannerFor -= dt;
    // Money
    if (s.cash !== last.cash) { if (s.cash > last.cash) plus(s.cash - last.cash); last.cash = s.cash; } if (s.bank !== last.bank) { if (s.bank > last.bank) plus(s.bank - last.bank, 'bank'); last.bank = s.bank; }
    text($.cash, money(s.cash)); text($.bank, money(s.bank));
    // Suspicion
    const hot = game.visibility?.(g) ?? 0, open = Math.max(lookOf(s.suspicion), hot > 0.6 ? 4 : hot > 0.25 ? 3 : hot > 0.02 ? 1 : 0);
    if (T > eyeAt) { eyeAt = T + (hot > 0.1 ? 0.25 : 1.1 + ((T * 7) % 2)); look = [0, -4, 4, 2, -2, 0, 3, -3][Math.floor(T * 3.7) % 8]; }
    const ek = `${open},${look},${Math.round(hot * 5)}`; if (last.eye !== ek) { last.eye = ek; drawEye($.eyeC, open, open > 2 ? look : look >> 1, hot); }
    text($.eyeT, hot > 0.6 ? 'Seen!' : hot > 0.05 ? 'Noticed' : LOOKS[lookOf(s.suspicion)][1]); css($.eyeB, 'width', Math.round(s.suspicion) + '%');
    // Goal
    const q = QUESTS[Math.min(s.quest, QUESTS.length - 1)], qp = game.questProgress?.(g), qk = s.quest + ',' + (qp?.have ?? ''); if (last.quest !== qk) { last.quest = qk; text($.goalT, q.title); text($.goalP, q.text); text($.goalN, qp ? `${qp.have} of ${qp.need}` : ''); }
    // Hotbar, what's in your hand, energy
    slots(g); if (last.held !== s.held + slotKeys[s.held]) { last.held = s.held + slotKeys[s.held]; [...$.bar.children].forEach((c, i) => { c.classList.toggle('sel', i === s.held); }); const st = s.bag[s.held]; text($.held, st ? stackName(g, st) : ''); heldFor = st ? 2.2 : 0; }
    heldFor -= dt; css($.held, 'opacity', heldFor > 0 ? '1' : '0'); css($.en, 'width', Math.round((p.energy / p.maxEnergy) * 100) + '%'); cls($.energy, 'low', p.energy < 15);
    // Phone
    const un = s.messages.reduce((n, m) => n + (m.read ? 0 : 1), 0); if (last.un !== un) { last.un = un; text($.phoneN, un); $.phoneN.hidden = !un; }
    // Banner
    const b = ui.isOpen() ? null : banner(g), bk = b ? b.join() : ''; if (last.banner !== bk) { last.banner = bk; cls(document.getElementById('ui'), 'bn', !!b); $.banner.hidden = !b; if (b) { $.banner.className = 'banner ' + b[0]; $.banner.replaceChildren(uic(b[0] === 'night' ? 'moon' : 'eye', 2), b[1]); } } cls($.edge, 'on', s.chase.on && !ui.isOpen());
    // The label over whatever you'd act on
    const hint = ui.isOpen() ? null : g.rt.hint, hk = hint?.text ?? ''; if (hk !== hintKey) { hintKey = hk; $.hint.hidden = !hint; if (hint) { $.hintT.textContent = hk; $.hintW = 0; } }
    if (hint) { const at = ui.opts.view.toScreen(hint.x, hint.y); $.hintW ||= $.hint.offsetWidth; const x = Math.round(Math.max(6, Math.min(innerWidth - $.hintW - 6, at.x - $.hintW / 2))), y = Math.round(Math.max(60, at.y - 46)); css($.hint, 'transform', `translate(${x}px,${y}px)`); }
  }

  function event(e, g) {
    switch (e.t) {
      case 'gain': if (e.stack) gain(g, e.stack); break;
      case 'toast': toast(e.text, e.tone, { pic: e.icon ? (ITEMS[e.icon] ? ic(e.icon, 1) : uic(e.icon, 1)) : null }); break;
      case 'suspicion': $.eye.classList.remove('bump'); void $.eye.offsetWidth; if (e.to > e.from) $.eye.classList.add('bump'); if (e.why && Math.abs(e.to - e.from) >= 3) toast(`${cap(e.why).replace(/\.$/, '')}. Suspicion ${e.to > e.from ? 'up' : 'down'}.`, e.to > e.from ? 'bad' : 'good'); break;
      case 'tired': if (T > tiredAt) { tiredAt = T + 4; toast('Too tired. Eat something, or go to bed.', 'bad'); } break;
      case 'escaped': toast('You lost them.', 'good'); break;
      case 'mixdone': toast('A mix is ready to collect.', 'good', { pic: ic('barrel', 1) }); break;
      case 'quest': { const q = QUESTS.find((k) => k.id === e.id); if (e.done && q) toast(`Done: ${q.title}`, 'good', { pic: uic('tick', 1) }); else { $.goal.classList.remove('pulse'); void $.goal.offsetWidth; $.goal.classList.add('pulse'); } break; }
      case 'message': { const m = g.s.messages.find((k) => k.id === e.id); if (m) text4(g, m); break; }
    }
  }
  return { el, toasts, update, event, toast };
}
