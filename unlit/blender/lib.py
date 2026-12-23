"""Shared modelling helpers for every UNLIT map: palette, the Part mesh builder, rocks, crates, boards.
Parts are modelled in flat space (s = along the climb, y = up, z = toward the camera) and then laid
along the map's path by FRAME(s) -> (x, z, heading), so art always lines up with the physics."""
import bpy, bmesh, json, math, os, random
from mathutils import Vector, noise, Matrix

ROOT = globals().get("UNLIT_ROOT") or os.path.dirname(os.path.dirname(bpy.data.filepath))
LV = json.load(open(os.path.join(ROOT, "blender", LEVEL_FILE), encoding="utf8"))
rnd = random.Random(11)

# ------------------------------------------------------------------ palette (sRGB)
PAL = dict(
    slate=(0.27, 0.31, 0.36), slate2=(0.21, 0.25, 0.30), moss=(0.37, 0.43, 0.35), pale=(0.55, 0.57, 0.55),
    sand=(0.56, 0.53, 0.47), wet=(0.33, 0.33, 0.33), wood=(0.43, 0.35, 0.28), wood2=(0.34, 0.28, 0.23),
    grey=(0.50, 0.47, 0.43), hull=(0.22, 0.25, 0.28), rust=(0.50, 0.27, 0.18), iron=(0.22, 0.23, 0.25),
    basalt=(0.29, 0.31, 0.35), basalt2=(0.50, 0.54, 0.57), backcol=(0.17, 0.19, 0.23), white=(0.80, 0.80, 0.76), red=(0.55, 0.20, 0.16),
    rope=(0.55, 0.49, 0.38), sail=(0.68, 0.66, 0.60), brick=(0.46, 0.29, 0.24), plaster=(0.58, 0.59, 0.56),
    dark=(0.07, 0.08, 0.10), grass=(0.40, 0.45, 0.30), book1=(0.42, 0.22, 0.20), book2=(0.22, 0.32, 0.36), book3=(0.52, 0.46, 0.30),
)
lin = lambda c: tuple(v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c)


