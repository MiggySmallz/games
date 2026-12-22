"""MAP 1: the lighthouse stack, wrapped around a cylinder. Built from blender/level.json.
Run through make_all.py."""
import os, bpy
ROOT = globals().get("UNLIT_ROOT") or os.path.dirname(os.path.dirname(bpy.data.filepath)); LEVEL_FILE = "level.json"
exec(compile(open(os.path.join(ROOT, "blender", "lib.py"), encoding="utf8").read(), "lib.py", "exec"), globals())
R, C = LV["R"], LV["C"]
FRAME = lambda s: (R * math.sin(s / R), R * math.cos(s / R), s / R)
COL = collection("UNLIT_World")

# ------------------------------------------------------------------ core of the stack
P = Part("Core")
NA, NY, TOP = 132, 86, 61.75
grid = []
for j in range(NY + 1):
    y = -3 + (TOP + 3) * j / NY; row = []
    for i in range(NA):
        t = 2 * math.pi * i / NA; cx, cz = math.sin(t), math.cos(t)
        big = n3(cx * 1.7, y * 0.05, cz * 1.7, 1); mid = n3(cx * 5, y * 0.16, cz * 5, 2); fine = n3(cx * 14, y * 0.5, cz * 14, 3)
        strata = 0.22 * math.sin(y * 1.7 + big * 4)
        z = -2.1 + big * 1.0 + mid * 0.95 + fine * 0.4 + strata
        z = min(-0.95 + 0.1 * fine, z)
        if y < 3: z -= (3 - y) * 0.12
        row.append(P.bm.verts.new((t * R, y + fine * 0.25 * (0 < j < NY), z)))
    grid.append(row)
for j in range(NY):
    for i in range(NA):
        a, b = grid[j][i], grid[j][(i + 1) % NA]; c, d = grid[j + 1][(i + 1) % NA], grid[j + 1][i]
        for tri in ((a, b, c), (a, c, d)) if (i + j) % 2 else ((a, b, d), (b, c, d)):
            P.face(tri, "slate")
# plateau
rings = [grid[-1]]
for k, rr in enumerate((10.4, 7.5, 4.2, 1.6)):
    rings.append([P.bm.verts.new((2 * math.pi * i / NA * R, TOP + 0.25 * k + n3(math.sin(i * .2) * 3, k * 2, math.cos(i * .2) * 3) * 0.5, rr - R)) for i in range(NA)])
for a, b in zip(rings, rings[1:]):
    for i in range(NA): P.face([a[i], a[(i + 1) % NA], b[(i + 1) % NA], b[i]], "moss", 0.08)
P.face(rings[-1], "moss")
core = P.finish(COL)
me = core.data; col = me.color_attributes["Col"]
for p in me.polygons:
    y = p.center.z; up = p.normal.z
    c = "moss" if up > 0.55 else "slate"
    c = Vector(PAL[c]) * (0.92 + rnd.uniform(-0.07, 0.07))
    band = 0.5 + 0.5 * math.sin(y * 0.9 + n3(p.center.x * .15, p.center.y * .15, y * .1) * 5)
    c = c.lerp(Vector(PAL["slate2"]), band * 0.45)
    if y < 2.2: c = c.lerp(Vector(PAL["wet"]) * 0.7, min(1, (2.2 - y) / 1.6))
    if up > 0.3 and rnd.random() < 0.15: c = c.lerp(Vector(PAL["pale"]), 0.22)
    for li in p.loop_indices: col.data[li].color = (*lin(c), 1)

# ------------------------------------------------------------------ beach
P = Part("Beach")
sand = by("sand"); pts = [(q["p"][3][0], q["p"][3][1]) for q in sand]
def hs(s):
    s %= C; w = C / len(pts); i = int(s / w) % len(pts); t = s / w - int(s / w)
    return pts[i][1] * (1 - t) + pts[(i + 1) % len(pts)][1] * t
