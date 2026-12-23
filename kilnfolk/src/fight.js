// The battle screen: shows what the rules in sim/battle.js say happened.
import { Battle } from './sim/battle.js';
import { CARDS, TYPES, matchup } from './data/cards.js';
import { SPECIES } from './data/species.js';
import { ITEMS, perks, slipHeal } from './sim/world.js';
import { portrait, foot } from './art/creatures.js';
import { h, btn, pic, pill, bar, root, describe, layers } from './ui.js';
import { sfx } from './audio.js';
import { tone } from './art/pot.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms)), MARKS = { scorch: ['Scorch', '#a8351a'], chip: ['Chip', '#6b5b4c'], damp: ['Damp', '#24609c'], hone: ['Hone', '#7a5a10'] };
export class Fight {
  constructor({ s, foes, kind, name, theme, cfg }) {
    this.s = s; this.b = new Battle({ team: s.team, foes, kind, perks: perks(s) }); this.name = name; this.theme = theme; this.cfg = cfg; this.busy = true; this.shake = 0; this.bits = []; this.tile = null;
    const snap = (side) => ({ hp: this.b[side].list.map((u) => u.hp), front: this.b[side].front, guard: 0 }); this.v = { us: snap('us'), them: snap('them') };
    this.a = { us: { x: -1, hit: 0, gone: 0, hop: 0 }, them: { x: 1, hit: 0, gone: 0, hop: 0 } };
    this.el = h('div', { id: 'fight' }); this.done = new Promise((r) => { this.finish = r; }); foes.forEach((f) => { s.seen[f.sp] = 1; });
    root.append(this.el); this.draw(); this.start();
  }
  async start() { await wait(500); await this.show(this.b.startTurn()); this.busy = false; this.draw(); }
  stat(side) {
    const S = this.b[side], v = this.v[side], u = S.list[v.front], sp = SPECIES[u.mon.sp];
    return h('div', { id: side === 'us' ? 'us' : 'them', class: 'panel stat' }, h('div', { class: 'line' }, h('span', { class: 'name' }, sp.n), h('span', { class: 'num' }, `Lv ${u.mon.lv}`)), bar(v.hp[v.front] / u.max), h('div', { class: 'line num' }, h('span', {}, `${v.hp[v.front]} / ${u.max}`), pill(sp.t)), h('div', { class: 'marks' }, v.guard > 0 && h('b', { style: 'background:#2f5f9c' }, `Guard ${v.guard}`), Object.keys(MARKS).map((k) => u[k] > 0 && h('b', { style: `background:${MARKS[k][1]}` }, `${MARKS[k][0]} ${u[k]}`))), S.list.length > 1 && h('div', { class: 'left', 'aria-label': `${v.hp.filter((q) => q > 0).length} left` }, v.hp.map((q) => h('i', { class: q > 0 ? '' : 'x' }))));
  }
  draw() {
    const b = this.b, s = this.s, on = !this.busy && !b.over, kids = [this.stat('them'), this.stat('us')];
    if (!b.over && b.intents.length && !this.hidePlan) { let dmg = 0; const t = []; for (const c of b.intents) { if (c.hit) dmg += b.blow(c, b.foe, b.me, true) * (c.times || 1); t.push(c.n); } kids.push(h('div', { id: 'plan' }, dmg ? `Will hit for ${dmg}` : 'Bracing', h('small', {}, t.join(', then ')))); }
    const heat = h('div', { id: 'heat', role: 'img', 'aria-label': `${b.heat} heat` }, Array.from({ length: Math.max(3, b.heat) }, (_, i) => h('i', { class: i < b.heat ? 'on' : '' })), ` ${b.heat} heat`);
    const acts = [heat, btn('End turn', () => this.end(), { class: 'main', disabled: !on })];
    if (b.kind === 'wild' || b.kind === 'legend') for (const k of ['tile', 'glazed']) if (s.items[k] || k === 'tile') acts.push(btn(`${ITEMS[k].n} ×${s.items[k]} (${Math.round(b.odds(ITEMS[k].mul) * 100)}%)`, () => this.press(k), { disabled: !on || !s.items[k] || !b.canPress(), title: 'Costs 1 heat. One try each turn.' }));
    acts.push(btn(`Slip ×${s.items.slip}`, () => this.slip(), { disabled: !on || !s.items.slip || b.me.hp >= b.me.max })); if (b.kind === 'wild') acts.push(btn('Run', () => { if (b.flee()) this.end2(); }, { disabled: !on }));
    const hand = h('div', { id: 'hand' }, b.hand.map((c, i) => this.card(c, i, on))); kids.push(h('div', { id: 'deck' }, h('div', { id: 'acts' }, acts), hand));
    this.el.replaceChildren(...kids); this.place();
  }
  card(c, i, on) {
    const b = this.b, card = CARDS[c.c], o = b.us.list[c.o], eff = card.hit ? matchup(card.t, SPECIES[b.foe.mon.sp].t) : 1, lines = describe(c.c, o.mon, card.hit && b.blow(card, o, b.foe));
    return btn([h('div', { class: 'cap' }, card.n), h('div', { class: 'cost' }, String(card.c)), pic(o.mon.sp, 124), h('div', { class: 'txt' }, lines.map((l, k) => h('div', {}, k === 0 && eff > 1 ? h('em', {}, l + ' ▲') : k === 0 && eff < 1 ? h('u', {}, l + ' ▼') : l)))], () => this.play(i), { class: 'card', style: `--c:${TYPES[card.t].ink}`, disabled: !on || !b.canPlay(i), title: `${SPECIES[o.mon.sp].n} plays this`, 'aria-label': `${card.n}, ${card.c} heat, ${lines.join(', ')}, played by ${SPECIES[o.mon.sp].n}` });
  }
  key(k, e) { if (layers.length || this.busy || e.repeat) return; if (/^[1-8]$/.test(k)) this.play(+k - 1); else if (k === 'e') this.end(); }
  async run(ev) { this.busy = true; this.draw(); await this.show(ev); this.sync(); this.busy = false; if (this.b.over) return this.end2(); this.draw(); }
  play(i) { if (this.busy || !this.b.canPlay(i)) { if (!this.busy) sfx('no'); return; } sfx('card'); this.run(this.b.play(i)); }
  end() { if (!this.busy && !this.b.over) this.run(this.b.endTurn()); }
  press(k) { if (this.busy || !this.b.canPress() || !this.s.items[k]) return; this.s.items[k]--; this.glazed = k === 'glazed'; this.run(this.b.press(ITEMS[k].mul)); }
  slip() { if (this.busy || !this.s.items.slip) return; const u = this.b.me; this.s.items.slip--; const ev = []; this.b.mend('us', u, Math.round(u.max * slipHeal(this.s)), ev); this.run(ev); }
  sync() { for (const s of ['us', 'them']) { this.v[s].hp = this.b[s].list.map((u) => u.hp); this.v[s].front = this.b[s].front; this.v[s].guard = this.b[s].guard; } }
  async end2() { this.busy = true; this.draw(); await wait(this.b.over === 'fled' ? 200 : 650); this.b.settle(); this.el.remove(); this.finish(this.b.over); }
  refresh() { const f = this.el; f.querySelector('#them')?.replaceWith(this.stat('them')); f.querySelector('#us')?.replaceWith(this.stat('us')); this.place(); }
  spot(side) { const W = innerWidth, H = this.floor || innerHeight * .7, z = Math.min(H * .56, W * .42, 330); return side === 'us' ? { x: W * (W < 640 ? .27 : .3), y: H * .97, z } : { x: W * (W < 640 ? .72 : .69), y: H * (W < 640 ? .74 : .72), z: z * (this.b.kind === 'legend' ? 1.15 : .92) }; }
  place() { const d = this.el.querySelector('#deck'); if (d) this.floor = innerHeight - d.offsetHeight; const u = this.el.querySelector('#us'); if (u) u.style.bottom = innerHeight - this.floor + 6 + 'px'; const p = this.el.querySelector('#plan'); if (p) { const q = this.spot('them'), w = p.offsetWidth / 2 + 8; p.style.left = Math.max(w, Math.min(innerWidth - w, q.x)) + 'px'; p.style.top = Math.max(innerWidth < 640 ? 168 : 66, q.y - q.z - 4) + 'px'; } }
  pop(side, text, sm, col) { const q = this.spot(side), e = h('div', { class: 'pop' + (sm ? ' sm' : ''), style: `left:${q.x + (Math.random() - .5) * q.z * .4}px;top:${q.y - q.z * (sm ? .3 : .62)}px;${col ? `color:${col}` : ''}` }, text); document.getElementById('float').append(e); setTimeout(() => e.remove(), 950); }
  burst(side, col, n = 12) { if (!this.cfg.motion) n = 4; const q = this.spot(side); for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 90 + Math.random() * 230; this.bits.push({ x: q.x, y: q.y - q.z * .45, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: .7, r: 3 + Math.random() * 6, col, s: Math.random() * 6 }); } }
  async show(ev) {
    for (const e of ev) {
      const a = e.side && this.a[e.side], v = e.side && this.v[e.side];
      if (e.k === 'turn') { v.guard = 0; this.hidePlan = e.side === 'them'; if (this.hidePlan) this.el.querySelector('#plan')?.remove(); this.refresh(); await wait(e.side === 'them' ? 260 : 80); }
      else if (e.k === 'step') { a.gone = 0; a.x = e.side === 'us' ? -.6 : .6; v.front = e.i; v.guard = e.side === 'them' ? 0 : v.guard; this.refresh(); await wait(170); }
      else if (e.k === 'card') { if (e.card.hit) a.hop = 1; if (e.side === 'them') this.pop('them', e.card.n, 1); await wait(e.side === 'them' ? 380 : 90); }
      else if (e.k === 'hit') { v.hp[e.i] = Math.max(0, v.hp[e.i] - e.dmg); v.guard = Math.max(0, v.guard - e.blocked); a.hit = 1; if (e.dmg) { this.pop(e.side, String(e.dmg), 0, e.eff > 1 ? '#ffd04f' : e.burn ? '#ff9a5c' : ''); if (e.eff > 1) this.shake = 1; this.shake = Math.max(this.shake, .5); sfx(e.burn ? 'burn' : e.eff > 1 ? 'big' : 'hit', e.side === 'us' ? -5 : 0); this.burst(e.side, TYPES[e.t].col); } else { this.pop(e.side, 'Blocked', 1); sfx('block'); } this.refresh(); await wait(190); }
      else if (e.k === 'guard') { v.guard += e.v; sfx('guard'); this.pop(e.side, `+${e.v} guard`, 1, '#a9d3ff'); this.refresh(); await wait(200); }
      else if (e.k === 'heal') { if (e.v > 0) { v.hp[e.i] += e.v; sfx('heal'); this.pop(e.side, `+${e.v}`, 0, '#a5e89a'); this.refresh(); await wait(220); } }
      else if (e.k === 'status') { sfx('status'); this.pop(e.side, `${MARKS[e.s][0]} ${e.v}`, 1); this.refresh(); await wait(170); }
      else if (e.k === 'faint') { sfx('faint'); a.gone = .01; this.burst(e.side, '#c9a58a', 26); await wait(600); }
      else if (e.k === 'heat') { this.pop('us', `+${e.v} heat`, 1, '#fbd65c'); await wait(80); }
      else if (e.k === 'tired') { this.pop('us', 'Everyone is tiring', 1); this.pop('them', 'Everyone is tiring', 1); await wait(500); }
      else if (e.k === 'press') { sfx('press'); this.tile = { t: 0, ok: e.ok }; await wait(1350); if (e.ok) { sfx('caught'); this.pop('them', 'Kept!', 0, '#ffd04f'); await wait(700); } else { sfx('crack'); this.burst('them', '#f0f2ec', 24); this.tile = null; this.pop('them', 'It broke free', 1); await wait(350); } }
      else if (e.k === 'over' && e.how === 'won') sfx('win');
    }
  }
  render(x, W, H, dt, time) {
    const t = this.theme, F = this.floor || H * .7; const g = x.createLinearGradient(0, 0, 0, F * .62); g.addColorStop(0, t.dark ? '#23264d' : tone(t.ground[1], .1)); g.addColorStop(1, t.dark ? '#474b7a' : tone(t.ground[1], .62)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    this.shake = Math.max(0, this.shake - dt * 4); x.save(); if (this.cfg.motion && this.shake) x.translate((Math.random() - .5) * 16 * this.shake, (Math.random() - .5) * 12 * this.shake);
    // A tiled floor running away from you.
    const y0 = F * .46; x.fillStyle = t.dark ? '#33366a' : tone(t.ground[1], -.2); x.fillRect(-20, y0, W + 40, H);
    let y = y0, rh = 9; for (let r = 0; y < H; r++) { const n = 11, z0 = (y - y0 + 40) / 40, z1 = (y + rh - y0 + 40) / 40; for (let i = -n; i < n; i++) { const k = W * .075, X = (q, z) => W / 2 + q * k * (.55 + z * .32); x.fillStyle = (i + r) % 2 ? t.ground[0] : (i * 7 + r * 3) % 5 === 0 ? t.path[0] : t.ground[2]; x.beginPath(); x.moveTo(X(i, z0) + 1, y + 1); x.lineTo(X(i + 1, z0) - 1, y + 1); x.lineTo(X(i + 1, z1) - 1, y + rh - 1); x.lineTo(X(i, z1) + 1, y + rh - 1); x.fill(); } y += rh; rh *= 1.24; }
    for (const side of ['them', 'us']) {
      const a = this.a[side], q = this.spot(side), v = this.v[side], u = this.b[side].list[v.front], ease = 1 - Math.exp(-dt * 9); a.x += (0 - a.x) * ease; a.hit = Math.max(0, a.hit - dt * 4.5); a.hop = Math.max(0, a.hop - dt * 4); if (a.gone) a.gone = Math.min(1, a.gone + dt * 2.2);
      if (a.gone >= 1 || (side === 'them' && this.b.over === 'caught' && this.tile?.t > .5)) continue; const dir = side === 'us' ? 1 : -1, hop = Math.sin(a.hop * Math.PI), breathe = this.cfg.motion ? Math.sin(time * 2.4 + (side === 'us' ? 0 : 2)) * .014 : 0, X = q.x + a.x * W * .6 + dir * hop * q.z * .28 - dir * Math.sin(a.hit * Math.PI) * q.z * .1, sink = this.tile && side === 'them' ? Math.max(0, 1 - Math.max(0, this.tile.t - .3) * 4) : 1;
      x.fillStyle = 'rgba(20,18,50,.25)'; x.beginPath(); x.ellipse(X, q.y - q.z * .03, q.z * .38 * sink, q.z * .07 * sink, 0, 0, 7); x.fill(); x.save(); x.translate(X, q.y - hop * q.z * .1 + a.gone * q.z * .1); x.scale(-dir * sink * (1 - breathe), sink * (1 + breathe) * (1 - a.gone * .75)); x.globalAlpha = 1 - a.gone * .7; x.drawImage(portrait(u.mon.sp, 480), -q.z / 2, -q.z * foot(u.mon.sp), q.z, q.z); if (a.hit > .55) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = .4; x.drawImage(portrait(u.mon.sp, 480), -q.z / 2, -q.z * foot(u.mon.sp), q.z, q.z); } x.restore();
    }
    if (this.tile) { const p = this.tile, q = this.spot('them'), f = this.spot('us'); p.t += dt; const k = Math.min(1, p.t / .35), z = q.z * .3, X = f.x + (q.x - f.x) * k, Y = (f.y - f.z * .5) + (q.y - z - f.y + f.z * .5) * k - Math.sin(k * Math.PI) * H * .16, wob = p.t > .55 ? Math.sin(p.t * 17) * .16 * (p.t < 1.3) : 0; x.save(); x.translate(X, Y + z * .5); x.rotate(k < 1 ? k * 6.28 : wob); x.fillStyle = this.glazed ? '#24479b' : '#f0f2ec'; x.strokeStyle = this.glazed ? '#e2a72e' : '#24479b'; x.lineWidth = 4; x.beginPath(); x.roundRect(-z / 2, -z / 2, z, z, 7); x.fill(); x.stroke(); if (p.t > .5) x.drawImage(portrait(this.b.foe.mon.sp, 200), -z * .42, -z * .42, z * .84, z * .84); x.restore(); }
    for (const p of this.bits) { p.t -= dt; p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.save(); x.translate(p.x, p.y); x.rotate(p.s + p.t * 6); x.globalAlpha = Math.max(0, Math.min(1, p.t * 2.4)); x.fillStyle = p.col; x.fillRect(-p.r, -p.r * .7, p.r * 2, p.r * 1.4); x.restore(); } this.bits = this.bits.filter((p) => p.t > 0); x.restore();
  }
}
