// Everything drawn over the game: the HUD, the menus and the touch controls. It shows the state and calls the rules in game.js.
import { rankOf } from '../core.js';
import { textures } from './skin.js';
import { styles } from './style.js';
import { h, uic } from './dom.js';
import { createHud } from './hud.js';
import { createTouch } from './touch.js';
import { BIG } from './big.js';
import { PEOPLE_PANELS } from './meet.js';
import { SHOP_PANELS } from './shops.js';
import { WORK_PANELS } from './work.js';
import { PHONE_PANELS } from './phone.js';

const PANELS = { ...BIG, ...PEOPLE_PANELS, ...SHOP_PANELS, ...WORK_PANELS, ...PHONE_PANELS };
const FOCUS = 'button:not(:disabled),input:not(:disabled)';
let bound = {};
export function createUI(game, root = document.getElementById('ui'), opts) { bound = { game, root }; return opts ? initUI(opts) : { initUI }; }

export function initUI(opts) {
  const game = opts.game ?? bound.game, root = opts.root ?? bound.root ?? document.getElementById('ui');
  const settings = opts.settings ?? {}; for (const [k, v] of Object.entries({ music: 0.6, sound: 0.8, shake: true, flash: true, textSize: 1 })) settings[k] ??= v;
  document.head.append(h('style', null, styles(textures())));
  root.replaceChildren();
  const stack = [], waiting = [];
  let titleEl = null, lastRender = 0, shut = false;
  const shade = h('div.shade'), layer = h('div', { class: 'layer' }), g = () => opts.getGame();

  const ui = {
    game, opts, settings, g, touch: { ax: 0, ay: 0, act: false, sneak: false },
    open, close, closeAll, isOpen: () => !!(stack.length || titleEl || shut), showTitle, update, event,
    later(name, data) { waiting.push([name, data]); },
    applySettings(quiet) { root.style.setProperty('--ts', settings.textSize); root.classList.toggle('flash', !!settings.flash && !matchMedia('(prefers-reduced-motion:reduce)').matches); if (!quiet) opts.onSettings?.(settings); },
    hideTitle() { titleEl?.remove(); titleEl = null; hud.el.hidden = false; },
    // Go dark, do something, and come back. Used for bedtime.
    async fade(fn) { shut = true; shade.classList.add('on'); await new Promise((r) => setTimeout(r, 560)); try { await fn(); } finally { shut = false; shade.classList.remove('on'); flush(); } },
  };
  const hud = createHud(ui), touch = createTouch(ui);
  ui.hud = hud; ui.toast = hud.toast;
  root.append(hud.el, touch.el, layer, shade, hud.toasts);

  // ---- The pile of open panels. Only the top one is on screen.
  function open(name, data = {}) {
    if (!PANELS[name]) { console.warn('No panel called', name); return; }
    if (stack.at(-1)?.name === name) stack.pop().el.remove();
    const it = { name, data, st: {}, el: h('div.ov') }; touch.release();
    it.ctx = { g: g(), game, ui, data, st: it.st, redraw: () => render(it), close, go(n, d) { drop(it); open(n, d); }, push: open };
    it.el.addEventListener('pointerdown', (e) => { if (e.target === it.el && !it.view.modal) close(); });
    stack.push(it); render(it, true); lastRender = performance.now();
  }
  const drop = (it) => { const i = stack.indexOf(it); if (i >= 0) stack.splice(i, 1); it.el.remove(); it.view?.onclose?.(); };
  function close() { const it = stack.at(-1); if (!it) return; drop(it); if (stack.length) render(stack.at(-1)); else { flush(); document.activeElement?.blur?.(); } }
  function closeAll() { while (stack.length) drop(stack.at(-1)); }
  function flush() { if (!stack.length && !titleEl && !shut && waiting.length && !g()?.s.chase.on) open(...waiting.shift()); }

  // Builds a panel, keeping the scroll position and whatever had focus.
  function render(it, fresh) {
    it.ctx.g = g(); const was = document.activeElement?.closest?.('.ov') === it.el ? document.activeElement.dataset.k : null, scroll = [...it.el.querySelectorAll('[data-scroll]')].map((e) => e.scrollTop);
    const v = (it.view = PANELS[it.name](it.ctx)); if (!v) { drop(it); return; }
    it.el.className = 'ov ' + (v.over ?? '');
    const closeBtn = !v.modal && h('button.btn.sq.x', { onclick: close, 'aria-label': 'Close', k: 'close' }, uic('cross', 1));
    const p = h('section.panel', { class: `skin-${v.skin ?? 'paper'} ${v.cls ?? ''}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': v.title, style: v.w ? `--w:${v.w}px` : null }, v.whole ? v.whole(closeBtn) : [
      v.awning && h('div.awning', { class: 'awn-' + v.awning }),
      v.head !== false && h('header.head', null, v.icon, h('div.t', null, v.heading ?? h('h2', null, v.title), v.sub), closeBtn),
      h('div.body', { 'data-scroll': '', class: v.bodyCls }, v.body), v.foot && h('footer.foot', null, v.foot)]);
    if (!fresh) p.style.animation = 'none';
    it.el.replaceChildren(...[v.behind].flat().filter(Boolean), p); if (it.el.parentNode !== layer) layer.append(it.el);
    for (const o of stack) o.el.hidden = o !== it;
    [...it.el.querySelectorAll('[data-scroll]')].forEach((e, i) => { e.scrollTop = scroll[i] ?? 0; });
    const to = (was && [...it.el.querySelectorAll('[data-k]')].find((e) => e.dataset.k === was && !e.disabled)) || (fresh || was ? it.el.querySelector('[data-first]') ?? it.el.querySelector('.btn.primary:not(:disabled)') ?? it.el.querySelector(FOCUS) : null);
    to?.focus({ preventScroll: true }); v.after?.(it.el);
  }

  // ---- Keys. Menus get first refusal of everything while one is open.
  const move = (dx, dy) => {
    const host = stack.at(-1)?.el ?? titleEl, all = [...host.querySelectorAll(FOCUS)].filter((e) => e.offsetParent), cur = document.activeElement;
    if (!all.includes(cur)) { all[0]?.focus(); return; }
    const c = cur.getBoundingClientRect(), cx = c.x + c.width / 2, cy = c.y + c.height / 2; let best = null, bd = 1e9;
    for (const e of all) if (e !== cur) {
      const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, along = dx ? (x - cx) * dx : (y - cy) * dy;
      const gap = dx ? Math.max(0, r.y - c.bottom, c.y - r.bottom) : Math.max(0, r.x - c.right, c.x - r.right);
      if (along < 3 || (dx && gap > 0)) continue; const d = along + gap * 2.5 + (dx ? Math.abs(y - cy) : Math.abs(x - cx)) * 0.15; if (d < bd) { bd = d; best = e; }
    }
    best?.focus(); best?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };
  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); }, host = stack.at(-1)?.el ?? titleEl, view = stack.at(-1)?.view;
    if (shut) { eat(); return; }
    if (!host) {
      const to = { Escape: ['pause'], KeyB: ['bag'], KeyI: ['bag'], Tab: ['bag'], KeyP: ['phone'], KeyM: ['phone', { page: 'map' }], KeyJ: ['phone', { page: 'goals' }] }[e.code];
      if (to) { eat(); if (!e.repeat) open(...to); } return;
    }
    const el = document.activeElement, typing = el?.matches?.('input.name'), sliding = el?.matches?.('input.slide');
    if (e.code === 'Escape') { eat(); if (view && !view.modal && !e.repeat) close(); return; }
    if (typing && e.code !== 'Enter') { e.stopImmediatePropagation(); return; }
    if (e.code === 'Tab') { e.stopImmediatePropagation(); const all = [...host.querySelectorAll(FOCUS)].filter((n) => n.offsetParent), i = all.indexOf(el), n = i + (e.shiftKey ? -1 : 1); if (i < 0 || n < 0 || n >= all.length) { e.preventDefault(); all.at(e.shiftKey ? -1 : 0)?.focus(); } return; }
    if (e.code === 'Enter' || e.code === 'KeyE' || e.code === 'Space') {
      eat(); if (e.repeat || performance.now() - lastRender < 160) return; // the same press that opened it shouldn't answer it
      (host.contains(el) && el.matches('button') ? el : host.querySelector('.btn.primary:not(:disabled)'))?.click(); return;
    }
    if (/^Digit[1-8]$/.test(e.code) && view?.slot) { eat(); view.slot(+e.code[5] - 1); return; }
    if (e.code === { bag: 'KeyB', phone: 'KeyP' }[stack.at(-1)?.name] && !e.repeat) { eat(); close(); return; }
    const a = ARROWS[e.code]; if (a) { if (sliding && a[0]) { if (e.code.startsWith('Key')) { eat(); el.set(+el.value + a[0] * +el.step); } else e.stopImmediatePropagation(); return; } eat(); move(...a); return; }
    e.stopImmediatePropagation();
  }, true);

  // ---- What the game tells us
  function event(e, G = g()) {
    hud.event(e, G);
    switch (e.t) {
      case 'open': { const { t, panel, ...data } = e; open(panel, data); break; }
      case 'rank': ui.later('rank', { rank: e.rank ?? rankOf(G) }); break;
      case 'quest': if (e.done && e.id === 'mayor') ui.later('ending'); break;
      case 'discover': if (stack.length) open('discover', e); else ui.later('discover', e); break;
      case 'caught': if (e.guilty === false) hud.toast(e.text, 'good'); else ui.later('caught', e); break;
      case 'message': { const m = G.s.messages.find((q) => q.id === e.id), o = m?.order && G.s.orders.find((q) => q.id === m.order); if (o?.want) { const t = ((G.s.ui ??= {}).told ??= {}), l = (t[o.who] ??= []); if (!l.includes(o.want)) l.push(o.want); } break; } // asking for something gives a taste away
      case 'morning': ui.later('morning', e); break;
    }
  }
  function update(G, dt) { hud.update(G, dt, !!titleEl); touch.update(G, !!(stack.length || titleEl || shut)); titleEl?.tick(dt); if (waiting.length) flush(); }

  function showTitle() { closeAll(); waiting.length = 0; titleEl?.remove(); titleEl = BIG.titleScreen(ui); hud.el.hidden = true; layer.append(titleEl); titleEl.querySelector('.btn')?.focus({ preventScroll: true }); }
  ui.applySettings(true);
  return ui;
}
