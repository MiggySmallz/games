import * as THREE from 'three';
import { MAPS } from './maps.js';
import { waterY } from './level2.js';
import { Sim, DT, TUNE, PIVOT } from './physics.js';
import { loadActors, loadWorld, useMap, headingAt, place, moodAt, makeSky, makeSea, makeWaters, makeClouds, makeBeam, makeSnow, softSprite } from './world.js';
import { R } from './level.js';
import { Castaway } from './castaway.js';
import { Audio } from './audio.js';
import { FALLS, RIVER_HINT } from './story.js';

const $ = (id) => document.getElementById(id), OPT = 'unlit-options';
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* */ } } };
const { clamp, smoothstep, smootherstep } = THREE.MathUtils;

// ---------------------------------------------------------------- renderer and shared scenery
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.5;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, 0.3, 1600); scene.fog = new THREE.FogExp2(0x7c8b94, 0.009);
const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(); scene.add(hemi, sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 90 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
const glow = new THREE.PointLight(0xffb45e, 0, 11, 1.6); scene.add(glow);
const sky = makeSky(), sea = makeSea(), clouds = makeClouds(), beam = makeBeam(), snow = makeSnow(); scene.add(sky.mesh, sea.mesh, clouds.mesh, beam.group, snow.mesh);
sea.mesh.renderOrder = -5; clouds.mesh.renderOrder = -4; // drawn before every glow, beam and mist sprite
const halo = softSprite('rgba(255,214,140,1)', 'rgba(255,160,70,.28)'), white = softSprite(), WHITE = new THREE.Color(1, 1, 1);
const mkHalo = (size, parent = scene) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); s.scale.setScalar(size); parent.add(s); return s; };
const bigHalo = mkHalo(16), ship = mkHalo(20), farLight = mkHalo(46);
const drops = Array.from({ length: 26 }, () => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: white, transparent: true, depthWrite: false, opacity: 0 })); o.visible = false; scene.add(o); return { o, life: 0, v: new THREE.Vector3() }; });
const audio = new Audio(), mood = {};

const G = { mode: 'title', time: 0, clock: 0, falls: 0, best: 0, seen: {}, fallLines: [], peak: 0, calm: 0, locked: false, sens: 1, end: 0, camS: 0, camY: 1, dist: 12, dry: 9 };
const opts = Object.assign({ sens: 1, vol: 0.8, mus: 0.7, amb: 1, map: 1, timer: true }, store.get(OPT)); G.sens = opts.sens; audio.vol = opts.vol; audio.mus = opts.mus; audio.amb = opts.amb;
let MAP, stage, sim, prev, hero, actors; const stages = {};
const wrapD = (d) => (MAP.C ? d - Math.round(d / MAP.C) * MAP.C : d);
const snap = () => { const b = sim.barrel.getPosition(), h = sim.hook.getPosition(), o = sim.turns * sim.C; return { s: b.x + o, y: b.y, hs: h.x + o, hy: h.y }; };

// ---------------------------------------------------------------- text
const say = (() => {
  const el = $('story'), queue = []; let busy = false, run = 0;
  const next = () => {
    const me = run, later = (f, ms) => setTimeout(() => me === run && f(), ms);
    if (!queue.length) { busy = false; return; }
    busy = true; const { text, hold, cls, fn } = queue.shift(); fn && fn();
    if (!text) { later(next, hold); return; }
    const p = document.createElement('p'); p.textContent = text; if (cls) p.className = cls; el.replaceChildren(p);
    requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('on')));
    later(() => { p.classList.remove('on'); later(next, 900); }, hold);
  };
  return { add(text, o = {}) { queue.push({ text, hold: o.hold ?? 2600 + (text ? text.length * 42 : 0), ...o }); if (!busy) next(); }, clear() { run++; queue.length = 0; busy = false; el.replaceChildren(); }, get busy() { return busy; } };
})();
const tell = (id) => MAP.story[id].forEach((t) => say.add(t));

