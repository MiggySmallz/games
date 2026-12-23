"""MAP 3: the Relief. A stern-wheel steamer lifted out of the sea by the ice, and the wall of ice under her.
Built from blender/level3.json. Run through make_all.py.
White tops are snow and grip; glassy blue tops are slick. Keep it that way: players read the colours."""
import os, bpy
ROOT = globals().get("UNLIT_ROOT") or os.path.dirname(os.path.dirname(bpy.data.filepath)); LEVEL_FILE = "level3.json"
exec(compile(open(os.path.join(ROOT, "blender", "lib.py"), encoding="utf8").read(), "lib.py", "exec"), globals())
BEND, MID = LV["bend"], LV["mid"]
def FRAME(s):
    a = (s - MID) / BEND; return MID + BEND * math.sin(a), BEND * (1 - math.cos(a)), -a
COL = collection("UNLIT_World3")
PAL.update(snow=(.80, .84, .88), snow2=(.68, .75, .82), gloss=(.30, .62, .74), gloss2=(.24, .54, .68), ice=(.42, .58, .69), ice2=(.31, .47, .60), deep=(.15, .29, .42), pack=(.60, .69, .77),
           black=(.13, .15, .18), boot=(.46, .18, .15), deck=(.44, .38, .31), cream=(.76, .71, .59), funnel=(.60, .24, .16), warm=(1, .76, .42), brass=(.66, .50, .24), tar=(.24, .20, .17))
mix = lambda a, b, t: a + (b - a) * t
sm = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(max(0, min(1, (t - a) / (b - a))))
def along(pts, s):
    for (a, ya), (b, yb) in zip(pts, pts[1:]):
        if a <= s <= b: return mix(ya, yb, (s - a) / (b - a))
    return pts[0][1] if s < pts[0][0] else pts[-1][1]
def sheet(P, grid, colour):
    """quads split into facets, coloured by where they are and which way they face"""
    fs = []
    for i in range(len(grid) - 1):
        for k in range(len(grid[0]) - 1):
            a, b, c, d = grid[i][k], grid[i][k + 1], grid[i + 1][k + 1], grid[i + 1][k]
            for tri in ((a, b, c), (a, c, d)) if (i + k) % 2 else ((a, b, d), (b, c, d)): fs.append(P.face(tri, "ice"))
    P.bm.normal_update()
    for f in fs:
        if f: c = f.calc_center_median(); P.paint(f, colour(c.x, c.y, c.z, f.normal), .05)

# ------------------------------------------------------------------ the frozen sea
P = Part("Land")
ZR = [-9, -6, -3.5, -1.6, -.6, .6, 1.6, 3, 5, 7.5, 11, 16, 23, 33, 46]
def seaice(s, z):
    if abs(z) < .7: return 0
    k = sm(.7, 3, abs(z)); ridge = max(0, n3(s * .13, z * .16, 1, 3) - .18) * 3.2
    return k * (n3(s * .3, z * .3, 0, 2) * .32 + (ridge if z > 13 else 0) * sm(13, 20, z) - (.12 if z > 0 else 0))
xs = [-46 + i * 1.6 for i in range(89)]
sheet(P, [[P.bm.verts.new((s, seaice(s, z), z)) for z in ZR] for s in xs],
      lambda x, y, z, n: "gloss" if abs(n3(x * .16, z * .2, 4)) < .035 else ("snow" if abs(n.y) > .93 else "pack"))
for _ in range(70):  # slabs shoved up on their edges
    s, z = rnd.uniform(-34, 82), rnd.choice([rnd.uniform(2.6, 9), rnd.uniform(16, 30), rnd.uniform(-2.8, -1.7)]); w = rnd.uniform(.3, .75 if 0 < z < 12 else 2.0)
    if z < 0 and 2 < s < 34: continue
    P.box(s, seaice(s, z) + w * .12, z, w, rnd.uniform(.16, .4), w * rnd.uniform(.6, 1.1), rnd.choice(["snow", "ice", "pack"]), r=rnd.uniform(-.6, .6), yaw=rnd.uniform(-1, 1), jitter=.08)
for k in range(11):  # eleven sets of footprints, walking away
    x = -5.2 - rnd.uniform(0, 1.2); z = 1.1 + k * .3
    while x > -11.6: P.box(x, seaice(x, z) + .02, z + .08 * (-1) ** int(x * 3), .19, .03, .09, "pack", yaw=rnd.uniform(-.3, .3)); x -= rnd.uniform(.4, .62); z += rnd.uniform(-.09, .09)
