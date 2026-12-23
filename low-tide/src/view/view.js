// Draws the world. Reads the game, never changes it.
import { GID, PLACED } from '../data/places.js';
import { MAPS } from '../sim/map.js';
import { canPlace, cropStage } from '../sim/farm.js';
import { sightCone, sightRange } from '../sim/law.js';
import { clamp, season } from '../core.js';
import { drawPerson } from '../art/people.js';
import * as A from '../art/scene.js';
import { createLight } from './light.js';
import { createFx } from './fx.js';

const T = 16, CS = A.CHUNK * T, FOAM = 8;
// How late the lights stay on, in minutes since midnight
const BED = { cottage: 1360, farmhouse: 1600, shop_grocer: 1290, shop_sweets: 1300, shop_hardware: 1270, estates: 1270, library: 1280, clinic: 1600, postoffice: 1280, station: 1600, pub: 1530, chippy: 1350, arcade: 1500, bnb: 1400, hotel: 1600, manor: 1450, townhall: 1330, church: 1340, boathouse: 1600, lighthouse: 1600, chipvan: 1380, stand: 0 };
const GLOW = { lamppost: '#ffcf87', claw: '#ff9ad0', helterskelter: '#ffd070', growlamp: '#ff8ad8', lantern: '#ffc470', stove: '#ff9a4a', arcade: '#ff9ad8', station: '#b8d0ff', clinic: '#d8f0ff', chippy: '#ffe0a0', church: '#ffd8a0' };