// ---------------------------------------------------------------- input
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), plane = new THREE.Plane(), hitP = new THREE.Vector3(), org = new THREE.Vector3(), nrm = new THREE.Vector3(), aim = { x: 1.2, y: 0.2 };
let absolute = null, touchId = null, lastT = null;
const canvas = $('c');
const nudge = (dx, dy, k) => { aim.x += dx * k; aim.y -= dy * k; const l = Math.hypot(aim.x, aim.y); if (l > TUNE.reach) { aim.x *= TUNE.reach / l; aim.y *= TUNE.reach / l; } };
addEventListener('pointermove', (e) => {
  if (G.mode !== 'play') return;
  if (e.pointerType === 'touch') { if (e.pointerId === touchId && lastT) { nudge(e.clientX - lastT.x, e.clientY - lastT.y, 0.018 * G.sens); lastT = { x: e.clientX, y: e.clientY }; } return; }
  if (G.locked) { absolute = null; nudge(e.movementX, e.movementY, 0.0105 * G.sens); } else absolute = { x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') { touchId = e.pointerId; lastT = { x: e.clientX, y: e.clientY }; absolute = null; } else if (G.mode === 'play' && !G.locked) lock();
});
addEventListener('pointerup', (e) => { if (e.pointerId === touchId) touchId = lastT = null; });
function lock() { try { const p = canvas.requestPointerLock?.(); p?.catch?.(() => {}); } catch { /* not allowed here: absolute mouse still works */ } }
document.addEventListener('pointerlockchange', () => { const was = G.locked; G.locked = document.pointerLockElement === canvas; if (was && !G.locked && G.mode === 'play') pause(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'p') { if (G.mode === 'play') pause(); else if (G.mode === 'pause' && e.key === 'p') resume(); } });
addEventListener('blur', () => { if (G.mode === 'play' && !window.UNLIT?.test) pause(); });
function readAim() {
  if (absolute) {
    ptr.set((absolute.x / innerWidth) * 2 - 1, 1 - (absolute.y / innerHeight) * 2); ray.setFromCamera(ptr, cam);
    const t = headingAt(sim.s); nrm.set(Math.sin(t), 0, Math.cos(t)); plane.setFromNormalAndCoplanarPoint(nrm, place(sim.s, sim.y, 0.7, org));
    if (ray.ray.intersectPlane(plane, hitP)) { aim.x = (hitP.x - org.x) * Math.cos(t) - (hitP.z - org.z) * Math.sin(t); aim.y = hitP.y - sim.y - PIVOT.y; }
  }
  sim.setTarget(aim.x, aim.y);
}

// ---------------------------------------------------------------- maps
async function openMap(id) {
  if (MAP?.id === id) return;
  const m = MAPS[id]; useMap(m);
  if (!stages[id]) stages[id] = await buildStage(m);
  MAP = m; if (stage) stage.group.visible = false; stage = stages[id]; stage.group.visible = true; opts.map = id; store.set(OPT, opts); audio.tune = id;
  resetRun(); const sv = store.get(m.key);
  if (sv?.sim) { sim.load(sv.sim); Object.assign(G, { time: sv.time, falls: sv.falls, best: sv.best, seen: sv.seen || {}, peak: sim.y }); aim.x = sim.target.x; aim.y = sim.target.y; }
  prev = snap(); G.camS = sim.s; G.camY = sim.y;
}
function resetRun() {
  say.clear(); sim = new Sim(MAP.level); for (let i = 0; i < 90; i++) sim.step();
  Object.assign(G, { time: 0, falls: 0, best: 0, seen: {}, fallLines: [], peak: 0, calm: 0, end: 0, lit: 0, dry: 9 }); stage.lanterns.forEach((l) => (l.lit = 0)); aim.x = 1.2; aim.y = 0.2; prev = snap(); G.camS = sim.s; G.camY = sim.y;
}
async function buildStage(m) {
  const st = { group: new THREE.Group(), lanterns: [], gulls: [], mist: [], windows: [], end: null, bell: null, sails: null, waters: null }, world = await loadWorld(m.glb); scene.add(st.group); st.group.add(world);
  world.traverse((o) => {
    if (/^(Lamp|HomeWindows|Bell)/.test(o.name)) { st.end = o; o.material = o.material.clone(); o.material.emissive.set(m.id === 1 ? '#ffcf7a' : '#ffb35c'); o.material.emissiveIntensity = 0; }
    if (/^Sails/.test(o.name)) st.sails = o;
  });
  if (st.sails) { const sp = m.level.spinners[0], g = new THREE.Group(); place(sp.s, sp.y, 0.02, g.position); g.rotation.y = headingAt(sp.s); st.sails.removeFromParent(); g.add(st.sails); st.group.add(g); st.spin = sp.w; }
  if (m.id === 3) { // the bell hangs from its own pivot, and the village waits in the dark
    const g = (st.bell = new THREE.Group()); place(m.end.s, m.end.y + 2.62, -1, g.position); g.rotation.y = headingAt(m.end.s); st.end.removeFromParent(); g.add(st.end); st.group.add(g);
    for (const [x, y, z] of [[92, 14, -239], [120, 20, -237], [101, 17, -239], [141, 18, -237], [110, 21, -241], [131, 24, -242], [126, 59, -314]]) { const h = mkHalo(13, st.group); h.position.set(x, y, z); st.windows.push(h); }
  }
  for (const l of m.level.lanterns) {
    if (l.id === m.wake || l.hidden) continue; const o = actors.Lantern.clone(), g = actors.LanternGlass.clone(), z = -0.95; g.material = g.material.clone(); g.material.emissive.set('#ff9d3c'); g.material.emissiveIntensity = 0; g.castShadow = false;
    const h = new THREE.Group(); h.add(o, g); place(l.s, l.y, z, h.position); h.rotation.y = headingAt(l.s) + 0.4; st.group.add(h); const ha = mkHalo(3.4, st.group); place(l.s, l.y + 0.27, z + 0.2, ha.position); st.lanterns.push({ ...l, glass: g, halo: ha, lit: 0 });
  }
  const gull = () => { const o = new THREE.Group(), L = actors.GullWing.clone(), Rr = actors.GullWing.clone(); o.add(actors.GullBody.clone(), L, Rr); Rr.scale.y = -1; st.group.add(o); return { o, L, Rr }; };
  if (m.id === 1) {
    for (let i = 0; i < 9; i++) { const w = (i % 2 ? -1 : 1) * (0.1 + (i % 3) * 0.03); st.gulls.push({ ...gull(), a: i * 2.1, w, r: R + 7 + ((i * 7) % 16), x: 0, z: 0, y: [9, 14, 27, 31, 34, 38, 58, 66, 72][i], f: 7 + (i % 3) }); }
    for (let i = 0; i < 46; i++) { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: white, transparent: true, depthWrite: false, opacity: 0.2 })); const hy = 30 + ((i * 37) % 24); o.scale.set(9 + (i % 5) * 2.4, 3.6 + (i % 4), 1); st.group.add(o); st.mist.push({ o, s: (i * 23.7) % m.C, y: hy, z: 1.4 + ((i * 3) % 5), v: 0.25 + (i % 4) * 0.12, op: 0.05 + 0.13 * (1 - Math.abs(hy - 44) / 16) }); }
  } else if (m.id === 3) {
    for (let i = 0; i < 30; i++) { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: white, transparent: true, depthWrite: false, opacity: 0.2 })); const hy = 38 + ((i * 37) % 14); o.scale.set(9 + (i % 5) * 2.4, 3.4 + (i % 4), 1); st.group.add(o); st.mist.push({ o, s: -12 + ((i * 23.7) % 72), y: hy, z: 1.6 + ((i * 3) % 5), v: 0.3 + (i % 4) * 0.12, op: 0.04 + 0.1 * (1 - Math.abs(hy - 45) / 9) }); }
  } else {
    [[8, 9], [30, 14], [46, 24], [60, 17], [88, 22], [112, 32], [140, 41], [160, 56], [186, 66], [214, 75]].forEach(([s, y], i) => { const p = place(s, 0, -11 - (i % 3) * 4); st.gulls.push({ ...gull(), a: i * 1.7, w: (i % 2 ? -1 : 1) * (0.16 + (i % 3) * 0.05), r: 6 + (i % 4) * 2.5, x: p.x, z: p.z, y, f: 7 + (i % 3) }); });
    st.waters = makeWaters(waterY, 60, 125); st.group.add(st.waters.group);
  }
  return st;
}