NS = 176; zr = [-3.2, -1.2, -0.4, 0.5, 1.4, 2.6, 4.2, 6.2, 9, 13]; dr = [0.3, 0.06, 0, 0, -0.03, -0.16, -0.42, -0.85, -1.7, -3.2]
g = [[P.bm.verts.new((C * i / NS, hs(C * i / NS) + d + (n3(i * 0.3, z, 2) * 0.12 if abs(z) > 0.6 else 0), z)) for z, d in zip(zr, dr)] for i in range(NS)]
for i in range(NS):
    for k in range(len(zr) - 1):
        f = P.face([g[i][k], g[i][k + 1], g[(i + 1) % NS][k + 1], g[(i + 1) % NS][k]], "wet" if zr[k] > 2.5 else "sand", 0.05)
for _ in range(90):  # pebbles
    s, z = rnd.uniform(0, C), rnd.choice([rnd.uniform(1.0, 4.5), rnd.uniform(-1.6, -0.9)]); r = rnd.uniform(0.06, 0.3)
    k = 0 if z < 1 else (z - 1.0) * 0.12
    P.lathe(s, z, [(r * 0.8, hs(s) - k - r * .3), (r, hs(s) - k + r * 0.2), (r * 0.55, hs(s) - k + r * 0.62)], 6, "slate2", 0.12)
for i in range(11):  # eleven stones, on the side of the beach nobody visits
    s = 69.4 + i * 0.42; h = 0.42 + rnd.uniform(-0.08, 0.12)
    P.box(s, hs(s) + h / 2 - 0.05, -0.85, 0.27, h, 0.16, "pale", r=rnd.uniform(-0.1, 0.1))
for s, r in ((38, 0.1), (58, -0.05), (84, 0.06), (21, 0)):  # driftwood
    P.tube((s - 1.3, hs(s) + 0.05, 1.9), (s + 1.2, hs(s) + 0.2 + r, 2.4), 0.14, 0.07, 6, "grey", 3)
P.finish(COL)

# ------------------------------------------------------------------ rock ledges
P = Part("Ledges")
for it in by("rock"):
    small = max(p[0] for p in it["p"]) - min(p[0] for p in it["p"]) < 1.0
    rock(P, it["p"], z_back=-3.4, z_front=0.7 if small else 0.95)
for s, y in ((32, 13.6), (36.6, 13.65), (46.8, 24), (43, 24), (49.6, 25), (56.2, 28.5), (60.2, 33.42), (65.4, 33.55), (81.6, 39.4), (86, 39.5), (105, 51.4), (107.6, 51.5), (121.6, 62), (133.6, 62)):
    P.grass(s, y, rnd.uniform(-0.8, -0.5), 9, 0.4); P.grass(s + 0.5, y - 0.05, 0.6, 5, 0.25)
for s, y in ((52.7, 26.6), (56.7, 32.3), (62, 33.5)):  # gull nests
    for k in range(9):
        a = k * 0.7; P.tube((s + math.cos(a) * 0.26, y + 0.05, -0.75 + math.sin(a) * 0.2), (s + math.cos(a + 0.9) * 0.26, y + 0.12, -0.75 + math.sin(a + 0.9) * 0.2), 0.035, n=4, c="grey")
P.finish(COL)

# ------------------------------------------------------------------ props
P = Part("Wreck")
for it in by("crate"): crate(P, it)
hull = [tuple(p) for p in by("hull")[0]["p"]]
P.prism(hull, -3.0, 0.72, "dark")
a, b = hull[4], hull[3]; ux, uy = b[0] - a[0], b[1] - a[1]; L = math.hypot(ux, uy); ux, uy = ux / L, uy / L
for k in range(17):  # strakes running parallel to the deck
    o0, o1 = -k * 0.42, -(k + 1) * 0.42 + 0.03
    st = clip(clip(hull, (a[0] - uy * o1, a[1] + ux * o1), (b[0] - uy * o1, b[1] + ux * o1)), (b[0] - uy * o0, b[1] + ux * o0), (a[0] - uy * o0, a[1] + ux * o0))
    if len(st) > 2:
        xs = sorted(p[0] for p in st); cuts = [xs[0]] + sorted(rnd.uniform(xs[0], xs[-1]) for _ in range(2)) + [xs[-1]]
        for c0, c1 in zip(cuts, cuts[1:]):
            if 18.6 < (c0 + c1) / 2 < 21.4 and 5 < k < 10: continue  # the hole that sank her
            bb = clip(clip(st, (c0 + .015, 99), (c0 + .015, -99)), (c1, -99), (c1, 99))
            if len(bb) > 2: P.prism(bb, 0.72, 0.86 + rnd.uniform(-0.02, 0.03), "red" if k > 8 else "hull", jitter=0.08)
