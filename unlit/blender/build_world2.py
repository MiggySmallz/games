"""MAP 2: the letters. An open peninsula: quay, drowned village, viaduct, mill, tree, house.
Built from blender/level2.json. Run through make_all.py."""
import os, bpy
ROOT = globals().get("UNLIT_ROOT") or os.path.dirname(os.path.dirname(bpy.data.filepath)); LEVEL_FILE = "level2.json"
exec(compile(open(os.path.join(ROOT, "blender", "lib.py"), encoding="utf8").read(), "lib.py", "exec"), globals())
FR, F0, FS = LV["frames"], LV["frame0"], LV["frameStep"]

def _fr(s, k):
    f = max(0, min(len(FR) - 1.001, (s - F0) / FS)); i = int(f); t = f - i
    return FR[i][k] * (1 - t) + FR[i + 1][k] * t
FRAME = lambda s: (_fr(s, 0), _fr(s, 1), _fr(s, 2))
water = lambda s: _fr(s, 3)
COL = collection("UNLIT_World2")
PAL.update(meadow=(.50, .54, .34), meadow2=(.42, .49, .32), straw=(.66, .58, .38), turf=(.36, .42, .29), cliff=(.45, .43, .42), cliff2=(.36, .35, .36),
           slateroof=(.33, .36, .42), slateroof2=(.27, .30, .36), tile=(.56, .35, .27), tile2=(.48, .30, .24), stone=(.58, .56, .52), stone2=(.49, .47, .44),
           lime=(.76, .73, .66), lime2=(.70, .62, .50), blue=(.36, .47, .54), leaf=(.42, .49, .28), leaf2=(.52, .54, .30), leaf3=(.60, .50, .28), bark=(.34, .28, .23),
           cream=(.78, .72, .58), maroon=(.42, .19, .17), warm=(1, .78, .45), silt=(.30, .33, .32), wool=(.82, .80, .74))
sm = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(max(0, min(1, (t - a) / (b - a))))
mix = lambda a, b, t: a + (b - a) * t
G = LV["ground"]

def ground(s):
    for (a, ya), (b, yb) in zip(G, G[1:]):
        if a <= s <= b: return mix(ya, yb, (s - a) / (b - a))
    return G[0][1] if s < G[0][0] else G[-1][1]

def gsoft(s, r=6): return sum(ground(s + k * r / 6) for k in range(-6, 7)) / 13
def glow_(s, r=5): return min(ground(s + k * r / 6) for k in range(-6, 7))
def gfront(s): return sum(glow_(s + k) for k in range(-4, 5)) / 9

# ------------------------------------------------------------------ the peninsula itself
P = Part("Land")
xs = sorted(set([round(s, 2) for s in [G[0][0] - 14 + i * 1.0 for i in range(int(G[-1][0] - G[0][0] + 40))]] + [q[0] for q in G]))
xs = [s for i, s in enumerate(xs) if i == 0 or s - xs[i - 1] > 0.12 or s in [q[0] for q in G]]
ZR = [-27, -21, -16, -12, -8.5, -5.8, -3.8, -2.2, -1.2, -0.5, 0.5, 1.2, 2.2, 3.6, 5.2, 7.5, 10.5, 14.5, 19, 25]

def height(s, z):
    g, soft, fr = ground(s), gsoft(s), gfront(s)
    n = n3(s * .11, z * .11, 0, 4); nn = n3(s * .35, z * .35, 2, 5)
    # upland ridge
    if z > 0: up = mix(g, min(g, fr) - .35 - (max(0, z - 2) ** 1.42) * .62 + nn * .5, sm(1.0, 3.4, z)); up = mix(up, -4, sm(15, 25, z))
    else:
        d = -z; up = mix(g, max(soft, g * .6 + soft * .4) + n * 2.6 * sm(3, 9, d) + nn * .4 - max(0, d - 9) * .45, sm(1.3, 5.5, d)); up = mix(up, -4, sm(17, 27, d))
    # drowned village: shallow bed in front, a low green shore well behind
    if z > 0: vil = -4.5
    else: d = -z; vil = mix(-4.5, 1.2 + n * 2.2 + max(0, d - 10) * .35, sm(9.5, 15, d)); vil = mix(vil, -4, sm(20, 27, d))
    # gorge: river between banks, crags behind
    w = water(s)
    if z > 0: go = mix(g, w + .1 + nn * .06, sm(3.0, 4.9, z)); go = mix(go, -4, sm(6.5, 13, z))
    else: d = -z; go = mix(g, w + .9 + nn * .5, sm(3.6, 5.6, d)); go += sm(6, 15, d) * (7.5 + n * 9 + (s - 72) * .09) ; go = mix(go, -4, sm(19, 27, d))
    wv = sm(11.9, 12.5, s) * (1 - sm(66, 78, s)) if abs(z) < 5 else sm(8, 17, s) * (1 - sm(66, 78, s))
    wg = sm(66, 78, s) * ((1 - sm(124.6, 125.2, s)) if abs(z) < 2 else (1 - sm(121, 130, s)))
    return up * (1 - wv - wg) + vil * wv + go * wg

