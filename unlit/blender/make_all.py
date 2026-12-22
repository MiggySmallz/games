"""Rebuild everything: both maps, castaway, AO bake, GLB export. Run inside Blender:
exec(open(r"<project>/blender/make_all.py").read(), {"UNLIT_ROOT": r"<project>"})"""
import bpy, os
ROOT = globals().get("UNLIT_ROOT") or os.path.dirname(os.path.dirname(bpy.data.filepath))
def run(f, ns):
    exec(compile(open(os.path.join(ROOT, "blender", f), encoding="utf8").read(), f, "exec"), ns); return ns.get("result")
B, B2 = {"UNLIT_ROOT": ROOT}, {"UNLIT_ROOT": ROOT}
result = {"world": run("build_world.py", B)["tris"], "world2": run("build_world2.py", B2)["tris"], "actors": len(run("build_castaway.py", {"B": B})), "export": run("bake_export.py", {"UNLIT_ROOT": ROOT})}
bpy.context.view_layer.layer_collection.children["UNLIT_World2"].exclude = True  # the maps overlap; tick it in the Outliner to see it
bpy.data.orphans_purge(do_recursive=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, "blender", "unlit.blend"))
