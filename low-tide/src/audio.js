// All the music and sound, made as you play. The day tunes are an accordion and a plucked string by the sea;
// after dark they thin out to bass and brushes, and a chase brings the drums in.
const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10] };
// Tunes: one token per eighth note. A number is a step of the scale (8 is the octave), '-' holds, '.' rests. chords are per bar.
const TUNES = {
  title: { bpm: 104, beat: 6, root: 60, mode: 'major', chords: [1, 5, 6, 3, 4, 1, 2, 5], lead: '5 - 3 5 - 8 | 7 - 5 2 - - | 6 - 5 6 - 8 | 5 - - 3 - . | 4 - 6 8 - 6 | 5 - 3 1 - - | 2 - 4 6 - 4 | 5 - - - - .', parts: 'aplb' },
  spring: { bpm: 96, beat: 8, root: 62, mode: 'major', chords: [1, 6, 4, 5, 1, 3, 4, 5], lead: '3 - 5 - 6 5 3 - | 1 - 3 - 5 - - . | 4 - 6 - 8 6 5 - | 5 - - 4 2 - - . | 3 - 5 - 8 - 6 5 | 7 - 5 - 3 - - . | 4 5 6 - 5 4 2 - | 1 - - - . . . .', parts: 'plb' },
  summer: { bpm: 112, beat: 8, root: 65, mode: 'major', chords: [1, 4, 1, 5, 6, 4, 5, 1], lead: '5 . 5 6 5 - 3 . | 4 . 4 6 8 - 6 . | 5 . 3 5 8 - 5 . | 7 - 6 5 2 - . . | 8 . 8 7 6 - 3 . | 4 . 6 8 6 - 4 . | 5 6 7 9 7 - 5 . | 8 - - - . . . .', parts: 'aplbs' },
  autumn: { bpm: 84, beat: 8, root: 57, mode: 'dorian', chords: [1, 4, 1, 7, 3, 4, 7, 1], lead: '1 - 3 - 5 - 4 3 | 4 - 6 - 4 - - . | 5 - 8 - 7 5 3 - | 4 - 2 - - - . . | 3 - 5 - 7 - 5 - | 6 - 4 - 8 - - . | 7 - 5 4 2 - 3 - | 1 - - - . . . .', parts: 'plb' },
  winter: { bpm: 76, beat: 6, root: 64, mode: 'major', chords: [1, 4, 6, 5, 4, 3, 2, 5], lead: '8 - - 5 - - | 6 - 5 4 - - | 3 - - 6 - 8 | 7 - - - - . | 6 - - 8 - 6 | 5 - 3 5 - - | 4 - 3 2 - - | 5 - - - - .', parts: 'pl' },
  night: { bpm: 80, beat: 8, root: 50, mode: 'minor', chords: [1, 1, 6, 5, 1, 1, 4, 5], lead: '. . 5 . 8 - 7 . | . . 5 - 3 - . . | . . 6 . 8 - 6 . | 5 - - - . . . . | . . 3 . 5 - 4 . | . . 3 - 1 - . . | . . 4 . 6 - 5 4 | 5 - - - . . . .', parts: 'lbn' },
  chase: { bpm: 158, beat: 8, root: 50, mode: 'minor', chords: [1, 1, 6, 7], lead: '1 1 . 1 3 . 1 . | 5 . 4 . 3 . 1 . | 6 6 . 6 8 . 6 . | 7 . 5 . 7 8 9 .', parts: 'lbdk' },
  indoors: { bpm: 72, beat: 6, root: 60, mode: 'major', chords: [1, 6, 4, 5], lead: '3 - 5 8 - - | 6 - - 3 - . | 4 - 6 5 - - | 2 - - - - .', parts: 'pl' },
};
for (const t of Object.values(TUNES)) t.notes = t.lead.split('|').flatMap((b) => b.trim().split(/\s+/));