grid = [[P.bm.verts.new((s, height(s, z), z + (n3(s, z, 9) * .25 if abs(z) > 1.5 else 0))) for z in ZR] for s in xs]
quads = []
for i in range(len(xs) - 1):
    for k in range(len(ZR) - 1):
        a, b, c, d = grid[i][k], grid[i][k + 1], grid[i + 1][k + 1], grid[i + 1][k]
        for tri in ((a, b, c), (a, c, d)) if (i + k) % 2 else ((a, b, d), (b, c, d)):
            f = P.face(tri, "meadow"); quads.append((f, (xs[i] + xs[i + 1]) / 2, (ZR[k] + ZR[k + 1]) / 2))
P.bm.normal_update()
for f, s, z in quads:
    if not f: continue
    if f.normal.y < 0: f.normal_flip()
    c = f.calc_center_median(); up = abs(f.normal.y); wl = water(s) if 72 < s < 125 and abs(z) < 5 else 0
    if s < 12.4 and s > -12 and -2.4 < z < 3 : col = "stone" if up > .5 else "stone2"
    elif c.y < wl - .2: col = "silt"
    elif c.y < wl + .5 and up > .6: col = "sand"
    elif up < .62: col = "cliff" if n3(c.x * .3, c.y * .9, c.z * .3) > 0 else "cliff2"
    elif abs(z) < .8 and s > 125: col = "straw"
    else: col = "meadow" if n3(s * .2, z * .2, 3) > -.05 else "meadow2"
    P.paint(f, col, .06)
for _ in range(330):
    s, z = rnd.choice([rnd.uniform(126, 166), rnd.uniform(197, 232), rnd.uniform(173, 194), rnd.uniform(126, 232)]), rnd.choice([rnd.uniform(-7, -1), rnd.uniform(.9, 2.4)])
    if 167 < s < 173 or 194.5 < s < 197: continue
    P.grass(s, height(s, z), z, 5, .38 if z < 0 else .24)
for _ in range(60):
    s, z = rnd.uniform(74, 232), rnd.uniform(-13, -4); r = rnd.uniform(.25, 1.0); y = height(s, z)
    if y > (water(s) if s < 125 else 0): P.lathe(s, z, [(r * .9, y - r * .4), (r, y + r * .15), (r * .55, y + r * .7)], 6, "cliff", .1)
P.finish(COL)

# ------------------------------------------------------------------ building helpers
def window(P, s, y, z, w=.7, h=.95, glass="dark", frame="lime"):
    P.box(s, y, z, w, h, .08, glass); P.box(s, y + h / 2 + .05, z + .03, w + .2, .1, .16, frame); P.box(s, y - h / 2 - .05, z + .05, w + .24, .1, .22, frame)
    P.box(s, y, z + .05, .05, h, .05, frame); P.box(s, y, z + .05, w, .05, .05, frame)

def slates(P, a, b, z0, z1, c1, c2, t=.13, run=.62):
    """overlapping rows of tiles from a (low) to b (high), covering z0..z1"""
    L = math.dist(a, b); n = max(2, round(L / run)); ang = math.atan2(b[1] - a[1], b[0] - a[0]); nx, ny = -math.sin(ang), math.cos(ang)
    if ny < 0: nx, ny = -nx, -ny
    for i in range(n):
        t0 = (i + .5) / n; x, y = mix(a[0], b[0], t0), mix(a[1], b[1], t0); zz = z0; k = 0
        while zz < z1 - .05:
            d = min(z1 - zz, rnd.uniform(.7, 1.15)); P.box(x - nx * .04, y - ny * .04, zz + d / 2, L / n + .08, t, d - .03, c1 if rnd.random() < .6 else c2, r=ang + .035, jitter=.07); zz += d

def gable(P, poly, wall, z1=.95, depth=6.2, base=-4.4, tiles=("slateroof", "slateroof2"), front=-1.15):
    """house whose gable faces us: the roof hangs out over the water, the walls stand behind"""
    x0, x1 = min(p[0] for p in poly), max(p[0] for p in poly); apex = max(poly, key=lambda p: p[1]); eave = min(p[1] for p in poly if p[1] > poly[0][1] + .1); lo = poly[0][1]
    P.prism(poly, -depth, z1 - .16, wall, jitter=.03)
    slates(P, (x0 - .1, eave - .02), (apex[0], apex[1]), -depth - .2, z1 + .1, *tiles); slates(P, (x1 + .1, eave - .02), (apex[0], apex[1]), -depth - .2, z1 + .1, *tiles)
    P.box((x0 + x1) / 2, lo + .02, (z1 - depth) / 2, x1 - x0, .14, depth + z1, "wood2")
    P.box((x0 + x1) / 2, (base + lo) / 2, (front - depth) / 2, x1 - x0 - .7, lo - base, depth + front, wall, jitter=.03)
    P.box((x0 + x1) / 2, (base + .55) / 2, (front - depth) / 2, x1 - x0 - .6, .55 - base, depth + front + .1, "silt", jitter=.05)  # tide mark
    for x in (x0 + .5, x1 - .5): P.tube((x, lo - 1.1, front), (x, lo, .5), .08, n=5, c="wood2")
    window(P, apex[0], eave + .75, z1 - .13, .7, .8)
    n = max(1, round((x1 - x0) / 2.6))
    for i in range(n): window(P, x0 + (x1 - x0) * (i + .5) / n, lo - 1.25, front + .04, .8, 1.0)