P.finish(COL)

# ------------------------------------------------------------------ the wall of ice behind everything
TOPS = [(-46, 22), (-30, 34), (-13, 47), (0, 51), (12, 50.5), (15.5, 47), (20, 44.6), (26, 45), (31, 47), (50, 53.6), (56, 51), (66, 45), (86, 33), (100, 24)]
P = Part("Wall")
NY = 42; xs = [-46 + i * 1.35 for i in range(108)]; grid = []
def wallz(s, y):
    big = n3(s * .05, y * .035, 0, 6) * 2.6; mid = abs(n3(s * .17, y * .05, 3, 7)) * 2.2; fine = n3(s * .5, y * .4, 5, 8) * .7
    z = -3.0 + big * .6 - mid + fine
    if 25.2 < s < 29.5 and 8 < y < 31: z -= 2.2  # the crevasse goes a long way back
    return min(-1.75 + .2 * fine, z)
for s in xs:
    top = along(TOPS, s) + n3(s * .3, 1, 2) * 1.6; col = []
    for j in range(NY + 1):
        y = -1.5 + (top + 1.5) * j / NY; jx, jy = (n3(s * .9, y * .9, 11) * 1.1, n3(s * .9, y * .9, 12) * 1.0) if 0 < j < NY else (0, 0); col.append(P.bm.verts.new((s + jx, y + jy, wallz(s, y))))
    for k, z in enumerate((-5.5, -8, -13, -22, -38, -62)):  # snowfield on top, falling away behind
        col.append(P.bm.verts.new((s, top + (.5, .9, 1.1, .4, -3, -14)[k] + n3(s * .2, z * .2, 4) * .8, z)))
    grid.append(col)
def wallcol(x, y, z, n):
    if n.y > .5 or n.y < -.93 or z < -7.5: return "snow" if n3(x * .3, y, z * .3) > -.1 else "snow2"
    d = (z + 2.4) / 3 + n3(x * .1, y * .3, 2) * .5 + .32 * math.sin(y * .75 + n3(x * .1, y * .1, 1) * 4)
    return "deep" if d < -.75 else ("ice2" if d < -.05 else "ice")
sheet(P, grid, wallcol); P.finish(COL)

# ------------------------------------------------------------------ helpers for ice you can touch
def icicles(P, s0, s1, y, z0=-2.6, z1=-.95, n=5, long=1.8):
    for _ in range(n):
        s, z, L = rnd.uniform(s0, s1), rnd.uniform(z0, z1), rnd.uniform(.35, 1) * long; P.tube((s, y + .25, z), (s + rnd.uniform(-.06, .06), y - L, z), rnd.uniform(.08, .2), .012, 5, rnd.choice(["ice", "gloss", "pack"]))
def block(P, it, back=-3.4, front=.95):
    snow = it.get("snow"); rock(P, it["p"], z_back=back, z_front=front, tone="ice" if snow else "ice2", top="snow" if snow else "gloss")
    xs_ = [p[0] for p in it["p"]]; ys = [p[1] for p in it["p"]]; w = max(xs_) - min(xs_)
    if snow and w > 1.6:  # a soft lip of snow, sunk so the top stays true
        for _ in range(int(w * 1.6)): s = rnd.uniform(min(xs_) + .3, max(xs_) - .3); P.lathe(s, rnd.uniform(-2.6, -1.0), [(.5, max(ys) - .15), (.42, max(ys) + .08), (.16, max(ys) + rnd.uniform(.16, .3))], 7, "snow", .03)

# ------------------------------------------------------------------ floes, crevasse, icicles, frozen fall
P = Part("Ledges")
high = 60
for it in by("rock"):
    ys = [p[1] for p in it["p"]]; xs_ = [p[0] for p in it["p"]]
    if max(ys) > high: continue
    block(P, it, front=.72 if max(xs_) - min(xs_) < 1.0 else .95)
    if min(ys) > 12: icicles(P, min(xs_) + .15, max(xs_) - .15, min(ys) + .35, n=max(3, int((max(xs_) - min(xs_)) * 2.5)), long=2.2 if max(xs_) - min(xs_) < 2 else 1.5)
for it in by("cliff"): rock(P, it["p"], z_back=-6, z_front=2.5, tone="ice", top="snow")
P.finish(COL)