// ---------------------------------------------------------------- menus
const fmt = (t) => { const h = (t / 3600) | 0, m = ((t / 60) | 0) % 60, s = (t | 0) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
const falls = () => `${G.falls} ${G.falls === 1 ? 'fall' : 'falls'}`;
const bestKey = (id) => 'unlit-best-' + id; // fastest finish on each map, in seconds
// the clock in the corner: runs only while you play, and carries on from where a saved climb left off
let shown = ''; const drawTimer = () => { const done = G.mode === 'ending' && !$('end').classList.contains('on'), on = opts.timer && (G.mode === 'play' || done), s = on ? fmt(G.time) : shown; if (s !== shown) $('timer').textContent = shown = s; $('timer').classList.toggle('on', on); $('timer').classList.toggle('done', on && done); };
const show = (id) => { for (const k of ['title', 'pause', 'end']) $(k).classList.toggle('on', k === id); document.body.classList.toggle('playing', !id); };
function title() {
  G.mode = 'title'; say.clear();
  for (const id of [1, 2, 3]) { const m = MAPS[id], sv = store.get(m.key); $('at' + id).textContent = sv?.sim ? `Resting ${m.where(sv.sim.b[0] + (sv.sim.n || 0) * m.C, sv.sim.b[1])}, after ${fmt(sv.time)}` : ''; $('fresh' + id).hidden = !sv?.sim; const b = store.get(bestKey(id)); $('best' + id).textContent = b ? `Fastest finish ${fmt(b)}` : ''; }
  show('title');
}
async function begin(id, fresh) {
  audio.start(); audio.setVolume(opts.vol); lock();
  if (MAP.id !== id) { document.body.classList.remove('ready'); $('load').textContent = MAPS[id].name; await new Promise((r) => setTimeout(r, 60)); await openMap(id); document.body.classList.add('ready'); }
  if (fresh || G.lit) { store.del(MAP.key); resetRun(); }
  show(null); G.mode = 'play'; if (!G.locked) lock();
  if (!G.seen[MAP.wake]) { G.seen[MAP.wake] = 1; say.add(null, { hold: 1400 }); tell(MAP.wake); say.add(matchMedia('(pointer:coarse)').matches ? 'Drag anywhere to swing the hook. Push against the world.' : 'Move the mouse to swing the hook. Push against the world.', { cls: 'hint', hold: 6500 }); }
}
function pause() { G.mode = 'pause'; save(); $('pinfo').textContent = `${MAP.name}  ·  ${MAP.where(sim.s, sim.y)}  ·  ${fmt(G.time)}  ·  ${falls()}`; show('pause'); document.exitPointerLock?.(); }
function resume() { audio.start(); show(null); G.mode = 'play'; lock(); }
const save = () => { if ((G.mode === 'play' || G.mode === 'pause') && !window.UNLIT?.test) store.set(MAP.key, { sim: sim.save(), time: G.time, falls: G.falls, best: G.best, seen: G.seen }); };
// anything that throws away progress asks twice
const twice = (el, fn) => { const label = el.textContent; let armed = 0; el.onclick = () => { if (Date.now() - armed < 3000) { armed = 0; el.textContent = label; fn(); } else { armed = Date.now(); el.textContent = 'Lose everything?'; setTimeout(() => (el.textContent = label), 3000); } }; };
for (const id of [1, 2, 3]) { $('go' + id).onclick = () => begin(id, false); twice($('fresh' + id), () => begin(id, true)); }
$('resume').onclick = resume; twice($('restart'), () => begin(MAP.id, true)); $('leave').onclick = () => { save(); title(); };
$('again').onclick = () => begin(MAP.id, true); $('next').onclick = () => begin((MAP.id % 3) + 1, false);
for (const [id, key, fn] of [['sens', 'sens', (v) => (G.sens = v)], ['vol', 'vol', (v) => audio.setVolume(v)], ['mus', 'mus', (v) => audio.setMusic(v)], ['amb', 'amb', (v) => audio.setAmbient(v)]]) { $(id).value = opts[key]; $(id).oninput = (e) => { opts[key] = +e.target.value; fn(opts[key]); store.set(OPT, opts); }; }
$('timing').checked = opts.timer; $('timing').onchange = (e) => { opts.timer = e.target.checked; store.set(OPT, opts); };
addEventListener('pagehide', save); setInterval(() => { if (G.mode === 'play') save(); }, 2000);

// ---------------------------------------------------------------- simulation tick
function step() {
  prev = snap(); sim.impact = 0; readAim(); sim.step();
  const vel = sim.barrel.getLinearVelocity(), sp = Math.hypot(vel.x, vel.y);
  if (sim.strike) audio.hit(sim.hookItem?.snow ? 'sand' : sim.hookItem?.k || 'rock', 0.15 + sim.strike * 0.045);
  if (sim.impact > 2.2) audio.thud(sim.impact / 9);
  if (sim.wet > 0.15) {
    if (G.dry > 0.5) { audio.splash(0.2 + Math.abs(vel.y) * 0.06); splash(Math.min(1, 0.3 + Math.abs(vel.y) / 16)); if (!G.seen.river) { G.seen.river = 1; if (!say.busy) say.add(null, { hold: 1200 }); say.add(RIVER_HINT, { cls: 'hint' }); } }
    G.dry = 0;
  } else G.dry += DT;
  // falls: how far below the last resting height did we come to rest?
  if (sim.y > G.peak) G.peak = sim.y;
  G.calm = sp < 0.6 ? G.calm + DT : 0;
  if (G.calm > 0.5) {
    const drop = G.peak - sim.y; G.peak = sim.y;
    if (drop > 7) {
      G.falls++;
      if (drop > 14 && !say.busy) { if (!G.fallLines.length) G.fallLines = FALLS.map((_, i) => i).sort(() => Math.random() - 0.5); say.add(null, { hold: 900 }); say.add(FALLS[G.fallLines.pop()], { cls: 'fall' }); }
    }
  }
  G.best = Math.max(G.best, sim.y);
  if (sp < 3.5) for (const l of MAP.level.lanterns) {
    if (G.seen[l.id] || l.id === MAP.wake) continue;
    if (Math.abs(wrapD(sim.s - l.s)) < 1.5 && Math.abs(sim.y - l.y - 0.7) < 1.6) { G.seen[l.id] = 1; if (!l.hidden) audio.lantern(); tell(l.id); save(); }
  }
  if (Math.abs(wrapD(sim.s - MAP.end.s)) < MAP.end.r && sim.y > MAP.end.y + 0.3 && G.calm > 0.25) finish();
}
function splash(k) {
  for (const d of drops) { d.life = 0.5 + Math.random() * 0.5; place(sim.s + (Math.random() - 0.5) * 0.9, MAP.level.water(sim.s)?.y ?? 0, 0.3 + Math.random() * 0.5, d.o.position); const a = Math.random() * 6.28, r = (0.6 + Math.random() * 1.6) * k; d.v.set(Math.cos(a) * r, (2.5 + Math.random() * 4.5) * k, Math.sin(a) * r); d.k = k; d.o.visible = true; }
}
function finish() {
  G.mode = 'ending'; G.end = 0; G.lit = 0; if (!window.UNLIT?.test) store.del(MAP.key); say.clear(); document.exitPointerLock?.(); $('endname').textContent = MAP.endTitle; $('again').textContent = MAP.again; $('next').textContent = MAP.next;
  const old = store.get(bestKey(MAP.id)), faster = !old || G.time < old; if (faster && !window.UNLIT?.test) store.set(bestKey(MAP.id), G.time);
  $('got').textContent = fmt(G.time); $('stats').textContent = `${falls()}${!old ? '' : faster ? '  ·  your fastest yet' : `  ·  fastest ${fmt(old)}`}`;
  say.add(null, { hold: 1200 });
  for (const t of MAP.ending) if (t === null) say.add(null, { hold: MAP.id === 1 ? 7500 : 4500, fn: () => { G.lit = 1e-3; if (MAP.id === 3) audio.toll(); else audio.finale(); } }); else say.add(t, { hold: 3800 });
  say.add(null, { hold: 1500, fn: () => { show('end'); } });
}

// ---------------------------------------------------------------- frame
const lookAt = new THREE.Vector3(), tmp = new THREE.Vector3();
function frame(dt) {
  G.clock += dt; const t = G.clock, one = MAP.id === 1, ice = MAP.id === 3, ending = G.mode === 'ending';
  let al = 1;
  if (G.mode === 'play' || ending) {
    if (!ending) G.time += dt;
    G.acc = Math.min((G.acc || 0) + dt, 0.1);
    while (G.acc >= DT) { G.acc -= DT; if (G.mode === 'play') step(); else { prev = snap(); sim.setTarget(1.1, 0.9); sim.step(); } }
    al = G.acc / DT;
  } else prev = snap();
  drawTimer();
  const now = snap(); if (MAP.C && Math.abs(now.s - prev.s) > MAP.C / 2) prev = now;
  const L = (k) => prev[k] + (now[k] - prev[k]) * al, s = L('s'), y = L('y'), vel = sim.barrel.getLinearVelocity(), sp = Math.hypot(vel.x, vel.y);
  hero.update(s, y, L('hs'), L('hy'), vel.x, dt, t);
  const river = MAP.id === 2 && s > 64 && s < 128 ? clamp(1 - (y - waterY(s)) / 26, 0, 1) : 0;
  audio.update(t, ice ? 30 + y * 0.5 : (y / MAP.top) * 80, G.mode === 'pause' ? 0 : sp, sim.scrape > 0.9 && G.mode === 'play' ? Math.min(0.07, (sim.scrape - 0.9) * 0.02) : 0, river);

  // the camera travels with you, always facing the path side-on
  const k = 1 - Math.exp(-dt * 5), kf = 1 - Math.exp(-dt * (vel.y < -8 ? 9 : 4.5)); G.camS += (s + sim.target.x * 0.25 + (one ? 0 : clamp(vel.x * 0.12, -1.6, 1.6)) - G.camS) * k; G.camY += (y - G.camY) * kf;
  let dist = (one ? 11.5 : 13) + clamp(sp - 6, 0, 10) * (one ? 0.25 : 0.4), cs = G.camS, cy = G.camY, up = one ? 1.5 : 1.9;
  const tall = cam.aspect < 1; if (tall) dist *= 1.35;
  if (G.mode === 'title') { cs = G.camS - (tall ? 0.4 : 3.4); cy += tall ? 2.6 : 1.1; dist = (tall ? 17 : 13.5) + (one ? 0 : 3); }
  if (ending) { G.end += dt; const e = smootherstep(G.lit ? (G.lit += dt) : 0, 1.5, 26); if (one) { dist += e * 64; up += e * 12; cs += e * 16; cy += e * 2; } else if (ice) { dist += e * 30; up += e * 9; cs += e * 7; } else { dist += e * 34; up += e * 13; cs -= e * 13; cy += e * 3; } }
  G.dist += (dist - G.dist) * (1 - Math.exp(-dt * 2)); if (ending) G.dist = dist;
  place(cs, cy + up, G.dist, cam.position); place(cs, cy + 0.75, 0, lookAt); if (G.mode === 'title') place(cs + 0.6, cy + 1.7, 0, lookAt);
  cam.position.y += Math.sin(t * 0.5) * 0.05; if (cam.position.y < 0.7) cam.position.y = 0.7; cam.lookAt(lookAt);

  // light and air
  moodAt(MAP.moods, one && cam.position.y > 90 ? 90 : MAP.moodOf(s, y), mood); scene.fog.color.copy(mood.fog); scene.fog.density = mood.den;
  const th = headingAt(cs); sun.color.copy(mood.key); sun.intensity = mood.ki; hemi.color.copy(mood.amb); hemi.groundColor.copy(mood.gnd); hemi.intensity = mood.ai;
  place(s, y, 0, sun.target.position); sun.position.copy(sun.target.position).add(tmp.set(Math.sin(th + 0.75) * 22, 25, Math.cos(th + 0.75) * 22));
  sky.mesh.position.copy(cam.position); sky.u.fog.value.copy(mood.fog); sky.u.top.value.copy(mood.top); sky.u.star.value = mood.star; sky.u.glow.value = mood.glow; sky.u.time.value = t; sky.u.sunA.value = th + Math.PI - 0.7 - (one ? 0 : Math.PI); sky.mesh.rotation.y = one ? 0 : Math.PI; /* keeps the sky's seam behind the camera */ sky.u.aur.value = mood.aur;
  snow.mesh.visible = mood.snow > 0.01; snow.u.amt.value = mood.snow; snow.u.time.value = t; snow.u.cam.value.copy(cam.position); snow.u.px.value = renderer.domElement.height;
  if (one) {
    sea.u.fog.value.copy(mood.fog); sea.u.top.value.copy(mood.top); sea.u.den.value = mood.den; sea.u.time.value = t;
    clouds.u.col.value.copy(mood.amb).lerp(mood.key, 0.35); clouds.u.fog.value.copy(mood.fog); clouds.u.time.value = t;
  } else if (stage.waters) { const u = stage.waters.u; u.fog.value.copy(mood.fog); u.top.value.copy(mood.top); u.key.value.copy(mood.key); u.den.value = mood.den; u.time.value = t; }
  const ca = one ? smoothstep(cam.position.y, 47, 58) * (ending ? clamp(1 - (G.lit || 0), 0, 1) : 1) : 0; clouds.mesh.visible = ca > 0.01; clouds.u.a.value = ca; sea.mesh.visible = one && (y < 62 || ending);

  // lanterns
  let near = null, nd = 1e9;
  for (const l of stage.lanterns) {
    const on = G.seen[l.id] ? 1 : 0; l.lit += (on - l.lit) * (1 - Math.exp(-dt * 1.6)); const f = l.lit * (0.92 + 0.08 * Math.sin(t * 9 + l.s) * Math.sin(t * 5.3)); l.glass.material.emissiveIntensity = f * 2.4; l.halo.material.opacity = f * (one ? 0.8 : 0.55); l.halo.visible = f > 0.01;
    const q = Math.hypot(wrapD(l.s - s), l.y - y); if (q < nd) { nd = q; near = l; }
  }
  if (near) { place(near.s, near.y + 0.75, -0.2, glow.position); glow.intensity = near.lit * 26 * (0.94 + 0.06 * Math.sin(t * 11)); }

  // what you came for: the lamp, or the windows of the house
  const lit = G.lit ? smoothstep(G.lit, 0, 3) : 0; stage.end.material.emissiveIntensity = one ? lit * 3 : ice ? lit * 0.25 : 0.05 + lit * 1.6;
  if (ice) { stage.bell.rotation.z = lit * 0.55 * Math.sin((G.lit || 0) * 2.35) * Math.exp(-Math.max(0, (G.lit || 0) - 16) * 0.12); stage.windows.forEach((w, i) => { const a = G.lit ? smoothstep(G.lit, 5 + i * 1.4, 6.5 + i * 1.4) : 0; w.visible = a > 0.01; w.material.opacity = a * (0.85 + 0.15 * Math.sin(t * 3 + i * 2)); }); }
  if (one) place(MAP.end.s, 84.4, -3, bigHalo.position); else if (ice) place(MAP.end.s, MAP.end.y + 2, -0.7, bigHalo.position); else place(228.5, 67.6, -0.9, bigHalo.position);
  bigHalo.scale.setScalar(one ? 16 : 9); bigHalo.material.opacity = lit * (one ? 1 : ice ? 0.25 : 0.6); bigHalo.visible = lit > 0;
  beam.group.visible = one && lit > 0; beam.group.position.copy(bigHalo.position); beam.u.a.value = lit; beam.group.rotation.y = t * 0.45; sea.u.beam.value = lit; sea.u.beamA.value = t * 0.45;
  if (lit) { glow.position.copy(bigHalo.position); glow.intensity = lit * (one ? 160 : ice ? 14 : 60); glow.distance = one ? 40 : 16; } else glow.distance = 11;
  const answer = one && G.lit > 11 ? smoothstep(G.lit, 11, 13) * (0.5 + 0.5 * Math.sin(t * 2.1)) : 0; ship.visible = answer > 0; ship.material.opacity = answer; if (answer) { const a = (G.camS + 16) / R + Math.PI + 0.2; ship.position.set(Math.sin(a) * 420, 1.5, Math.cos(a) * 420); }
  farLight.visible = !one; if (!one) { farLight.position.set(...MAP.far); farLight.material.opacity = 0.12 + 0.88 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.9), 10); } // your light, still going round
  if (stage.sails) stage.sails.rotation.z = stage.spin * (sim.time - DT * (1 - al));

  for (const g of stage.gulls) { const a = g.a + t * g.w, yy = g.y + Math.sin(t * 0.4 + g.a) * 1.5; g.o.position.set(g.x + Math.sin(a) * g.r, yy, g.z + Math.cos(a) * g.r); g.o.rotation.y = a + (g.w < 0 ? Math.PI : 0); g.o.rotation.z = 0.1; const fl = Math.sin(t * g.f + g.a * 9) * (Math.sin(t * 0.5 + g.a * 3) > 0 ? 0.5 : 0.08); g.L.rotation.x = -fl; g.Rr.rotation.x = Math.PI + fl; g.o.visible = Math.abs(yy - y) < 40; }
  for (const m of stage.mist) { m.s += m.v * dt; place(m.s, m.y + Math.sin(t * 0.1 + m.s) * 0.8, m.z, m.o.position); m.o.material.opacity = m.op * (0.7 + 0.3 * Math.sin(t * 0.2 + m.y)); m.o.material.color.copy(mood.fog).lerp(WHITE, 0.15); m.o.visible = Math.abs(m.y - y) < 22; }
  for (const d of drops) if (d.o.visible) { d.life -= dt; if (d.life <= 0) { d.o.visible = false; continue; } d.v.y -= 11 * dt; d.o.position.addScaledVector(d.v, dt); d.o.scale.setScalar(0.12 + 0.3 * d.k * (1 - d.life)); d.o.material.opacity = Math.min(0.75, d.life * 1.4); }
  renderer.render(scene, cam);
}

function resize() { renderer.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1 ? 54 : 46; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

(async () => {
  actors = await loadActors(); hero = new Castaway(actors, scene); await openMap(MAPS[opts.map] ? opts.map : 1);
  document.body.classList.add('ready'); title();
  window.UNLIT = { audio, Audio, G, MAPS, sim: () => sim, map: () => MAP, openMap, frame, begin, aim, setAbs: (v) => (absolute = v), snap, renderer, resetView() { prev = snap(); G.camS = sim.s; G.camY = sim.y; G.peak = sim.y; } };
  let last = performance.now(); const loop = (n) => { requestAnimationFrame(loop); if (!window.UNLIT.manual) frame(Math.min(0.1, Math.max(0, n - last) / 1000)); last = n; }; requestAnimationFrame(loop);
})().catch((e) => { $('load').textContent = 'The game could not load: ' + e.message; console.error(e); });