ang = math.atan2(uy, ux)
for k in range(8):  # deck boards
    z = -2.8 + k * 0.49; P.box((a[0] + b[0]) / 2 + uy * 0.03, (a[1] + b[1]) / 2 - ux * 0.03, z, L, 0.09, 0.45, "grey", r=ang, jitter=0.09)
for k in range(12):  # broken rail, behind the player
    q = 0.6 + k * 0.95; s, y = a[0] + ux * q, a[1] + uy * q
    if k not in (4, 5, 9): P.box(s - uy * 0.4, y + ux * 0.4, -1.9, 0.09, 0.85, 0.09, "wood", r=ang)
P.box(a[0] + ux * 2.6 - uy * .85, a[1] + uy * 2.6 + ux * .85, -1.9, 4.2, 0.1, 0.14, "wood", r=ang)
for k in range(5):  # ribs poking from the stern
    P.tube((26.4 - k * 0.1, 0.6 + k, -2.8 + k * .1), (28.6 + 0.1 * k, 3.4 + k * 0.7, -2.4), 0.12, 0.07, 5, "wood2", 2)
cab = by("cabin")[0]
P.box(cab["s"], cab["y"], -0.35, cab["w"], cab["h"], 2.1, "plaster", r=cab["r"])
P.box(cab["s"] - math.sin(ang) * .87, cab["y"] + math.cos(ang) * .8, -0.35, cab["w"] + 0.06, 0.12, 2.3, "wood2", r=cab["r"])
P.box(cab["s"], cab["y"] + 0.1, 0.71, 0.6, 0.6, 0.05, "dark", r=cab["r"])
for sgn in (-1, 1): P.box(cab["s"], cab["y"] + 0.1, 0.74, 0.7 if sgn < 0 else 0.06, 0.06 if sgn < 0 else 0.7, 0.05, "wood", r=cab["r"])
P.tube((26.9, 5.2, -1.15), (26.6, 16.4, -1.15), 0.3, 0.16, 8, "wood", 5)
for it in by("yard"):
    c, s_ = math.cos(it["r"]), math.sin(it["r"]); h = it["w"] / 2
    P.tube((it["s"] - c * h, it["y"] - s_ * h, 0), (it["s"] + c * h, it["y"] + s_ * h, 0), 0.155, 0.155, 8, "wood", 4)
    P.box(it["s"], it["y"], -0.05, it["w"] * 0.94, it["h"] * 0.55, 0.5, "wood2", r=it["r"])
    P.tube((26.75, it["y"], -1.1), (it["s"], it["y"], -0.1), 0.1, n=5, c="iron")
    nx = 9; top = [P.bm.verts.new((it["s"] - h * 0.85 + it["w"] * 0.85 * i / nx, it["y"] - 0.12, -0.35)) for i in range(nx + 1)]  # torn sail
    bot = [P.bm.verts.new((v.co.x + rnd.uniform(-0.1, 0.1), v.co.y - rnd.uniform(0.3, 1.3), -0.55 + rnd.uniform(-0.15, 0.15))) for v in top]
    for i in range(nx):
        if i % 4 != 2: P.face([top[i], bot[i], bot[i + 1], top[i + 1]], "sail", 0.05)