P = Part("Glacier")
GT = [(28.6, 28.6), (29.3, 29.6), (46, 33.6), (62.6, 38.6), (72, 41)]
gx = [28.6, 29.3] + [30.4 + i * 1.25 for i in range(33)]; NR = 27; grid = []
for s in gx:
    t = along(GT, s); col = []
    for j in range(NR + 1):
        y = -1 + (t + 1) * j / NR; edge = sm(28.6, 30.5, s)
        jx, jy = (n3(s * .9, y * .9, 13) * .9 * edge, n3(s * .9, y * .9, 14) * .9 * edge) if 0 < j < NR - 1 else (0, 0); col.append(P.bm.verts.new((s + jx, y + jy, .78 + (edge * (n3(s * .16, y * .13, 2, 5) * 1.5 + n3(s * .5, y * .5, 1, 6) * .5) if j < NR else 0) * (.25 + .75 * sm(0, 3, t - y)))))
    for z in (.0, -1.0, -2.2, -4.2): col.append(P.bm.verts.new((s, t + (0 if z > -1.5 else n3(s * .4, z, 1) * .6 + .25), z)))
    grid.append(col)
sheet(P, grid, lambda x, y, z, n: "gloss" if abs(n.y) > .8 and z > -1.7 else ("snow" if abs(n.y) > .6 else ("deep" if n3(x * .12, y * .2, 3) + .3 * math.sin(y * .9 + x * .1) < -.38 else ("ice2" if n3(x * .25, y * .4, 6) < .05 else "ice"))))
side = [[P.bm.verts.new((28.6 + (0 if z > -1.2 else n3(y * .4, z, 3) * .4), y, z)) for z in (.78, .0, -.9, -1.9, -3.2, -5.4)] for y in [7.5 + i * 1.06 for i in range(20)] + [28.6]]
sheet(P, side, lambda x, y, z, n: "deep" if n3(y * .3, z * .5, 3) < -.05 else "ice2"); P.finish(COL)

P = Part("Fall")  # the frozen waterfall behind the seracs, and the slide below it
for i in range(64):
    s = -8.5 + i * .37 + rnd.uniform(-.15, .15); y1 = 49.5 + n3(s * .4, 0, 0) * 2; L = rnd.uniform(5, 17); z = -1.75 - rnd.random() * .9; r = rnd.uniform(.16, .42)
    P.tube((s, y1, z - .4), (s + rnd.uniform(-.2, .2), y1 - L, z), r, r * .15, 6, rnd.choice(["ice", "ice2", "ice2", "deep"]), 4, jitter=.07)
ch = by("chute"); top = [ch[0]["p"][3]] + [q["p"][2] for q in ch]
for q in ch: P.prism(q["p"], -3.2, .9, "gloss", jitter=.03)
for a, b in zip(top, top[1:]):
    P.prism([(a[0], a[1] - .02), (b[0], b[1] - .02), (b[0], b[1] + .22), (a[0], a[1] + .22)], -3.0, -1.0, "snow", jitter=.04)
icicles(P, 4.6, 15, 33.7, n=26, long=2.4); P.finish(COL)

# ------------------------------------------------------------------ the Relief
A, B = LV["deck"]["a"], LV["deck"]["b"]; DL = math.dist(A, B); U = ((B[0] - A[0]) / DL, (B[1] - A[1]) / DL); TILT = math.atan2(U[1], U[0])
D = lambda t, h: (A[0] + U[0] * t - U[1] * h, A[1] + U[1] * t + U[0] * h)
def db(P, t, h, z, w, hh, d, c, r=0, j=.05): x, y = D(t, h); P.box(x, y, z, w, hh, d, c, r=TILT + r, jitter=j)
def dt(P, a, b, r0, r1=None, n=6, c="iron", seg=1): P.tube((*D(a[0], a[1]), a[2]), (*D(b[0], b[1]), b[2]), r0, r1, n, c, seg)
P = Part("Hull")
hull = [tuple(q) for q in by("hull")[0]["p"]]
P.prism(hull, -6.4, .66, "black")
for k in range(12):  # plating, in rows that follow the deck
    h0, h1 = -k * .44, -(k + 1) * .44 + .025; st = clip(clip(hull, D(0, h1), D(DL, h1)), D(DL, h0), D(0, h0))
    if len(st) < 3: continue
    ts = sorted((q[0] - A[0]) * U[0] + (q[1] - A[1]) * U[1] for q in st); cuts = [ts[0]] + [ts[0] + (ts[-1] - ts[0]) * (i + (k % 2) * .5) / 6 for i in range(1, 6)] + [ts[-1]]
    for c0, c1 in zip(cuts, cuts[1:]):
        bb = clip(clip(st, D(c0 + .015, 9), D(c0 + .015, -9)), D(c1, -9), D(c1, 9))
        if len(bb) > 2: P.prism(bb, .66, .8 + rnd.uniform(-.01, .02), "boot" if k > 7 else ("cream" if k == 1 else "black"), jitter=.07)
