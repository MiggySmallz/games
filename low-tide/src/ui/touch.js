// Thumb controls, shown only once someone actually touches the screen.
// Left: a stick that appears wherever your thumb lands. Right: do the thing, and sneak.
import { h, cls, text } from './dom.js';
export function createTouch(ui) {
  const t = ui.touch, R = 48, knob = h('i'), stick = h('div.stick.idle', null, knob), zone = h('div.stickzone', null, stick);
  const act = h('button.pad', { 'aria-label': 'Do it', tabindex: '-1', onpointerdown: (e) => { e.preventDefault(); t.act = true; } }, 'Act');
  const sneak = h('button.pad.sneak', { tabindex: '-1', 'aria-pressed': 'false', onpointerdown: (e) => { e.preventDefault(); t.sneak = !t.sneak; cls(sneak, 'on', t.sneak); sneak.setAttribute('aria-pressed', t.sneak); } }, 'Sneak');
  const el = h('div.touchui', { hidden: true }, zone, h('div.pads', null, sneak, act));
  for (const b of [act, sneak]) b.style.pointerEvents = 'auto';
  let id = null, ox = 0, oy = 0, using = matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches;
  const rest = () => { const r = zone.getBoundingClientRect(); stick.style.left = Math.min(96, r.width / 2) + 'px'; stick.style.top = r.height - 84 + 'px'; };
  const release = () => { id = null; t.ax = t.ay = 0; t.act = false; knob.style.transform = ''; stick.classList.remove('on'); rest(); };
  zone.addEventListener('pointerdown', (e) => { if (id != null) return; e.preventDefault(); id = e.pointerId; try { zone.setPointerCapture(id); } catch {} const r = zone.getBoundingClientRect(); ox = e.clientX; oy = e.clientY; stick.style.left = ox - r.left + 'px'; stick.style.top = oy - r.top + 'px'; stick.classList.add('on'); });
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return; let dx = e.clientX - ox, dy = e.clientY - oy; const d = Math.hypot(dx, dy), k = d > R ? R / d : 1; dx *= k; dy *= k;
    knob.style.transform = `translate(${Math.round(dx)}px,${Math.round(dy)}px)`; const m = Math.min(1, d / R), live = m < 0.18 ? 0 : Math.max(0.45, m); t.ax = live ? (dx / Math.hypot(dx, dy)) * live : 0; t.ay = live ? (dy / Math.hypot(dx, dy)) * live : 0;
  });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(n, (e) => { if (e.pointerId === id) release(); });
  addEventListener('pointerdown', (e) => { using = e.pointerType === 'touch'; }, true);
  addEventListener('resize', () => rest());
  let shown = null;
  return {
    el, release,
    update(g, busy) {
      const on = using && !busy; if (shown !== on) { shown = on; el.hidden = !on; if (on) rest(); else release(); }
      if (!using && t.sneak) { t.sneak = false; cls(sneak, 'on', false); }
      cls(document.getElementById('ui'), 'touch', using);
      if (on && g) { const hint = g.rt.hint?.text; text(act, hint ?? 'Act'); cls(act, 'dull', !hint); }
    },
  };
}