export function createAudio(settings) {
  let ac, master, music, sfx, wave, noiseBuf, mode = '', tune = null, step = 0, nextAt = 0, restUntil = 0, loops = 0, lastStep = 0, gullAt = 0, rain, sea;
  const last = {};
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const note = (t, deg) => { const s = SCALE[t.mode], d = deg - 1; return t.root + s[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7); };
  function env(out, at, a, len, r, vol) { const v = ac.createGain(); v.gain.setValueAtTime(0.0001, at); v.gain.linearRampToValueAtTime(vol, at + a); v.gain.setValueAtTime(vol, at + Math.max(a, len)); v.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(a, len) + r); v.connect(out); return v; }
  function osc(type, f, at, end, out, detune = 0) { const o = ac.createOscillator(); if (type === 'reed') o.setPeriodicWave(wave); else o.type = type; o.frequency.setValueAtTime(f, at); o.detune.value = detune; o.connect(out); o.start(at); o.stop(end + 0.05); return o; }
  function noise(at, len, freq, q, vol, out = sfx, type = 'bandpass', to) { const n = ac.createBufferSource(); n.buffer = noiseBuf; n.loop = true; const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, at); if (to) f.frequency.exponentialRampToValueAtTime(to, at + len); f.Q.value = q; n.connect(f); f.connect(env(out, at, 0.004, 0.004, len, vol)); n.start(at, Math.random()); n.stop(at + len + 0.1); }
  const pluck = (f, at, vol, out = music, len = 0.7) => { osc('triangle', f, at, at + len, env(out, at, 0.004, 0.01, len, vol)); osc('sine', f * 2, at, at + len * 0.4, env(out, at, 0.002, 0.004, len * 0.4, vol * 0.35)); };
  const reed = (f, at, len, vol, out = music) => { const e = env(out, at, 0.05, len, 0.12, vol); osc('reed', f, at, at + len + 0.15, e, -5); osc('reed', f, at, at + len + 0.15, e, 6); };
  const tone = (type, f, to, len, vol, delay = 0) => { const at = ac.currentTime + delay, o = osc(type, f, at, at + len, env(sfx, at, 0.005, 0.01, len, vol)); o.frequency.exponentialRampToValueAtTime(to, at + len); };
  const chime = (list, gap = 0.08, vol = 0.16) => list.forEach((m, i) => pluck(hz(m), ac.currentTime + i * gap, vol, sfx, 0.5));

  function playStep(t, i, at, eighth) {
    const bar = Math.floor(i / t.beat) % t.chords.length, inBar = i % t.beat, ch = t.chords[bar], has = (c) => t.parts.includes(c), n = t.notes[i % t.notes.length];
    if (n !== '-' && n !== '.') {
      let hold = 1; while (t.notes[(i + hold) % t.notes.length] === '-') hold++;
      const f = hz(note(t, +n) + (t.root < 56 ? 12 : 0));
      if (has('d')) osc('square', f, at, at + eighth, env(music, at, 0.005, 0.03, eighth * 0.7, 0.035));
      else if (has('a')) reed(f, at, hold * eighth * 0.85, 0.05);
      else pluck(f, at, 0.13, music, 0.35 + hold * eighth * 0.8);
    }
    if (has('p')) { const pat = t.beat === 6 ? [0, 2, 4, 2, 4, 2] : [0, 4, 2, 4, 7, 4, 2, 4]; if (inBar || loops % 2) pluck(hz(note(t, ch + pat[inBar]) - (t.root > 63 ? 12 : 0)), at, 0.04, music, 0.45); }
    if (has('b') && (has('d') ? inBar % 2 === 0 : inBar === 0 || inBar === t.beat / 2)) { const m = note(t, inBar && !has('d') ? ch + 4 : ch) - (t.root < 56 ? 12 : 24); osc('triangle', hz(m), at, at + eighth * 2, env(music, at, 0.01, eighth, eighth, 0.15)); }
    if (has('a') && inBar === 0) [0, 2, 4].forEach((k) => reed(hz(note(t, ch + k) - 12), at, eighth * t.beat * 0.8, 0.014));
    if (has('s') && inBar % 2) noise(at, 0.05, 6500, 1, 0.02, music, 'highpass');
    if (has('n') && (inBar === 2 || inBar === 6)) noise(at, 0.12, 3000, 0.8, 0.018, music);
    if (has('k')) { if (inBar % 4 === 0) { const o = osc('sine', 130, at, at + 0.14, env(music, at, 0.002, 0.01, 0.14, 0.25)); o.frequency.exponentialRampToValueAtTime(42, at + 0.12); } if (inBar % 4 === 2) noise(at, 0.1, 1800, 0.7, 0.09, music); }
  }
  function loopNoise(freq, type) { const n = ac.createBufferSource(); n.buffer = noiseBuf; n.loop = true; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; const v = ac.createGain(); v.gain.value = 0; n.connect(f); f.connect(v); v.connect(sfx); n.start(); return v; }

  const S = {
    dig: () => { noise(ac.currentTime, 0.12, 420, 1, 0.35); tone('sine', 150, 70, 0.09, 0.2); },
    water: () => { for (let i = 0; i < 4; i++) noise(ac.currentTime + i * 0.05, 0.09, 1800 + Math.random() * 1400, 3, 0.1); },
    plant: () => { tone('sine', 320, 480, 0.08, 0.14); noise(ac.currentTime, 0.06, 700, 1, 0.12); },
    harvest: () => { noise(ac.currentTime, 0.07, 1400, 1, 0.14); tone('triangle', 420, 840, 0.12, 0.2, 0.02); },
    place: () => { tone('sine', 180, 90, 0.1, 0.28); noise(ac.currentTime, 0.05, 500, 1, 0.18); }, pickup: () => tone('triangle', 260, 520, 0.09, 0.18),
    gain: () => tone('triangle', 660, 990, 0.09, 0.09), step: () => noise(ac.currentTime, 0.045, 500 + Math.random() * 250, 0.8, 0.045),
    door: () => { noise(ac.currentTime, 0.18, 380, 2, 0.16); tone('sine', 120, 80, 0.14, 0.18, 0.12); }, tired: () => tone('triangle', 260, 150, 0.35, 0.14),
    deal: () => { chime([76, 83], 0.07, 0.17); noise(ac.currentTime, 0.12, 5200, 1, 0.08); }, message: () => chime([84, 88], 0.09, 0.11),
    quest: () => chime([67, 71, 74, 79], 0.09, 0.15), rank: () => { chime([60, 64, 67, 72, 76, 79, 84], 0.085, 0.18); [60, 64, 67].forEach((m) => reed(hz(m), ac.currentTime + 0.5, 0.9, 0.04, sfx)); },
    discover: () => { for (let i = 0; i < 9; i++) pluck(hz(72 + [0, 4, 7, 11, 12, 16, 19, 23, 24][i]), ac.currentTime + i * 0.055, 0.11, sfx, 0.6); }, mixdone: () => { for (let i = 0; i < 5; i++) tone('sine', 220 + Math.random() * 500, 500 + Math.random() * 700, 0.07, 0.12, i * 0.07); },
    spotted: () => { tone('square', 880, 880, 0.1, 0.09); tone('square', 1175, 1175, 0.22, 0.09, 0.11); }, escaped: () => chime([79, 76, 72, 67], 0.1, 0.13),
    caught: () => { tone('square', 330, 300, 0.2, 0.08); tone('square', 262, 235, 0.2, 0.08, 0.22); tone('square', 196, 130, 0.55, 0.09, 0.44); },
    gulls: () => { for (let i = 0; i < 7; i++) gull(i * 0.13 + Math.random() * 0.1, 0.1); }, whistle: () => tone('square', 2100, 2300, 0.4, 0.05),
    bad: () => tone('triangle', 200, 140, 0.18, 0.18), click: () => tone('triangle', 520, 420, 0.035, 0.08), morning: () => chime([67, 72, 76], 0.16, 0.12),
  };
  const gull = (d, vol) => { const f = 1100 + Math.random() * 500; tone('sawtooth', f, f * 1.35, 0.09, vol * 0.25, d); tone('sawtooth', f * 1.35, f * 0.8, 0.22, vol * 0.25, d + 0.09); };
  const GAP = { gain: 0.07, water: 0.08, dig: 0.06, step: 0.1, harvest: 0.05, message: 0.6, bad: 0.25 };
  function play(name) { if (!ac || ac.state !== 'running' || !S[name]) return; const now = ac.currentTime; if (now - (last[name] ?? -9) < (GAP[name] ?? 0.03)) return; last[name] = now; S[name](); }
  const wanted = (g) => (!g ? 'title' : g.s.chase.on ? 'chase' : g.s.min >= 1170 ? 'night' : g.s.player.map === 'house' ? 'indoors' : ['spring', 'summer', 'autumn', 'winter'][Math.floor((g.s.day - 1) / 14) % 4]);

  return {
    play,
    unlock() {
      if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); master = ac.createDynamicsCompressor(); master.connect(ac.destination); music = ac.createGain(); sfx = ac.createGain(); music.connect(master); sfx.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      wave = ac.createPeriodicWave(new Float32Array(9), new Float32Array([0, 1, 0.55, 0.42, 0.2, 0.16, 0.08, 0.06, 0.03]));
      sea = loopNoise(420, 'lowpass'); rain = loopNoise(2600, 'highpass'); this.volume();
    },
    volume() { if (!ac) return; music.gain.setTargetAtTime(settings.music * 0.8, ac.currentTime, 0.03); sfx.gain.setTargetAtTime(settings.sound, ac.currentTime, 0.03); },
    pause(on) { if (ac) on ? ac.suspend() : ac.resume(); },
    event(e) { if (e.t === 'toast') { if (e.tone === 'bad') play('bad'); } else if (e.t === 'quest') { if (e.done) play('quest'); } else play(e.t); },
    update(g) {
      if (!ac || ac.state !== 'running') return; const now = ac.currentTime, want = wanted(g);
      if (want !== mode) { mode = want; tune = TUNES[want]; step = 0; loops = 0; nextAt = Math.max(now + (want === 'chase' ? 0.05 : 1.2), nextAt); restUntil = 0; }
      const eighth = 30 / tune.bpm; if (nextAt < now - 0.2) nextAt = now + 0.1;
      while (nextAt < now + 0.15 && now >= restUntil) {
        playStep(tune, step, nextAt, eighth); step++; nextAt += eighth;
        if (step % (tune.beat * tune.chords.length) === 0 && ++loops >= 4 && mode !== 'chase' && mode !== 'title') { loops = 0; restUntil = now + 18 + Math.random() * 16; } // leave room for the sea
      }
      // The sea swells louder near the shore; indoors it's a murmur.
      const p = g?.s.player, out = !p || p.map === 'world', near = !p ? 0.6 : out ? Math.min(1, Math.max(0.1, (p.y - 26) / 24)) : 0.05;
      sea.gain.setTargetAtTime(near * (0.075 + 0.045 * Math.sin(now * 0.7)), now, 0.4);
      rain.gain.setTargetAtTime(g && /rain|storm/.test(g.s.weather) ? (out ? 0.045 : 0.012) : 0, now, 0.5);
      if (now > gullAt) { if (gullAt && out && (!g || g.s.min < 1140)) { gull(0, 0.05 + near * 0.05); gull(0.35, 0.04); } gullAt = now + 9 + Math.random() * 22; }
    },
  };
}
