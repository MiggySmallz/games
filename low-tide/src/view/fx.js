// Bits that fly about: soil, sparkles, coins, smoke, birds, leaves, rain. Nothing here changes the game.
import { GID } from '../data/places.js';
import { CROPS } from '../data/plants.js';
import { makeCanvas } from '../art/canvas.js';
import { gull, butterfly, fogTile, rainTile, hole, WX } from '../art/scene.js';
import { season } from '../core.js';

const R = Math.random, MAX = 420, between = (a, b) => a + R() * (b - a);
export function createFx() {
  const P = []; let n = 0; for (let i = 0; i < MAX; i++) P.push({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, life: 0, max: 1, c: '#fff', s: 1, k: 0 });
  // k: 0 dot that falls to its own ground, 1 floats, 2 smoke, 3 splash ring, 4 twinkle, 5 heart, 6 leaf, 7 firefly, 8 note or word
  const add = (x, y, z, vx, vy, vz, life, c, s = 1, k = 0, g = 240) => { const p = n < MAX ? P[n++] : P[(R() * MAX) | 0]; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.life = p.max = life; p.c = c; p.s = s; p.k = k; p.g = g; };
  const burst = (x, y, z, count, cols, sp = 40, up = 90, life = 0.5, s = 1, k = 0) => { for (let i = 0; i < count; i++) { const a = R() * 6.28, v = sp * (0.4 + R() * 0.6); add(x + Math.cos(a) * 2, y + Math.sin(a) * 1.5, z, Math.cos(a) * v, Math.sin(a) * v * 0.5, up * (0.5 + R() * 0.5), life * between(0.7, 1.3), cols[(R() * cols.length) | 0], R() < 0.4 ? s + 1 : s, k); } };
  const sparkle = (x, y, cols, count = 8) => { for (let i = 0; i < count; i++) add(x + between(-9, 9), y + between(-2, 3), between(2, 20), 0, 0, between(4, 14), between(0.4, 1), cols[(R() * cols.length) | 0], 1, 4); };
  const birds = [], flies = []; let mob = null, flash = 0, thunder = 6, shake = 0, fade = 0, red = 0, mapId = '', smokeT = 0, wind = 0, leafT = 0, fogX = 0, rainY = 0;
  const wx = makeCanvas(1, 1), wc = wx.getContext('2d'); let WW = 0, HH = 0;

  function gullsFor(map) { birds.length = 0; if (map.indoors) return; const homes = [[45, 48], [52, 45], [66, 58], [64, 65], [94, 39], [100, 45], [73, 45], [30, 52], [81, 49], [63, 24], [20, 52]]; for (const [x, y] of homes) if (x < map.w && y < map.h) birds.push({ x: x * 16 + 8, y: y * 16 + 10, hx: x * 16 + 8, hy: y * 16 + 10, z: 0, vx: 0, vy: 0, st: 0, t: between(0, 4), f: 0, flip: R() < 0.5 }); }
  const api = {
    get shake() { return shake; }, get flash() { return flash; }, get fade() { return fade; }, get red() { return red; }, set fade(v) { fade = v; },
    birds, wind: 1,
    event(e, g) {
      const X = (e.x ?? g.s.player.x) * 16, Y = (e.y ?? g.s.player.y) * 16, tile = Number.isInteger(e.x), x = tile ? X + 8 : X, y = tile ? Y + 11 : Y, here = !e.map || e.map === g.s.player.map;
      switch (e.t) {
        case 'dig': if (here) burst(x, y, 2, 12, ['#5a3a3a', '#7a5142', '#9c6d4e', '#3d2735'], 34, 90, 0.45, 1); break;
        case 'water': if (here) for (let i = 0; i < 12; i++) add(x + between(-7, 7), y + between(-5, 4), between(6, 13), between(-5, 5), 0, 20, between(0.25, 0.5), R() < 0.5 ? '#96c9e3' : '#dff0ea', 1); break;
        case 'plant': if (here) burst(x, y, 3, 7, ['#7a5142', '#9c6d4e', '#b5d673'], 20, 60, 0.4); break;
        case 'harvest': if (here) { const c = CROPS[e.stack?.base || e.stack?.item]?.color; burst(x, y, 6, 9, ['#4c9150', '#82b858', '#b5d673'], 36, 100, 0.55); sparkle(x, y, c ? [c, '#ffffff', c] : ['#fff3a0', '#ffffff'], 9); } break;
        case 'place': if (here) burst(x, y + 3, 0, 9, ['#e8e4d4', '#c4c4bd'], 40, 22, 0.35, 1); break;
        case 'pickup': if (here) sparkle(x, y, ['#fff8e3', '#ffe98a'], 6); break;
        case 'pulled': if (here) burst(x, y, 5, 14, ['#5a3a3a', '#4c9150', '#9c6d4e'], 45, 110, 0.6, 1); break;
        case 'mix': case 'mixdone': if (here) sparkle(x, y - 10, ['#ee92a8', '#96c9e3', '#ffe98a', '#b5d673'], 14); break;
        case 'deal': for (let i = 0; i < 9; i++) add(x + between(-3, 3), y, between(12, 20), between(-26, 26), between(-6, 6), between(50, 110), 0.8, R() < 0.5 ? '#f5be45' : '#ffe98a', 2); break;
        case 'dealt': for (let i = 0; i < 4; i++) add(x, y, 16, between(-18, 18), 0, 70, 0.6, '#f5be45', 1); break;
        case 'customer': { const p = g.s.people[e.id]; if (p) for (let i = 0; i < 7; i++) add(p.x * 16 + between(-9, 9), p.y * 16, between(16, 30), 0, 0, between(10, 22), between(0.8, 1.5), '#ff7fa8', 1, 5); break; }
        case 'discover': case 'rank': sparkle(g.s.player.x * 16, g.s.player.y * 16, ['#ffe98a', '#ee92a8', '#96c9e3', '#b5d673', '#cfa8dc'], 30); break;
        case 'quest': if (e.done) sparkle(g.s.player.x * 16, g.s.player.y * 16, ['#ffe98a', '#ffffff'], 16); break;
        case 'step': { const k = e.ground; if (k === GID.sand || k === GID.wetsand || k === GID.path || k === GID.farm) { const c = k === GID.path ? '#e6cda5' : k === GID.farm ? '#aa8f5e' : '#f8ecc8'; for (let i = 0; i < (e.sneak ? 1 : 3); i++) add(X + between(-4, 4), Y, 1, between(-8, 8), between(-2, 2), 16, 0.28, c, 1); } else if (g.s.weather === 'rain' || g.s.weather === 'storm') for (let i = 0; i < 3; i++) add(X + between(-4, 4), Y, 1, between(-18, 18), 0, 34, 0.24, '#a5d8e0', 1); break; }
        case 'hide': case 'unhide': burst(X, Y, 6, 10, ['#2f6b4a', '#4c9150', '#82b858'], 34, 60, 0.5); break;
        case 'door': fade = 1; break; case 'morning': fade = 1.6; break;
        case 'spotted': shake = Math.max(shake, 0.35); red = 0.6; break; case 'caught': shake = 0.6; red = 1; break; case 'raided': shake = 0.5; break;
        case 'gulls': mob = { x: X, y: Y, t: 8 }; for (let i = birds.length; i < 24; i++) birds.push({ x: X + between(-260, 260), y: Y - between(160, 240), z: 60, vx: 0, vy: 0, hx: -1, st: 2, t: 0, f: 0, extra: true }); for (const b of birds) { if (b.extra || Math.hypot(b.x - X, b.y - Y) < 300) { b.st = 2; b.a = R() * 6.28; b.r = between(8, 30); } } for (let i = 0; i < 10; i++) add(X + between(-6, 6), Y, 14, between(-30, 30), between(-10, 10), 60, 0.7, '#f5be45', 2); break;
      }
    },
    tick(dt, g, map, v, recs, night) { // v: what's on screen, in art pixels
      if (map.id !== mapId) { mapId = map.id; n = 0; gullsFor(map); mob = null; flies.length = 0; }
      const w = g.s.weather, se = season(g), out = !map.indoors, wild = w === 'storm' ? 3 : w === 'rain' ? 1.7 : 1; api.wind = wild; wind += dt * wild;
      shake = Math.max(0, shake - dt); fade = Math.max(0, fade - dt * 3.4); red = Math.max(0, red - dt * 1.6); flash = Math.max(0, flash - dt * 4);
      if (out && w === 'storm' && (thunder -= dt) < 0) { thunder = between(5, 15); flash = 1; }
      for (let i = 0; i < n; i++) { const p = P[i]; if ((p.life -= dt) <= 0) { P[i] = P[--n]; P[n] = p; i--; continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.k === 0) { p.vz -= p.g * dt; if (p.z < 0) { p.z = 0; p.vx *= 0.3; p.vz = 0; p.vy = 0; } } else if (p.k === 2) { p.vx += (6 * wild - p.vx) * dt; } else if (p.k === 6) { p.vx = 14 * wild + Math.sin(p.life * 5 + p.y) * 14; if (p.z <= 0) { p.z = 0; p.vx = p.vz = 0; } } else if (p.k === 7) { p.vx += between(-40, 40) * dt * 4; p.vz += between(-30, 30) * dt * 4; p.vx *= 0.97; p.vz *= 0.97; } }
      if (!out) return;
      if ((smokeT -= dt) < 0) { smokeT = 0.28; for (const r of recs) if (r.smoke && r.type !== 'boathouse' && (r.i * 7 + ((g.s.min / 90) | 0)) % 3 && r.x * 16 < v.x + v.w + 60 && r.x * 16 + 180 > v.x && r.base > v.y && r.base < v.y + v.h + 260) for (const [a, b] of r.smoke) if (R() < 0.6) add(r.x * 16 + a, r.base + b, 0, between(0, 3), 0, between(9, 14), between(1.6, 2.6), '#e8e4dc', 2, 2); }
      if (w === 'rain' || w === 'storm') for (let i = R() * (w === 'storm' ? 2.4 : 1.5); i > 0; i--) add(v.x + R() * v.w, v.y + R() * v.h, 0, 0, 0, 0, 0.22, '#cfe6ee', 1, 3);
      if ((leafT -= dt * wild) < 0) {
        leafT = se === 'winter' ? 0.12 : 0.5; const x = v.x + between(-20, v.w), y = v.y + R() * v.h;
        if (se === 'winter') add(x, y, between(30, 90), 0, 0, -between(14, 24), 4, '#ffffff', R() < 0.3 ? 2 : 1, 6); else if (se === 'autumn' && x < 1500) add(x, y, between(20, 60), 0, 0, -between(10, 16), 5, ['#cf7436', '#eba247', '#a04a38', '#f7cd6c'][(R() * 4) | 0], 2, 6); else if (se === 'spring' && R() < 0.5 && y < 660) add(x, y, between(20, 50), 0, 0, -between(8, 12), 5, '#fbcdca', 1, 6);
        if (night > 0.6 && w === 'sun' && (se === 'summer' || se === 'spring') && y < 660) add(x, y, between(4, 18), 0, 0, 0, between(2.5, 5), '#d8f58a', 1, 7);
      }
      // butterflies about the flowers on fine days
      if (night < 0.1 && w === 'sun' && se !== 'winter') { while (flies.length < 5) { const a = R() * 6.28; flies.push({ x: v.x + R() * v.w, y: v.y + R() * v.h, a, v: (R() * 4) | 0, t: R() * 9 }); } for (let i = 0; i < flies.length; i++) { const b = flies[i]; b.t += dt; b.a += between(-6, 6) * dt; b.x += Math.cos(b.a) * 14 * dt; b.y += Math.sin(b.a) * 9 * dt; const k = map.ground[Math.floor(b.y / 16) * map.w + Math.floor(b.x / 16)]; if (b.x < v.x - 30 || b.y < v.y - 30 || b.x > v.x + v.w + 30 || b.y > v.y + v.h + 30 || k === GID.sea || k === GID.deep) flies.splice(i--, 1); } } else flies.length = 0;
      // gulls: potter about, scatter when you get close, mob whoever smells of chips
      const px = g.s.player.x * 16, py = g.s.player.y * 16; if (mob && (mob.t -= dt) <= 0) mob = null;
      for (let i = 0; i < birds.length; i++) { const b = birds[i]; b.t -= dt;
        if (b.st === 2 && mob) { b.a += dt * 4.5; const tx = mob.x + Math.cos(b.a) * b.r, ty = mob.y + Math.sin(b.a) * b.r * 0.6, d = Math.hypot(tx - b.x, ty - b.y) || 1, s = Math.min(170, d * 5); b.flip = tx < b.x; b.x += ((tx - b.x) / d) * s * dt; b.y += ((ty - b.y) / d) * s * dt; b.z += ((d < 40 ? 12 + Math.sin(b.a * 3) * 9 : 40) - b.z) * dt * 4; b.f += dt * 14; }
        else if (b.st === 2) { if (b.extra) { b.x += 90 * dt; b.y -= 60 * dt; b.z += 20 * dt; b.f += dt * 10; b.flip = false; if (b.y < v.y - 80 || b.x > v.x + v.w + 80) birds.splice(i--, 1); } else { b.st = 1; b.t = 1; b.vx = between(-60, 60); b.vy = between(-40, 10); } }
        else if (b.st === 1) { b.f += dt * 11; if (b.t > 0) { b.x += b.vx * dt; b.y += b.vy * dt; b.z = Math.min(44, b.z + 50 * dt); b.flip = b.vx < 0; } else { const d = Math.hypot(b.hx - b.x, b.hy - b.y); if (Math.hypot(b.hx - px, b.hy - py) < 60) { b.a = (b.a || 0) + dt; b.x += Math.cos(b.a) * 34 * dt; b.y += Math.sin(b.a) * 20 * dt; } else if (d > 4) { b.flip = b.hx < b.x; b.x += ((b.hx - b.x) / d) * 60 * dt; b.y += ((b.hy - b.y) / d) * 60 * dt; if (d < 60) b.z = Math.max(0, Math.min(b.z, d * 0.7)); } else { b.st = 0; b.z = 0; b.f = 0; b.t = between(1, 4); } } }
        else { if (Math.hypot(b.x - px, b.y - py) < 38 || g.s.wardens.some((q) => Math.hypot(q.x * 16 - b.x, q.y * 16 - b.y) < 22)) { b.st = 1; b.t = between(1, 1.8); const a = Math.atan2(b.y - py, b.x - px); b.vx = Math.cos(a) * 85; b.vy = Math.sin(a) * 55 - 20; } else if (b.t < 0) { b.t = between(0.4, 2.4); b.f = R() < 0.4 ? 1 : 0; if (R() < 0.4) b.flip = !b.flip; if (R() < 0.3 && Math.abs(b.x - b.hx) < 14) b.x += b.flip ? -2 : 2; } }
      }
    },
    drawBird(ctx, b) { const f = b.st ? 2 + ([0, 1, 2, 1][(b.f | 0) & 3]) : b.f & 1, im = gull(f), x = Math.round(b.x), y = Math.round(b.y - b.z); if (b.z > 2) { ctx.globalAlpha = 0.25; ctx.fillStyle = '#2a2250'; ctx.fillRect(x - 3, Math.round(b.y), 6, 2); ctx.globalAlpha = 1; } if (b.flip) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(im, -(im.width >> 1), y - im.height); ctx.restore(); } else ctx.drawImage(im, x - (im.width >> 1), y - im.height); },
    draw(ctx, t) {
      for (const b of flies) ctx.drawImage(butterfly((b.t * 9) & 1, b.v), Math.round(b.x), Math.round(b.y - 14 + Math.sin(b.t * 3) * 3));
      for (let i = 0; i < n; i++) { const p = P[i], x = Math.round(p.x), y = Math.round(p.y - p.z), q = p.life / p.max; if (p.k === 7) continue; ctx.fillStyle = p.c;
        if (p.k === 2) { const s = 2 + Math.round((1 - q) * 4); ctx.globalAlpha = q * 0.42; ctx.fillRect(x - (s >> 1), y - 1, s, s - 1); ctx.fillRect(x - (s >> 1) + 1, y - 2, s - 2, s + 1); ctx.globalAlpha = 1; }
        else if (p.k === 3) { const s = q > 0.6 ? 0 : q > 0.3 ? 1 : 2; ctx.globalAlpha = 0.6; if (!s) ctx.fillRect(x, y - 2, 1, 2); else { ctx.fillRect(x - s - 1, y, 1, 1); ctx.fillRect(x + s + 1, y, 1, 1); ctx.fillRect(x - s, y + 1, s * 2 + 1, 1); } ctx.globalAlpha = 1; }
        else if (p.k === 4) { const s = Math.sin(q * 3.14) * 2.4 | 0; ctx.fillRect(x - s, y, s * 2 + 1, 1); ctx.fillRect(x, y - s, 1, s * 2 + 1); }
        else if (p.k === 5) { ctx.fillRect(x - 2, y - 1, 2, 2); ctx.fillRect(x + 1, y - 1, 2, 2); ctx.fillRect(x - 2, y, 5, 2); ctx.fillRect(x - 1, y + 2, 3, 1); ctx.fillRect(x, y + 3, 1, 1); }
        else { if (p.k === 6 && p.z < 1) ctx.globalAlpha = Math.min(1, q * 3); ctx.fillRect(x, y, p.s, p.k === 6 && p.s > 1 && ((p.life * 6) | 0) & 1 ? 1 : p.s); ctx.globalAlpha = 1; } }
    },
    glows(light) { for (let i = 0; i < n; i++) { const p = P[i]; if (p.k === 7) light.pool(p.x, p.y - p.z, 9, '#c8f070', Math.abs(Math.sin(p.life * 2.2)), 0.9); } },
    // Fog, rain and the flash of a storm, all on one small canvas. clear: [x, y, r] holes to see through
    weather(g, map, ax, ay, W, H, dt, clear, allowFlash) {
      const w = g.s.weather; if (map.indoors || (w === 'sun' && !(g.s.min > 1330 || g.s.min < 420))) return null;
      if (W !== WW || H !== HH) { WW = wx.width = W; HH = wx.height = H; wc.imageSmoothingEnabled = false; } wc.globalCompositeOperation = 'source-over'; wc.globalAlpha = 1; wc.clearRect(0, 0, W, H);
      const lay = (im, x, y, S, a) => { wc.globalAlpha = a; x = Math.round(((x % S) + S) % S); y = Math.round(((y % S) + S) % S); for (let j = -y; j < H; j += S) for (let i = -x; i < W; i += S) wc.drawImage(im, i, j); };
      fogX += dt * (w === 'fog' ? 7 : 5); rainY += dt; const mist = w === 'fog' ? 1 : w === 'sun' ? 0.42 : 0.3;
      if (w === 'fog') { wc.globalAlpha = 0.24; wc.fillStyle = '#d3dde2'; wc.fillRect(0, 0, W, H); }
      lay(fogTile(0), ax * 1.0 - fogX, ay, WX, mist); if (w === 'fog') lay(fogTile(1), ax * 1.15 - fogX * 1.8, ay * 1.1 + 90, WX, 0.85);
      if (w === 'fog') { wc.globalCompositeOperation = 'destination-out'; for (const c of clear) { wc.globalAlpha = c[3] ?? 0.8; const h = hole(c[2]); wc.drawImage(h, Math.round(c[0]) - ax - c[2], Math.round(c[1]) - ay - c[2]); } wc.globalCompositeOperation = 'source-over'; }
      if (w === 'rain' || w === 'storm') { const s = w === 'storm'; lay(rainTile(0), ax + rainY * (s ? 190 : 90), ay - rainY * (s ? 460 : 330), 128, s ? 0.75 : 0.6); lay(rainTile(1), ax * 1.2 + rainY * (s ? 240 : 120), ay * 1.2 - rainY * (s ? 580 : 420), 128, s ? 0.6 : 0.42); }
      if (flash > 0 && allowFlash) { wc.globalAlpha = flash * (flash > 0.5 && flash < 0.75 ? 0.1 : 0.4); wc.fillStyle = '#eaf2ff'; wc.fillRect(0, 0, W, H); }
      return wx;
    },
    count: () => n,
  };
  return api;
}
