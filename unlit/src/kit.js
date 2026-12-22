// Building blocks for laying out a map. Every shape is a convex collider that Blender
// also reads, so what you see is what you hit.
export function kit() {
  const items = [];
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

  function add(k, p, extra = {}) {
    const it = { k, p, ...extra };
    items.push(it);
    return it;
  }
  // convex rock from points (counter-clockwise)
  const rock = (p, extra) => add('rock', p, extra);
  // ledge: flat top, tapered underside
  const ledge = (s, top, w, d = 0.9, tilt = 0, extra) =>
    rock([[s - w / 2, top - tilt], [s - w / 2 + 0.12, top - d * 0.55 - tilt], [s - w * 0.12, top - d], [s + w * 0.2, top - d * 0.95],
      [s + w / 2 - 0.1, top - d * 0.5 + tilt], [s + w / 2, top + tilt]], extra);
  // oriented box, centre + size + rotation (degrees)
  function box(k, s, y, w, h, deg = 0, extra = {}) {
    const a = (deg * Math.PI) / 180;
    const p = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([px, py]) => {
      const [qx, qy] = rot(px, py, a);
      return [s + qx, y + qy];
    });
    return add(k, p, { s, y, w, h, r: a, ...extra });
  }
  // box standing on `floor`
  const stand = (k, s, floor, w, h, extra) => box(k, s, floor + h / 2, w, h, 0, extra);
  // plank whose TOP edge runs from a to b
  function plank(k, a, b, t = 0.24, extra) {
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len;
    return box(k, (a[0] + b[0]) / 2 - (nx * t) / 2, (a[1] + b[1]) / 2 - (ny * t) / 2, len, t, (Math.atan2(dy, dx) * 180) / Math.PI, extra);
  }
  function ngon(k, s, y, r, n = 10, extra = {}) {
    const p = [];
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI * 2;
      p.push([s + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    return add(k, p, { s, y, rad: r, ...extra });
  }
  return { items, add, rock, ledge, box, stand, plank, ngon };
}