for i in range(7): x = 2.0 + i * 2.7; P.tube((*D(x, -1.9), .7), (*D(x, -1.9), .9), .26, n=10, c="brass"); P.tube((*D(x, -1.9), .8), (*D(x, -1.9), .92), .18, n=10, c="warm" if i == 3 else "dark")
db(P, DL / 2, -.05, -2.8, DL, .1, 7.2, "gloss2", j=.03)
for i in range(9): db(P, DL / 2, .005, -5.9 + i * .52, DL, .03, .44, "deck", j=.09)  # planks show through further from the edge
for i in range(16): x = .6 + i * 1.32; db(P, x, .5, -6.1, .07, 1.0, .07, "iron")
for h in (.55, 1.0): db(P, DL / 2, h, -6.1, DL, .05, .05, "iron")
for i in range(26): x = rnd.uniform(.4, DL - .4); q = D(x, -.02 if i % 2 else -4.7); P.tube((*q, .82), (q[0], q[1] - rnd.uniform(.4, 1.5), .84), rnd.uniform(.05, .11), .01, 5, "pack")
sp = by("sponson")[0]
P.box(sp["s"], sp["y"] - .14, -1.2, sp["w"], sp["h"] - .28, 4.0, "tar"); P.box(sp["s"], sp["y"] + sp["h"] / 2 - .13, -1.15, sp["w"], .26, 4.1, "snow")
P.finish(COL)

cu = bpy.data.curves.new("name", "FONT"); cu.body = "R E L I E F"; cu.size = .95; cu.extrude = .02; cu.resolution_u = 2
tmp = bpy.data.objects.new("name", cu); COL.objects.link(tmp); bpy.context.view_layer.update(); tm = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
P = Part("ShipName"); vs = [P.bm.verts.new((*D(12.6 + v.co.x, -3.0 + v.co.y), .86 + v.co.z)) for v in tm.vertices]
for p in tm.polygons: P.face([vs[i] for i in p.vertices], "cream", .02)
P.finish(COL); bpy.data.objects.remove(tmp, do_unlink=True); bpy.data.curves.remove(cu); bpy.data.meshes.remove(tm)

P = Part("Deck")
for k, it in enumerate(by("coaming", "winch", "skylight")):  # each has ice banked up on the uphill side
    c = {"coaming": "tar", "winch": "iron", "skylight": "cream"}[it["k"]]; P.box(it["s"], it["y"], -.5, it["w"], it["h"], 2.6, c, r=it["r"])
    if it["k"] == "winch":
        for z in (-1.4, -.5, .4): P.tube((it["s"], it["y"] + .02, z - .3), (it["s"], it["y"] + .02, z + .3), .34, n=10, c="rust")
for it in by("bank"): P.prism(it["p"], -1.9, .8, "gloss", jitter=.03)
db(P, 10.2, 1.45, -3.9, 9.4, 2.9, 2.9, "cream", j=.03); db(P, 10.2, 2.98, -3.8, 10.0, .16, 3.5, "tar"); db(P, 10.2, 3.12, -3.85, 9.7, .2, 3.2, "snow")  # deckhouse
for i in range(6): db(P, 6.4 + i * 1.5, 1.75, -2.42, .74, .8, .08, "warm" if i == 2 else "dark"); db(P, 6.4 + i * 1.5, 1.3, -2.38, .94, .09, .16, "tar")
db(P, 13.9, 1.1, -2.42, .8, 2.0, .08, "boot")
dt(P, (8.2, 3.0, -4.0), (8.2, 9.4, -4.0), .85, .8, 14, "funnel", 5); dt(P, (8.2, 8.1, -4.0), (8.2, 9.0, -4.0), .87, .86, 14, "black"); dt(P, (8.2, 9.35, -4.0), (8.2, 9.55, -4.0), .95, .95, 14, "black"); dt(P, (8.2, 9.5, -4.0), (8.2, 9.7, -4.0), .8, .4, 10, "snow")
for q in ((3.5, .1, -5.8), (12.8, 3.1, -5.2), (4.4, .1, -2.4)): dt(P, (8.2, 8.6, -4.0), q, .03, n=4, c="tar")
dt(P, (16.0, 0, -4.6), (16.0, 2.0, -4.6), .32, .36, 8, "cream"); dt(P, (16.0, 1.9, -4.7), (16.35, 2.4, -4.1), .5, .66, 10, "boot")  # ventilator
bow = [i for i in by("rock") if min(p[0] for p in i["p"]) > 49 and max(p[1] for p in i["p"]) > 61][0]; block(P, bow, -6.2, .95); icicles(P, 50, 53.4, 56.2, n=10, long=2)
P.finish(COL)

