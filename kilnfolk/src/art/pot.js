// A little potter's wheel: shapes that come out shaded and glazed. Everything is drawn in a 200 x 200 space.
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const tone = (c, k) => { const t = k < 0 ? 0 : 255, a = Math.abs(k); return 'rgb(' + hex(c).map((v) => Math.round(v + (t - v) * a)).join(',') + ')'; };
export function curve(pts, closed) {
  const p = new Path2D(), n = pts.length, at = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  p.moveTo(...pts[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); }
  if (closed) p.closePath(); return p;
}
export function wheel(ctx) {
  const glaze = (path, col, box, o = {}) => {
    const [x, y, w, h] = box; ctx.save(); ctx.fillStyle = col; ctx.fill(path); ctx.clip(path);
    if (o.in) o.in();
    if (!o.flat) {
      const g = ctx.createRadialGradient(x + w * .32, y + h * .22, 0, x + w * .45, y + h * .4, Math.max(w, h) * .82);
      g.addColorStop(0, 'rgba(255,255,255,.42)'); g.addColorStop(.38, 'rgba(255,255,255,0)'); g.addColorStop(.62, 'rgba(20,16,50,.04)'); g.addColorStop(1, 'rgba(20,16,50,.46)'); ctx.fillStyle = g; ctx.fillRect(x - 9, y - 9, w + 18, h + 18);
      if (Math.min(w, h) > 24) { ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.beginPath(); ctx.ellipse(x + w * .29, y + h * .2, w * .1, h * .045, -.5, 0, 7); ctx.fill(); }
    }
    ctx.strokeStyle = tone(col, -.62); ctx.globalAlpha = .75; ctx.lineWidth = o.line ?? 5; ctx.stroke(path); ctx.restore();
  };
  const bounds = (pts) => { const X = pts.map((p) => p[0]), Y = pts.map((p) => p[1]), x = Math.min(...X), y = Math.min(...Y); return [x, y, Math.max(...X) - x, Math.max(...Y) - y]; };
  const P = {
    ctx, tone,
    e(x, y, rx, ry, col, rot = 0, o) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); glaze(p, col, [x - rx, y - ry, rx * 2, ry * 2], o); },
    b(pts, col, o) { glaze(curve(pts, true), col, bounds(pts), o); },
    g(pts, col, o) { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(...q) : p.moveTo(...q)); p.closePath(); glaze(p, col, bounds(pts), o); },
    // A tube of clay: handles, legs, tails.
    tube(pts, col, w) { const p = curve(pts), l = (c, W, dx = 0) => { ctx.save(); ctx.translate(dx, dx); ctx.strokeStyle = c; ctx.lineWidth = W; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(p); ctx.restore(); }; l(tone(col, -.5), w); l(col, w - 4); if (w > 7) l(tone(col, .45), w * .2, -w * .16); },
    // Painted decoration, no shading.
    l(pts, col, w = 3) { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(curve(pts)); ctx.restore(); },
    d(list, col, r = 3) { ctx.fillStyle = col; for (const [x, y, q] of list) { ctx.beginPath(); ctx.arc(x, y, q || r, 0, 7); ctx.fill(); } },
    petal(x, y, len, w, rot, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * .5, -w, len, 0); ctx.quadraticCurveTo(len * .5, w, 0, 0); ctx.fill(); ctx.restore(); },
    flower(x, y, r, col, mid = '#f2c14a', n = 6) { for (let i = 0; i < n; i++) P.petal(x, y, r, r * .55, i * Math.PI * 2 / n + .3, col); P.d([[x, y, r * .28]], mid); },
    eye(x, y, r = 6, o = {}) { ctx.fillStyle = o.white || '#fbfaf4'; if (!o.bare) { ctx.beginPath(); ctx.ellipse(x, y, r * 1.35, r * 1.5, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(25,20,45,.55)'; ctx.lineWidth = 1.6; ctx.stroke(); } ctx.fillStyle = o.col || '#1d1a33'; ctx.beginPath(); ctx.ellipse(x - r * .25, y + r * .1, r * .85, r, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - r * .55, y - r * .35, r * .32, 0, 7); ctx.fill(); if (o.lid) { ctx.strokeStyle = o.lid; ctx.lineWidth = r * .7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r * 1.5, y - r * (o.tilt ?? .9)); ctx.lineTo(x + r * 1.4, y - r * 1.25); ctx.stroke(); } },
    flame(x, y, h, w = h * .5) { P.b([[x, y], [x - w * .55, y - h * .3], [x - w * .2, y - h * .66], [x + w * .08, y - h], [x + w * .32, y - h * .6], [x + w * .55, y - h * .28]], '#ee7a2c', { flat: 1, line: 3 }); P.b([[x, y - h * .04], [x - w * .24, y - h * .26], [x + w * .04, y - h * .6], [x + w * .26, y - h * .24]], '#fbd65c', { flat: 1, line: 0 }); },
    mirror(fn, cx = 100) { fn(); ctx.save(); ctx.translate(cx * 2, 0); ctx.scale(-1, 1); fn(); ctx.restore(); },
    turn(x, y, r, fn) { ctx.save(); ctx.translate(x, y); ctx.rotate(r); fn(); ctx.restore(); },
  };
  return P;
}
