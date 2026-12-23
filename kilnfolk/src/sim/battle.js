// The battle rules. Knows nothing about the screen: every action returns a list of events to show.
import { CARDS, matchup } from '../data/cards.js';
import { SPECIES } from '../data/species.js';
import { maxHp, scale } from './mon.js';

const wrap = (mon, mul = 1) => { const max = Math.round(maxHp(mon) * mul); return { mon, max, hp: mul === 1 ? Math.min(mon.hp, max) : max, scorch: 0, scorchPow: 1, chip: 0, damp: 0, hone: 0 }; };
const KIND = { wild: { hp: 1, dmg: .9, budget: 1 }, duel: { hp: 1, dmg: 1.05, budget: 2 }, master: { hp: 1.3, dmg: 1.2, budget: 2 }, legend: { hp: 2, dmg: 1.05, budget: 3 } };
export const TIRED = 12; // from this turn on, guard and healing are halved, so no fight lasts for ever

export class Battle {
  constructor({ team, foes, kind = 'wild', perks = {}, rng = Math.random }) {
    this.kind = kind; this.k = KIND[kind]; this.rng = rng; this.perks = perks;
    this.us = { list: team.map((m) => wrap(m)), front: 0, guard: 0 };
    this.them = { list: foes.map((m) => wrap(m, this.k.hp)), front: 0, guard: 0 };
    this.us.front = this.us.list.findIndex((u) => u.hp > 0);
    this.draw = []; this.hand = []; this.pile = []; this.turn = 0; this.heat = 0; this.over = null; this.intents = []; this.pressed = false;
    this.us.list.forEach((u, i) => { if (u.hp > 0) for (const c of u.mon.deck) this.draw.push({ c, o: i }); });
    this.shuffle(this.draw);
  }
  get fresh() { return this.turn >= TIRED + 10 ? .15 : this.turn >= TIRED ? .5 : 1; }
  get me() { return this.us.list[this.us.front]; }
  get foe() { return this.them.list[this.them.front]; }
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } }
  drawCards(n, ev) {
    let got = 0;
    for (let i = 0; i < n && this.hand.length < 8; i++) {
      if (!this.draw.length) { if (!this.pile.length) break; this.draw = this.pile; this.pile = []; this.shuffle(this.draw); }
      this.hand.push(this.draw.pop()); got++;
    }
    if (got) ev.push({ k: 'draw', n: got });
  }
  startTurn() {
    const ev = []; if (this.over) return ev;
    this.turn++; this.us.guard = 0; this.pressed = false;
    this.heat = 3 + (this.perks.heat && this.turn === 1 ? 1 : 0);
    ev.push({ k: 'turn', side: 'us' }); if (this.turn === TIRED) ev.push({ k: 'tired' });
    this.drawCards(5 + (this.perks.draw ? 1 : 0) - this.hand.length, ev);
    this.plan(); return ev;
  }
  plan() {
    const f = this.foe, usable = f.mon.deck.map((id) => CARDS[id]).filter((c) => c.hit || c.guard || c.heal || c.hone), out = [];
    let left = this.k.budget + (this.kind === 'wild' && f.mon.lv > 6 && this.rng() < .45 ? 1 : 0);
    if (this.kind === 'legend' && this.turn % 3 === 1) left = 2;
    for (let guard = 0; left > 0 && out.length < 2 && guard < 20; guard++) {
      const opts = usable.filter((c) => Math.max(1, c.c) <= left && !out.includes(c) && !(c.heal && !c.hit && !c.guard && f.hp > f.max * .7));
      if (!opts.length) break;
      const w = opts.map((c) => (c.hit ? 3 : 1.2) * (out.length && !out[0].hit && !c.hit ? .1 : 1) * (c.c >= 2 ? 1.4 : 1));
      let r = this.rng() * w.reduce((a, b) => a + b, 0), i = 0; while ((r -= w[i]) > 0 && i < w.length - 1) i++;
      out.push(opts[i]); left -= Math.max(1, opts[i].c);
    }
    if (!out.length) out.push(CARDS.bump);
    this.intents = out;
  }
  // One blow from a to d, before guard. Used for the numbers on cards too.
  blow(card, a, d, foe) {
    let v = card.hit * SPECIES[a.mon.sp].atk * scale(a.mon.lv) * matchup(card.t, SPECIES[d.mon.sp].t);
    v *= 1 + .12 * a.hone; if (a.damp) v *= .7; if (d.chip) v *= 1.4; if (foe) v *= this.k.dmg;
    if (card.t === SPECIES[a.mon.sp].t) v *= 1.1;
    return Math.max(1, Math.round(v));
  }
  amount(v, a) { return Math.round(v * scale(a.mon.lv)); }
  hurt(side, target, dmg, ev, extra = {}) {
    const S = this[side], blocked = extra.pierce ? 0 : Math.min(S.guard, dmg); S.guard -= blocked; const d = dmg - blocked;
    target.hp = Math.max(0, target.hp - d); ev.push({ k: 'hit', side, i: S.list.indexOf(target), dmg: d, blocked, ...extra }); return d;
  }
  apply(card, side, ev) {
    const other = side === 'us' ? 'them' : 'us', S = this[side], O = this[other], a = S.list[S.front], d = O.list[O.front], foe = side === 'them';
    const m = foe ? this.k.dmg : 1, soft = m * this.fresh;
    if (card.guard) { const v = Math.round(this.amount(card.guard, a) * soft); S.guard += v; ev.push({ k: 'guard', side, v }); }
    if (card.hit) {
      let total = 0; const eff = matchup(card.t, SPECIES[d.mon.sp].t);
      for (let i = 0; i < (card.times || 1) && d.hp > 0; i++) total += this.hurt(other, d, this.blow(card, a, d, foe), ev, { eff, t: card.t });
      if (card.drain && total) this.mend(side, a, Math.round(total * .5 * this.fresh), ev);
    }
    if (card.heal) this.mend(side, a, Math.round(this.amount(card.heal, a) * soft), ev);
    if (d.hp > 0) for (const s of ['scorch', 'chip', 'damp']) if (card[s]) { d[s] += card[s]; if (s === 'scorch') d.scorchPow = scale(a.mon.lv) * m; ev.push({ k: 'status', side: other, s, v: card[s] }); }
    if (card.hone) { a.hone += card.hone; ev.push({ k: 'status', side, s: 'hone', v: card.hone }); }
    if (!foe) { if (card.heat) { this.heat += card.heat; ev.push({ k: 'heat', v: card.heat }); } if (card.draw) this.drawCards(card.draw, ev); }
  }
  mend(side, u, v, ev) { const got = Math.min(v, u.max - u.hp); u.hp += got; ev.push({ k: 'heal', side, i: this[side].list.indexOf(u), v: got }); }
  canPlay(i) { const h = this.hand[i]; return !!h && !this.over && CARDS[h.c].c <= this.heat; }
  play(i) {
    const ev = []; if (!this.canPlay(i)) return ev;
    const h = this.hand.splice(i, 1)[0], card = CARDS[h.c]; this.heat -= card.c;
    if (h.o !== this.us.front) { this.us.front = h.o; ev.push({ k: 'step', side: 'us', i: h.o }); }
    ev.push({ k: 'card', side: 'us', card }); this.apply(card, 'us', ev); this.pile.push(h);
    this.check(ev); return ev;
  }
  check(ev) {
    const f = this.foe;
    if (f.hp <= 0) {
      ev.push({ k: 'faint', side: 'them', i: this.them.front });
      const n = this.them.list.findIndex((u) => u.hp > 0);
      if (n < 0) { this.over = 'won'; ev.push({ k: 'over', how: 'won' }); }
      else { this.them.front = n; this.them.guard = 0; ev.push({ k: 'step', side: 'them', i: n }); this.plan(); }
    }
    if (this.me.hp <= 0) {
      const dead = this.us.front; ev.push({ k: 'faint', side: 'us', i: dead });
      const keep = (x) => x.o !== dead; this.hand = this.hand.filter(keep); this.draw = this.draw.filter(keep); this.pile = this.pile.filter(keep);
      const n = this.us.list.findIndex((u) => u.hp > 0);
      if (n < 0) { this.over ||= 'lost'; ev.push({ k: 'over', how: this.over }); } else { this.us.front = n; ev.push({ k: 'step', side: 'us', i: n }); }
    }
  }
  burn(side, ev) {
    const u = this[side].list[this[side].front]; if (u.hp <= 0) return;
    if (u.scorch) { this.hurt(side, u, Math.max(1, Math.round(u.scorch * u.scorchPow)), ev, { pierce: 1, t: 'ember', burn: 1 }); }
    for (const x of this[side].list) { if (x.scorch) x.scorch--; if (x.chip) x.chip--; if (x.damp) x.damp--; }
  }
  endTurn() {
    const ev = []; if (this.over) return ev;
    this.burn('us', ev); this.check(ev); if (this.over) return ev;
    this.pile.push(...this.hand); this.hand = []; this.them.guard = 0; ev.push({ k: 'turn', side: 'them' });
    const actor = this.them.front;
    for (const c of this.intents) {
      if (this.over || this.them.front !== actor) break;
      ev.push({ k: 'card', side: 'them', card: c }); this.apply(c, 'them', ev); this.check(ev);
    }
    if (!this.over) { this.burn('them', ev); this.check(ev); }
    if (!this.over) ev.push(...this.startTurn());
    return ev;
  }
  odds(mul) {
    const f = this.foe, hurt = 1 - f.hp / f.max, sick = f.scorch || f.chip || f.damp ? 1.15 : 1;
    return Math.min(.97, SPECIES[f.mon.sp].ease * (.35 + hurt * 1.15) * mul * sick * (this.perks.press ? 1.25 : 1));
  }
  canPress() { return !this.over && !this.pressed && this.heat >= 1 && (this.kind === 'wild' || this.kind === 'legend'); }
  press(mul) {
    const ev = []; if (!this.canPress()) return ev;
    this.heat--; this.pressed = true; const ok = this.rng() < this.odds(mul); ev.push({ k: 'press', ok });
    if (ok) { this.over = 'caught'; ev.push({ k: 'over', how: 'caught' }); } return ev;
  }
  useSlip(i = this.us.front) { const ev = [], u = this.us.list[i]; if (this.over || u.hp <= 0 || u.hp >= u.max) return ev; this.mend('us', u, Math.round(u.max * .5), ev); return ev; }
  flee() { if (this.kind !== 'wild') return false; this.over = 'fled'; return true; }
  // Write the damage back to the real creatures.
  settle() { for (const u of this.us.list) u.mon.hp = u.hp; if (this.over === 'caught') { const f = this.foe; f.mon.hp = Math.max(1, Math.round(f.hp / f.max * maxHp(f.mon))); } }
  xp() { const m = { wild: 9, duel: 13, master: 18, legend: 26 }[this.kind]; return this.them.list.reduce((s, u) => s + m * u.mon.lv, 0); }
}
