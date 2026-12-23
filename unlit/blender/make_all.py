"""Rebuild everything: all three maps, castaway, AO bake, GLB export. Run inside Blender:
exec(open(r"<project>/blender/make_all.py").read(), {"UNLIT_ROOT": r"<project>"})"""
import bpy, os
ROOT = globals().get("UNLIT_ROOT") or os.path.dirname(os.path.dirname(bpy.data.filepath))
def run(f, ns):
    exec(compile(open(os.path.join(ROOT, "blender", f), encoding="utf8").read(), f, "exec"), ns); return ns.get("result")
B, B2, B3 = {"UNLIT_ROOT": ROOT}, {"UNLIT_ROOT": ROOT}, {"UNLIT_ROOT": ROOT}
result = {"world": run("build_world.py", B)["tris"], "world2": run("build_world2.py", B2)["tris"], "world3": run("build_world3.py", B3)["tris"], "actors": len(run("build_castaway.py", {"B": B})), "export": run("bake_export.py", {"UNLIT_ROOT": ROOT})}
for w in ("UNLIT_World2", "UNLIT_World3"): bpy.context.view_layer.layer_collection.children[w].exclude = True  # the maps overlap; tick one in the Outliner to see it
bpy.data.orphans_purge(do_recursive=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT, "blender", "unlit.blend"))