# the stern wheel turns in the game: origin at the hub, flat
sv = LV["spinners"][0]; AR = sv["arm"]; N = len(sv["shapes"]) // 2; P = Part("Sails")
for i in range(N):
    q = i * 2 * math.pi / N; c, n = math.cos(q), math.sin(q); at_ = lambda x, y: (x * c - y * n, x * n + y * c)
    for z in (0, -2.6): x, y = at_((AR + .3) / 2, 0); P.box(x, y, z, AR - .2, .26, .3, "boot" if z == 0 else "black", r=q)
    x, y = at_(AR, 0); P.box(x, y, -1.2, .2, .9, 3.2, "tar", r=q); x, y = at_(AR + .06, 0); P.box(x, y, -1.2, .12, .92, 3.22, "snow2", r=q)
    q2 = q + math.pi / N; P.tube((math.cos(q2) * .4, math.sin(q2) * .4, -2.6), (math.cos(q2) * AR * .94, math.sin(q2) * AR * .94, -2.6), .08, n=5, c="black")
for z in (-.75, -2.6):
    for r_ in (AR * .94, AR * .55):
        for k in range(30): t0, t1 = k * math.pi / 15, (k + 1) * math.pi / 15; P.tube((math.cos(t0) * r_, math.sin(t0) * r_, z), (math.cos(t1) * r_, math.sin(t1) * r_, z), .07, n=4, c="tar" if z > -1 else "black")
P.tube((0, 0, -3.3), (0, 0, .3), .42, .42, 10, "iron"); P.tube((0, 0, .28), (0, 0, .4), .5, .3, 10, "brass"); P.finish(COL, bend=False)
P = Part("WheelFrame")
hx, hy = sv["s"], sv["y"]
for z in (-3.3,): P.tube((hx, hy, z), (30.4, 52.0, z), .24, n=6, c="tar"); P.tube((hx, hy, z), (31.4, 49.4, z), .2, n=6, c="tar"); P.tube((hx, hy, z), (hx - .2, 43.5, z + .3), .26, n=6, c="tar")
P.lathe(hx, -3.35, [(.6, hy - .5), (.7, hy), (.6, hy + .5)], 8, "iron"); P.finish(COL)

# ------------------------------------------------------------------ masts and rigging
P = Part("Rigging")
ZM = -1.3; M = [(44.6, 57.6), (37.3, 77.2)]; T = [(37.6, 75.0), (24.4, 101.6)]
def mast(y):
    a, b = (M if y < 76 else T); return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])
P.tube((*M[0], ZM), (*M[1], ZM), .36, .27, 9, "wood", 6); P.tube((*T[0], ZM + .05), (*T[1], ZM + .05), .24, .13, 8, "wood", 7)
for y in (74.6, 75.6, 76.8): P.tube((mast(y) - .4, y, ZM), (mast(y) + .5, y + .05, ZM), .36, .36, 8, "iron")
def hang(s, y, up=3.0):  # what holds this up: a rope to a point on the mast, and an iron strap back to it
    P.tube((s, y, -.35), (mast(y + up), y + up, ZM), .035, n=4, c="rope"); P.tube((s, y - .1, -.3), (mast(y), y - .3, ZM), .07, n=5, c="iron")
