"""The castaway, barrel, grapnel, lantern and gull for UNLIT (blender/unlit.blend, collection UNLIT_Actors).
Modelled in game space (x right, y up, z toward camera) and converted to Blender's Z-up on finish."""
import math, bpy
B = globals()["B"]          # namespace of build_world.py: Part, PAL, rnd ...
Part, PAL, rnd = B["Part"], B["PAL"], B["rnd"]
PAL.update(skin=(.70, .52, .42), coat=(.24, .32, .37), coat2=(.19, .26, .31), beard=(.62, .60, .56), hat=(.60, .42, .20), hat2=(.50, .34, .16), eye=(.05, .05, .06), stave=(.47, .34, .24), stave2=(.40, .29, .21), hoop=(.26, .27, .29), pole=(.55, .43, .30), glass=(1, .82, .5), gull=(.85, .86, .86), gullw=(.55, .58, .62), beak=(.80, .55, .2))
for o in list(bpy.data.collections["UNLIT_Actors"].all_objects) if "UNLIT_Actors" in bpy.data.collections else []: bpy.data.objects.remove(o, do_unlink=True)
if "UNLIT_Actors" in bpy.data.collections: bpy.data.collections.remove(bpy.data.collections["UNLIT_Actors"])
ACT = bpy.data.collections.new("UNLIT_Actors"); bpy.context.scene.collection.children.link(ACT)

# --- barrel: origin = physics centre, bottom at -0.58, rim at +0.5
P = Part("Barrel"); n = 16
prof = [(.37, -.58), (.44, -.36), (.475, -.1), (.46, .2), (.41, .5)]
P.lathe(0, 0, prof, n, lambda i, k: "stave" if k % 2 else "stave2", .05)
P.lathe(0, 0, [(.42, .44), (.42, .52)], n, "stave2"); P.lathe(0, 0, [(.35, .515), (.35, .53)], n, "eye")
for y, r in ((-.47, .425), (-.22, .478), (.12, .485), (.38, .45)): P.lathe(0, 0, [(r - .02, y - .035), (r, y - .03), (r, y + .03), (r - .02, y + .035)], n, "hoop", .03)
P.lathe(.12, .44, [(.05, -.09), (.05, .0)], 7, "eye")
P.finish(ACT, bend=False)

# --- torso: origin at waist (y=.45 in barrel space)
P = Part("Torso")
P.lathe(0, 0, [(.27, 0), (.29, .12), (.27, .27), (.2, .38), (.1, .44)], 10, lambda i, k: "coat" if k % 3 else "coat2", .04)
P.lathe(0, 0, [(.13, .38), (.17, .42), (.13, .47)], 9, "hat2")                       # scarf
P.box(.07, .3, .22, .09, .3, .05, "hat2", r=.12)
for k in range(3): P.box(-.06, .08 + k * .1, .275 - k * .012, .035, .035, .03, "beak")
P.finish(ACT, bend=False)

# --- head: origin at the neck
P = Part("Head")
P.lathe(0, 0, [(.08, 0), (.145, .08), (.165, .19), (.13, .3), (.05, .34)], 10, "skin", .025)
P.lathe(0, .05, [(.03, -.13), (.1, -.05), (.15, .05), (.15, .12)], 9, "beard", .05)
P.box(0, .165, .175, .05, .07, .07, "skin"); P.box(0, .12, .19, .15, .035, .04, "beard")
for sx in (-1, 1): P.box(sx * .065, .2, .155, .03, .035, .03, "eye"); P.box(sx * .065, .235, .16, .065, .018, .03, "beard", r=-sx * .2)
P.lathe(0, -.02, [(.25, .245), (.24, .265), (.165, .29), (.15, .37), (.07, .42)], 11, lambda i, k: "hat" if i else "hat2", .04)  # sou'wester
P.box(0, .235, -.2, .26, .03, .2, "hat2")
P.finish(ACT, bend=False)

