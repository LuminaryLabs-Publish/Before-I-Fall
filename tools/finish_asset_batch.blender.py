"""
BEFORE I FALL — companion asset finishing pass.
Run with Blender 5.3:
  blender --background --python tools/finish_asset_batch.blender.py -- \
    --input assets/incoming --output assets/production --render

Input: B002-B009 LOD0 GLBs from the reviewed asset batch.
Output: editable .blend per asset, true decimated LOD1/2, silhouette LOD3/4,
separate coarse collision candidate, eight review renders and a QA manifest.

This script does not certify visual quality or parkour reachability; those remain
human and in-engine acceptance gates.
"""
import bpy, os, sys, json, math, argparse, hashlib
from mathutils import Vector

def args():
    argv = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    p = argparse.ArgumentParser()
    p.add_argument("--input", required=True)
    p.add_argument("--output", required=True)
    p.add_argument("--render", action="store_true")
    return p.parse_args(argv)

A = args()
os.makedirs(A.output, exist_ok=True)
for sub in ("source","exports","renders","qa"):
    os.makedirs(os.path.join(A.output,sub),exist_ok=True)

ASSETS = [
 ("B002_Rope_Bridge","bridge"),
 ("B003_Waterfall_Aqueduct","aqueduct"),
 ("B004_Guardian_Gatehouse","gatehouse"),
 ("B005_Cloud_Spire","spire"),
 ("B006_Alpine_Pine","vegetation"),
 ("B007_Grapple_Anchor","gameplay_prop"),
 ("B008_Checkpoint_Shrine","landmark"),
 ("B009_Traversal_Props","prop_set")
]
report={"tool":bpy.app.version_string,"assets":[],"status":"candidate"}

def sha(path):
    h=hashlib.sha256()
    with open(path,"rb") as f:
        for block in iter(lambda:f.read(1024*1024),b""): h.update(block)
    return h.hexdigest()

