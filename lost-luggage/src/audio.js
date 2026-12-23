// Every sound is made on the spot. Lounge music in the menus; the same chords as fast drum and bass in a fight.
const mtof = (m) => 440 * 2 ** ((m - 69) / 12), R = (a, b) => a + Math.random() * (b - a);
const CH = [[50, 65, 69, 72, 76], [43, 65, 69, 71, 76], [48, 64, 67, 71, 74], [45, 61, 67, 70, 76]], BOSS = [[38, 62, 65, 69, 74], [39, 63, 67, 70, 74], [38, 62, 65, 69, 72], [45, 61, 64, 67, 70]];
const GAP = { elbow: 0.05, bubble: 0.03, tune: 0.04, hit: 0.035, die: 0.03, coin: 0.035, tick: 0.05, pop: 0.05, boom: 0.05, zap: 0.06, crit: 0.05, dryer: 0.06, needles: 0.07, knock: 0.06, block: 0.05, cat: 0.08, quack: 0.07, spit: 0.08, slip: 0.1, unzip: 0.05 };
export class Audio {
  constructor(o) { this.o = o; this.last = {}; this.mode = 'lounge'; this.heat = 0; this.step = 0; this.live = 0; this.coinN = 0; }
  start() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = (this.c = new C({ latencyHint: 'interactive' }));
    this.out = c.createGain(); const cmp = c.createDynamicsCompressor(); cmp.threshold.value = -15; cmp.ratio.value = 7; cmp.attack.value = 0.003; cmp.release.value = 0.16; this.out.connect(cmp).connect(c.destination);
    this.sfx = c.createGain(); this.mus = c.createGain(); this.duck = c.createGain(); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 16000; this.mus.connect(this.duck).connect(this.lp).connect(this.out); this.sfx.connect(this.out);
    this.rev = c.createConvolver(); const n = c.sampleRate * 1.5, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; } this.rev.buffer = b; const rg = c.createGain(); rg.gain.value = 0.32; this.rev.connect(rg).connect(this.out);
    const nb = (this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const cv = new Float32Array(257); for (let i = 0; i < 257; i++) cv[i] = Math.tanh((i / 128 - 1) * 3.2); this.curve = cv; this.levels(); this.next = c.currentTime + 0.1; setInterval(() => this.tick(), 30);
  }
  levels() { if (!this.c) return; const t = this.c.currentTime; this.out.gain.setTargetAtTime(this.o.vol * 0.9, t, 0.03); this.sfx.gain.setTargetAtTime(this.o.sfx * 0.8, t, 0.03); this.mus.gain.setTargetAtTime(this.o.mus * 1.15, t, 0.05); }
  music(mode) { if (mode !== this.mode) { this.mode = mode; this.step = 0; } }
  // building blocks
  env(g, t, v, a, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  tone(type, f0, f1, d, v, { t = 0, a = 0.003, to = this.sfx, pan = 0, rev = 0, lp = 0, dist = 0, abs } = {}) {
    if (this.live > 90 && to === this.sfx) return; const c = this.c, T = abs ?? c.currentTime + t, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(Math.max(20, f0), T); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), T + d); this.env(g, T, v, a, d); let n = o; if (dist) { const w = c.createWaveShaper(); w.curve = this.curve; n.connect(w); n = w; } if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; n.connect(f); n = f; } n.connect(g); this.end(g, to, pan, rev); o.start(T); o.stop(T + a + d + 0.02); this.live++; o.onended = () => this.live--;
  }
  noise(type, f0, f1, d, v, { t = 0, q = 0.8, a = 0.002, to = this.sfx, pan = 0, rev = 0, abs } = {}) {
    if (this.live > 90 && to === this.sfx) return; const c = this.c, T = abs ?? c.currentTime + t, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nb; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, T); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, T + d); this.env(g, T, v, a, d); s.connect(f).connect(g); this.end(g, to, pan, rev); s.start(T, Math.random() * 1.8); s.stop(T + a + d + 0.02); this.live++; s.onended = () => this.live--;
  }
  end(g, to, pan, rev) { let n = g; if (pan && this.c.createStereoPanner) { const p = this.c.createStereoPanner(); p.pan.value = pan; g.connect(p); n = p; } n.connect(to); if (rev) { const r = this.c.createGain(); r.gain.value = rev; n.connect(r).connect(this.rev); } }
  bells(list, gap, type = 'triangle', v = 0.2, d = 0.4, o = {}) { list.forEach((m, i) => this.tone(type, mtof(m), mtof(m), d, v, { t: i * gap, rev: 0.4, ...o })); }

  s(k, v = 1, pan = 0) {
    const c = this.c; if (!c || c.state !== 'running') return; const t = c.currentTime; if (t - (this.last[k] || -9) < (GAP[k] ?? 0.02)) return; this.last[k] = t; const o = { pan }, r = R(0.92, 1.09), T = (a, b, d, e, f, x) => this.tone(a, b * r, d * r, e, f * v, { ...o, ...x }), N = (a, b, d, e, f, x) => this.noise(a, b * r, d * r, e, f * v, { ...o, ...x });
    switch (k) {
      // your junk
      case 'dryer': N('bandpass', 900, 500, 0.11, 0.13, { q: 0.6, a: 0.02 }); break;
      case 'marbles': T('sine', 1700, 900, 0.06, 0.14); T('sine', 2300, 1500, 0.05, 0.09, { t: 0.02 }); break;
      case 'needles': T('triangle', 2600, 1500, 0.035, 0.09); break;
      case 'ducks': T('square', 640, 820, 0.07, 0.07, { lp: 2400 }); break; case 'quack': T('sawtooth', 520, 330, 0.11, 0.16, { lp: 1500 }); T('square', 500, 300, 0.1, 0.09, { t: 0.012, lp: 1900 }); break;
      case 'bowling': N('lowpass', 260, 120, 0.4, 0.4); T('sine', 130, 60, 0.18, 0.35); break; case 'strike': for (let i = 0; i < 8; i++) N('bandpass', R(900, 2600), 700, 0.09, 0.3, { t: i * 0.028, q: 3 }); this.bells([72, 76, 79, 84], 0.06); break;
      case 'globe': N('highpass', 5200, 1800, 0.55, 0.16, { rev: 0.5 }); this.bells([88, 91, 95], 0.03, 'sine', 0.09, 0.5); break; case 'shatter': N('highpass', 4200, 7000, 0.13, 0.22); T('triangle', 2400, 3300, 0.1, 0.1); break;
      case 'golf': N('bandpass', 420, 2100, 0.15, 0.42, { q: 1.4, a: 0.04 }); T('triangle', 900, 260, 0.08, 0.26, { t: 0.05 }); break;
      case 'zap': T('sawtooth', 1900, 210, 0.09, 0.15); N('highpass', 3000, 5200, 0.08, 0.15); break; case 'adapter': break;
      case 'boomerang': for (let i = 0; i < 3; i++) N('bandpass', 700 + i * 160, 380, 0.06, 0.18, { t: i * 0.055, q: 2.4 }); break;
      case 'toaster': T('square', 300, 620, 0.05, 0.12, { lp: 2500 }); T('sine', 1300, 1300, 0.22, 0.12, { t: 0.02 }); break;
      case 'hairspray': N('highpass', 3400, 5200, 0.2, 0.1, { a: 0.03 }); break; case 'perfume': N('highpass', 5000, 6500, 0.07, 0.05); break;
      case 'fireworks': N('bandpass', 500, 2900, 0.32, 0.17, { q: 1.6, a: 0.05 }); T('sine', 420, 1500, 0.3, 0.06); break;
      case 'mic': T('sawtooth', 233, 311, 0.2, 0.13, { lp: 1500, rev: 0.5 }); T('sawtooth', 350, 466, 0.2, 0.08, { lp: 1700, rev: 0.5 }); break;
      case 'clock': for (let i = 0; i < 12; i++) T('square', i % 2 ? 2100 : 1750, i % 2 ? 2100 : 1750, 0.04, 0.09, { t: i * 0.045, lp: 5200 }); break;
      case 'cat': T('sawtooth', 900, 1500, 0.05, 0.07, { lp: 3200 }); N('highpass', 3500, 6000, 0.06, 0.13); break; case 'vacuum': T('sawtooth', 70, 420, 0.5, 0.17, { lp: 900, a: 0.08 }); N('bandpass', 300, 1500, 0.6, 0.15, { a: 0.1 }); break;
      case 'package': T('sine', 1000, 1000, 0.05, 0.1); T('sine', 1500, 1500, 0.05, 0.1, { t: 0.07 }); break;
      // hits
      case 'hit': N('bandpass', 1500, 700, 0.045, 0.2, { q: 0.9 }); T('triangle', 330, 150, 0.05, 0.13); break; case 'crit': N('highpass', 2400, 1200, 0.08, 0.24); T('square', 880, 440, 0.08, 0.1, { lp: 4000 }); break; case 'knock': T('triangle', 240, 130, 0.07, 0.3); break;
      case 'die': N('lowpass', 1700, 260, 0.13, 0.27); T('square', 290, 70, 0.11, 0.11, { lp: 1500 }); break; case 'unzip': N('bandpass', 700, 3900, 0.19, 0.42, { q: 3 }); T('triangle', 190, 90, 0.13, 0.3); break;
      case 'pop': T('sine', 420, 90, 0.09, 0.26); N('lowpass', 2200, 400, 0.08, 0.2); break; case 'boom': T('sine', 160, 34, 0.42, 0.62); N('lowpass', 2400, 120, 0.42, 0.55, { rev: 0.25 }); break; case 'tick': T('sine', 2400, 1900, 0.03, 0.07); break; case 'block': T('triangle', 1500, 2100, 0.08, 0.17); break;
      case 'slip': T('sine', 400, 1500, 0.2, 0.18); break;
      // you
      case 'dash': N('bandpass', 500, 2600, 0.17, 0.34, { q: 1, a: 0.02 }); T('sine', 180, 420, 0.1, 0.1); break;
      case 'dashfire': N('lowpass', 500, 2600, 0.32, 0.36, { a: 0.05 }); N('bandpass', 1500, 600, 0.3, 0.12, { t: 0.06, q: 0.7 }); break; case 'dashzap': T('sawtooth', 2600, 160, 0.16, 0.17); T('square', 90, 60, 0.18, 0.13, { lp: 1400 }); N('highpass', 3500, 6500, 0.14, 0.2); break;
      case 'elbow': T('sine', 210, 55, 0.13, 0.5); N('lowpass', 1900, 350, 0.07, 0.38); break; case 'popper': N('highpass', 1500, 4500, 0.07, 0.42); T('square', 500, 1900, 0.16, 0.08, { lp: 4500 }); this.bells([84, 88, 91, 96], 0.035, 'triangle', 0.09, 0.2, { t: 0.05 }); break;
      case 'dashice': N('highpass', 6200, 2600, 0.28, 0.17, { rev: 0.4 }); this.bells([91, 95, 98], 0.022, 'sine', 0.09, 0.35); break; case 'decoy': N('bandpass', 700, 420, 0.07, 0.35, { q: 2 }); T('triangle', 260, 200, 0.07, 0.24, { t: 0.05 }); break; case 'decoyPop': T('sine', 240, 45, 0.24, 0.48); N('bandpass', 1300, 380, 0.22, 0.42, { q: 0.8 }); break;
      case 'bubble': T('sine', 620, 1500, 0.05, 0.2); break; case 'hurt': T('sawtooth', 320, 70, 0.28, 0.34, { lp: 1700, dist: 1 }); N('lowpass', 1500, 200, 0.2, 0.45); break; case 'nom': for (let i = 0; i < 3; i++) N('bandpass', 1100, 500, 0.06, 0.3, { t: i * 0.09, q: 2 }); break;
      case 'coin': { this.coinN = t - (this.coinT || 0) < 0.45 ? Math.min(14, this.coinN + 1) : 0; this.coinT = t; const f = mtof(84 + [0, 2, 4, 7, 9][this.coinN % 5] + 12 * ((this.coinN / 5) | 0)); this.tone('square', f, f, 0.05, 0.045, { ...o, lp: 6000 }); this.tone('sine', f * 1.5, f * 1.5, 0.12, 0.06, { t: 0.035 }); break; }
      case 'pickup0': this.bells([67, 72, 76], 0.05, 'triangle', 0.17, 0.25); break; case 'pickup1': this.bells([69, 74, 78, 81], 0.05, 'triangle', 0.18, 0.3); break; case 'pickup2': this.bells([69, 73, 76, 81, 85], 0.055, 'triangle', 0.19, 0.4); break; case 'pickup3': this.bells([64, 71, 76, 80, 83, 88, 92], 0.06, 'triangle', 0.2, 0.6); this.bells([52, 59, 64], 0, 'sawtooth', 0.07, 0.8, { lp: 1800 }); break;
      case 'tune': this.bells([79, 86], 0.045, 'triangle', 0.13, 0.16); break; case 'levelup': this.bells([72, 79, 84, 91], 0.045, 'square', 0.08, 0.2, { lp: 5000 }); T('sine', 200, 900, 0.2, 0.14); break; case 'power': T('sawtooth', 110, 880, 0.35, 0.18, { lp: 3000 }); this.bells([60, 67, 72, 76, 79, 84], 0.04, 'square', 0.09, 0.4, { lp: 4200 }); break; case 'powerend': T('triangle', 700, 220, 0.3, 0.17); break;
      case 'synergy': this.bells([57, 64, 69, 73, 76, 81, 85, 88], 0.05, 'sawtooth', 0.09, 0.6, { lp: 3400 }); N('highpass', 2000, 8000, 0.6, 0.1, { a: 0.3 }); break;
      case 'nope': T('square', 170, 150, 0.09, 0.14, { lp: 900 }); T('square', 150, 130, 0.12, 0.14, { t: 0.11, lp: 900 }); break; case 'ui': T('triangle', 660, 880, 0.05, 0.13); break; case 'flap': N('bandpass', 2600, 1600, 0.018, 0.1, { q: 2 }); break; case 'buy': N('highpass', 3500, 5000, 0.05, 0.2); this.bells([84, 91], 0.07, 'square', 0.09, 0.25, { lp: 6000 }); break;
      // them
      case 'spit': T('square', 210, 520, 0.09, 0.1, { lp: 1500 }); break; case 'charge': N('bandpass', 350, 1100, 0.35, 0.2, { q: 2 }); break; case 'elite': T('sawtooth', 90, 140, 0.4, 0.22, { lp: 900, dist: 1 }); break; case 'slam': T('sine', 120, 26, 0.65, 0.85); N('lowpass', 1300, 80, 0.6, 0.65, { rev: 0.4 }); break; case 'stamp': T('sine', 190, 50, 0.16, 0.6); N('lowpass', 1900, 300, 0.09, 0.5); break;
      case 'confiscate': this.bells([63, 57, 51], 0.1, 'sawtooth', 0.13, 0.3, { lp: 1500 }); break; case 'bossdie': T('sine', 220, 22, 1.7, 0.8); N('lowpass', 4200, 60, 2, 0.7, { rev: 0.6 }); this.bells([62, 66, 69, 74, 78, 81, 86], 0.09, 'triangle', 0.18, 1, { t: 0.4 }); break;
      // the airport
      case 'chime': this.bells([79, 76, 72, 67], 0.21, 'sine', 0.24, 0.9); this.babble(1); break; case 'poweroff': T('sawtooth', 420, 30, 1.1, 0.17, { lp: 800 }); break; case 'jet': N('bandpass', 260, 1900, 1.5, 0.95, { q: 0.7, a: 0.45, rev: 0.5 }); T('sawtooth', 90, 45, 1.7, 0.36, { a: 0.4, lp: 500 }); break; case 'alarm': for (let i = 0; i < 6; i++) T('square', i % 2 ? 640 : 860, i % 2 ? 640 : 860, 0.13, 0.13, { t: i * 0.14, lp: 3000 }); T('sine', 150, 30, 0.8, 0.7); N('lowpass', 3200, 90, 0.8, 0.55); break;
      case 'tock': T('triangle', 1050, 1050, 0.06, 0.22); break; case 'clear': this.bells([60, 64, 67, 72, 76, 79, 84], 0.07, 'triangle', 0.18, 0.7); break; case 'dead': this.bells([62, 61, 60, 59, 55], 0.17, 'sawtooth', 0.12, 0.4, { lp: 1300 }); T('sine', 130, 28, 1.5, 0.6); break;
      default: if (k.startsWith('key')) this.bells([0, 3, 7, 12].map((m) => m + 50 + +k.slice(3) * 2), 0.03, 'triangle', 0.2, 0.7); if (k.startsWith('tier')) { const n = +k[4]; this.bells([60, 64, 67, 72].map((m) => m + n * 2), 0.05, 'square', 0.1, 0.3, { lp: 2200 + n * 700 }); T('sawtooth', 60, 240 + n * 60, 0.4, 0.17, { lp: 1200 }); }
    }
  }
  // the person on the airport speaker, who nobody has ever understood
  babble(delay) { const c = this.c, T = c.currentTime + delay, o = c.createOscillator(), g = c.createGain(), f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), hp = c.createBiquadFilter(), m = c.createGain(); o.type = 'sawtooth'; f1.type = f2.type = 'bandpass'; f1.Q.value = 7; f2.Q.value = 9; hp.type = 'highpass'; hp.frequency.value = 420; o.connect(f1).connect(m); o.connect(f2).connect(m); m.connect(hp).connect(g); g.gain.value = 0; this.end(g, this.sfx, 0, 0.7); let t = T; const n = 11 + ((Math.random() * 5) | 0); for (let i = 0; i < n; i++) { const d = R(0.07, 0.15), V = [[730, 1090], [270, 2290], [570, 840], [440, 1020], [530, 1840]][(Math.random() * 5) | 0]; f1.frequency.setTargetAtTime(V[0], t, 0.012); f2.frequency.setTargetAtTime(V[1], t, 0.012); o.frequency.setTargetAtTime(178 - i * 3 + R(-14, 18), t, 0.02); g.gain.setTargetAtTime(Math.random() < 0.14 ? 0 : 0.42, t, 0.012); g.gain.setTargetAtTime(0.06, t + d * 0.75, 0.012); t += d; } g.gain.setTargetAtTime(0, t, 0.02); o.start(T); o.stop(t + 0.2); }

  // ------------------------------------------------------------ music
  tick() { const c = this.c; if (!c || c.state !== 'running' || !this.o.mus) return; if (this.next < c.currentTime) this.next = c.currentTime + 0.05; while (this.next < c.currentTime + 0.14) { const bpm = this.mode === 'lounge' ? 128 : this.mode === 'boss' ? 178 : 172; this.play(this.step++, this.next, 60 / bpm / 4); this.next += 60 / bpm / 4; } }
  kick(T, v = 0.8) { this.tone('sine', 165, 42, 0.17, v, { abs: T, to: this.mus }); this.duck.gain.setValueAtTime(0.62, T); this.duck.gain.linearRampToValueAtTime(1, T + 0.15); }
  snare(T, v = 0.4) { this.noise('bandpass', 2100, 1500, 0.13, v, { abs: T, to: this.mus, q: 0.5 }); this.tone('triangle', 230, 170, 0.08, v * 0.8, { abs: T, to: this.mus }); }
  hat(T, v, d = 0.03) { this.noise('highpass', 8200, 8200, d, v, { abs: T, to: this.mus }); }
  keys(ch, T, d, v, lp = 1700) { for (const m of ch.slice(1)) { this.tone('triangle', mtof(m), mtof(m), d, v, { abs: T, to: this.mus, a: 0.006, lp, rev: 0.25 }); this.tone('sine', mtof(m + 12), mtof(m + 12), d * 0.5, v * 0.35, { abs: T, to: this.mus }); } }
  bass(m, T, d, v, dirty) { this.tone(dirty ? 'sawtooth' : 'triangle', mtof(m), mtof(m), d, v, { abs: T, to: this.mus, a: 0.008, lp: dirty ? 420 + 500 * this.heat : 520, dist: dirty }); if (dirty) this.tone('sawtooth', mtof(m) * 1.012, mtof(m) * 1.012, d, v * 0.7, { abs: T, to: this.mus, lp: 380 }); this.tone('sine', mtof(m), mtof(m), d, v * 0.9, { abs: T, to: this.mus, a: 0.008 }); }
  play(i, T, q) {
    const s = i % 16, bar = (i / 16) | 0, h = this.heat;
    if (this.mode === 'lounge') {
      const ch = CH[bar % 4], root = ch[0]; if ([0, 6, 8, 14].includes(s)) this.bass(root - (s === 6 || s === 14 ? 5 : 0), T, q * 3, 0.3); if (s === 0 || s === 8) this.tone('sine', 110, 50, 0.1, 0.24, { abs: T, to: this.mus }); if ([0, 3, 6, 10, 12].includes((i + 0) % 16) && bar % 2 === 0) this.tone('triangle', 1700, 1500, 0.025, 0.13, { abs: T, to: this.mus }); if ([2, 4, 8, 11, 14].includes(s) && bar % 2) this.tone('triangle', 1700, 1500, 0.025, 0.13, { abs: T, to: this.mus });
      this.hat(T, s % 4 === 2 ? 0.07 : 0.03); if ([0, 3, 7, 10].includes(s)) this.keys(ch, T, s === 0 ? 0.6 : 0.26, 0.055); if (s % 2 === 0 && Math.random() < (bar % 8 < 4 ? 0.34 : 0.14)) { const m = ch[1 + ((Math.random() * 4) | 0)] + 12; this.tone('sine', mtof(m), mtof(m), 0.7, 0.085, { abs: T, to: this.mus, rev: 0.6 }); this.tone('sine', mtof(m) * 4, mtof(m) * 4, 0.12, 0.02, { abs: T, to: this.mus }); } return;
    }
    const boss = this.mode === 'boss', ch = (boss ? BOSS : CH)[(bar >> (boss ? 0 : 1)) % 4], root = ch[0] - (ch[0] > 46 ? 12 : 0), fill = bar % 8 === 7 && s > 9;
    if (s === 0 || s === 10 || (boss && s === 6) || (h > 0.6 && s === 3 && bar % 2)) this.kick(T); if (s === 4 || s === 12 || (fill && s % 2)) this.snare(T, fill ? 0.24 : 0.42); if ((s === 7 || s === 9 || s === 15) && Math.random() < 0.35 + h * 0.4) this.snare(T, 0.1);
    this.hat(T, s % 4 === 2 ? 0.13 : s % 2 ? 0.025 + h * 0.055 : 0.07, s % 4 === 2 && h > 0.5 ? 0.09 : 0.03);
    const pat = boss ? [0, 2, 3, 6, 8, 10, 11, 14] : [0, 3, 6, 10, 13]; if (pat.includes(s)) this.bass(root + (boss && s % 4 === 3 ? 12 : s === 13 ? 7 : s === 6 && bar % 2 ? 10 : 0), T, q * (s === 0 ? 2.6 : 1.7), 0.21, true);
    if ([2, 5, 11].includes(s)) this.keys(ch, T, 0.17, 0.042 + h * 0.02, 1300 + h * 2200); if (h > 0.25 || boss) { const m = ch[1 + ((i * 3) % 4)] + 12 + (i % 8 > 5 ? 12 : 0); if (s % 2 === 0 || h > 0.7) this.tone('square', mtof(m), mtof(m), 0.07, 0.016 + h * 0.026, { abs: T, to: this.mus, lp: 1800 + h * 3000, rev: 0.3 }); }
    if ((h > 0.5 || boss) && s === 0 && bar % 2 === 0) { const m = ch[4] + 12; this.tone('sawtooth', mtof(m), mtof(m), q * 13, 0.028, { abs: T, to: this.mus, a: 0.05, lp: 2600, rev: 0.5 }); } if (bar % 16 === 0 && s === 0) this.noise('highpass', 5200, 3500, 1.3, 0.16, { abs: T, to: this.mus, rev: 0.3 });
  }
}
