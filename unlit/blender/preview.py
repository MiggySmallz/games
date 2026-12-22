"""Preview renders of the stack from the game's camera. SHOTS = [(name, s, y, dist)]"""
import bpy, math, os
from mathutils import Vector
ROOT = globals().get("UNLIT_ROOT") or os.path.dirname(os.path.dirname(bpy.data.filepath)); FRAME = globals().get("FRAME", lambda s: (14 * math.sin(s / 14), 14 * math.cos(s / 14), s / 14))
sc = bpy.context.scene
cam = bpy.data.objects.get("PreviewCam") or bpy.data.objects.new("PreviewCam", bpy.data.cameras.new("PreviewCam"))
sun = bpy.data.objects.get("PreviewSun") or bpy.data.objects.new("PreviewSun", bpy.data.lights.new("PreviewSun", "SUN"))
for o in (cam, sun):
    if o.name not in sc.collection.objects: sc.collection.objects.link(o)
sun.data.energy = 2.6; sun.data.color = (1, .86, .72); sun.data.angle = .1
w = sc.world or bpy.data.worlds.new("World"); sc.world = w; w.use_nodes = True
bg = w.node_tree.nodes.get("Background"); bg.inputs[0].default_value = (.30, .38, .48, 1); bg.inputs[1].default_value = .9
sc.camera = cam; sc.render.engine = "BLENDER_EEVEE"; sc.render.resolution_x, sc.render.resolution_y = 960, 600; sc.render.resolution_percentage = 100
sc.view_settings.view_transform = "AgX"; cam.data.clip_end = 900; cam.data.angle = math.radians(55)
for name, s, y, d in SHOTS:
    fx, fz, t = FRAME(s); nx, nz = math.sin(t), math.cos(t)
    cam.location = (fx + nx * d, -(fz + nz * d), y + 1.8 + d * .06)
    look = Vector((fx, -fz, y + .6))
    cam.rotation_euler = (look - cam.location).to_track_quat("-Z", "Y").to_euler()
    a = t + .8; sun.rotation_euler = Vector((-math.sin(a), math.cos(a), -.75)).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = ROOT + rf"\blender\renders\{name}.png"; sc.render.image_settings.file_format = "PNG"
    bpy.ops.render.render(write_still=True)
