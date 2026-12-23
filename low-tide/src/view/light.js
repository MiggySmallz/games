// Time of day, lamps, torches and what wardens can see. Everything is drawn small, one dot per art pixel,
// then blown up with the rest, so light has the same chunky edges as the things it falls on.
import { makeCanvas } from '../art/canvas.js';
import { glow } from '../art/scene.js';
import { clamp, lerp } from '../core.js';
import { opaqueAt } from '../sim/world.js';

// minutes since midnight, then the colour the world is multiplied by
const SKY = [[360, 255, 206, 196], [400, 255, 228, 208], [470, 255, 255, 250], [1040, 255, 255, 250], [1100, 255, 236, 204], [1160, 250, 200, 164], [1205, 196, 150, 178], [1250, 112, 108, 172], [1300, 72, 78, 142], [1480, 64, 70, 134], [1560, 74, 80, 142]];
const ROOM = { house: [[255, 240, 220], [138, 116, 146]], cellar: [[112, 96, 138], [104, 88, 132]], boathouse: [[206, 214, 222], [92, 98, 146]], lighthouse: [[255, 252, 244], [88, 92, 146]] };
const WET = { rain: [206, 214, 230], storm: [158, 166, 196], fog: [228, 232, 236], sun: [255, 255, 255] };
const RAYS = 26;