for it in by("yard"):
    a_, h = it["r"], it["w"] / 2; c, n = math.cos(a_), math.sin(a_); s, y = it["s"], it["y"]
    P.tube((s - c * h, y - n * h, 0), (s + c * h, y + n * h, 0), .165, .165, 8, "wood", 2); P.box(s, y, -.05, it["w"], it["h"] * .92, .5, "wood2", r=a_)
    P.box(s, y - .2, -.42, it["w"] * .9, .34, .3, "sail", r=a_, jitter=.09); P.box(s, y + it["h"] / 2 + .02, -.6, it["w"] * .9, .1, .5, "snow", r=a_); hang(s, y); icicles(P, s - h * .8, s + h * .8, y - .35, -.75, -.5, 5, .9)
for it in by("block"):
    s, y, w, h = it["s"], it["y"], it["w"], it["h"]; P.box(s, y, 0, w, h, .9, "tar"); P.box(s, y, .46, w * .8, h * .6, .06, "iron"); P.box(s, y + h / 2 - .03, 0, w + .02, .07, .95, "ice", jitter=.03)
    P.tube((s, y, .48), (s, y, .56), .15, n=8, c="brass"); hang(s, y + h / 2); P.tube((s + w * .3, y - h / 2, -.5), (s + w * .3, y - h / 2 - rnd.uniform(.8, 1.8), -.5), .03, n=4, c="rope")
for it in by("davit"):  # the boats are gone from their hooks
    s, y = it["s"], it["y"]; P.box(s, y, 0, it["w"], it["h"], .8, "iron"); P.box(s, y + it["h"] / 2 - .03, 0, it["w"] + .02, .08, .85, "ice", jitter=.03)
    P.tube((s + .5, y - .1, -.3), (49.0, 62.4, -2.2), .13, n=6, c="iron"); P.tube((49.0, 62.4, -2.2), (48.6, 59.0, -2.4), .15, n=6, c="iron"); P.chain((s - .35, y - .2, -.5), (s - .35, y - 1.5, -.5), .12); P.tube((s - .35, y - 1.5, -.5), (s - .15, y - 1.85, -.5), .06, .03, 5, "rust")
for it in by("top"):
    s, y, w, h = it["s"], it["y"], it["w"], it["h"]; P.box(s, y - .08, -.5, w, h - .16, 2.0, "wood2"); P.box(s, y + h / 2 - .08, -.5, w, .16, 2.05, "snow"); hang(s, y + .1, 4)
    for e in (-.35, .35): P.tube((s + e * w, y - .2, -.2), (mast(y - 1.8), y - 1.8, ZM), .07, n=5, c="wood2")
for it in [i for i in by("rock") if max(p[1] for p in i["p"]) > high and i is not bow]:  # ice that has grown on the ropes
    xs_ = [p[0] for p in it["p"]]; ys = [p[1] for p in it["p"]]; block(P, it, -1.5, .85); c = sum(xs_) / len(xs_); hang(c, max(ys) - .2, 2.6); icicles(P, min(xs_) + .1, max(xs_) - .1, min(ys) + .4, -1.2, -.5, 5, 1.3)
def shroud(a, b, z0, z1, n=4, w=.5):  # ratlines
    for k in range(n): P.tube((a[0] + (k - n / 2) * w, a[1], z0), (b[0], b[1], z1), .028, n=4, c="tar")
    for i in range(1, 15): t = i / 16; x, y, z = mix(a[0], b[0], t), mix(a[1], b[1], t), mix(z0, z1, t); hw = n * w / 2 * (1 - t); P.tube((x - hw, y, z), (x + hw, y, z), .018, n=3, c="tar")
