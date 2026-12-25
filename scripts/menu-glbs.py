import bpy as b
import pathlib
from mathutils import Vector

root = pathlib.Path.cwd()
ph = root / "downloaded-3d/polyhaven"
src = root / "assets/source"
src.mkdir(parents=True, exist_ok=True)


def build_glb(model_id, out_name, max_tris=15000):
    b.ops.wm.read_factory_settings(use_empty=True)
    gltf_path = ph / model_id / f"{model_id}_1k.gltf"
    b.ops.import_scene.gltf(filepath=str(gltf_path))
    meshes = [o for o in b.context.scene.objects if o.type == "MESH"]
    if not meshes:
        raise RuntimeError(f"No meshes in {model_id}")

    # Join if multiple meshes
    b.ops.object.select_all(action="DESELECT")
    for o in meshes:
        o.select_set(True)
    b.context.view_layer.objects.active = meshes[0]
    if len(meshes) > 1:
        b.ops.object.join()
    obj = b.context.view_layer.objects.active
    obj.name = out_name

    # Apply transforms and center bounding box at origin
    b.ops.object.transform_apply(location=True, rotation=True, scale=True)
    corners = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    min_c = Vector((min(v.x for v in corners), min(v.y for v in corners), min(v.z for v in corners)))
    max_c = Vector((max(v.x for v in corners), max(v.y for v in corners), max(v.z for v in corners)))
    center = (min_c + max_c) * 0.5
    size = max((max_c - min_c).x, (max_c - min_c).y, (max_c - min_c).z)
    obj.location -= center
    b.ops.object.transform_apply(location=True, rotation=False, scale=False)
    obj.scale = (2.0 / size, 2.0 / size, 2.0 / size)
    b.ops.object.transform_apply(location=False, rotation=False, scale=True)

    tris = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)
    if tris > max_tris:
        ratio = max(0.15, max_tris / tris)
        dec = obj.modifiers.new("Decimate", "DECIMATE")
        dec.ratio = ratio
        b.ops.object.modifier_apply(modifier=dec.name)
        tris = sum(max(0, len(p.vertices) - 2) for p in obj.data.polygons)

    for p in obj.data.polygons:
        p.use_smooth = True

    out_path = src / f"{out_name}.glb"
    b.ops.export_scene.gltf(
        filepath=str(out_path),
        use_selection=True,
        export_materials="EXPORT",
        export_yup=True,
        export_tangents=False,
    )
    print(f"GLB_OK {out_name}: tris={tris} bytes={out_path.stat().st_size}")


build_glb("croissant", "croissant", max_tris=12000)
build_glb("strawberry_chocolate_cake", "cake", max_tris=14000)
print("MENU_GLBS_DONE")