def chimney(P, it):
    P.box(it["s"], it["y"], -.1, it["w"], it["h"], 1.3, "brick"); y = it["y"] + it["h"] / 2
    P.box(it["s"], y - .08, -.1, it["w"] + .02, .16, 1.45, "stone2")
    for z in (-.42, .22)[:1]: P.lathe(it["s"], z - .25, [(.15, y), (.13, y + .32)], 7, "tile")

def slab(P, it, c="stone", d=(-1.6, .85), lip="lime"):
    P.box(it["s"], it["y"], (d[0] + d[1]) / 2, it["w"], it["h"], d[1] - d[0], c, r=it["r"]); a = it["r"]; h = it["h"] / 2 - .03  # a hair proud, so the two tops never flicker
    P.box(it["s"] - math.sin(a) * h, it["y"] + math.cos(a) * h, (d[0] + d[1]) / 2 + .03, it["w"], .09, d[1] - d[0] + .1, lip, r=a)

def boat(P, s, y, z, L, c="white", tilt=0.0):
    secs = []
    for i in range(9):
        t = i / 8 * 2 - 1; hw = L / 2 * t; wide = .8 * (1 - abs(t) ** 2.6) + .05; keel = y - .75 + max(0, abs(t) - .6) * 1.2; top = y + .3 + abs(t) ** 3 * .1 + hw * tilt
        secs.append([P.bm.verts.new((s + hw, q, z + w)) for q, w in ((top, -wide), (y - .2 + hw * tilt, -wide * .93), (keel, -wide * .35), (keel, wide * .35), (y - .2 + hw * tilt, wide * .93), (top, wide))])
    for i, (q, r) in enumerate(zip(secs, secs[1:])):
        for k in range(5): P.face([q[k], q[k + 1], r[k + 1], r[k]], c if k in (0, 4) else "hull", .06)
        P.face([q[0], r[0], r[5], q[5]], "wood", .08)
    for x in (-.25, .05, .32): P.box(s + x * L, y + .33, z, .26, .07, 1.35, "grey")

by = lambda *k: [i for i in LV["items"] if i["k"] in k]

# ------------------------------------------------------------------ 1. quay and village
P = Part("Village")
for it in by("crate"): crate(P, it)
for i in range(24):  # quay edge stones
    P.box(-11.2 + i * 1.0, 1.1, 1.75, .96, .34, .75, "stone", jitter=.07)