class Part:
    """A bmesh in flat (s, y, z) space with one colour per face."""

    def __init__(self, name):
        self.name, self.bm = name, bmesh.new()
        self.col = self.bm.loops.layers.float_color.new("Col")

    def paint(self, f, c, jitter=0.05):
        c = PAL[c] if isinstance(c, str) else c
        k = 1 + rnd.uniform(-jitter, jitter) * 2
        c = lin([max(0, min(1, v * k)) for v in c])
        for l in f.loops:
            l[self.col] = (*c, 1)

    def face(self, vs, c, jitter=0.05):
        try:
            f = self.bm.faces.new(vs)
        except ValueError:
            return None
        self.paint(f, c, jitter)
        return f

    def box(self, s, y, z, w, h, d, c, r=0.0, jitter=0.05, yaw=0.0):
        """box centred at s,y,z; r rotates in the climbing plane, yaw around up"""
        m = Matrix.Translation((s, y, z)) @ Matrix.Rotation(r, 4, "Z") @ Matrix.Rotation(yaw, 4, "Y")
        n = max(1, int(w / 1.2))
        xs = [-w / 2 + w * i / n for i in range(n + 1)]
        rings = [[self.bm.verts.new(m @ Vector((x, a * h / 2, b * d / 2))) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for x in xs]
        self.face(rings[0][::1], c, jitter); self.face(rings[-1][::-1], c, jitter)
        for i in range(n):
            for k in range(4):
                a, b = rings[i], rings[i + 1]
                self.face([a[k], b[k], b[(k + 1) % 4], a[(k + 1) % 4]][::-1], c, jitter)

    def tube(self, p0, p1, r0, r1=None, n=6, c="rope", seg=1, sag=0.0, jitter=0.05):
        r1 = r0 if r1 is None else r1
        p0, p1 = Vector(p0), Vector(p1)
        d = (p1 - p0).normalized()
        u = d.cross(Vector((0, 0, 1)) if abs(d.z) < 0.9 else Vector((1, 0, 0))).normalized()
        v = d.cross(u)
        rings = []
        for i in range(seg + 1):
            t = i / seg
            p = p0.lerp(p1, t) - Vector((0, sag * 4 * t * (1 - t), 0))
            rr = r0 + (r1 - r0) * t
            rings.append([self.bm.verts.new(p + (u * math.cos(a) + v * math.sin(a)) * rr) for a in (2 * math.pi * k / n for k in range(n))])
        for i in range(seg):
            for k in range(n):
                self.face([rings[i][k], rings[i][(k + 1) % n], rings[i + 1][(k + 1) % n], rings[i + 1][k]], c, jitter)
        self.face(rings[0][::-1], c, jitter); self.face(rings[-1], c, jitter)

    def lathe(self, s, z, prof, n, colour, jitter=0.04):
        """prof = [(radius, y)...] bottom to top"""
        rings = [[self.bm.verts.new((s + math.cos(a) * r, y, z + math.sin(a) * r)) for a in (2 * math.pi * k / n for k in range(n))] for r, y in prof]
        for i in range(len(prof) - 1):
            for k in range(n):
                c = colour(i, k) if callable(colour) else colour
                self.face([rings[i][k], rings[i + 1][k], rings[i + 1][(k + 1) % n], rings[i][(k + 1) % n]], c, jitter)
        self.face(rings[0], colour(0, 0) if callable(colour) else colour, jitter)
        self.face(rings[-1][::-1], colour(len(prof) - 2, 0) if callable(colour) else colour, jitter)

    def prism(self, poly, z0, z1, c, front_inset=0.0, jitter=0.05):
        cx = sum(p[0] for p in poly) / len(poly); cy = sum(p[1] for p in poly) / len(poly)
        a = [self.bm.verts.new((x, y, z0)) for x, y in poly]
        b = [self.bm.verts.new((x + (cx - x) * front_inset, y + (cy - y) * front_inset, z1)) for x, y in poly]
        n = len(poly)
        for i in range(n):
            self.face([a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]], c, jitter)
        self.face(b, c, jitter); self.face(a[::-1], c, jitter)

    def chain(self, p0, p1, size=0.16, c="iron"):
        p0, p1 = Vector(p0), Vector(p1)
        n = max(1, int((p1 - p0).length / (size * 1.5)))
        for i in range(n):
            p = p0.lerp(p1, (i + 0.5) / n)
            self.box(p.x, p.y, p.z, size * 0.75, size * 1.9, size * 0.28, c, r=math.atan2(p1.y - p0.y, p1.x - p0.x) - math.pi / 2, yaw=(i % 2) * math.pi / 2)

    def grass(self, s, y, z, n=6, h=0.35):
        for _ in range(n):
            a = rnd.uniform(0, 6.28); o = Vector((s + rnd.uniform(-0.2, 0.2), y - 0.03, z + rnd.uniform(-0.2, 0.2)))
            w = Vector((math.cos(a), 0, math.sin(a))) * 0.035
            tip = o + Vector((rnd.uniform(-0.18, 0.18), h * rnd.uniform(0.6, 1.2), rnd.uniform(-0.1, 0.15)))
            self.face([self.bm.verts.new(o - w), self.bm.verts.new(o + w), self.bm.verts.new(tip)], "grass", 0.12)

    def finish(self, coll, bend=True, rigid_s=None):
        me = bpy.data.meshes.new(self.name)
        for v in self.bm.verts:
            s, y, z = v.co
            if rigid_s is not None:
                fx, fz, t = FRAME(rigid_s); x = s - rigid_s
                X, Z = fx + x * math.cos(t) + z * math.sin(t), fz - x * math.sin(t) + z * math.cos(t)
            elif bend:
                fx, fz, t = FRAME(s); X, Z = fx + z * math.sin(t), fz + z * math.cos(t)
            else:
                X, Z = s, z
            v.co = (X, -Z, y)  # game is Y-up, Blender is Z-up
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces)
        self.bm.normal_update()
        if self.name in ("Core", "Beach"):  # open sheets: decide by direction instead
            out = (lambda f: f.normal.z) if self.name == "Beach" else (lambda f: f.normal.x * f.calc_center_median().x + f.normal.y * f.calc_center_median().y + max(0, f.normal.z) * 4)
            flip = [f for f in self.bm.faces if out(f) < 0]
            if self.name == "Beach" or len(flip) > len(self.bm.faces) / 2: bmesh.ops.reverse_faces(self.bm, faces=flip if self.name == "Beach" else list(self.bm.faces))
            self.bm.normal_update()
        self.bm.to_mesh(me); self.bm.free()
        me.color_attributes.active_color = me.color_attributes["Col"]
        ob = bpy.data.objects.new(self.name, me)
        me.materials.append(MAT); coll.objects.link(ob)
        return ob