shroud(D(19.2, 0), (37.6, 75.4), -5.0, -1.5); shroud(D(12, 0), (38.2, 74.4), -5.4, -1.6)
for a, b in (((25.0, 100.2, -1.3), (*D(1, 0), -4.5)), ((25.0, 100.2, -1.3), (52.4, 61, -3)), ((31, 88.4, -1.3), (*D(3, 0), -4.8)), ((37.4, 77, -1.4), (*D(.5, 0), -5.0)), ((37.4, 77, -1.4), (53, 61, -3))): P.tube(a, b, .03, n=4, c="tar", seg=6, sag=.8)
ne = by("nest")[0]; s, y, w, h = ne["s"], ne["y"], ne["w"], ne["h"]
P.box(s, y - .1, -.35, w, h - .2, 2.2, "wood2"); P.box(s, y + h / 2 - .1, -.35, w, .2, 2.25, "snow")
for k in range(8): P.box(s - w / 2 + .1 + k * (w - .2) / 7, y + .75, -1.4, .09, 1.05, .07, "wood")
P.box(s, y + 1.25, -1.4, w, .1, .12, "wood")
for e in (-1, 1): P.tube((s + e * 1.1, y - .2, -.2), (mast(y - 2.4), y - 2.4, ZM), .09, n=5, c="wood2")
bx, by_ = LV["end"]["s"], LV["end"]["y"]
for e in (-.62, .62): P.box(bx + e, by_ + 1.35, -1.0, .12, 2.7, .14, "wood")
P.box(bx, by_ + 2.72, -1.0, 1.7, .16, .22, "wood"); P.box(bx, by_ + 2.83, -1.0, 1.7, .09, .3, "snow")
P.finish(COL)
# the bell swings in the game: origin at its pivot
P = Part("Bell"); P.lathe(0, 0, [(.5, -.98), (.47, -.9), (.36, -.66), (.29, -.36), (.2, -.14), (.06, -.06), (.05, .06)], 14, "brass", .03); P.tube((0, -.6, 0), (0, -1.14, 0), .05, .08, 6, "iron"); P.finish(COL, bend=False)

# ------------------------------------------------------------------ far away: your light, the village, the edge of the ice
P = Part("Far")
def isle(x, z, h, r, c="ice2", top="snow2", n=14):
    rs = []
    for j in range(7):
        t = j / 6; rr = r * (1 - .9 * t ** 2.4); rs.append([P.bm.verts.new((x + math.cos(6.283 * k / n) * rr * (1 + .35 * n3(k * .9, j * .5, x)), -3 + h * t + n3(k, x, j) * h * .12 * (j > 3), z + math.sin(6.283 * k / n) * rr * (1 + .35 * n3(k * .9, j * .5, z)))) for k in range(n)])
    for i, (q, r_) in enumerate(zip(rs, rs[1:])):
        for k in range(n): P.face([q[k], r_[k], r_[(k + 1) % n], q[(k + 1) % n]], c if i < 3 else top)
    P.face(rs[-1], top)
rings = [[P.bm.verts.new((MID + math.cos(6.283 * k / 48) * r, -.9, math.sin(6.283 * k / 48) * r)) for k in range(48)] for r in (30, 120, 300, 900)]
for a, b in zip(rings, rings[1:]):
    for k in range(48): P.face([a[k], b[k], b[(k + 1) % 48], a[(k + 1) % 48]], "snow2" if rnd.random() < .7 else "pack", .04)
for q in ((-190, -210, 26, 50), (-20, -420, 40, 90), (330, -190, 50, 80), (210, -400, 70, 110), (-260, 40, 20, 50), (330, 90, 34, 60), (150, 240, 20, 50), (-90, 230, 26, 55)): isle(*q)
for _ in range(40): a = rnd.uniform(0, 6.28); r = rnd.uniform(75, 330); isle(MID + math.cos(a) * r, math.sin(a) * r + 20, rnd.uniform(4, 13), rnd.uniform(4, 12), "ice", "snow", 7)
LX, LZ = -95.0, -320.0
isle(LX, LZ, 66, 15, "slate2", "snow2", 12)
P.lathe(LX, LZ, [(3.4, 58), (3.0, 66), (2.8, 72), (2.7, 78), (2.6, 83)], 12, lambda i, k: "red" if i % 2 else "white"); P.lathe(LX, LZ, [(4.4, 83), (4.4, 83.6)], 12, "white"); P.lathe(LX, LZ, [(1.9, 83.6), (1.9, 87)], 10, "warm"); P.lathe(LX, LZ, [(2.6, 87), (1.2, 89), (.1, 91)], 10, "red")
isle(130, -330, 60, 95, "slate2", "snow", 18)  # the hill, and the village under it
for x, y, z in ((92, 14, -243), (101, 17, -243), (110, 21, -245), (120, 20, -241), (131, 24, -246), (141, 18, -241), (126, 59, -318)): P.box(x, y, z, 6, 5, 6, "lime" if "lime" in PAL else "cream"); P.prism([(x - 3.6, y + 2.4), (x + 3.6, y + 2.4), (x, y + 5.6)], z - 3.4, z + 3.4, "snow")
P.finish(COL, bend=False)

result = {"objects": {o.name: len(o.data.polygons) for o in COL.objects}, "tris": sum(len(p.vertices) - 2 for o in COL.objects for p in o.data.polygons)}