for x in (1.4, 7.0, 11.3): P.lathe(x, 1.55, [(.17, 1.2), (.13, 1.5), (.2, 1.62), (.2, 1.74)], 8, "iron")
P.box(-8.6, 1.72, -1.15, 1.7, .08, .5, "grey"); P.box(-8.6, 2.05, -1.38, 1.7, .32, .07, "grey", r=.0)  # the bench
for x in (-9.25, -7.95): P.box(x, 1.46, -1.15, .09, .52, .45, "iron")
for i in range(5): P.lathe(2.0 + (i % 3) * .75, -1.9 - (i // 3) * .7, [(.33, 1.2), (.36, 1.4), (.3, 1.75)], 9, "rope" if i % 2 else "wood2")  # lobster pots
sk = by("skiff")[0]; boat(P, 16, .35, 0, 4.0, "white")
P.tube((14.1, .7, 0), (11.4, 1.6, 1.4), .03, n=4, c="rope", seg=5, sag=.3)
boat(P, 38.2, -.02, -7.5, 4.4, "blue", .05); boat(P, 57, .0, 6.2, 3.6, "red"); boat(P, 5.0, .1, 4.8, 3.8, "blue")
roofs = by("roof")
gable(P, roofs[0]["p"], "lime", tiles=("tile", "tile2")); gable(P, roofs[1]["p"], "blue")
for it in by("porch"):
    boards(P, it, "grey", 1.8, 4)
    for x in (-.42, .42): P.tube((it["s"] + x * it["w"], -4.4, -1.0), (it["s"] + x * it["w"], it["y"], -.9), .09, n=6, c="wood2"); P.tube((it["s"] + x * it["w"], it["y"] - 1.1, -1.0), (it["s"] + x * it["w"], it["y"] - .1, .5), .06, n=5, c="wood2")
for it in by("dormer"):
    x, y, w, h = it["s"], it["y"], it["w"], it["h"]; P.box(x, y, -.3, w - .06, h, 2.1, "lime"); P.box(x, y + h / 2 - .07, -.3, w, .14, 2.35, "slateroof"); window(P, x, y + .1, .76, .55, .6)
for it in by("stack"): chimney(P, it)
lp = by("lamppost")[0]
P.tube((lp["s"], -4.4, 0), (lp["s"], 5.3, 0), .13, .08, 7, "iron", 4)
P.box(lp["s"], lp["y"], 0, lp["w"], lp["h"], 1.0, "iron"); P.box(lp["s"], lp["y"] - .45, 0, .5, .5, .5, "warm", jitter=.02)
for sx in (-1, 1): P.box(lp["s"] + sx * .27, lp["y"] - .45, 0, .05, .55, .56, "iron")
# church: nave, tower, spire
nv = roofs[2]["p"]; P.prism(nv, -5.4, .75, "stone"); slates(P, (nv[3][0] - .1, nv[3][1] - .02), (nv[2][0], nv[2][1] - .02), -5.6, .95, "slateroof", "slateroof2")
P.box(44.4, 1.8, -3.4, 4.0, 12.6, 4.2, "stone2", jitter=.03); window(P, 44.4, 6.2, -1.26, .9, 1.7); window(P, 44.4, 2.4, -1.26, .9, 1.7)
P.box(48.0, 7.8, -3.55, 4.4, 24.4, 4.4, "stone", jitter=.03)
for y in (5.4, 9.2, 13.2, 17.0): P.box(48.0, y, -3.5, 4.6, .22, 4.6, "lime2")
for sx in (-1, 1): P.box(48 + sx * 2.1, 7.8, -1.45, .5, 24.4, .5, "stone2")
P.box(48.0, 18.4, -1.5, 1.9, 2.5, .5, "dark")  # belfry opening and its bell
P.lathe(48.0, -1.2, [(.62, 17.5), (.5, 17.75), (.4, 18.4), (.2, 18.7), (.05, 18.8)], 10, "lime2")
for k in range(12): P.box(48 + math.cos(k * math.pi / 6) * .82, 11.0 - .4 + math.sin(k * math.pi / 6) * .82 - .6, -1.28, .12, .12, .08, "dark")  # clock, stopped
P.lathe(48.0, -1.33, [(.02, 9.98), (.02, 10.02)], 6, "iron"); P.box(47.8, 10.2, -1.26, .6, .07, .06, "dark", r=2.5); P.box(48.1, 10.3, -1.26, .72, .05, .06, "dark", r=1.2)
P.lathe(48.0, -3.55, [(3.3, 20.0), (2.9, 20.3), (1.9, 23.4), (.9, 27.4), (.08, 31.2)], 8, lambda i, k: "slateroof" if (i + k) % 2 else "slateroof2")
P.tube((48, 31, -3.55), (48, 32.6, -3.55), .05, n=5, c="iron"); P.box(48, 32.2, -3.55, .8, .07, .07, "iron")
for it in by("cornice"):
    slab(P, it, d=(-1.7, .8))
    for sx in (-.36, .36): P.box(it["s"] + sx * it["w"], it["y"] - .42, -.95, .26, .55, 1.1, "stone2")
gy = by("gargoyle")[0]; slab(P, gy, "stone2", (-.5, .5)); P.tube((50.2, 17.0, -1.4), (gy["s"], gy["y"] - .1, 0), .26, .2, 6, "stone2"); P.box(gy["s"] + .62, gy["y"] + .02, 0, .5, .3, .36, "stone2", r=-.2)
# more of the village, further out, up to its windows in the sea
for s, z, w, h, c, ti in ((21, -13, 5, 4.4, "lime2", "tile"), (28.5, -11.5, 4.6, 3.2, "cream", "slateroof"), (35.5, -14, 5.5, 5, "lime", "tile"), (55, -11, 5, 3.6, "blue", "slateroof"), (61.5, -13, 4.5, 4.4, "cream", "tile"), (13, -10.5, 5, 6.2, "lime", "slateroof"), (3.5, -8.5, 5.4, 5.6, "cream", "tile"), (-5, -9, 5, 6, "blue", "slateroof")):
    P.box(s, h / 2 - 1, z, w, h + 2, 4.6, c, jitter=.03); pk = h + w * .42
    P.prism([(s - w / 2, h - .05), (s + w / 2, h - .05), (s, pk)], z - 2.3, z + 2.3, c, jitter=.03)
    slates(P, (s - w / 2 - .25, h - .2), (s, pk), z - 2.6, z + 2.6, ti, ti + "2", run=1.0); slates(P, (s + w / 2 + .25, h - .2), (s, pk), z - 2.6, z + 2.6, ti, ti + "2", run=1.0)
    for x in (-.24, .24): window(P, s + x * w, h - 1.2, z + 2.33, .7, .95)
    P.box(s + w * .3, pk - .3, z - .8, .6, 1.6, .7, "brick")
for s, z in ((9.5, -6), (24.8, -8), (41, -8.5), (56, -7), (69, -6.5), (83, -7.5)):  # telegraph poles wading out
    y = max(-3, height(s, z)); P.tube((s, y, z), (s + .15, y + 9.5, z), .13, .09, 6, "wood2", 3); P.box(s + .13, y + 8.8, z, 1.5, .1, .1, "wood2")
P.finish(COL)

# ------------------------------------------------------------------ the ropeworks slide
P = Part("Slide")
sl = by("slide"); top = [sl[0]["p"][3]] + [q["p"][2] for q in sl]
for a, b in zip(top, top[1:]):
    slates(P, a, b, -5.2, 1.05, "slateroof", "slateroof2", .12, .8)
for q in sl: P.prism([(x, y - .1) for x, y in q["p"]], -5.0, .8, "wood2", jitter=.05)
for a, b in zip(top[:5], top[1:5]): P.prism([(a[0], -4.4), (b[0], -4.4), (b[0], b[1] - .6), (a[0], a[1] - .6)], -4.9, -1.6, "brick", jitter=.03)  # the works under the roof
for i in range(4):
    x = 55.3 + i * 2.1; window(P, x, 8.2 if i < 3 else 6.6, -1.55, .8, 1.3); window(P, x, 4.0, -1.55, .8, 1.3)
for x, y in ((62.8, 9.6), (65.2, 9.4), (67.4, 10.4)):
    P.tube((x, -4.4, -1.3), (x, y, -1.3), .16, n=6, c="wood2"); P.tube((x, y - 1.8, -1.3), (x, y - .2, .5), .09, n=5, c="wood2")
P.finish(COL)

# ------------------------------------------------------------------ 2. viaduct
P = Part("Viaduct")
piers = [(73.6, 11.0), (80.0, 11.0), (84.6, 13.0), (98.8, 9.5), (110.8, 23.8), (116.6, 23.8), (120.6, 25.0)]
def pillar(s, y1, w=1.5):
    y0 = water(s) - 5; n = max(2, int((y1 - y0) / 1.15))
    for i in range(n):
        t = i / n; ww = w * (1.25 - .25 * t); y = mix(y0, y1, (i + .5) / n)
        P.box(s, y, -2.6, ww, (y1 - y0) / n - .03, 2.6 * (1.15 - .15 * t), "stone" if i % 3 else "stone2", jitter=.06)
for s, y in piers: pillar(s, y - .4)
def arch(s0, s1, y, upto=1.0, frm=0.0):
    c, r = (s0 + s1) / 2, (s1 - s0) / 2 - .6; n = 12
    for i in range(n):
        t = (i + .5) / n
        if not frm <= t <= upto: continue
        a = math.pi * (1 - t); P.box(c + math.cos(a) * (r + .35), y - r - .6 + math.sin(a) * (r + .35), -2.6, .75, math.pi * r / n + .12, 2.4, "stone2" if i % 2 else "stone", r=a, jitter=.07)
arch(73.6, 80.0, 10.7); arch(110.8, 116.6, 23.4); arch(84.6, 91.5, 12.4, .36); arch(103.5, 110.8, 23.4, 1, .7); arch(116.6, 120.6, 24.2)
for it in by("deck"):
    slab(P, it, d=(-3.9, .8))
    n = int(it["w"] / .75)
    for i in range(n): P.box(it["s"] - it["w"] / 2 + (i + .5) * .75, it["y"] + it["h"] / 2 + .02, -2.4, .26, .1, 2.0, "wood2")
    for z in (-3.0, -1.7): P.box(it["s"], it["y"] + it["h"] / 2 + .12, z, it["w"] + .8, .1, .09, "rust")
    for i in range(int(it["w"] / 1.4)): P.box(it["s"] - it["w"] / 2 + .6 + i * 1.4, it["y"] + .85, -3.8, .3, .8, .25, "stone2")
for it in by("pier"): slab(P, it, d=(-3.7, .8)); P.box(it["s"], it["y"] - .75, -1.2, it["w"] * .8, .6, 2.6, "stone2")
sp = by("sleeper"); rail = [(85.4, 13.4)] + [(q["s"], q["y"] - .22) for q in sp] + [(95.0, 17.0)]
for a, b in zip(rail, rail[1:]):
    for z in (-.55, .5): P.tube((a[0], a[1], z), (b[0], b[1], z), .06, n=5, c="rust")
for it in sp: P.box(it["s"], it["y"], 0, it["w"], it["h"], 1.9, "wood", r=it["r"])
ca = by("carriage")[0]; a, w, h = ca["r"], ca["w"], ca["h"]
def cb(x, y, z, ww, hh, d, c, j=.04): P.box(ca["s"] + x * math.cos(a) - y * math.sin(a), ca["y"] + x * math.sin(a) + y * math.cos(a), z, ww, hh, d, c, r=a, jitter=j)
cb(0, -.42, -.35, w, h * .5, 2.3, "maroon"); cb(0, .42, -.35, w, h * .36, 2.24, "cream"); cb(0, h / 2 - .1, -.35, w, .2, 2.5, "slateroof"); cb(0, h / 2 - .02, -.35, w * .96, .06, 1.9, "slateroof2")
for i in range(6): cb(-w / 2 + .75 + i * 1.3, .42, .8, .85, .62, .06, "dark"); cb(-w / 2 + .75 + i * 1.3 + .62, -.1, .82, .07, 1.7, .05, "lime2")
for x in (-2.9, -2.0, 2.0, 2.9):
    cx, cy = ca["s"] + x * math.cos(a) + (h / 2 + .12) * math.sin(a), ca["y"] + x * math.sin(a) - (h / 2 + .12) * math.cos(a)
    for k in range(8): t0, t1 = k * .785, (k + 1) * .785; P.tube((cx + math.cos(t0) * .36, cy + math.sin(t0) * .36, .55), (cx + math.cos(t1) * .36, cy + math.sin(t1) * .36, .55), .07, n=4, c="iron")
P.tube((99, 9, -2.4), (98.6, 16.2, -1.3), .3, .22, 7, "stone2"); P.box(98.7, 15.3, -.9, 3.4, .3, 2.0, "iron", r=a)
P.tube((106.5, water(106) - 3, -1.35), (106.5, 25.6, -1.35), .2, .12, 7, "wood2", 5)
for k, it in enumerate(by("signal")):
    P.box(it["s"], it["y"], 0, it["w"], it["h"], .75, "red" if k == 0 else "white"); P.box(it["s"] + (.35 if k else -.35), it["y"], .39, .3, it["h"] + .01, .03, "white" if k == 0 else "red")
    P.tube((106.5, it["y"] - .05, -1.35), (it["s"], it["y"] - .05, -.2), .08, n=5, c="iron"); P.tube((106.5, it["y"] - 1.2, -1.35), (it["s"], it["y"] - .15, -.2), .05, n=5, c="iron")
P.box(114.8, 25.7, -2.5, 3.4, 2.6, 2.2, "cream"); P.box(114.8, 27.1, -2.5, 3.9, .2, 2.8, "slateroof")  # signal box
for x in (113.8, 114.8, 115.8): window(P, x, 26.0, -1.38, .75, .9)
P.finish(COL)

# ------------------------------------------------------------------ 3. mill hill
def stonewall(P, s, y0, y1, w, z0, z1):
    rows = round((y1 - y0) / .3); hh = (y1 - y0) / rows
    for r in range(rows):
        z = z0 + (r % 2) * -.2
        while z < z1: d = rnd.uniform(.45, .8); P.box(s, y0 + (r + .5) * hh, min(z + d / 2, z1), w * rnd.uniform(.92, 1), hh - .025, d - .03, "stone" if rnd.random() < .6 else "stone2", jitter=.09); z += d

P = Part("Mill")
for it in by("drywall"): stonewall(P, it["s"], it["y"] - it["h"] / 2 - .3, it["y"] + it["h"] / 2, it["w"], -7, .75)
ct = by("cart")[0]; s, y, w, h = ct["s"], ct["y"], ct["w"], ct["h"]; f = y - h / 2
P.box(s, f + .72, -.1, w, .2, 1.4, "wood"); P.box(s, f + 1.02, -.1, w - .04, .55, 1.3, "straw", jitter=.12)
for z in (.68, -.85): P.box(s, f + .9, z, w, .3, .06, "wood2")
for k in range(10):
    t0, t1 = k * .628, (k + 1) * .628; P.tube((s + math.cos(t0) * .52, f + .4 + math.sin(t0) * .52, .78), (s + math.cos(t1) * .52, f + .4 + math.sin(t1) * .52, .78), .06, n=4, c="wood2"); P.tube((s, f + .4, .78), (s + math.cos(t0) * .5, f + .4 + math.sin(t0) * .5, .78), .03, n=4, c="wood2")
th = by("thatch")
for it in th:
    P.box(it["s"], it["y"], -.6, it["w"], it["h"], 2.9, "wood2")
    for k in range(int(it["w"] / .3)): P.box(it["s"] - it["w"] / 2 + .15 + k * .3, it["y"] + it["h"] * .15 + .025, -.55, .28, it["h"] * .7, 3.1, "straw", jitter=.12)
P.box(149.4, 36.9, -3.4, 5.6, 6.2, 3.4, "stone", jitter=.04); window(P, 148.2, 38.6, -1.66, .7, .8); window(P, 150.8, 38.4, -1.66, .7, .8); P.box(149.4, 35.9, -1.68, 1.3, 2.0, .1, "wood2")
P.prism([(146.4, 40.0), (152.4, 40.0), (149.4, 43.4)], -5.2, -1.75, "stone", jitter=.03)
slates(P, (146.1, 39.8), (149.4, 43.4), -5.4, -1.55, "straw", "straw", .2, .8); slates(P, (152.7, 39.8), (149.4, 43.4), -5.4, -1.55, "straw", "straw", .2, .8)
ho = by("hoist")[0]; P.box(ho["s"], ho["y"], 0, ho["w"], ho["h"], .9, "wood"); P.tube((ho["s"] - .9, ho["y"] - .1, -3), (ho["s"] - .9, ho["y"] - .05, .2), .14, n=6, c="wood2"); P.tube((ho["s"] - .8, 41.5, -1.9), (ho["s"] + .6, ho["y"] - .1, 0), .09, n=5, c="wood2")
P.tube((ho["s"] + 1.1, ho["y"] - .1, .3), (ho["s"] + 1.1, ho["y"] - 1.5, .3), .025, n=4, c="rope")
P.box(168.6, 44.9, -1.0, 1.4, .3, 1.8, "wood2"); P.tube((166.0, 45.2, 0), (168.4, 43.0, -.6), .09, n=5, c="wood2")
P.finish(COL)
MS = 159.6
P = Part("MillTower")
P.lathe(MS, -4.3, [(3.5, 35.6), (3.3, 37.6), (2.95, 41), (2.6, 44.4), (2.35, 46.4), (2.45, 46.6)], 12, lambda i, k: "lime" if (i + k) % 5 else "cream", .03)
P.lathe(MS, -4.3, [(2.7, 46.5), (2.6, 47.4), (1.9, 48.7), (.8, 49.5), (.1, 49.8)], 12, lambda i, k: "slateroof" if k % 2 else "slateroof2")
P.lathe(MS, -4.3, [(3.35, 40.6), (3.95, 40.7), (3.95, 40.9), (3.3, 40.95)], 12, "wood2")
P.tube((MS, 46.8, -3), (MS, 46.8, .35), .24, .2, 8, "wood2"); P.lathe(MS, .0, [(.02, 46.7)] + [(.42, 46.5), (.42, 47.1), (.02, 47.2)], 8, "iron")
for y, x in ((44.2, -.6), (42.4, .9)): window(P, MS + x, y, -4.3 + math.sqrt(max(.1, 2.62 ** 2 - x * x)) + .1, .6, .8)
P.box(MS, 38.6, -.98, 1.2, 2.2, .14, "wood2"); P.finish(COL, rigid_s=MS)
# the sails turn in the game: origin at the hub, flat
sv = LV["spinners"][0]; A = sv["arm"]; P = Part("FarSails")
for i in range(4):
    q = i * math.pi / 2; c, n = math.cos(q), math.sin(q); at_ = lambda x, y: (x * c - y * n, x * n + y * c)
    x, y = at_((A + .3) / 2, 0); P.box(x, y, 0, A - .2, .32, .34, "wood", r=q); x, y = at_(A, 0); P.box(x, y, 0, .24, 1.2, .5, "wood2", r=q)
    for k in range(8): x, y = at_(1.3 + k * .47, .75); P.box(x, y, -.32, .05, 1.35, .05, "wood2", r=q)
    for yy in (.45, .9, 1.35): x, y = at_(2.95, yy); P.box(x, y, -.32, 3.6, .05, .05, "wood2", r=q)
    x, y = at_(3.3, .95 if i != 2 else 1.1); P.box(x, y, -.36, 2.7 if i != 2 else 1.3, .8, .02, "sail", r=q)
sails = P.finish(COL, bend=False); sails.name = "Sails"

# ------------------------------------------------------------------ 4. the tree
P = Part("Ledges")
for it in by("rock"): rock(P, it["p"], z_front=.9, tone="cliff", top="meadow")
P.finish(COL)
P = Part("Tree")
def blob(s, y, z, r, c):
    k = rnd.uniform(0, 9); prof = [(r * .35, -r * .72), (r * .85, -r * .4), (r, .05), (r * .82, r * .45), (r * .35, r * .75)]
    P.lathe(s, z, [(a * (1 + .12 * math.sin(k + i * 2)), y + b) for i, (a, b) in enumerate(prof)], 8, lambda i, q: c if rnd.random() < .7 else "leaf2", .09)
trunk = [(183.6, 40.6, -2.6), (183.0, 45, -2.4), (182.6, 49.5, -2.2), (183.4, 54, -2.3), (184.6, 58.5, -2.5), (185.4, 63, -2.7)]
for i, (a, b) in enumerate(zip(trunk, trunk[1:])): P.tube(a, b, 1.35 - i * .22, 1.13 - i * .22, 9, "bark", 2, jitter=.08)
for k in range(6): q = k * 1.05; P.tube((183.6, 41.6, -2.6), (183.6 + math.cos(q) * 2.6, 40.7, -2.6 + math.sin(q) * 2.0), .5, .12, 6, "bark")
for it in by("branch"):
    a, h = it["r"], it["w"] / 2; c, n = math.cos(a), math.sin(a); s, y = it["s"], it["y"]; near = min(trunk, key=lambda q: abs(q[1] - (y - 1.6)))
    side = 1 if s < near[0] else -1; e0 = (s + side * h * c, y + side * h * n, 0); e1 = (s - side * h * c, y - side * h * n, 0)
    P.tube(e0, e1, .24, .19, 8, "bark", 2, jitter=.08); P.box(s, y, 0, it["w"], it["h"] * .8, .46, "bark", r=a, jitter=.08)
    P.tube((near[0], near[1] - .2, near[2]), (mix(near[0], e0[0], .6), mix(near[1], y, .8), -1.0), .42, .3, 7, "bark"); P.tube((mix(near[0], e0[0], .6), mix(near[1], y, .8), -1.0), e0, .3, .23, 7, "bark")
    P.tube(e1, (e1[0] - side * 1.0, e1[1] + .7, -.9), .17, .05, 6, "bark")
    for _ in range(3): blob(e1[0] - side * rnd.uniform(.6, 1.8), e1[1] + rnd.uniform(.5, 1.8), rnd.uniform(-2.8, -1.6), rnd.uniform(.7, 1.15), rnd.choice(["leaf", "leaf2", "leaf3"]))
for _ in range(34): blob(184.6 + rnd.uniform(-6.5, 6.5), 61 + rnd.uniform(-5.5, 5), rnd.uniform(-6.5, -2.9), rnd.uniform(1.2, 2.3), rnd.choice(["leaf", "leaf", "leaf2", "leaf3"]))
P.tube((178.3, 50.4, .1), (178.3, 47.2, .1), .03, n=4, c="rope"); P.tube((179.1, 50.5, .1), (179.1, 47.2, .1), .03, n=4, c="rope"); P.box(178.7, 47.2, .1, 1.0, .07, .34, "grey")  # a swing
P.finish(COL)

# ------------------------------------------------------------------ 5. the house on the hill
P = Part("Home")
for it in by("drywall"): stonewall(P, it["s"], it["y"] - it["h"] / 2 - .3, it["y"] + it["h"] / 2, it["w"], -7, .75)
Y = 66.0; HS = 228.0
P.box(HS, Y + 1.5, -4.0, 7.6, 3.6, 5.0, "lime", jitter=.025)
P.prism([(HS - 3.8, Y + 3.2), (HS + 3.8, Y + 3.2), (HS, Y + 6.2)], -6.5, -1.5, "lime", jitter=.025)
slates(P, (HS - 4.2, Y + 2.95), (HS, Y + 6.25), -6.9, -1.1, "slateroof", "slateroof2"); slates(P, (HS + 4.2, Y + 2.95), (HS, Y + 6.25), -6.9, -1.1, "slateroof", "slateroof2")
P.box(HS + 2.2, Y + 5.9, -4.2, .9, 2.6, .9, "brick"); P.box(HS + 2.2, Y + 7.2, -4.2, 1.05, .16, 1.05, "stone2")
P.box(HS - 1.4, Y + 1.15, -1.46, 1.15, 2.2, .12, "blue"); P.box(HS - 1.4, Y + 2.35, -1.3, 1.6, .14, .7, "wood2"); P.lathe(HS - 1.0, -1.36, [(.05, Y + 1.1), (.05, Y + 1.2)], 6, "lime2")
P.box(HS - 1.4, Y + .1, -1.0, 1.7, .22, .9, "stone")
hw = by("homewall")[0]; stonewall(P, hw["s"], Y - .4, Y + 1.6, 1.0, -1.4, .8)
P.box(hw["s"], Y + 3.6, -.5, .22, 4.2, .22, "wood2"); P.box(hw["s"], Y + 5.6, -.5, 1.2, .1, .12, "wood2")
for k in range(22): blob(hw["s"] + rnd.uniform(-.1, .7), Y + 1.7 + (k % 11) * .4, rnd.uniform(-1.6, .5), rnd.uniform(.5, .8), rnd.choice(["leaf", "leaf", "leaf2"]))  # an overgrown hedge
P.box(221.6, Y + .75, -1.05, .1, 1.3, .1, "wood2"); P.box(221.6, Y + 1.5, -1.05, .34, .3, .5, "red"); P.prism([(221.4, Y + 1.63), (221.8, Y + 1.63), (221.6, Y + 1.82)], -1.32, -.78, "red")  # letterbox
for k in range(11): P.box(222.6 + k * .28 + (1.0 if k > 5 else 0), Y + .55, -1.25, .09, .9, .06, "white", r=rnd.uniform(-.05, .05))
for k in range(16): x = 223.0 + rnd.uniform(0, 4.6); P.tube((x, Y + .1, -.95), (x + .04, Y + .45, -.95), .015, n=3, c="leaf"); P.lathe(x + .04, -.95, [(.03, Y + .42), (.085, Y + .5), (.03, Y + .55)], 5, rnd.choice(["red", "white", "warm"]), .05)
for x, z in ((134.6, -4.4), (136.2, -5.6), (204, -4.6)):  # the last sheep
    y = height(x, z); P.lathe(x, z, [(.28, y + .35), (.46, y + .55), (.44, y + .85), (.2, y + 1.02)], 8, "wool", .04); P.box(x + .5, y + .85, z, .3, .26, .22, "dark")
    for dx in (-.22, .22):
        for dz in (-.16, .16): P.box(x + dx, y + .2, z + dz, .08, .42, .08, "dark")
P.finish(COL, rigid_s=None)
P = Part("FarWindows")
for x in (-3.0, .5): P.box(HS + x, Y + 1.6, -1.45, .95, 1.1, .1, "warm", jitter=.01)
P.box(HS, Y + 4.2, -1.44, .7, .8, .08, "warm", jitter=.01); wi = P.finish(COL); wi.name = "HomeWindows"
P = Part("Frames")
for x in (-3.0, .5):
    P.box(HS + x, Y + 1.0, -1.36, 1.25, .12, .3, "white"); P.box(HS + x, Y + 1.6, -1.38, .06, 1.1, .06, "white"); P.box(HS + x, Y + 1.6, -1.38, .95, .06, .06, "white")
P.box(HS, Y + 4.2, -1.38, .05, .8, .05, "white"); P.finish(COL)

# ------------------------------------------------------------------ far away: other islands, and your light
P = Part("Far")
def isle(x, z, h, r, c="cliff2", top="meadow2", n=14):
    rs = []
    for j in range(7):
        t = j / 6; rr = r * (1 - .9 * t ** 2.4); rs.append([P.bm.verts.new((x + math.cos(6.283 * k / n) * rr * (1 + .35 * n3(k * .9, j * .5, x)), -3 + h * t + n3(k, x, j) * h * .12 * (j > 3), z + math.sin(6.283 * k / n) * rr * (1 + .35 * n3(k * .9, j * .5, z)))) for k in range(n)])
    for q, r_ in zip(rs, rs[1:]):
        for k in range(n): P.face([q[k], r_[k], r_[(k + 1) % n], q[(k + 1) % n]], c if rs.index(q) < 4 else top)
    P.face(rs[-1], top)
for q in ((-120, -190, 22, 60), (30, -260, 30, 80), (210, -240, 44, 90), (330, -120, 60, 80), (-160, 60, 16, 40), (380, 120, 30, 60), (130, 190, 14, 40), (-60, 200, 18, 45)): isle(*q)
LX, LZ = 95.0, -330.0
isle(LX, LZ, 66, 15, "slate2", "slate", 12)
P.lathe(LX, LZ, [(3.4, 58), (3.0, 66), (2.8, 72), (2.7, 78), (2.6, 83)], 12, lambda i, k: "red" if i % 2 else "white"); P.lathe(LX, LZ, [(4.4, 83), (4.4, 83.6)], 12, "white"); P.lathe(LX, LZ, [(1.9, 83.6), (1.9, 87)], 10, "warm"); P.lathe(LX, LZ, [(2.6, 87), (1.2, 89), (.1, 91)], 10, "red")
P.finish(COL, bend=False)

result = {"objects": {o.name: len(o.data.polygons) for o in COL.objects}, "tris": sum(len(p.vertices) - 2 for o in COL.objects for p in o.data.polygons)}