def active_only(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj

def join_static(objects, name):
    meshes=[o for o in objects if o.type=="MESH"]
    if not meshes: raise RuntimeError("No mesh geometry to join")
    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes: o.select_set(True)
    bpy.context.view_layer.objects.active=meshes[0]
    bpy.ops.object.join()
    result=bpy.context.object
    result.name=name
    return result

def apply_modifiers(obj):
    active_only(obj)
    for mod in list(obj.modifiers):
        try: bpy.ops.object.modifier_apply(modifier=mod.name)
        except Exception: pass

def uv_and_materials(obj):
    active_only(obj)
    if not obj.data.uv_layers:
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(island_margin=0.025)
        bpy.ops.object.mode_set(mode="OBJECT")
    for mat in obj.data.materials:
        if not mat: continue
        mat.use_nodes=True
        bs=mat.node_tree.nodes.get("Principled BSDF") if mat.node_tree else None
        if bs:
            bs.inputs["Roughness"].default_value=0.78
            bs.inputs["Metallic"].default_value=0.12 if any(k in mat.name.lower() for k in ("bronze","iron","metal")) else 0.0

def make_lod(source, name, ratio, out):
    obj=source.copy(); obj.data=source.data.copy(); obj.name=name
    bpy.context.scene.collection.objects.link(obj)
    mod=obj.modifiers.new("Production LOD reduction","DECIMATE")
    mod.ratio=ratio
    active_only(obj)
    bpy.ops.object.modifier_apply(modifier=mod.name)
    apply_modifiers(obj)
    return obj

def make_silhouette(source, name, ratio, out):
    obj=make_lod(source,name,ratio,out)
    # Preserve broad shape while reducing material slots to a single stable palette.
    if obj.data.materials:
        first=obj.data.materials[0]
        obj.data.materials.clear()
        obj.data.materials.append(first)
        for poly in obj.data.polygons: poly.material_index=0
    return obj

def collision_proxy(source, name):
    # Conservative convex hull of the source mesh; intended as a starting collider,
    # not a substitute for route-specific primitive collision.
    obj=source.copy(); obj.data=source.data.copy(); obj.name=name
    bpy.context.scene.collection.objects.link(obj)
    active_only(obj)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.convex_hull()
    bpy.ops.object.mode_set(mode="OBJECT")
    mod=obj.modifiers.new("Collision simplification","DECIMATE")
    mod.ratio=0.08
    active_only(obj); bpy.ops.object.modifier_apply(modifier=mod.name)
    for mat in list(obj.data.materials): obj.data.materials.clear()
    return obj

def camera_render(objects, path, view):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects: o.hide_render=False
    bounds=[o.bound_box for o in objects if o.type=="MESH"]
    pts=[]
    for o in objects:
        if o.type=="MESH":
            pts.extend([o.matrix_world @ Vector(v) for v in o.bound_box])
    if not pts: raise RuntimeError("No points for render bounds")
    lo=Vector(tuple(min(p[i] for p in pts) for i in range(3)))
    hi=Vector(tuple(max(p[i] for p in pts) for i in range(3)))
    center=(lo+hi)*0.5
    extent=max((hi-lo).length,4)
    directions={
      "three_quarter":Vector((1.4,-1.8,1.1)),
      "front":Vector((0,-2,0.15)),
      "rear":Vector((0,2,0.15)),
      "left":Vector((-2,0,0.15)),
      "right":Vector((2,0,0.15)),
      "top":Vector((0,-0.01,2)),
      "underside":Vector((0,0,-2)),
      "player_scale":Vector((1.1,-1.5,0.45))
    }
    direction=directions[view].normalized()
    bpy.ops.object.camera_add(location=center+direction*extent*2.2)
    cam=bpy.context.object
    cam.rotation_euler=(center-cam.location).to_track_quat("-Z","Y").to_euler()
    cam.data.type="ORTHO"; cam.data.ortho_scale=extent*1.65
    scene=bpy.context.scene; scene.camera=cam
    bpy.ops.object.light_add(type="AREA",location=center+Vector((extent,-extent,extent*1.8)))
    light=bpy.context.object; light.data.energy=3200; light.data.shape="DISK"; light.data.size=extent*0.8
    light.rotation_euler=(center-light.location).to_track_quat("-Z","Y").to_euler()
    scene.render.engine="CYCLES"; scene.cycles.samples=16; scene.cycles.use_denoising=True
    scene.render.resolution_x=900; scene.render.resolution_y=900
    scene.render.image_settings.file_format="PNG"; scene.render.filepath=path
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(cam,do_unlink=True); bpy.data.objects.remove(light,do_unlink=True)

for asset_id, category in ASSETS:
    src=os.path.join(A.input,asset_id+".glb")
    if not os.path.exists(src):
        report["assets"].append({"id":asset_id,"status":"BLOCKED","reason":"Missing LOD0 input "+src})
        continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=src)
    source=join_static(list(bpy.context.scene.objects),asset_id+"_LOD0")
    apply_modifiers(source); uv_and_materials(source)
    source_path=os.path.join(A.output,"source",asset_id+".blend")
    bpy.ops.wm.save_as_mainfile(filepath=source_path)
    exports=[]
    for label,ratio in (("LOD0",1.0),("LOD1",0.62),("LOD2",0.30),("LOD3",0.12),("LOD4",0.045)):
        if label=="LOD0": obj=source
        else: obj=make_silhouette(source,asset_id+"_"+label,ratio,A.output)
        active_only(obj)
        glb=os.path.join(A.output,"exports",asset_id+"_"+label+".glb")
        bpy.ops.export_scene.gltf(filepath=glb,export_format="GLB",use_selection=True,export_apply=True)
        exports.append({"lod":label,"path":glb,"bytes":os.path.getsize(glb),"sha256":sha(glb)})
        if obj is not source: bpy.data.objects.remove(obj,do_unlink=True)
    col=collision_proxy(source,asset_id+"_COLLISION_CANDIDATE")
    active_only(col)
    collision_path=os.path.join(A.output,"exports",asset_id+"_COLLISION_CANDIDATE.glb")
    bpy.ops.export_scene.gltf(filepath=collision_path,export_format="GLB",use_selection=True,export_apply=True)
    bpy.data.objects.remove(col,do_unlink=True)
    renders=[]
    if A.render:
        for view in ("three_quarter","front","rear","left","right","top","underside","player_scale"):
            path=os.path.join(A.output,"renders",asset_id+"_"+view+".png")
            camera_render([source],path,view); renders.append(path)
    report["assets"].append({
      "id":asset_id,"category":category,"status":"BUILT_CANDIDATE",
      "source":{"path":source_path,"bytes":os.path.getsize(source_path),"sha256":sha(source_path)},
      "exports":exports,
      "collision":{"path":collision_path,"bytes":os.path.getsize(collision_path),"status":"CONVEX_HULL_CANDIDATE"},
      "renders":renders,
      "acceptance":{"uv":"SMART_PROJECT_CANDIDATE","lod":"DECIMATED_CANDIDATES","visual":"HUMAN_REVIEW_REQUIRED","gameplay":"ENGINE_TEST_REQUIRED"}
    })
json.dump(report,open(os.path.join(A.output,"qa","finish-report.json"),"w"),indent=2)
print(json.dumps(report,indent=2))
