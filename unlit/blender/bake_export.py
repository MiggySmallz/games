"""Bakes ambient occlusion into the vertex colours and exports the GLBs the game loads."""
import bpy, os, time
ROOT = globals().get("UNLIT_ROOT") or os.path.dirname(os.path.dirname(bpy.data.filepath))
sc = bpy.context.scene; t0 = time.time()
sc.render.engine = "CYCLES"; sc.cycles.samples = 24; sc.world.light_settings.distance = 3.5
if bpy.context.object and bpy.context.object.mode != "OBJECT": bpy.ops.object.mode_set(mode="OBJECT")

def bake(objs, hide):
    for o in hide: o.hide_render = True
    for o in objs:
        me = o.data
        if "AO" in me.color_attributes: me.color_attributes.remove(me.color_attributes["AO"])
        me.color_attributes.new("AO", "FLOAT_COLOR", "CORNER"); me.color_attributes.active_color = me.color_attributes["AO"]
        bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
        ao, col = me.color_attributes["AO"].data, me.color_attributes["Col"].data
        fin = me.color_attributes.get("Final") or me.color_attributes.new("Final", "BYTE_COLOR", "CORNER")
        for i in range(len(col)):
            k = ao[i].color[0]; k = .22 + .78 * min(1, k * 1.15); c = col[i].color
            fin.data[i].color = (c[0] * k, c[1] * k, c[2] * (k * .94 + .06), 1)
        me.color_attributes.active_color = me.color_attributes["Final"]
        me.color_attributes.render_color_index = me.color_attributes.find("Final")
    for o in hide: o.hide_render = False

def plain(objs):
    """no baking, just make the painted colours the exported ones"""
    for o in objs:
        ca = o.data.color_attributes; fin = ca.get("Final") or ca.new("Final", "BYTE_COLOR", "CORNER"); src = ca["Col"].data
        for i in range(len(src)): fin.data[i].color = src[i].color
        ca.active_color = ca["Final"]; ca.render_color_index = ca.find("Final")

def export(coll, path, tri=True):
    bpy.ops.object.select_all(action="DESELECT")
    for o in coll.objects: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_normals=False, export_texcoords=False,
        export_materials="NONE", export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_animations=False, export_yup=True)

result = {}
for coll, out in globals().get("JOBS", [("UNLIT_World", "world.glb"), ("UNLIT_World2", "world2.glb"), ("UNLIT_World3", "world3.glb"), ("UNLIT_Actors", "actors.glb")]):
    K = bpy.data.collections[coll]; path = os.path.join(ROOT, "assets", out)
    lc = bpy.context.view_layer.layer_collection.children
    was = {c.name: c.exclude for c in lc}
    for c in lc: c.exclude = c.name.startswith("UNLIT_") and c.name != coll  # the maps share space, so only one at a time
    if coll == "UNLIT_Actors": plain(K.objects)
    else:
        # far scenery, glowing panes and the turning sails (modelled at the origin) are not shaded
        flat = [o for o in K.objects if o.name.startswith(("Far", "Sails", "HomeWindows", "Bell"))]; plain(flat); bake([o for o in K.objects if o not in flat], flat)
    export(K, path); result[out + "_kb"] = os.path.getsize(path) // 1024
    for c in lc: c.exclude = was[c.name]
sc.render.engine = "BLENDER_EEVEE"
MATN = bpy.data.materials["UNLIT_VertexColour"].node_tree
result["secs"] = round(time.time() - t0, 1)