export function createView(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false }), light = createLight(), fx = createFx(), worlds = new Map(), settings = { shake: 1, flash: true };
  let Z = 3, Z0 = 3, DW = 0, DH = 0, ratio = 1, camX = 0, camY = 0, t = 0, soil = [], soilT = 0, soilMap = '', bubbles = [], pose = null, wiggle = 0, titleT = 0;
  const draws = [], pool = [], feet = new Map(), see = { x: 0, y: 0, w: 0, h: 0 };

  function resize() {
    if (canvas.style) canvas.style.width = canvas.style.height = ''; // measure the space there is, not the size set last time
    const cw = canvas.clientWidth || canvas.width || 1280, ch = canvas.clientHeight || canvas.height || 720, dpr = globalThis.devicePixelRatio || 1;
    let w = Math.max(1, Math.round(cw * dpr)), h = Math.max(1, Math.round(ch * dpr));
    const across = clamp(11.5 + ((cw - 360) / 640) * 13, 11.5, 25), down = ch / cw > 1.2 ? 99 : 14.5; // tiles we'd like to see
    let z = Math.max(1, Math.round(Math.max(w / (T * across), h / (T * down)))); if (h / (z * T) < 9 && z > 1) z--;
    let k = 1; while (z % 2 === 0 && w * h / (k * k) > 1.7e6 && k < 4) { z /= 2; k *= 2; } // big, dense screens: draw fewer dots and let the browser double them, which looks the same
    w = Math.ceil(w / k); h = Math.ceil(h / k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    if (canvas.style) { canvas.style.width = (w * k) / dpr + 'px'; canvas.style.height = (h * k) / dpr + 'px'; } // exactly whole dots, so nothing is stretched
    ratio = dpr / k; Z = Z0 = z; DW = w; DH = h; ctx.imageSmoothingEnabled = false; light.size(Math.ceil(w / z) + 2, Math.ceil(h / z) + 2);
  }
  function worldOf(map) { let w = worlds.get(map.id); if (!w) { const recs = A.prepare(map); worlds.set(map.id, (w = { recs, chunks: new Map(), season: '' })); } return w; }
  function chunk(w, map, cx, cy, se) { const k = cy * 64 + cx; let c = w.chunks.get(k); if (!c) w.chunks.set(k, (c = A.groundChunk(map, w.recs, cx, cy, se))); return c; }
  const sprite = (k, kind, a, b, x, y) => { const d = pool[draws.length] || (pool[draws.length] = {}); d.k = k; d.kind = kind; d.a = a; d.b = b; d.x = x; d.y = y; draws.push(d); return d; };
  const inView = (x, y, m = 44) => x > see.x - m && y > see.y - m && x < see.x + see.w + m && y < see.y + see.h + m + 24;

  // Where someone is in their stride, from how far they've really gone
  function stride(key, b, dt) { let f = feet.get(key); if (!f) feet.set(key, (f = { x: b.x, y: b.y, d: 0, idle: 0 })); const m = Math.hypot(b.x - f.x, b.y - f.y); f.x = b.x; f.y = b.y; if (m > 0 && m < 1.5) { f.d += m * 3; f.idle = 0; } else f.idle += dt; if (!b.moving && f.idle > 0.12) f.d = 0; return f.d; }
  function person(who, b, dt, opt) { const d = stride(opt?.key || who, b, dt), x = b.x * T, y = b.y * T; if (!inView(x, y)) return; sprite(y, 3, who, b, x, y).step = d; }

  function readSoil(g, map) { // soil is kept under text keys, so it's only sorted out now and then
    soil.length = 0; soilMap = map.id; soilT = 0.25; const pre = map.id + ':'; for (const k in g.s.soil) if (k.startsWith(pre)) { const i = k.indexOf(','), x = +k.slice(pre.length, i), y = +k.slice(i + 1); soil.push({ x, y, s: g.s.soil[k], n: 0, wn: 0, v: (x * 7 + y * 3) & 3, bed: map.ground[y * map.w + x] === GID.bed }); }
    const at = new Map(soil.map((q) => [q.y * 256 + q.x, q])); soil.at = at; for (const q of soil) q.n = (at.has((q.y - 1) * 256 + q.x) ? 1 : 0) + (at.has(q.y * 256 + q.x + 1) ? 2 : 0) + (at.has((q.y + 1) * 256 + q.x) ? 4 : 0) + (at.has(q.y * 256 + q.x - 1) ? 8 : 0);
  }
  const isWet = (x, y) => (soil.at?.get(y * 256 + x)?.s.wet ? 1 : 0);

  const litNow = (g, r, night) => { // is anyone in, and up?
    if (night < 0.12 + r.phase * 0.25) return 0; const m = g.s.min; if (r.type === 'lighthouse' || r.type === 'boathouse' || r.type === 'chipvan') { if (!g.s.owned[r.type]) return 0; }
    if (r.build) return m < BED[r.type] + (r.type === 'cottage' ? (r.phase - 0.5) * 110 : 0) ? 1 : 0; return r.type === 'claw' || r.type === 'helterskelter' ? (m < 1470 ? 1 : 0) : 1;
  };

  function draw(g, dt = 0, opts = {}) {
    if (!DW) resize(); dt = Math.min(dt, 0.1); t += dt; const s = g.s, p = s.player, map = MAPS[p.map] || MAPS.world, W = worldOf(map), se = map.indoors ? 'summer' : season(g);
    Z = map.indoors ? clamp(Math.min(Math.floor(DW / (map.w * T + 8)), Math.floor(DH / (map.h * T + 8))), Z0, Z0 + Math.max(1, Math.round(Z0 * 0.34))) : Z0; const vw = DW / Z, vh = DH / Z; // small rooms are shown a little closer
    if (W.season !== se) { W.chunks.clear(); W.season = se; }
    // ---- camera
    let fx0 = p.x * T, fy0 = p.y * T - 10; if (opts.title) { titleT += dt; const k = (Math.sin(titleT * 0.035 - 1.2) + 1) / 2; fx0 = (52 + k * 34) * T; fy0 = (43 - Math.sin(k * 5) * 1.5) * T; }
    const mw = map.w * T, mh = map.h * T; let cx = mw <= vw ? (mw - vw) / 2 : clamp(fx0 - vw / 2, 0, mw - vw), cy = mh <= vh ? (mh - vh) / 2 : clamp(fy0 - vh / 2, 0, mh - vh);
    camX = Math.round(cx * Z); camY = Math.round(cy * Z); if (fx.shake > 0 && settings.shake > 0) { const q = Math.min(1, fx.shake * 3) * settings.shake * 2.2 * Z; camX += Math.round((Math.random() - 0.5) * q); camY += Math.round((Math.random() - 0.5) * q); }
    see.x = camX / Z; see.y = camY / Z; see.w = vw; see.h = vh; const ax = Math.floor(see.x), ay = Math.floor(see.y), LW = Math.ceil(vw) + 2, LH = Math.ceil(vh) + 2;
    const world = () => ctx.setTransform(Z, 0, 0, Z, -camX, -camY), layer = (c, op, a = 1) => { ctx.globalCompositeOperation = op; ctx.globalAlpha = a; ctx.setTransform(Z, 0, 0, Z, ax * Z - camX, ay * Z - camY); ctx.drawImage(c, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; world(); };
    light.begin(g, map, ax, ay); const night = light.night, storm = s.weather === 'storm' && !map.indoors; fx.tick(dt, g, map, see, W.recs, night);

    // ---- ground
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; if (mw < vw || mh < vh || see.x < 0 || see.y < 0 || see.x + vw > mw || see.y + vh > mh) { ctx.fillStyle = '#17131f'; ctx.fillRect(0, 0, DW, DH); } world();
    const X0 = Math.max(0, Math.floor(see.x / CS)), Y0 = Math.max(0, Math.floor(see.y / CS)), X1 = Math.min(Math.ceil(mw / CS) - 1, Math.floor((see.x + vw) / CS)), Y1 = Math.min(Math.ceil(mh / CS) - 1, Math.floor((see.y + vh) / CS)), sf = Math.floor(t * (storm ? 9 : 5.5)) % A.SEA_N, ff = Math.floor(t * (storm ? 5 : 3.2)) % FOAM; let spare = 1, waves = null;
    for (let j = Y0; j <= Y1; j++) for (let i = X0; i <= X1; i++) { const c = chunk(W, map, i, j, se); if (c.sea) { waves ||= A.sea(sf, storm); const cw = Math.min(CS, mw - i * CS), ch = Math.min(CS, mh - j * CS); ctx.drawImage(waves, 0, 0, cw, ch, i * CS, j * CS, cw, ch); } ctx.drawImage(c.c, i * CS, j * CS); if (c.foam) { if (c.frames[ff] === undefined && (spare > 0 || !c.frames.length)) { c.frames[ff] = c.foam(ff, FOAM); spare--; } let f = c.frames[ff]; if (f === undefined) f = c.frames.find((q) => q); if (f) ctx.drawImage(f, i * CS, j * CS); } }
    if (spare > 0) ahead: for (const d of [1, 2]) for (let j = Y0 - d; j <= Y1 + d; j++) for (let i = X0 - d; i <= X1 + d; i++) if (i >= 0 && j >= 0 && i * CS < mw && j * CS < mh && !W.chunks.has(j * 64 + i)) { chunk(W, map, i, j, se); break ahead; } // paint the next one before it's needed
    if (soilMap !== map.id || (soilT -= dt) < 0) readSoil(g, map);
    for (const q of soil) { const x = q.x * T, y = q.y * T; if (!inView(x + 8, y + 8, 12)) continue; if (!q.bed) ctx.drawImage(A.soilSprite(false, q.n, q.v), x, y); if (q.s.wet) { if (q.bed) ctx.drawImage(A.wetBed(q.v), 3, 3, 10, 10, x + 3, y + 3, 10, 10); else ctx.drawImage(A.soilSprite(true, isWet(q.x, q.y - 1) + isWet(q.x + 1, q.y) * 2 + isWet(q.x, q.y + 1) * 4 + isWet(q.x - 1, q.y) * 8, q.v), x, y); } if (q.s.fert) ctx.drawImage(A.fertSprite(q.s.fert, q.v), x, y); }
    if (!map.indoors && !opts.title) { const half = sightCone / 2, range = sightRange(g); for (const w of s.wardens) if (!w.away) light.gaze(g, w, half, w.mode === 'chase' ? range + 1 : range); if (light.coneOn) layer(light.cone, 'source-over'); }
    if (opts.target) { const b = A.bracket(), k = Math.sin(t * 5) > 0.3 ? 1 : 0; ctx.drawImage(b, opts.target.x * T - 2 - k, opts.target.y * T - 2 - k, 20 + k * 2, 20 + k * 2); }

    // ---- everything that stands up, sorted by its feet
    draws.length = 0; const pfx = p.x * T, pfy = p.y * T, wind = fx.wind;
    // A light reaches further than the lamp it comes from. Things turn see-through only while they really hide you.
    for (const r of W.recs) { const x = r.x * T, glow = light.on ? (r.type === 'window' ? 40 : r.light * T) : 0, side = Math.max(16, glow), h = Math.max((r.h + r.up) * T + 16, glow + 16); if (x + r.w * T + side < see.x || x - side > see.x + vw || r.base + 4 + glow < see.y || r.base - h > see.y + vh) continue; const hidden = p.hidden === r.i;
      if (opts.title || hidden || r.flat || !(r.up || r.h > 1) || r.type === 'bunting' || pfy >= r.base - 2 || !r.pic) r.over = false; else { const k = A.covered(r.pic, pfx - 6 - x + r.pic.ox, pfy - 22 - r.base + r.pic.oy, 12, 20); r.over = k > (r.over ? 0.2 : 0.4); } const to = r.over ? 0.5 : 1; if (r.fade !== to) r.fade = Math.abs(r.fade - to) < 0.02 ? to : r.fade + (to - r.fade) * Math.min(1, dt * 11);
      sprite(r.flat ? r.base - 40 : r.k, 1, r, hidden, x, r.base); }
    for (const q of soil) if (q.s.crop && inView(q.x * T + 8, q.y * T + 8, 40)) sprite(q.y * T + 11, 2, q, null, q.x * T, q.y * T + T);
    for (const o of s.objs) if (o.map === map.id && inView(o.x * T + 8, o.y * T + 8, 24 + (PLACED[o.type].light || 0) * T)) sprite(o.y * T + 14, 4, o, null, o.x * T, o.y * T + T);
    if (map.id === 'world') { for (const q of s.forage) if (inView(q.x * T + 8, q.y * T + 8, 10)) sprite(q.y * T + 8, 5, q, null, Math.floor(q.x) * T, Math.floor(q.y) * T); for (const b of fx.birds) if (inView(b.x, b.y - b.z, 20)) sprite(b.z > 14 ? b.y + 60 : b.y, 6, b, null, 0, 0); }
    for (const id in s.people) { const b = s.people[id]; if (!b.away && b.map === map.id) person(id, b, dt); }
    for (const w of s.wardens) if ((w.map ?? 'world') === map.id && !w.away) person(w.look || (w.kind === 'inspector' ? 'inspector' : 'warden'), w, dt, { key: w.id });
    for (const w of s.workers) if (w.map === map.id && !w.away) person(w.look || `worker:${w.role}:0`, w, dt, { key: w.id });
    if (p.hidden == null && !opts.title) person('player', p, dt); if (opts.ghost) sprite(1e9, 7, opts.ghost, null, opts.ghost.x * T, opts.ghost.y * T + T);
    draws.sort((a, b) => a.k - b.k);
    if (pose && (pose.t -= dt) <= 0) pose = null;
    for (const d of draws) drawOne(g, d, se, night, wind, dt);

    // ---- light, weather, and what must stay readable on top
    fx.draw(ctx, t);
    if (light.on || light.haloOn) {
      if (!map.indoors && night > 0.2 && !opts.title && p.hidden == null) light.pool(pfx, pfy - 8, 44, '#6a70a0', night * 0.55, 0); fx.glows(light);
      if (s.owned.lighthouse && !map.indoors && night > 0.3) { const r = W.recs.find((q) => q.type === 'lighthouse'); if (r) light.sweep(r.x * T + 32, r.base - 160, t, night); }
      if (light.on) layer(light.light, 'multiply'); if (light.haloOn) layer(light.halo, 'lighter');
    }
    const clear = []; if (s.weather === 'fog' && !map.indoors) { clear.push([opts.title ? -999 : pfx, pfy - 8, 88, 0.95]); if (night > 0.3) for (const r of W.recs) if (r.type === 'lamppost' && inView(r.x * T, r.base, 60)) clear.push([r.x * T + 8, r.base - 30, 40, 0.6]); }
    const wx = fx.weather(g, map, ax, ay, LW, LH, dt, clear, settings.flash); if (wx) layer(wx, 'source-over');
    if (map.indoors && (mw < vw || mh < vh)) { ctx.fillStyle = '#17131f'; const x0 = Math.floor(see.x) - 2, y0 = Math.floor(see.y) - 2, w = Math.ceil(vw) + 4, h = Math.ceil(vh) + 4; if (mw < vw) { ctx.fillRect(x0, y0, -x0, h); ctx.fillRect(mw, y0, w, h); } if (mh < vh) { ctx.fillRect(x0, y0, w, -y0); ctx.fillRect(x0, mh, w, h); } } // no light on the dark round the edge
    if (!opts.title) marks(g, map, opts, dt); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    if (fx.red > 0) { ctx.globalAlpha = Math.min(1, fx.red) * (settings.flash ? 0.14 : 0.07); ctx.fillStyle = '#d9534f'; for (let i = 1; i < 6; i++) { const e = i * 4 * Z; ctx.fillRect(0, 0, DW, e); ctx.fillRect(0, DH - e, DW, e); ctx.fillRect(0, e, e, DH - 2 * e); ctx.fillRect(DW - e, e, e, DH - 2 * e); } ctx.globalAlpha = 1; } // steps of red that deepen towards the edge
    if (fx.fade > 0) { ctx.globalAlpha = Math.min(1, fx.fade); ctx.fillStyle = '#17131f'; ctx.fillRect(0, 0, DW, DH); ctx.globalAlpha = 1; }
  }

  function drawOne(g, d, se, night, wind, dt) {
    const s = g.s, { a, x, y } = d;
    if (d.kind === 1) { const r = a, sway = A.isSwaying(r.type), n = A.animated[r.type]; let f = 0, dx = 0;
      if (sway) { f = Math.floor(t * 1.5 * wind + r.phase * 9 + r.x * 0.35) & 3; if (d.b) { wiggle -= dt; if (wiggle < -2.5) wiggle = 0.5; if (wiggle > 0) dx = Math.sin(wiggle * 40) > 0 ? 1 : 0; } } else if (n) f = Math.floor(t * (r.type === 'bunting' ? 2 * wind : 7) + r.phase * 5) % n;
      const q = A.propSprite(r.type, r.v, r.hue, se, f, r.near); r.smoke = q.smoke; r.pic = q; if (r.fade < 1) ctx.globalAlpha = r.fade; ctx.drawImage(q.c, x - q.ox + dx, y - q.oy + (r.type === 'boat' ? Math.round(Math.sin(t * 1.4 + r.phase * 6)) : 0)); const on = light.on && (r.light || q.l) ? litNow(g, r, night) * (r.type === 'stove' || r.type === 'lantern' || r.type === 'growlamp' ? 1 : Math.min(1, night * 1.6)) : 0;
      if (on && q.l) { ctx.globalAlpha = on * r.fade; ctx.drawImage(q.l, x - q.ox, y - q.oy); light.shine(q.l, x - q.ox, y - q.oy, on * r.fade); } ctx.globalAlpha = 1;
      if (on && r.light) { const c = GLOW[r.type] || '#ffc880', wob = r.type === 'stove' || r.type === 'lantern' ? 0.92 + Math.sin(t * 9 + r.phase * 9) * 0.05 + Math.sin(t * 23) * 0.03 : 1, R = Math.round(r.light * T); if (r.type === 'lamppost') { light.pool(x + 8, y - 5, R - 2, c, on * 0.74, 0.04); light.pool(x + 8, y - 40, 24, c, on * 0.55, 0.5); } else if (r.type === 'lighthouse') light.pool(x + 32, y - 160, 70, '#fff0c0', on, 0.35); else if (r.build) { light.pool(x + (r.w >> 1) * T + 8, y + 4, R, c, on * 0.72, 0.05); if (r.w > 5) { light.pool(x + 18, y, R - 8, c, on * 0.4, 0.03); light.pool(x + r.w * T - 18, y, R - 8, c, on * 0.4, 0.03); } } else light.pool(x + r.w * 8, y - 10, R, c, on * wob * 0.95, 0.12); } else if (r.type === 'window' && night < 0.9) light.pool(x + 8, y + 10, 38, '#fff0d0', (1 - night) * 0.35, 0);
      if (d.b && Math.sin(t * 0.9) < 0.97) { const ey = y - (r.up ? 20 : 8), ex = x + r.w * 8 - 1; ctx.fillStyle = '#ffffff'; ctx.fillRect(ex - 3, ey, 3, 2); ctx.fillRect(ex + 2, ey, 3, 2); ctx.fillStyle = '#2a2233'; const l = Math.sin(t * 1.7) > 0 ? 1 : 0; ctx.fillRect(ex - 3 + l, ey, 2, 2); ctx.fillRect(ex + 2 + l, ey, 2, 2); }
    } else if (d.kind === 2) { const c = a.s.crop, st = cropStage(c), f = Math.floor(t * (c.dead ? 0 : 2.4 * Math.min(1.6, wind)) + a.v * 1.3 + a.x * 0.7) & 3, q = A.cropSprite(c.id, st, f, c.dead); ctx.drawImage(q.c, x - q.ox, y - q.oy); if (q.l && light.on) { light.shine(q.l, x - q.ox, y - q.oy, night); if (st > 1) light.pool(x + 8, y - 14, 14 + st * 5, c.id === 'cometcress' ? '#ffe27a' : '#8fa8ff', night * 0.42, 0.35); } if (st === 4 && !c.dead && ((t * 0.8 + a.x * 0.37 + a.y * 0.21) % 3) < 0.35) { const k = ((t * 0.8 + a.x * 0.37 + a.y * 0.21) % 3) < 0.17 ? 1 : 2, sx = x + 3 + ((a.x * 5 + a.y * 3) & 7), sy = y - 17 - ((a.x * 3) & 7); ctx.fillStyle = '#fffbe0'; ctx.fillRect(sx - k, sy, k * 2 + 1, 1); ctx.fillRect(sx, sy - k, 1, k * 2 + 1); }
    } else if (d.kind === 3) { const b = d.b, X = Math.round(x * Z) / Z, Y = Math.round(y * Z) / Z; ctx.save(); ctx.translate(X, Y); const me = a === 'player'; drawPerson(ctx, a, 0, 0, { dir: b.dir, step: Math.floor(d.step) & 3, moving: !!b.moving && d.step > 0, t, fx: b.fx?.length ? b.fx.map((q) => q.id || q) : NONE, pose: me && pose ? pose.k : b.anim?.kind || null, shadow: true, sneak: !!b.sneak }); ctx.restore(); if (light.on && b.fx?.some?.((q) => (q.id || q) === 'glowing')) light.pool(x, y - 10, 42, '#c6ff5e', 0.8, 0.3);
    } else if (d.kind === 4) { const o = a, on = !!o.job && !(o.job.left <= 0); let near = null; if (o.type === 'hedge') { const is = (i) => s.objs.some((q) => q.map === o.map && q.type === 'hedge' && q.x === o.x + i && q.y === o.y), l = is(-1), r = is(1); near = { l, r, k: (l ? 1 : 0) + (r ? 2 : 0) + 'x' + (o.x & 3), tx: o.x & 3, ty: 0 }; } const q = A.placedSprite(o.type, se, on ? Math.floor(t * 6) & 3 : 0, on, near); ctx.drawImage(A.blob(18, 6), x + 1, y - 5); ctx.drawImage(q.c, x - q.ox, y - q.oy); if (q.l && light.on && night > 0.15) { light.shine(q.l, x - q.ox, y - q.oy, night); light.pool(x + 8, y - 10, PLACED[o.type].light * T, '#ffcf87', night * 0.9, 0.12); }
    } else if (d.kind === 5) { const im = A.forageSprite(a.item); ctx.drawImage(A.blob(12, 4), x + 2, y + 10); ctx.drawImage(im, x + 8 - (im.width >> 1), y + 13 - im.height);
    } else if (d.kind === 6) fx.drawBird(ctx, a);
    else { const q = A.placedSprite(a.type, se, 0, false, ALONE); ctx.globalAlpha = 0.4; ctx.fillStyle = canPlace(g, a.x, a.y) ? '#b5d673' : '#d9534f'; ctx.fillRect(x + 1, y - 15, 14, 14); ctx.globalAlpha = 0.65; ctx.drawImage(q.c, x - q.ox, y - q.oy); ctx.globalAlpha = 1; }
  }
  const NONE = [], ALONE = { l: false, r: false, k: 'alone', tx: 0, ty: 0 };

  function marks(g, map, opts, dt) {
    const s = g.s, bob = Math.round(Math.sin(t * 5) * 2);
    if (map.id === 'world') for (const w of s.wardens) { if (w.away) continue; const x = Math.round(w.x * T), y = Math.round(w.y * T) - 34; if (!inView(x, y)) continue; const c = w.mode === 'chase' ? '!' : w.mode === 'curious' || w.mode === 'search' ? '?' : null; if (c) { const m = A.mark(c); ctx.drawImage(m, x - (m.width >> 1), y - m.height + (c === '!' ? bob : 0)); } else if (w.alert > 0.04) { ctx.fillStyle = '#2a2233'; ctx.fillRect(x - 7, y - 4, 14, 4); ctx.fillStyle = w.alert > 0.66 ? '#ff5a4d' : '#ffd95c'; ctx.fillRect(x - 6, y - 3, Math.round(12 * w.alert), 2); } }
    for (const o of s.orders) if (o.state === 'accepted' && o.day === s.day && s.min >= o.from - 10 && s.min <= o.to) { const b = s.people[o.who]; if (b && !b.away && b.map === map.id && inView(b.x * T, b.y * T)) { const im = A.parcel(); ctx.drawImage(im, Math.round(b.x * T) - (im.width >> 1), Math.round(b.y * T) - 44 + bob); } }
    for (const o of s.objs) if (o.map === map.id && o.job && o.job.left <= 0 && inView(o.x * T, o.y * T)) { const im = A.arrow('down'); ctx.drawImage(im, o.x * T + 8 - (im.width >> 1), o.y * T - 22 + bob); }
    if (opts.marker && opts.marker.map === map.id) { const mx = opts.marker.x * T + (Number.isInteger(opts.marker.x) ? 8 : 0), my = opts.marker.y * T + (Number.isInteger(opts.marker.y) ? 8 : 0), pad = 14, L = see.x + pad, Rr = see.x + see.w - pad, U = see.y + 34, B = see.y + see.h - 44; let tall = 27; for (const id in s.people) { const b = s.people[id]; if (!b.away && b.map === map.id && Math.abs(b.x * T - mx) < 14 && Math.abs(b.y * T - my) < 14) { tall = 40; break; } } if (mx > L && mx < Rr && my - 30 > U - 30 && my < B + 30) { const im = A.arrow('down'); ctx.drawImage(im, Math.round(mx) - (im.width >> 1), Math.round(my) - tall + bob); } else { const px = clamp(mx, L, Rr), py = clamp(my, U, B), ex = Math.abs(mx - px) > Math.abs(my - py), im = A.arrow(ex ? (mx > px ? 'right' : 'left') : my > py ? 'down' : 'up'); ctx.globalAlpha = 0.9; ctx.drawImage(im, Math.round(px - im.width / 2 + (ex ? bob : 0)), Math.round(py - im.height / 2 + (ex ? 0 : bob))); ctx.globalAlpha = 1; } }
    for (let i = 0; i < bubbles.length; i++) if ((bubbles[i].left -= dt) <= 0) bubbles.splice(i--, 1);
    for (const b of bubbles) bubble(g, map, b); if (g.rt.bubbles) for (const b of g.rt.bubbles) if (b.until === undefined || b.until > s.min || b.until > t) bubble(g, map, b);
  }
  function bubble(g, map, b) {
    const at = b.who != null ? g.s.people[b.who] || g.s.wardens.find((w) => w.id === b.who) || g.s.workers.find((w) => w.id === b.who) || (b.who === 'player' ? g.s.player : b) : b; if (at?.x == null || (at.map && at.map !== map.id)) return;
    const u = Math.max(1, Math.round(ratio)), size = Math.round(15 * ratio), bx = Math.round(at.x * T * Z - camX), by = Math.round((at.y * T - 38) * Z - camY); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = `${size}px "Jersey", ui-rounded, sans-serif`; ctx.textBaseline = 'middle';
    if (!b.lines || b.size !== size) { b.size = size; b.lines = []; let l = ''; for (const w of String(b.text).split(' ')) { const n = l ? l + ' ' + w : w; if (l && ctx.measureText(n).width > 190 * ratio) { b.lines.push(l); l = w; } else l = n; } b.lines.push(l); b.w = Math.max(...b.lines.map((q) => ctx.measureText(q).width)); }
    const w = Math.ceil(b.w) + 16 * u, h = b.lines.length * Math.round(size * 1.15) + 9 * u, x = clamp(bx - (w >> 1), 4, Math.max(4, DW - w - 4)), y = clamp(by - h - 6 * u, 4, DH - h - 8), k = 2 * u;
    ctx.fillStyle = '#2a2233'; ctx.fillRect(x + k, y - k, w - 2 * k, h + 2 * k); ctx.fillRect(x - k, y + k, w + 2 * k, h - 2 * k); ctx.fillRect(x, y, w, h); ctx.fillStyle = '#fff8e3'; ctx.fillRect(x + k, y, w - 2 * k, h); ctx.fillRect(x, y + k, w, h - 2 * k); ctx.fillStyle = '#2a2233'; ctx.fillRect(bx - 3 * k, y + h, 6 * k, k); ctx.fillRect(bx - 2 * k, y + h + k, 4 * k, k); ctx.fillRect(bx - k, y + h + 2 * k, 2 * k, k); ctx.fillStyle = '#fff8e3'; ctx.fillRect(bx - 2 * k, y + h, 4 * k, k); ctx.fillRect(bx - k, y + h + k, 2 * k, k);
    ctx.fillStyle = b.loud ? '#a8324a' : '#2a2233'; b.lines.forEach((q, i) => ctx.fillText(q, x + 8 * u, y + 4 * u + (i + 0.55) * Math.round(size * 1.15))); ctx.setTransform(Z, 0, 0, Z, -camX, -camY);
  }

  function on(e, g) {
    fx.event(e, g); if (['dig', 'water', 'plant', 'harvest', 'morning', 'door', 'place', 'pickup', 'pulled'].includes(e.t)) soilT = -1;
    if (e.t === 'shout') { bubbles = bubbles.filter((b) => b.who !== e.id); bubbles.push({ who: e.id, x: e.x, y: e.y, text: e.text, left: 2.6, loud: true }); } else if (e.t === 'tut') bubbles.push({ who: e.id, x: e.x, y: e.y, text: 'Tut.', left: 1.4 });
    else if (e.t === 'caught') pose = { k: 'caught', t: 1.5 }; else if (e.t === 'dig') pose = { k: 'dig', t: 0.22 }; else if (e.t === 'water') pose = { k: 'water', t: 0.3 }; else if (e.t === 'door' || e.t === 'morning') { feet.clear(); light.forget(); bubbles.length = 0; }
  }
  return {
    resize, draw, on, settings,
    toTile: (cx, cy) => { const r = canvas.getBoundingClientRect?.() || { left: 0, top: 0 }; return { x: ((cx - r.left) * ratio + camX) / Z / T, y: ((cy - r.top) * ratio + camY) / Z / T }; },
    toScreen: (x, y) => { const r = canvas.getBoundingClientRect?.() || { left: 0, top: 0 }; return { x: (x * T * Z - camX) / ratio + r.left, y: (y * T * Z - camY) / ratio + r.top }; },
    get zoom() { return Z; }, get fx() { return fx; },
  };
}