nest = by("nest")[0]
P.box(nest["s"], nest["y"], -0.1, nest["w"], nest["h"], 1.7, "wood2")
for k in range(6): P.box(nest["s"], nest["y"] + nest["h"] / 2 - .02, -0.85 + k * 0.29, nest["w"] + 0.08, 0.06, 0.25, "grey", jitter=0.1)
for k in range(5): P.box(nest["s"] - 1.05 + k * 0.52, nest["y"] + 0.65, -0.92, 0.07, 0.85, 0.07, "wood")
P.box(nest["s"], nest["y"] + 1.08, -0.92, 2.3, 0.08, 0.1, "wood")
for (x, y, z), sg in (((18, 3.2, -1.9), 0.7), ((30.4, 4.2, -1.4), 0.5), ((33.5, 13.7, -1.4), 0.9)): P.tube((26.6, 15.9, -1.15), (x, y, z), 0.035, n=4, c="rope", seg=7, sag=sg)
P.finish(COL)
# ship's name
cu = bpy.data.curves.new("name", "FONT"); cu.body = "P E R P E T U A"; cu.size = 0.62; cu.extrude = 0.02; cu.resolution_u = 2
tmp = bpy.data.objects.new("name", cu); COL.objects.link(tmp); bpy.context.view_layer.update()
tm = bpy.data.meshes.new_from_object(tmp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
P = Part("ShipName"); ox, oy = a[0] + ux * 0.8 + uy * 1.0, a[1] + uy * 0.8 - ux * 1.0
vs = [P.bm.verts.new((ox + v.co.x * ux - v.co.y * uy, oy + v.co.x * uy + v.co.y * ux, 0.9 + v.co.z)) for v in tm.vertices]
for p in tm.polygons: P.face([vs[i] for i in p.vertices], "pale", 0.02)
P.finish(COL); bpy.data.objects.remove(tmp, do_unlink=True); bpy.data.curves.remove(cu); bpy.data.meshes.remove(tm)

# ------------------------------------------------------------------ hanging cargo
P = Part("Cargo")
bt = by("boat")[0]; secs = []
for i in range(9):
    t = i / 8 * 2 - 1; hw = 2.5 * t; wide = 0.85 * (1 - abs(t) ** 2.6) + 0.06
    keel = 33.5 + max(0, (abs(hw) - 1.5)) * 0.95
    secs.append([P.bm.verts.new((70.7 + hw, y, z)) for y, z in ((34.5, -wide), (34.0, -wide * 0.93), (keel, -wide * 0.35), (keel, wide * 0.35), (34.0, wide * 0.93), (34.5, wide))])
for i, (q, r) in enumerate(zip(secs, secs[1:])):
    for k in range(5): P.face([q[k], q[k + 1], r[k + 1], r[k]][::-1], "white" if k in (0, 4) else "hull", 0.06)
    P.face([q[0], r[0], r[5], q[5]][::-1], "wood", 0.08)
for x in (69.4, 70.7, 72.0): P.box(x, 34.5, 0, 0.28, 0.07, 1.6, "grey")
for x in (68.9, 72.5):
    P.tube((x, 34.45, -0.2), (x, 38.6, -0.45), 0.035, n=4, c="rope"); P.tube((x, 38.65, -3.2), (x, 38.6, -0.2), 0.13, 0.1, 6, "iron", 1)
    P.tube((x, 36.6, -2.9), (x, 38.5, -0.9), 0.07, n=5, c="iron")
bu = by("buoy")[0]; r = bu["rad"]
P.lathe(bu["s"], 0, [(r * math.cos(q) if abs(q) < 1.5 else 0.05, bu["y"] + r * math.sin(q)) for q in (-1.57, -1.1, -0.65, -0.22, 0.22, 0.65, 1.1, 1.57)], 14, lambda i, k: "white" if i == 3 else "red")
P.chain((bu["s"], bu["y"] + 0.8, -0.75), (bu["s"], 40.6, -0.95)); P.tube((bu["s"], 40.7, -3.2), (bu["s"], 40.7, -0.7), 0.13, 0.1, 6, "iron")
P.chain((bu["s"] - .1, bu["y"] - 0.8, -0.1), (bu["s"] - .25, bu["y"] - 3.4, -0.1), 0.13, "rust")
an = by("anchor")[0]; q = an["r"]
P.box(an["s"], an["y"], 0, an["w"], an["h"] * .8, 0.26, "rust", r=q)
P.box(an["s"] - .62, an["y"] - .06, 0, .15, .2, 1.7, "wood2", r=q)
for k in range(8):
    k0, k1 = k * .785, (k + 1) * .785; ax, ay = an["s"] - 1.12, an["y"] - .12
    P.tube((ax + math.cos(k0) * .2, ay + math.sin(k0) * .2, 0), (ax + math.cos(k1) * .2, ay + math.sin(k1) * .2, 0), .045, n=5, c="rust")
for sg in (-1, 1):
    ax, ay = an["s"] + .85, an["y"] + .08
    P.tube((ax, ay, 0), (ax - .2, ay, sg * .6), .14, .12, 6, "rust"); P.tube((ax - .2, ay, sg * .6), (ax - .72, ay - .02, sg * .98), .12, .05, 6, "rust")
    P.box(ax - .5, ay, sg * .84, .5, .3, .07, "rust", yaw=sg * .62)
P.chain((an["s"] - 0.7, an["y"] + 0.1, -0.7), (an["s"] - 0.2, 42.4, -0.95)); P.chain((an["s"] + 0.7, an["y"] + 0.2, -0.7), (an["s"] + 0.2, 42.4, -0.95))
P.tube((an["s"], 42.5, -3.2), (an["s"], 42.5, -0.7), 0.14, 0.11, 6, "iron")
for x, z in ((84.8, -1.1), (85.5, -1.3), (82.2, -1.25)):  # cargo somebody hauled this far
    P.lathe(x, z, [(0.27, 39.4), (0.34, 39.75), (0.27, 40.15)], 9, lambda i, k: "wood2" if k % 3 else "wood")
P.finish(COL)

# ------------------------------------------------------------------ keeper's stair
P = Part("Stair")
for it in [p for p in by("plank") if p["y"] < 60]:
    boards(P, it, "grey", 1.5, 3); a_, w = it["r"], it["w"]
    for e in (-0.36, 0.36):
        x, y = it["s"] + math.cos(a_) * w * e, it["y"] + math.sin(a_) * w * e
        P.tube((x, y - 0.12, 0.5), (x, y - 0.14, -3), 0.09, n=5, c="wood2"); P.tube((x, y - 0.15, 0.25), (x, y - 1.6, -2.4), 0.07, n=5, c="wood2")
        P.box(x, y + 0.55, -0.92, 0.09, 1.1, 0.09, "wood", r=rnd.uniform(-0.08, 0.08))
    if rnd.random() < 0.7: P.box(it["s"], it["y"] + 1.05, -0.95, w * 0.8, 0.07, 0.08, "wood", r=a_ + 0.03)
for s, y0, y1 in ((87.4, 40, 48), (92.5, 40.4, 50), (98.4, 44, 52), (102.8, 46, 52.5)): P.tube((s, y0, -1.4), (s + .1, y1, -1.4), 0.12, 0.1, 6, "wood2", 2)
P.finish(COL)

# ------------------------------------------------------------------ basalt organ
P = Part("Basalt")
def column(s, z, top, bot, w, tilt=0.0, c="basalt"):
    rr = w / 2 / math.cos(math.pi / 6) * 0.995
    lo, mi, hi = [], [], []
    for k in range(6):
        a = math.pi / 6 + k * math.pi / 3; dx, dz = math.cos(a) * rr, math.sin(a) * rr
        lo.append(P.bm.verts.new((s + dx * 0.96, bot + dx * 0.3 - rnd.uniform(0, .35), z + dz * 0.96)))
        mi.append(P.bm.verts.new((s + dx, (top + bot) / 2 + rnd.uniform(-.6, .6), z + dz)))
        hi.append(P.bm.verts.new((s + dx, top + tilt * dx / (w / 2), z + dz)))
    for k in range(6):
        j = (k + 1) % 6
        P.face([lo[k], mi[k], mi[j], lo[j]], c); P.face([mi[k], hi[k], hi[j], mi[j]], c)
    P.face(hi[::-1], "basalt2" if c == "basalt" else c); P.face(lo, c)
for it in by("basalt"):
    tilt = (it["p"][2][1] - it["p"][3][1]) / 2
    column(it["s"], 0, it["top"], it["top"] - 4.3, it["w"], tilt)
for i in range(14):
    s = 107.6 + i * 1.33
    base = 52.6 + (s - 107.6) * 0.75
    for row, z in enumerate((-1.18, -2.33)):
        if row == 0 and 116.5 < s < 118.6: continue
        column(s + (0.66 if row == 0 else 0), z, min(61.6, base + rnd.uniform(-1.6, 1.4) + row * 1.2), base - 7.5 - rnd.uniform(0, 3), 1.32, rnd.uniform(-.08, .08), "backcol")
P.finish(COL)

# ------------------------------------------------------------------ the keeper's house
P = Part("House")
F = 62.0
w = by("wall")[0]
for k in range(6): P.box(w["s"] + rnd.uniform(-.01, .01), F + (k + .5) * w["h"] / 6, -0.55, w["w"], w["h"] / 6 - .02, 2.7, "plaster" if k % 2 else "pale", jitter=0.07)
for i in range(13):  # back wall, broken along the top
    for k in range(9):
        x, y = 122.9 + i * 0.68, F + 0.27 + k * 0.54
        if k > 4 + 3 * math.sin(i * 0.9 + 1) and k > 3: continue
        if i in (3, 4) and k in (2, 3, 4): continue
        P.box(x + (k % 2) * .2, y, -2.15 + rnd.uniform(-.03, .03), 0.66, 0.52, 0.3, "plaster", jitter=0.06)
P.box(125.35, F + 1.6, -2.0, 1.5, 0.12, 0.35, "wood"); P.box(125.35, F + 1.05, -2.0, 1.6, 0.1, 0.45, "wood")
for k in range(9): P.box(123.5 + k * 0.92, F + 0.015, -0.6, 0.88, 0.05, 2.9, "wood2", jitter=0.1)
ch = by("chair")[0]; s0 = ch["s"]
P.box(s0, F + 0.7, 0, 0.75, 0.1, 0.75, "wood")
for sx in (-1, 1):
    for sz in (-1, 1): P.box(s0 + sx * 0.31, F + 0.33, sz * 0.31, 0.09, 0.66, 0.09, "wood")
P.box(s0, F + 1.05, -0.36, 0.7, 0.55, 0.07, "wood2")
tb = by("table")[0]; s0 = tb["s"]
P.box(s0, F + 1.09, 0, 1.9, 0.12, 1.3, "wood")
for sx in (-1, 1):
    for sz in (-1, 1): P.box(s0 + sx * 0.83, F + 0.52, sz * 0.52, 0.13, 1.04, 0.13, "wood2")
P.lathe(s0 + .5, -.42, [(.09, F + 1.15), (.11, F + 1.3), (.08, F + 1.36)], 8, "white"); P.lathe(s0 - .3, -.4, [(.2, F + 1.15), (.24, F + 1.19)], 9, "white")
P.lathe(s0 + .05, -.4, [(.2, F + 1.15), (.24, F + 1.19)], 9, "white")
sh = by("shelf")[0]; s0 = sh["s"]
P.box(s0, F + 1.35, -0.4, 1.2, 2.7, 0.1, "wood2")
for sx in (-1, 1): P.box(s0 + sx * .55, F + 1.35, 0, .1, 2.7, .85, "wood")
for k in range(5):
    y = F + .05 + k * .65; P.box(s0, y, 0, 1.2, .1, .85, "wood")
    x = s0 - .46
    while k < 4 and x < s0 + .42:
        bw, bh = rnd.uniform(.06, .12), rnd.uniform(.3, .48);
        if rnd.random() < .82: P.box(x + bw / 2, y + .05 + bh / 2, .02, bw - .01, bh, .5, rnd.choice(["book1", "book2", "book3"]), jitter=.12)
        x += bw
P.box(123.95, F + .38, -1.45, 1.3, .18, .95, "wood"); P.box(123.95, F + .52, -1.45, 1.25, .14, .9, "sail"); P.box(123.5, F + .64, -1.45, .35, .12, .6, "white")
for it in [p for p in by("plank") if p["y"] > 60]:
    boards(P, it, "grey", 1.7, 4)
    for x in (124.9, 127.7): P.box(x, it["y"] - .2, -1.1, .16, .2, 2.6, "wood2")
    P.tube((124.8, F, -1.75), (124.8, 66.7, -1.75), .11, n=6, c="wood2"); P.tube((127.8, F, -1.75), (127.8, 69.2, -1.75), .11, n=6, c="wood2")
P.tube((127.8, 69.1, -1.75), (131.9, 69.6, -1.6), .1, n=6, c="wood2"); P.tube((124.8, 66.9, -1.9), (127.9, 69.2, -1.9), .1, n=6, c="wood2")
br = by("brick"); b0 = br[0]
y0, y1 = b0["y"] - b0["h"] / 2, b0["y"] + b0["h"] / 2; rows = 24; hh = (y1 - y0) / rows
P.box(b0["s"], b0["y"], -.25, b0["w"] - .1, b0["h"] - .06, 1.7, "dark")
for k in range(rows):
    y = y0 + (k + .5) * hh; n = 3
    for i in range(n):
        off = (k % 2) * .25; x0 = max(-.5, (i - off) / n - .5); x1 = min(.5, (i + 1 - off) / n - .5 + (off / n if i == n - 1 else 0))
        P.box(b0["s"] + (x0 + x1) / 2 * b0["w"], y, .56, (x1 - x0) * b0["w"] - .03, hh - .035, .2, "brick", jitter=.1)
    for sx in (-1, 1):
        for z in (-.75, -.1): P.box(b0["s"] + sx * (b0["w"] / 2 - .06), y, z + (k % 2) * .15 - .05, .12, hh - .035, .6, "brick", jitter=.1)
P.box(b0["s"], y1 - .08, -.2, b0["w"], .16, 1.95, "brick")
P.box(br[1]["s"], br[1]["y"], -.1, br[1]["w"], br[1]["h"], 1.0, "pale")
P.finish(COL)

# ------------------------------------------------------------------ the lighthouse (kept rigid, not bent)
TS, TZ = 140.0, -3.0
P = Part("Tower")
prof = [(3.3, 57.0), (3.0, 60.5), (2.75, 62.2)] + [(2.42 - .012 * k, 62.3 + k * 1.0) for k in range(20)]
P.lathe(TS, TZ, prof, 28, lambda i, k: "slate" if i < 2 else ("red" if (i // 5) % 2 else "white"), 0.035)
P.lathe(TS, TZ, [(2.2, 80.9), (3.3, 81.6), (4.38, 81.75), (4.38, 82.25)], 32, "white")
for k in range(16):
    t = 2 * math.pi * k / 16
    if math.sin(t) > .35: continue  # leave the front of the rail open
    P.box(TS + math.cos(t) * 4.2, 82.75, TZ + math.sin(t) * 4.2, .07, 1.0, .07, "iron")
for y in (82.75, 83.25):
    for k in range(32):
        t0, t1 = 2 * math.pi * k / 32, 2 * math.pi * (k + 1) / 32
        if math.sin((t0 + t1) / 2) > .37: continue
        P.tube((TS + math.cos(t0) * 4.2, y, TZ + math.sin(t0) * 4.2), (TS + math.cos(t1) * 4.2, y, TZ + math.sin(t1) * 4.2), .035, n=4, c="iron")
P.lathe(TS, TZ, [(1.95, 82.2), (1.95, 83.0), (1.9, 83.05)], 16, "white")
for k in range(8):
    t = 2 * math.pi * (k + .5) / 8; P.tube((TS + math.cos(t) * 1.85, 83, TZ + math.sin(t) * 1.85), (TS + math.cos(t) * 1.85, 86, TZ + math.sin(t) * 1.85), .06, n=5, c="iron")
P.lathe(TS, TZ, [(2.25, 85.95), (2.2, 86.15), (1.2, 87.1), (.35, 87.6), (.3, 87.9), (.36, 88.1), (.1, 88.5), (.04, 89.8)], 16, "red")
for (x, y) in ((TS - 1.2, 66.5), (TS + 1.1, 70), (TS - .2, 79.7)):  # dark windows
    dz = math.sqrt(2.3 ** 2 - (x - TS) ** 2); yaw = math.asin((x - TS) / 2.3)
    P.box(x, y, TZ + dz + .06, .75, 1.15, .2, "slate2", yaw=yaw); P.box(x, y, TZ + dz + .14, .52, .92, .12, "dark", yaw=yaw)
P.finish(COL, rigid_s=TS)
P = Part("Sills")
for it in by("sill"):
    P.box(it["s"], it["y"], -.35, it["w"], it["h"], 1.7, "pale"); P.box(it["s"], it["y"] + it["h"] / 2 - .03, -.35, it["w"] + .02, .1, 1.8, "white")
    for sx in (-.3, .3): P.box(it["s"] + sx * it["w"], it["y"] - .4, -.75, .18, .5, .9, "slate2")
    if abs(it["s"] - TS) > 2.3:
        sg = 1 if it["s"] < TS else -1; x0 = it["s"]; x1 = TS - sg * 1.9
        for z in (-.95, .1): P.tube((x0 - sg * .5, it["y"] - .26, z), (x1, it["y"] - .26, -1.6), .07, n=5, c="iron")
        P.tube((x0, it["y"] - .3, -.3), (x1, it["y"] - 1.9, -1.6), .08, n=5, c="iron")
P.finish(COL)

# the lamp itself is its own object so the game can light it
P = Part("Lamp")
lens = [(.35, 83.1), (.5, 83.2), (.5, 83.35)] + [(.78 + .12 * (k % 2) - .012 * (k - 6) ** 2 * .6, 83.4 + k * .16) for k in range(13)] + [(.45, 85.5), (.2, 85.65)]
P.lathe(TS, TZ, lens, 16, lambda i, k: "iron" if i < 3 or i > 14 else (0.75, 0.82, 0.80), .05)
P.finish(COL, rigid_s=TS)

# ------------------------------------------------------------------ far-off stacks
P = Part("Far")
for (x, z, h, r) in ((-150, 120, 46, 20), (-190, 60, 30, 15), (170, 150, 64, 24), (210, 90, 26, 18), (60, -210, 52, 22), (-90, -190, 34, 26), (30, 230, 22, 16)):
    n = 14; rs = []
    for j in range(8):
        t = j / 7; rr = r * (1 - .45 * t ** 1.4)
        rs.append([P.bm.verts.new((x + math.cos(6.283 * k / n) * rr * (1 + .3 * n3(k * .8, j * .5, x)), -3 + h * t + (n3(k, x, j) * 7 * (j == 7)), z + math.sin(6.283 * k / n) * rr * (1 + .3 * n3(k * .8, j * .5, z)))) for k in range(n)])
    for q, r_ in zip(rs, rs[1:]):
        for k in range(n): P.face([q[k], r_[k], r_[(k + 1) % n], q[(k + 1) % n]], "slate2")
    P.face(rs[-1][::-1], "slate")
P.finish(COL, bend=False)

result = {"objects": {o.name: len(o.data.polygons) for o in COL.objects}, "tris": sum(len(p.vertices) - 2 for o in COL.objects for p in o.data.polygons)}