# --- arm segments along +x, length 1 (scaled in game)
P = Part("UpperArm"); P.tube((0, 0, 0), (1, 0, 0), .095, .08, 7, "coat", 2); P.finish(ACT, bend=False)
P = Part("Forearm"); P.tube((0, 0, 0), (.82, 0, 0), .085, .07, 7, "coat", 2); P.tube((.76, 0, 0), (.86, 0, 0), .09, .09, 7, "coat2"); P.finish(ACT, bend=False)
P = Part("Hand"); P.box(0, 0, 0, .13, .13, .15, "skin", .0, .03); P.box(.02, .05, .06, .06, .05, .08, "skin"); P.finish(ACT, bend=False)

# --- grapnel: origin at the hook head, +x is outward, pole runs back along -x
P = Part("Grapnel")
P.tube((-3.05, 0, 0), (-.05, 0, 0), .038, .042, 7, "pole", 8, jitter=.07)
P.tube((-.32, 0, 0), (.1, 0, 0), .055, .06, 7, "iron"); P.tube((.1, 0, 0), (.17, 0, 0), .06, .015, 7, "iron")
for k in range(4):
    a = k * math.pi / 2; c, s = math.cos(a), math.sin(a); w = 1 if k % 2 == 0 else .8
    pts = [(.07, .02), (.06, .15), (-.01, .235), (-.12, .28)]
    for i in range(3):
        (x0, r0), (x1, r1) = pts[i], pts[i + 1]; P.tube((x0, r0 * c * w, r0 * s * w), (x1, r1 * c * w, r1 * s * w), .034 - i * .005, .03 - i * .007, 5, "iron")
for k in range(6): P.tube((-.5 - k * .035, 0, 0), (-.525 - k * .035, 0, 0), .052, n=7, c="rope")
P.tube((-3.07, 0, 0), (-3.0, 0, 0), .05, n=7, c="iron")
P.finish(ACT, bend=False)

# --- lantern: origin at its base; the glass is a separate object the game lights
P = Part("Lantern")
P.box(0, .025, 0, .3, .05, .3, "iron"); P.box(0, .47, 0, .3, .05, .3, "iron"); P.lathe(0, 0, [(.17, .49), (.05, .6), (.05, .64)], 6, "iron")
for sx in (-1, 1):
    for sz in (-1, 1): P.box(sx * .125, .25, sz * .125, .03, .42, .03, "iron")
for k in range(6): P.tube((math.cos(k * .628) * .09, .64 + math.sin(k * .628) * .09, 0), (math.cos((k + 1) * .628 if k < 5 else 0) * .09, .64 + math.sin((k + 1) * .628 if k < 5 else 0) * .09, 0), .012, n=4, c="iron")
P.finish(ACT, bend=False)
P = Part("LanternGlass"); P.lathe(0, 0, [(.06, .06), (.11, .14), (.11, .36), (.07, .45)], 8, "glass", .02); P.finish(ACT, bend=False)

# --- gull, faces +x, wings separate
P = Part("GullBody")
P.lathe(0, 0, [(.02, 0), (.02, .01)], 4, "gull")
P.tube((-.34, .02, 0), (-.05, 0, 0), .02, .1, 6, "gull"); P.tube((-.05, 0, 0), (.2, .02, 0), .1, .07, 6, "gull"); P.tube((.2, .03, 0), (.33, .05, 0), .075, .05, 6, "gull"); P.tube((.33, .05, 0), (.43, .03, 0), .025, .01, 5, "beak")
P.box(-.38, .02, 0, .16, .015, .16, "gullw"); P.finish(ACT, bend=False)
P = Part("GullWing"); v = [P.bm.verts.new(q) for q in ((.12, .02, 0), (.14, .05, .38), (-.02, .02, .85), (-.1, .04, .38), (-.12, .02, 0))]
P.face([v[0], v[1], v[3], v[4]], "gullw"); P.face([v[1], v[2], v[3]], "eye"); P.finish(ACT, bend=False)
result = {o.name: len(o.data.polygons) for o in ACT.objects}
