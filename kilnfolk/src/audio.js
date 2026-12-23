// All the sound. Notes are struck clay: a short sine knock with a ringing overtone. The tunes are made here, note by note.
let ac, music, fx, timer, now = null, beat = 0, next = 0, tune = null;
export const vol = { music: .5, fx: .7 };
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
export function wake() { if (!ac) { ac = new AudioContext(); const comp = ac.createDynamicsCompressor(); comp.connect(ac.destination); music = ac.createGain(); fx = ac.createGain(); music.connect(comp); fx.connect(comp); setVol(); timer = setInterval(tick, 60); } if (ac.state === 'suspended' && !document.hidden) ac.resume(); }
export function setVol() { if (ac) { music.gain.value = vol.music * .5; fx.gain.value = vol.fx * .6; } }
export function hush(q) { if (ac) q ? ac.suspend() : ac.resume(); }
function knock(n, t, d = .5, v = .2, out = music, wave = 'sine') {
  for (const [m, a, l] of [[1, 1, 1], [3.93, .22, .25], [9.2, .06, .1]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = wave; o.frequency.value = hz(n) * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + .004); g.gain.exponentialRampToValueAtTime(.0004, t + d * l); o.connect(g).connect(out); o.start(t); o.stop(t + d * l + .02); }
}
function pipe(n, t, d, v = .07) { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'triangle'; o.frequency.value = hz(n); l.frequency.value = 5.2; lg.gain.value = 2.4; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.setValueAtTime(v, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g).connect(music); o.start(t); l.start(t); o.stop(t + d); l.stop(t + d); }
function hiss(t, d, v, f = 1200, out = fx) { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 2; const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; g.gain.value = v; s.connect(q).connect(g).connect(out); s.start(t); }
// Each tune: tempo, scale, chord roots (one per bar, as scale steps) and a seed for its melody.
const MAJ = [0, 2, 4, 5, 7, 9, 11], DOR = [0, 2, 3, 5, 7, 9, 10], LYD = [0, 2, 4, 6, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10];
const TUNES = { title: [84, LYD, 60, [0, 4, 1, 3, 0, 2, 3, 4], 21], town: [92, MAJ, 62, [0, 3, 5, 4, 0, 2, 3, 4], 5], route: [112, LYD, 60, [0, 1, 4, 0, 5, 1, 3, 4], 33], cave: [70, DOR, 57, [0, 3, 0, 6, 2, 3, 5, 4], 12], battle: [138, DOR, 57, [0, 0, 3, 4, 0, 6, 3, 4], 44], boss: [150, MIN, 55, [0, 5, 3, 4, 0, 6, 5, 4], 71] };
function compose([bpm, sc, root, bars, seed]) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, note = (d) => root + sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7), out = []; const motif = Array.from({ length: 8 }, () => [r() < .62, Math.floor(r() * 5) - 1]); let last = 7;
  for (let rep = 0; rep < 2; rep++) bars.forEach((b, i) => { for (let k = 0; k < 8; k++) { const e = { bass: k === 0 ? note(b) - 12 : k === 5 && i % 2 ? note(b + 4) - 12 : 0, arp: note(b + [0, 2, 4, 2, 7, 4, 2, 4][k]), mel: 0, k }; const [on, d] = motif[(k + (i % 4 === 3 ? 3 : 0)) % 8]; if (on && !(rep === 0 && i < 2)) { let m = b + 7 + d; if (Math.abs(m - last) > 5) m = last + Math.sign(m - last) * 2; last = m; e.mel = note(m); } out.push(e); } });
  return { bpm, out };
}
export function play(name) { if (now === name) return; now = name; tune = TUNES[name] ? compose(TUNES[name]) : null; beat = 0; if (ac) next = ac.currentTime + .15; }
function tick() {
  if (!tune || ac.state !== 'running') return; if (next < ac.currentTime - .5) next = ac.currentTime + .05;
  while (next < ac.currentTime + .25) { const e = tune.out[beat % tune.out.length], L = 30 / tune.bpm, hot = now === 'battle' || now === 'boss'; if (e.bass) knock(e.bass, next, .9, .26); if (e.k % 2 === 0 || hot || beat % 3 === 0) knock(e.arp, next, .32, .06); if (e.mel) { now === 'cave' || now === 'title' ? pipe(e.mel, next, L * 1.8) : knock(e.mel + 12 * !hot, next, .6, .12); } if (hot && e.k % 2) hiss(next, .05, .12, 5200, music); if (hot && e.k % 4 === 0) knock(33, next, .16, .35); beat++; next += L; }
}
export function sfx(k, p = 0) {
  if (!ac || ac.state !== 'running') return; const t = ac.currentTime, n = (list, gap = .07, v = .22, d = .4) => list.forEach((q, i) => knock(q, t + i * gap, d, v, fx));
  ({ tap: () => n([84], 0, .1, .12), step: () => {}, talk: () => n([72 + p], 0, .035, .06), card: () => { hiss(t, .08, .3, 3000); n([76], 0, .1, .15); }, hit: () => { hiss(t, .14, .8, 700); n([45 + p], 0, .4, .2); }, big: () => { hiss(t, .25, 1, 420); n([38, 50], .02, .5, .35); }, block: () => n([57, 64], .03, .2, .15), guard: () => n([60, 67], .05, .16), heal: () => n([72, 76, 79], .06, .13), status: () => n([66, 63], .06, .12), burn: () => hiss(t, .3, .6, 2400), faint: () => { n([62, 58, 53, 46], .09, .2); hiss(t + .3, .3, .5, 3400); }, press: () => { hiss(t, .1, .5, 900); n([55], 0, .3, .2); }, crack: () => { hiss(t, .12, .9, 4200); n([70, 61], .04, .2, .15); }, caught: () => n([67, 71, 74, 79, 83], .09, .22, .7), win: () => n([67, 72, 76, 79, 76, 84], .1, .2, .6), level: () => n([72, 76, 79, 84], .07, .16), mark: () => n([60, 67, 72, 76, 79, 84, 88], .11, .2, .9), shard: () => n([84, 88, 91, 96], .07, .14, .8), spot: () => n([79, 79], .1, .2, .15), coin: () => n([91, 96], .06, .12, .2), no: () => n([52, 50], .08, .16, .15), wild: () => n([64, 70, 64, 70, 76], .06, .2, .2), door: () => n([60, 64], .08, .12) })[k]?.();
}