export function createLight() {
  const mk = () => { const c = makeCanvas(1, 1); return { c, x: c.getContext('2d') }; }, light = mk(), halo = mk(), cone = mk();
  const amb = [255, 255, 255], beams = new Map(); let W = 0, H = 0, ox = 0, oy = 0, night = 0;
  const api = {
    light: light.c, halo: halo.c, cone: cone.c, on: false, haloOn: false, coneOn: false,
    get night() { return night; },
    size(w, h) { if (w === W && h === H) return; W = w; H = h; for (const q of [light, halo, cone]) { q.c.width = w; q.c.height = h; q.x.imageSmoothingEnabled = false; } },
    // How dark is it, 0 to 1? Storms bring the lamps on early.
    begin(g, map, ax, ay) {
      ox = ax; oy = ay; const m = g.s.min, w = g.s.weather;
      if (map.indoors) { const day = clamp((1150 - m) / 90, 0, 1) * clamp((m - 340) / 60, 0.4, 1), [a, b] = ROOM[map.id] || ROOM.house; for (let i = 0; i < 3; i++) amb[i] = lerp(b[i], a[i], day); night = map.id === 'cellar' ? 1 : 1 - day; }
      else {
        let k = 0; while (k < SKY.length - 2 && SKY[k + 1][0] < m) k++; const a = SKY[k], b = SKY[k + 1], t = clamp((m - a[0]) / (b[0] - a[0]), 0, 1); for (let i = 0; i < 3; i++) amb[i] = lerp(a[i + 1], b[i + 1], t) * lerp(WET[w][i] / 255, 1, clamp((m - 1180) / 100, 0, 1) * 0.6);
        night = Math.max(clamp((m - 1120) / 120, 0, 1), w === 'storm' ? 0.45 : w === 'fog' ? 0.2 : 0);
      }
      api.on = Math.min(amb[0], amb[1], amb[2]) < 249; api.haloOn = night > 0.15; api.coneOn = false;
      if (api.on) { light.x.globalCompositeOperation = 'source-over'; light.x.globalAlpha = 1; light.x.fillStyle = `rgb(${amb[0] | 0},${amb[1] | 0},${amb[2] | 0})`; light.x.fillRect(0, 0, W, H); light.x.globalCompositeOperation = 'lighter'; }
      if (api.haloOn) { halo.x.globalCompositeOperation = 'source-over'; halo.x.globalAlpha = 1; halo.x.fillStyle = '#000'; halo.x.fillRect(0, 0, W, H); halo.x.globalCompositeOperation = 'lighter'; }
    },
    // A round pool. x, y and r in art pixels. h: how much of it hangs in the air as a haze
    pool(x, y, r, color, a = 1, h = 0.1) {
      x = Math.round(x) - ox; y = Math.round(y) - oy; if (x < -r || y < -r || x > W + r || y > H + r) return; const s = glow(r, color);
      if (api.on) { light.x.globalAlpha = a; light.x.drawImage(s, x - r, y - r); }
      if (api.haloOn && h > 0) { halo.x.globalAlpha = a * h; halo.x.drawImage(s, x - r, y - r); }
    },
    // Lit windows and the like: their own picture, added on top
    shine(img, x, y, a = 1, sx = 0, sy = 0, sw = img.width, sh = img.height) { if (!api.on) return; light.x.globalAlpha = a; light.x.drawImage(img, sx, sy, sw, sh, x - ox, y - oy, sw, sh); },
    // Which way light or a gaze reaches from here before something solid stops it
    reach(g, key, x, y, ang, half, range) {
      let b = beams.get(key); if (!b) beams.set(key, (b = { p: new Float32Array(RAYS * 2 + 2), x: NaN }));
      if (Math.abs(b.x - x) + Math.abs(b.y - y) + Math.abs(b.a - ang) * 2 + Math.abs(b.r - range) < 0.02) return b.p; b.x = x; b.y = y; b.a = ang; b.r = range;
      for (let i = 0; i <= RAYS; i++) { const a = ang - half + (i / RAYS) * half * 2, c = Math.cos(a), s = Math.sin(a), tx = Math.floor(x), ty = Math.floor(y); let d = 0.3, lx = tx, ly = ty; for (; d < range; d += 0.2) { const u = Math.floor(x + c * d), v = Math.floor(y + s * d); if (u === lx && v === ly) continue; lx = u; ly = v; if ((u !== tx || v !== ty) && opaqueAt(g, 'world', u, v)) { d = Math.min(range, d + 0.35); break; } } d = Math.min(d, range); b.p[i * 2] = (x + c * d) * 16; b.p[i * 2 + 1] = (y + s * d) * 16; }
      return b.p;
    },
    path(q, x, y, p) { q.beginPath(); q.moveTo(x * 16 - ox, y * 16 - oy); for (let i = 0; i <= RAYS; i++) q.lineTo(p[i * 2] - ox, p[i * 2 + 1] - oy); q.closePath(); },
    // A warden's view on the ground, and at night the torch that makes it
    gaze(g, w, half, range) {
      const x = w.x * 16 - ox, y = w.y * 16 - oy, R = range * 16; if (x < -R || y < -R || x > W + R || y > H + R) return;
      if (w.mode === 'distracted') return;
      const p = api.reach(g, w.id, w.x, w.y, w.ang ?? Math.PI / 2, half, range), hot = w.mode === 'chase' ? 1 : clamp(w.alert || 0, 0, 1), q = cone.x;
      if (!api.coneOn) { q.clearRect(0, 0, W, H); api.coneOn = true; }
      const rgb = w.kind === 'inspector' ? '190,150,255' : hot > 0.66 ? '255,96,72' : hot > 0.25 ? '255,176,72' : '255,240,190', a = 0.13 + hot * 0.22 + (w.kind === 'inspector' ? 0.1 : 0);
      const gr = q.createRadialGradient(x, y, 4, x, y, R); gr.addColorStop(0, `rgba(${rgb},${a * 1.5})`); gr.addColorStop(0.7, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},${a * 0.35})`); q.fillStyle = gr; api.path(q, w.x, w.y, p); q.fill();
      q.strokeStyle = `rgba(${rgb},${0.22 + hot * 0.45})`; q.lineWidth = 1; q.setLineDash([3, 3]); q.beginPath(); for (let i = 0; i <= RAYS; i++) q[i ? 'lineTo' : 'moveTo'](p[i * 2] - ox, p[i * 2 + 1] - oy); q.stroke(); q.setLineDash([]);
      if (night < 0.3) return;
      const hx = x + Math.cos(w.ang) * 6, hy = y - 8 + Math.sin(w.ang) * 4;
      for (const [k, s] of [[light.x, 1], [halo.x, g.s.weather === 'fog' ? 0.4 : 0.17]]) { if (k === light.x && !api.on) continue; const t = k.createRadialGradient(x, y, 2, x, y, R * 1.06), v = night * s; t.addColorStop(0, `rgba(255,236,178,${v})`); t.addColorStop(0.45, `rgba(255,222,150,${v * 0.78})`); t.addColorStop(0.85, `rgba(240,190,120,${v * 0.36})`); t.addColorStop(1, 'rgba(200,150,90,0)'); k.globalAlpha = 1; k.fillStyle = t; api.path(k, w.x, w.y, p); k.fill(); }
      api.pool(hx + ox, hy + oy, 14, '#ffe9b0', night, 0.5);
    },
    // The lighthouse, once somebody has bought it a new bulb
    sweep(x, y, t, a) { for (const o of [0, Math.PI]) { const g2 = t * 0.5 + o, L = 460; for (const [k, s] of [[light.x, 0.4], [halo.x, 0.13]]) { if (k === light.x ? !api.on : !api.haloOn) continue; const X = x - ox, Y = y - oy, gr = k.createRadialGradient(X, Y, 6, X, Y, L); gr.addColorStop(0, `rgba(255,246,205,${a * s})`); gr.addColorStop(1, 'rgba(255,236,170,0)'); k.globalAlpha = 1; k.fillStyle = gr; k.beginPath(); k.moveTo(X, Y); k.lineTo(X + Math.cos(g2 - 0.1) * L, Y + Math.sin(g2 - 0.1) * L * 0.6); k.lineTo(X + Math.cos(g2 + 0.1) * L, Y + Math.sin(g2 + 0.1) * L * 0.6); k.fill(); } } },
    forget() { beams.clear(); },
  };
  return api;
}
