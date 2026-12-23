// Everything is synthesised: wind, sea, iron, wood and the music.

// Eight slow chords in F major / D minor, as midi notes: [bass, ...pad voices]
const CHORDS = [
  [38, 57, 60, 64, 65], [34, 53, 57, 62, 65], [41, 57, 60, 67, 69], [36, 55, 60, 62, 67],
  [43, 58, 62, 65, 69], [34, 57, 60, 62, 65], [45, 53, 60, 65, 67], [36, 55, 58, 62, 65],
];
// the coast is brighter: G major, still slow
const CHORDS2 = [
  [43, 59, 62, 66, 69], [40, 55, 59, 62, 66], [36, 55, 59, 64, 67], [38, 57, 62, 64, 66],
  [47, 59, 62, 66, 67], [40, 59, 62, 64, 67], [45, 57, 60, 64, 67], [38, 57, 60, 62, 66],
];
// the ice is sparse: A minor, wide open fifths
const CHORDS3 = [
  [33, 57, 64, 71, 72], [41, 57, 60, 64, 72], [36, 55, 64, 67, 71], [38, 57, 62, 65, 72],
  [33, 52, 60, 64, 71], [41, 53, 60, 67, 69], [40, 55, 59, 64, 67], [40, 56, 59, 62, 68],
];
const BAR = 9.6; // seconds per chord
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
export class Audio {
  constructor() { this.ctx = null; this.vol = 0.8; this.mus = 0.7; this.amb = 1; this.tune = 1; this.bar = 0; this.nextBar = 0; this.h = 0; this.lastHit = 0; }
  start(ctx) {
    if (this.ctx) { this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = (this.ctx = ctx || new AC());
    const limit = c.createDynamicsCompressor(); limit.threshold.value = -9; limit.ratio.value = 8; limit.connect(c.destination);
    this.master = c.createGain(); this.master.gain.value = this.vol; this.master.connect(limit);
    const len = c.sampleRate * 4, nb = (this.noise = c.createBuffer(1, len, c.sampleRate)), d = nb.getChannelData(0);
    let b = 0; for (let i = 0; i < len; i++) { b = b * 0.97 + (Math.random() * 2 - 1) * 0.12; d[i] = b; }
    for (let i = 0; i < 4000; i++) d[i] = d[i] * (i / 4000) + d[len - 4000 + i] * (1 - i / 4000);
    const ir = c.createBuffer(2, c.sampleRate * 4, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const q = ir.getChannelData(ch); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3); }
    this.verb = c.createConvolver(); this.verb.buffer = ir; const vg = c.createGain(); vg.gain.value = 0.5; this.verb.connect(vg).connect(this.master);
    this.ambient = c.createGain(); this.ambient.gain.value = this.amb; this.ambient.connect(this.master); // wind, sea, rushing air
    this.wind = this.loop('bandpass', 420, 0.7, this.ambient); this.sea = this.loop('lowpass', 520, 0.3, this.ambient); this.rush = this.loop('highpass', 900, 0.4, this.ambient);
    this.scrape = this.loop('bandpass', 1500, 1.2);
    // music bus: dry + its own long reverb, softened at the top
    this.music = c.createGain(); this.music.gain.value = this.mus; const warm = c.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 3200;
    this.music.connect(warm).connect(this.master); const mv = c.createConvolver(); mv.buffer = ir; const mg = c.createGain(); mg.gain.value = 0.6; warm.connect(mv).connect(mg).connect(this.master);
    this.nextBar = c.currentTime + 1.5;
  }
  loop(type, f, q, out = this.master) {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noise; s.loop = true; s.loopEnd = 3.9;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = c.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(out); s.start(0, Math.random() * 3);
    return { fl, g };
  }
  setAmbient(v) { this.amb = v; if (this.ctx) this.ambient.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1); }
  setMusic(v) { this.mus = v; if (this.ctx) this.music.gain.setTargetAtTime(v, this.ctx.currentTime, 0.1); }
  setVolume(v) { this.vol = v; if (this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); }
  update(t, y, speed, scrape, river = 0) {
    if (!this.ctx) return; const c = this.ctx, n = c.currentTime, set = (p, v, k = 0.25) => p.setTargetAtTime(v, n, k);
    const h = Math.min(1, Math.max(0, y / 80)), gust = 0.6 + 0.4 * Math.sin(t * 0.37) * Math.sin(t * 0.13 + 1);
    set(this.wind.g.gain, (0.1 + 0.45 * h) * gust); set(this.wind.fl.frequency, 300 + 350 * gust + 200 * h);
    set(this.sea.g.gain, river * 0.35 + 0.75 * Math.pow(1 - h, 2.5) * (0.55 + 0.45 * Math.sin(t * 0.75) * Math.sin(t * 0.21)));
    set(this.rush.g.gain, Math.min(0.7, Math.max(0, speed - 7) * 0.05), 0.08); set(this.scrape.g.gain, scrape, 0.03);
    this.h = h; if (this.nextBar < n - 1) this.nextBar = n + 0.1; // the tab was asleep
    if (n > this.nextBar - 1) this.playBar();
  }
  note(f, when, g = 0.12, dur = 4) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + when;
    for (const [m, a] of [[1, 1], [2.001, 0.3], [3.01, 0.08]]) {
      const o = c.createOscillator(), e = c.createGain(); o.frequency.value = f * m;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g * a, t + 0.015); e.gain.exponentialRampToValueAtTime(0.0001, t + dur / m);
      o.connect(e); e.connect(this.verb); e.connect(this.master); o.start(t); o.stop(t + dur + 0.1);
    }
  }
  // one chord: a slow swell of strings underneath, a few soft piano notes on top
  playBar() {
    const t = this.nextBar, ch = (this.tune === 3 ? CHORDS3 : this.tune === 2 ? CHORDS2 : CHORDS)[this.bar % 8], round = (this.bar / 8) | 0; this.bar++; this.nextBar += BAR;
    this.pad(hz(ch[0]), t, 0.085, 420); ch.slice(1).forEach((m, i) => this.pad(hz(m), t + i * 0.25, 0.03, 900 + this.h * 500));
    // the piano rests for the first bars, then plays rising broken chords with gaps
    if (this.bar < 3) return; const v = ch.slice(1), beat = BAR / 8;
    const shapes = [[0, 1, 2, 3, null, 2, null, null], [1, null, 3, 2, null, null, 1, null], [0, 2, null, 3, null, 1, null, null], [3, null, 2, null, 1, null, null, null]];
    const s = shapes[(this.bar + round) % 4];
    s.forEach((q, i) => { if (q !== null) this.piano(hz(v[q] + (i === 3 && this.bar % 2 ? 12 : 0)), t + i * beat + Math.random() * 0.03, i === 0 ? 0.085 : 0.062); });
  }
  pad(f, t, g, cut) {
    const c = this.ctx, e = c.createGain(), fl = c.createBiquadFilter(), end = t + BAR + 3.5; fl.type = 'lowpass'; fl.frequency.value = cut; fl.Q.value = 0.2;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + 3.6); e.gain.setValueAtTime(g, t + BAR - 1.5); e.gain.linearRampToValueAtTime(0, end);
    for (const d of [-4, 4]) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = d; o.connect(fl); o.start(t); o.stop(end + 0.05); }
    fl.connect(e).connect(this.music);
  }
  piano(f, t, g) {
    const c = this.ctx;
    for (const [m, a, d] of [[1, 1, 4.5], [2, 0.22, 2.6], [3, 0.06, 1.4]]) {
      const o = c.createOscillator(), e = c.createGain(); o.frequency.value = f * m;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g * a, t + 0.025); e.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(e).connect(this.music); o.start(t); o.stop(t + d + 0.05);
    }
  }
  lantern() { [0, 7, 12, 15].forEach((s, i) => this.note(220 * 2 ** (s / 12), i * 0.28, 0.08, 5)); }
  finale() { [0, 7, 12, 16, 19, 24].forEach((s, i) => this.note(146.8 * 2 ** (s / 12), i * 0.55, 0.12, 9)); }
  // the ship's bell: a struck note with a bell's uneven overtones, over and over, slower each time
  toll() {
    if (!this.ctx) return; const c = this.ctx; let at = 0.15;
    for (let i = 0; i < 7; i++) {
      const t = c.currentTime + at, k = i ? 0.8 : 1; at += 2.6 + i * 0.12;
      for (const [m, a, d] of [[0.5, 0.35, 7], [1, 0.5, 6], [1.19, 0.3, 4.5], [1.5, 0.18, 3.5], [2, 0.42, 3], [2.74, 0.16, 1.6], [4.1, 0.08, 0.8]]) {
        const o = c.createOscillator(), e = c.createGain(); o.frequency.value = 466 * m; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a * k * 0.2, t + 0.006); e.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(e); e.connect(this.master); e.connect(this.verb); o.start(t); o.stop(t + d + 0.1);
      }
    }
  }
  hit(kind, v) {
    const c = this.ctx; if (!c || c.currentTime - this.lastHit < 0.07) return; this.lastHit = c.currentTime;
    const t = c.currentTime, k = Math.min(1, v), soft = kind === 'sand' || kind === 'floor'; const iron = /anchor|buoy|nest|gallery|signal|lamppost|davit|block|winch|coaming|paddle/.test(kind), wood = /crate|yard|plank|hull|boat|cabin|table|chair|shelf|porch|sail|thatch|cart|hoist|branch|sleeper|skiff|carriage|^top$|skylight/.test(kind);
    const s = c.createBufferSource(); s.buffer = this.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = wood ? 420 : soft ? 240 : 2100; f.Q.value = wood ? 3 : 1;
    const g = c.createGain(); g.gain.setValueAtTime(k * (wood ? 1.6 : 0.8), t); g.gain.exponentialRampToValueAtTime(0.001, t + (soft ? 0.12 : 0.08)); s.connect(f).connect(g).connect(this.master); s.start(t, Math.random() * 3, 0.2);
    if (soft) return;
    for (const m of wood ? [170, 263] : iron ? [610, 1370, 2210] : [1180, 2630, 3910]) {
      const o = c.createOscillator(), e = c.createGain(); o.frequency.value = m * (0.97 + Math.random() * 0.06); e.gain.setValueAtTime(k * (wood ? 0.09 : 0.02), t); e.gain.exponentialRampToValueAtTime(0.0001, t + (wood ? 0.12 : iron ? 0.9 : 0.25));
      o.connect(e); e.connect(this.master); e.connect(this.verb); o.start(t); o.stop(t + 1);
    }
  }
  splash(v) {
    const c = this.ctx; if (!c) return; const t = c.currentTime, k = Math.min(1, v), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = 'bandpass'; f.Q.value = 0.5; f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(280, t + 0.7);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.5 * k, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 1); s.connect(f).connect(g).connect(this.master); s.start(t, Math.random() * 2, 1.1);
  }
  thud(v) {
    const c = this.ctx; if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(), k = Math.min(1, v);
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.16); g.gain.setValueAtTime(0.5 * k, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28); o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.3);
  }
}