def clip(poly, a, b):
    """keep the part of a convex polygon left of a->b"""
    side = lambda p: (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
    out = []
    for i, p in enumerate(poly):
        q = poly[(i + 1) % len(poly)]; sp, sq = side(p), side(q)
        if sp >= 0: out.append(p)
        if (sp > 0) != (sq > 0) and sp != sq:
            t = sp / (sp - sq); out.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
    return out


def n3(x, y, z, seed=0):
    return noise.noise(Vector((x + seed * 17.3, y - seed * 9.1, z)))


# ------------------------------------------------------------------ rock from collider
def rock(P, poly, z_back=-3.4, z_front=0.95, tone="slate", top="moss"):
    out = []
    for i, p in enumerate(poly):
        q = poly[(i + 1) % len(poly)]; L = math.dist(p, q); n = max(1, round(L / 0.8))
        for k in range(n):
            t = k / n; out.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
    cx = sum(p[0] for p in out) / len(out); cy = sum(p[1] for p in out) / len(out)
    size = max(max(p[0] for p in out) - min(p[0] for p in out), 0.8)
    zs = [z_back, -1.9, -0.55, 0.42, z_front]
    seed = rnd.random() * 50
    rings = []
    for zi, z in enumerate(zs):
        ring = []
        for x, y in out:
            j = 0 if zi in (2, 3) else 1
            nx = n3(x * 0.9, y * 0.9, z, seed) * 0.35 * j; ny = n3(x * 0.9 + 9, y * 0.9, z, seed) * 0.3 * j
            ins = min(0.22, 0.3 / size) if zi == 4 else (-0.06 if zi < 2 else 0)
            zz = z + (n3(x * 0.7, y * 0.7, 3, seed) * 0.35 if zi == 4 else 0)
            ring.append(P.bm.verts.new((x + (cx - x) * ins + nx, y + (cy - y) * ins + ny - (0.05 if zi == 4 else 0), zz)))
        rings.append(ring)
    fs = []
    n = len(out)
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            fs.append(P.face([a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]], tone))
    # faceted front
    inner = [P.bm.verts.new((v.co.x + (cx - v.co.x) * 0.5 + n3(v.co.x, v.co.y, 7, seed) * 0.3, v.co.y + (cy - v.co.y) * 0.5, v.co.z + 0.12 + n3(v.co.x, v.co.y, 1, seed) * 0.4)) for v in rings[-1]]
    for i in range(n):
        fs.append(P.face([rings[-1][i], rings[-1][(i + 1) % n], inner[(i + 1) % n], inner[i]], tone))
    fs.append(P.face(inner, tone))
    fs = [f for f in fs if f]
    bmesh.ops.triangulate(P.bm, faces=[f for f in fs if len(f.verts) > 3])
    P.bm.normal_update()
    vs = {v for r in rings for v in r} | set(inner)
    for f in {f for v in vs for f in v.link_faces}:
        up = f.normal.y
        P.paint(f, top if up > 0.75 else ("slate" if tone == "slate" and up > 0.1 else ("slate2" if tone == "slate" else tone)), 0.07)
    return cx, cy


# ------------------------------------------------------------------ shared props
def crate(P, it):
    s, y, w, h = it["s"], it["y"], it["w"], it["h"]; d = 1.2; t = 0.11
    P.box(s, y, 0, w - 0.06, h - 0.06, d - 0.06, "wood2")
    for k in range(4): P.box(s, y - h / 2 + h * (k + 0.5) / 4, d / 2 - 0.02, w - 0.1, h / 4 - 0.035, 0.05, "wood")
    for z in (d / 2, -d / 2):
        for a in (-1, 1):
            P.box(s + a * (w - t) / 2, y, z, t, h, 0.09, "grey"); P.box(s, y + a * (h - t) / 2, z, w, t, 0.09, "grey")
    L = math.hypot(w - 2 * t, h - 2 * t); P.box(s, y, d / 2 + 0.01, L, t, 0.05, "grey", r=math.atan2(h - 2 * t, w - 2 * t))
    for k in range(4): P.box(s, y + h / 2 - 0.02, -d / 2 + d * (k + 0.5) / 4, w, 0.05, d / 4 - 0.03, "wood")

def boards(P, it, c="grey", d=1.5, n=3, thick=None):
    for k in range(n):
        z = -d / 2 + d * (k + 0.5) / n; o = rnd.uniform(-0.12, 0.12) if n > 1 and k != n // 2 else 0
        a = it["r"]; P.box(it["s"] + o * math.cos(a), it["y"] + o * math.sin(a), z, it["w"], it["h"] * (1 if k == n // 2 else 0.85), d / n - 0.04, c, r=a, jitter=0.09)

# ------------------------------------------------------------------ scene
def collection(name):
    old = bpy.data.collections.get(name)
    if old:
        for o in list(old.all_objects): bpy.data.objects.remove(o, do_unlink=True)
        bpy.data.collections.remove(old)
    new = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(new)
    return new

MAT = bpy.data.materials.get("UNLIT_VertexColour") or bpy.data.materials.new("UNLIT_VertexColour")
MAT.use_nodes = True
nt = MAT.node_tree; nt.nodes.clear()
_o = nt.nodes.new("ShaderNodeOutputMaterial"); _b = nt.nodes.new("ShaderNodeBsdfPrincipled"); _v = nt.nodes.new("ShaderNodeVertexColor")
_v.layer_name = "Col"; _b.inputs["Roughness"].default_value = 0.92
_o.location = (300, 0); _v.location = (-300, 0)
nt.links.new(_v.outputs["Color"], _b.inputs["Base Color"]); nt.links.new(_b.outputs[0], _o.inputs[0])

by = lambda *k: [i for i in LV["items"] if i["k"] in k]

