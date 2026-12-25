"""
Blender 5.3.1 headless generator for Milestone 5 3D assets:
Exports 3 lean, semantic real-time GLBs to assets/source/:
  - portafilter.glb (Basket, Spout, Collar, Handle, CoffeePuck)
  - pin.glb         (PinBody, PinCore, RingInner, RingOuter)
  - mosaic.glb      (Tray, TilesGold, TilesCream, TilesBrown, Shards)
Renders 3 transparent 512x512 Cycles WebP props to public/showcase/:
  - badge-pin.webp
  - badge-mosaic.webp
  - badge-focus.webp
Saves source scene to assets/source/pages-3d.blend
"""

import bpy as b
import bmesh
import math
import pathlib
from math import cos, pi, sin
from mathutils import Matrix, Vector

root = pathlib.Path.cwd()
src_dir = root / "assets/source"
out_dir = root / "public/showcase"
src_dir.mkdir(parents=True, exist_ok=True)
out_dir.mkdir(parents=True, exist_ok=True)

b.ops.wm.read_factory_settings(use_empty=True)
s = b.context.scene

# --- Cycles CPU + OIDN + AgX ---
s.render.engine = "CYCLES"
s.cycles.device = "CPU"
s.cycles.samples = 24
s.cycles.use_denoising = True
s.cycles.use_adaptive_sampling = True
s.cycles.adaptive_threshold = 0.03
s.cycles.max_bounces = 6
s.cycles.glossy_bounces = 4
s.cycles.diffuse_bounces = 3
s.cycles.transparent_max_bounces = 6
s.render.resolution_x = 512
s.render.resolution_y = 512
s.render.resolution_percentage = 100
s.render.film_transparent = True
s.render.image_settings.file_format = "WEBP"
s.render.image_settings.color_mode = "RGBA"
s.render.image_settings.quality = 90

try:
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    s.view_settings.view_transform = "Filmic"
s.view_settings.exposure = -0.05

# --- HDRI Environment ---
world = b.data.worlds.new("Pages 3D HDRI")
s.world = world
world.use_nodes = True
wn = world.node_tree.nodes
wl = world.node_tree.links
wn.clear()
w_out = wn.new("ShaderNodeOutputWorld")
w_bg = wn.new("ShaderNodeBackground")
w_bg.inputs["Strength"].default_value = 0.85
w_env = wn.new("ShaderNodeTexEnvironment")
hdri_path = root / "downloaded-3d/studio-hdri/studio_small_09_4k.exr"
if not hdri_path.exists():
    hdri_path = root / "public/product/studio.hdr"
w_env.image = b.data.images.load(str(hdri_path))
w_map = wn.new("ShaderNodeMapping")
w_map.inputs["Rotation"].default_value = (0, 0, 0.8)
w_coord = wn.new("ShaderNodeTexCoord")
wl.new(w_coord.outputs["Generated"], w_map.inputs["Vector"])
wl.new(w_map.outputs["Vector"], w_env.inputs["Vector"])
wl.new(w_env.outputs["Color"], w_bg.inputs["Color"])
wl.new(w_bg.outputs["Background"], w_out.inputs["Surface"])

# --- Camera & Studio Lights ---
b.ops.object.camera_add(location=(0, -6.2, 2.4))
cam = b.context.object
cam.data.lens = 58
s.camera = cam


def aim(obj, target=(0, 0, 0)):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def area_light(name, loc, power, size, color=(1, 0.97, 0.92)):
    b.ops.object.light_add(type="AREA", location=loc)
    l = b.context.object
    l.name = name
    l.data.energy = power
    l.data.size = size
    l.data.color = color
    aim(l, (0, 0, 0))
    return l


area_light("Key", (-4.2, -3.5, 4.6), 210, 2.8, (1.0, 0.97, 0.92))
area_light("Rim", (4.0, 2.8, 3.2), 180, 2.4, (1.0, 0.84, 0.45))
area_light("Fill", (2.8, -4.4, -0.8), 65, 3.4, (0.94, 0.96, 1.0))


def make_mat(name, color, metallic=0.0, roughness=0.45, coat=0.0, emission=None, emission_strength=0.0):
    m = b.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if emission is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return m


# Shared Palette Materials (glTF-friendly flat PBR!)
MAT_STEEL = make_mat("BrushedSteel", (0.82, 0.83, 0.85), metallic=0.96, roughness=0.22, coat=0.2)
MAT_BRASS = make_mat("WarmBrass", (0.92, 0.68, 0.22), metallic=0.92, roughness=0.24, coat=0.25)
MAT_WALNUT = make_mat("WalnutWood", (0.26, 0.12, 0.06), metallic=0.0, roughness=0.38, coat=0.35)
MAT_ESPRESSO = make_mat("EspressoBed", (0.09, 0.04, 0.02), metallic=0.0, roughness=0.88)
MAT_GOLD_PIN = make_mat("AIWAGold", (1.0, 0.64, 0.0), metallic=0.45, roughness=0.2, coat=0.8)
MAT_GOLD_TILE = make_mat("TileGold", (1.0, 0.66, 0.02), metallic=0.14, roughness=0.18, coat=0.9)
MAT_CREAM_TILE = make_mat("TileCream", (0.97, 0.9, 0.78), metallic=0.0, roughness=0.2, coat=0.85)
MAT_BROWN_TILE = make_mat("TileBrown", (0.13, 0.055, 0.025), metallic=0.0, roughness=0.22, coat=0.88)
MAT_TERRA = make_mat("Terracotta", (0.62, 0.23, 0.09), metallic=0.0, roughness=0.34, coat=0.48)
MAT_DARK_ALU = make_mat("DarkAluminum", (0.11, 0.11, 0.13), metallic=0.88, roughness=0.28, coat=0.25)
MAT_KEYCAP = make_mat("KeycapDark", (0.04, 0.04, 0.045), metallic=0.1, roughness=0.48, coat=0.15)
MAT_SCREEN = make_mat("WarmScreen", (0.14, 0.09, 0.04), metallic=0.0, roughness=0.1, coat=0.92, emission=(1.0, 0.72, 0.18), emission_strength=0.95)
MAT_CUP_PAPER = make_mat("CupPaper", (0.98, 0.95, 0.88), metallic=0.0, roughness=0.72)
MAT_CUP_SLEEVE = make_mat("CupSleeve", (0.68, 0.45, 0.24), metallic=0.0, roughness=0.86)
MAT_CUP_LID = make_mat("CupLid", (0.08, 0.07, 0.06), metallic=0.0, roughness=0.36)


def smooth(obj):
    if obj.type != "MESH":
        return obj
    mesh = obj.data
    for p in mesh.polygons:
        p.use_smooth = True
    return obj


def new_collection(name):
    col = b.data.collections.new(name)
    s.collection.children.link(col)
    return col


def link_only(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


def join_objects(objs, name, col):
    b.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    b.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        b.ops.object.join()
    obj = b.context.active_object
    obj.name = name
    link_only(obj, col)
    return smooth(obj)


def set_collection_visible(col, visible):
    col.hide_render = not visible
    col.hide_viewport = not visible


def export_collection_glb(col, filename):
    b.ops.object.select_all(action="DESELECT")
    for obj in col.objects:
        obj.hide_viewport = False
        obj.select_set(True)
    out_path = src_dir / filename
    b.ops.export_scene.gltf(
        filepath=str(out_path),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
    )
    print(f"EXPORTED {out_path} ({out_path.stat().st_size} bytes)")


# =========================================================
# 1. PORTAFILTER (Basket, Spout, Collar, Handle, CoffeePuck)
# =========================================================
pf_col = new_collection("Portafilter")

# Basket — stainless steel cup with rolled lip & locking ears
bm = bmesh.new()
profile = [
    (0.0, -0.34),
    (0.32, -0.32),
    (0.49, -0.22),
    (0.56, -0.02),
    (0.59, 0.22),
    (0.65, 0.25),
    (0.65, 0.30),
    (0.55, 0.30),
    (0.52, 0.16),
    (0.46, -0.05),
    (0.0, -0.08),
]
steps = 40
rings = []
for r, z in profile:
    if r == 0.0:
        rings.append([bm.verts.new((0, 0, z))])
    else:
        rings.append([bm.verts.new((r * cos(2 * pi * i / steps), r * sin(2 * pi * i / steps), z)) for i in range(steps)])

for idx in range(len(rings) - 1):
    a, c = rings[idx], rings[idx + 1]
    if len(a) == 1:
        for i in range(steps):
            bm.faces.new((a[0], c[(i + 1) % steps], c[i]))
    elif len(c) == 1:
        for i in range(steps):
            bm.faces.new((a[i], a[(i + 1) % steps], c[0]))
    else:
        for i in range(steps):
            ni = (i + 1) % steps
            bm.faces.new((a[i], a[ni], c[ni], c[i]))

bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
mesh = b.data.meshes.new("BasketMesh")
bm.to_mesh(mesh)
bm.free()
basket_main = b.data.objects.new("BasketMain", mesh)
basket_main.data.materials.append(MAT_STEEL)
link_only(basket_main, pf_col)

# Two locking ears on +/-Y sides
ears = [basket_main]
for sy in (-1, 1):
    b.ops.mesh.primitive_cube_add(size=1, location=(0, sy * 0.62, 0.22))
    ear = b.context.object
    ear.scale = (0.28, 0.14, 0.07)
    b.ops.object.transform_apply(scale=True)
    mod = ear.modifiers.new("Bevel", "BEVEL")
    mod.width = 0.025
    mod.segments = 2
    b.ops.object.modifier_apply(modifier=mod.name)
    ear.data.materials.append(MAT_STEEL)
    ears.append(ear)

basket = join_objects(ears, "Basket", pf_col)

# Twin curved Spout below basket
sp_parts = []
b.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.14, depth=0.22, location=(0, 0, -0.4))
sp_hub = b.context.object
sp_hub.data.materials.append(MAT_STEEL)
sp_parts.append(sp_hub)
for sx in (-1, 1):
    b.ops.mesh.primitive_cylinder_add(vertices=22, radius=0.072, depth=0.38, location=(sx * 0.16, 0, -0.48), rotation=(0, sx * 0.95, 0))
    tube = b.context.object
    tube.data.materials.append(MAT_STEEL)
    sp_parts.append(tube)
    b.ops.mesh.primitive_cylinder_add(vertices=22, radius=0.068, depth=0.16, location=(sx * 0.3, 0, -0.59), rotation=(0, sx * 0.18, 0))
    tip = b.context.object
    tip.data.materials.append(MAT_STEEL)
    sp_parts.append(tip)
spout = join_objects(sp_parts, "Spout", pf_col)

# Coffee Puck inside basket
b.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.525, depth=0.12, location=(0, 0, 0.21))
puck = b.context.object
puck.name = "CoffeePuck"
b.ops.object.modifier_add(type="BEVEL")
puck.modifiers[-1].width = 0.03
puck.modifiers[-1].segments = 2
b.ops.object.modifier_apply(modifier=puck.modifiers[-1].name)
puck.data.materials.append(MAT_ESPRESSO)
link_only(puck, pf_col)
smooth(puck)

# Brass Collar joining basket (+X) to walnut handle
c_parts = []
b.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.16, depth=0.36, location=(0.74, 0, 0.08), rotation=(0, pi / 2 - 0.14, 0))
col_ring = b.context.object
col_ring.data.materials.append(MAT_BRASS)
c_parts.append(col_ring)
b.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.155, depth=0.14, location=(2.28, 0, 0.3), rotation=(0, pi / 2 - 0.14, 0))
cap_ring = b.context.object
cap_ring.data.materials.append(MAT_BRASS)
c_parts.append(cap_ring)
collar = join_objects(c_parts, "Collar", pf_col)

# Turned Walnut Handle along +X
bm = bmesh.new()
h_prof = [
    (0.14, 0.0),
    (0.135, 0.18),
    (0.15, 0.5),
    (0.185, 0.85),
    (0.195, 1.15),
    (0.175, 1.38),
    (0.13, 1.48),
    (0.0, 1.5),
]
steps = 32
rings = []
for r, x_off in h_prof:
    if r == 0.0:
        rings.append([bm.verts.new((x_off, 0, 0))])
    else:
        rings.append([bm.verts.new((x_off, r * cos(2 * pi * i / steps), r * sin(2 * pi * i / steps))) for i in range(steps)])
for idx in range(len(rings) - 1):
    a, c = rings[idx], rings[idx + 1]
    if len(c) == 1:
        for i in range(steps):
            bm.faces.new((a[i], a[(i + 1) % steps], c[0]))
    else:
        for i in range(steps):
            ni = (i + 1) % steps
            bm.faces.new((a[i], a[ni], c[ni], c[i]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
h_mesh = b.data.meshes.new("HandleMesh")
bm.to_mesh(h_mesh)
bm.free()
handle = b.data.objects.new("Handle", h_mesh)
handle.location = (0.86, 0, 0.1)
handle.rotation_euler = (0, -0.14, 0)
handle.data.materials.append(MAT_WALNUT)
link_only(handle, pf_col)
smooth(handle)

# Center the whole portafilter nicely near origin
for o in pf_col.objects:
    o.location.x -= 0.72

export_collection_glb(pf_col, "portafilter.glb")
set_collection_visible(pf_col, False)


# =========================================================
# 2. LOCATION PIN (PinBody, PinCore, RingInner, RingOuter)
# =========================================================
pin_col = new_collection("LocationPin")

# Build crisp extruded teardrop facing -Y (front = +Z in Three.js)
bm = bmesh.new()
contour = []
# Upper rounded arc + tapered teardrop tip pointing down (-Z)
arc_segs = 30
cx, cz, rad = 0.0, 0.36, 0.78
for i in range(arc_segs + 1):
    ang = math.radians(-28 + i * (236 / arc_segs))
    contour.append((cx + rad * cos(ang), cz + rad * sin(ang)))
# Smooth curve down to tip
contour.append((-0.44, -0.34))
contour.append((-0.18, -0.78))
contour.append((0.0, -1.04))
contour.append((0.18, -0.78))
contour.append((0.44, -0.34))

depth = 0.28
front_vs = [bm.verts.new((x, -depth / 2, z)) for x, z in contour]
back_vs = [bm.verts.new((x, depth / 2, z)) for x, z in contour]
bm.faces.new(front_vs)
bm.faces.new(list(reversed(back_vs)))
n = len(contour)
for i in range(n):
    ni = (i + 1) % n
    bm.faces.new((front_vs[i], back_vs[i], back_vs[ni], front_vs[ni]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
pin_mesh = b.data.meshes.new("PinBodyMesh")
bm.to_mesh(pin_mesh)
bm.free()

pin_body = b.data.objects.new("PinBody", pin_mesh)
pin_body.data.materials.append(MAT_GOLD_PIN)
link_only(pin_body, pin_col)
b.context.view_layer.objects.active = pin_body
bev = pin_body.modifiers.new("Bevel", "BEVEL")
bev.width = 0.085
bev.segments = 4
bev.limit_method = "ANGLE"
b.ops.object.modifier_apply(modifier=bev.name)
smooth(pin_body)

# PinCore — glossy dark espresso button inset on both sides
b.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.35, depth=0.46, location=(0, 0, 0.36), rotation=(pi / 2, 0, 0))
pin_core = b.context.object
pin_core.name = "PinCore"
c_bev = pin_core.modifiers.new("Bevel", "BEVEL")
c_bev.width = 0.06
c_bev.segments = 3
b.ops.object.modifier_apply(modifier=c_bev.name)
pin_core.data.materials.append(MAT_ESPRESSO)
link_only(pin_core, pin_col)
smooth(pin_core)

# RingInner & RingOuter (independent orbit halos around lower base)
b.ops.mesh.primitive_torus_add(
    major_segments=56, minor_segments=16, major_radius=0.92, minor_radius=0.032,
    location=(0, 0, -0.82), rotation=(0.14, 0.1, 0),
)
ring_in = b.context.object
ring_in.name = "RingInner"
ring_in.data.materials.append(MAT_BRASS)
link_only(ring_in, pin_col)
smooth(ring_in)

b.ops.mesh.primitive_torus_add(
    major_segments=64, minor_segments=16, major_radius=1.28, minor_radius=0.022,
    location=(0, 0, -0.82), rotation=(-0.18, 0.16, 0),
)
ring_out = b.context.object
ring_out.name = "RingOuter"
ring_out.data.materials.append(MAT_CREAM_TILE)
link_only(ring_out, pin_col)
smooth(ring_out)

export_collection_glb(pin_col, "pin.glb")

# Render badge-pin.webp
cam.location = (1.65, -4.45, 0.85)
cam.data.lens = 50
aim(cam, (0, 0, -0.08))
s.render.filepath = str(out_dir / "badge-pin.webp")
b.ops.render.render(write_still=True)
set_collection_visible(pin_col, False)


# =========================================================
# 3. MOSAIC MEDALLION (Tray, TilesGold, TilesCream, TilesBrown, Shards)
# =========================================================
mos_col = new_collection("Mosaic")

# Circular walnut craft tray facing -Y (front = +Z in Three.js)
b.ops.mesh.primitive_cylinder_add(vertices=48, radius=1.18, depth=0.18, location=(0, 0.04, 0), rotation=(pi / 2, 0, 0))
tray = b.context.object
tray.name = "Tray"
t_bev = tray.modifiers.new("Bevel", "BEVEL")
t_bev.width = 0.04
t_bev.segments = 3
b.ops.object.modifier_apply(modifier=t_bev.name)
tray.data.materials.append(MAT_WALNUT)
link_only(tray, mos_col)
smooth(tray)

gold_tiles, cream_tiles, brown_tiles, shard_objs = [], [], [], []


def add_tile(radius_inner, radius_outer, a0, a1, y_pos, mat, target_list, bevel_w=0.015, depth_t=0.085):
    bm = bmesh.new()
    gap_r = 0.028
    gap_a = 0.032
    ri, ro = radius_inner + gap_r, radius_outer - gap_r
    aa0, aa1 = a0 + gap_a, a1 - gap_a
    pts = [
        (ri * cos(aa0), ri * sin(aa0)),
        (ro * cos(aa0), ro * sin(aa0)),
        (ro * cos(aa1), ro * sin(aa1)),
        (ri * cos(aa1), ri * sin(aa1)),
    ]
    fv = [bm.verts.new((x, y_pos - depth_t / 2, z)) for x, z in pts]
    bv = [bm.verts.new((x, y_pos + depth_t / 2, z)) for x, z in pts]
    bm.faces.new(fv)
    bm.faces.new(list(reversed(bv)))
    for i in range(4):
        ni = (i + 1) % 4
        bm.faces.new((fv[i], bv[i], bv[ni], fv[ni]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    m = b.data.meshes.new("Tile")
    bm.to_mesh(m)
    bm.free()
    o = b.data.objects.new("Tile", m)
    o.data.materials.append(mat)
    link_only(o, mos_col)
    b.context.view_layer.objects.active = o
    bm_mod = o.modifiers.new("Bevel", "BEVEL")
    bm_mod.width = bevel_w
    bm_mod.segments = 2
    b.ops.object.modifier_apply(modifier=bm_mod.name)
    target_list.append(o)


# Center medallion star
b.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.25, depth=0.1, location=(0, -0.075, 0), rotation=(pi / 2, pi / 8, 0))
ctr = b.context.object
ctr.data.materials.append(MAT_GOLD_TILE)
gold_tiles.append(ctr)

# Inner ring (8 wedges)
for i in range(8):
    a0, a1 = i * 2 * pi / 8, (i + 1) * 2 * pi / 8
    mat = MAT_CREAM_TILE if i % 2 == 0 else MAT_BROWN_TILE
    lst = cream_tiles if i % 2 == 0 else brown_tiles
    add_tile(0.28, 0.65, a0, a1, -0.07, mat, lst)

# Outer ring (12 wedges alternating gold / cream / brown)
for i in range(12):
    a0, a1 = i * 2 * pi / 12, (i + 1) * 2 * pi / 12
    idx = i % 3
    if idx == 0:
        add_tile(0.67, 1.07, a0, a1, -0.07, MAT_GOLD_TILE, gold_tiles)
    elif idx == 1:
        add_tile(0.67, 1.07, a0, a1, -0.07, MAT_BROWN_TILE, brown_tiles)
    else:
        add_tile(0.67, 1.07, a0, a1, -0.07, MAT_CREAM_TILE, cream_tiles)

# Floating perimeter Shards (independent node for scroll explode/assembly)
shard_mats = [MAT_GOLD_TILE, MAT_TERRA, MAT_CREAM_TILE, MAT_BROWN_TILE]
for i in range(10):
    ang = i * 2 * pi / 10 + 0.18
    r = 1.46 if i % 2 == 0 else 1.56
    y_off = -0.18 if i % 2 == 0 else 0.12
    b.ops.mesh.primitive_cube_add(size=1, location=(r * cos(ang), y_off, r * sin(ang)), rotation=(0.35 * i, 0.5 * i, ang))
    sh = b.context.object
    sh.scale = (0.14, 0.045, 0.11)
    b.ops.object.transform_apply(scale=True)
    m_bev = sh.modifiers.new("Bevel", "BEVEL")
    m_bev.width = 0.012
    m_bev.segments = 2
    b.ops.object.modifier_apply(modifier=m_bev.name)
    sh.data.materials.append(shard_mats[i % len(shard_mats)])
    shard_objs.append(sh)

join_objects(gold_tiles, "TilesGold", mos_col)
join_objects(cream_tiles, "TilesCream", mos_col)
join_objects(brown_tiles, "TilesBrown", mos_col)
join_objects(shard_objs, "Shards", mos_col)

export_collection_glb(mos_col, "mosaic.glb")

# Render badge-mosaic.webp
cam.location = (1.5, -4.6, 0.95)
cam.data.lens = 50
aim(cam, (0, 0, 0))
s.render.filepath = str(out_dir / "badge-mosaic.webp")
b.ops.render.render(write_still=True)
set_collection_visible(mos_col, False)


# =========================================================
# 4. FOCUS ZONE RENDER ONLY (badge-focus.webp)
# =========================================================
foc_col = new_collection("FocusZone")

# Minimalist walnut desk coaster slab
b.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.08))
desk = b.context.object
desk.scale = (3.1, 1.9, 0.12)
b.ops.object.transform_apply(scale=True)
d_bev = desk.modifiers.new("Bevel", "BEVEL")
d_bev.width = 0.06
d_bev.segments = 3
b.ops.object.modifier_apply(modifier=d_bev.name)
desk.data.materials.append(MAT_WALNUT)
link_only(desk, foc_col)
smooth(desk)

# Laptop base
b.ops.mesh.primitive_cube_add(size=1, location=(-0.35, -0.15, 0.03))
lap_base = b.context.object
lap_base.scale = (1.8, 1.25, 0.06)
b.ops.object.transform_apply(scale=True)
lb_bev = lap_base.modifiers.new("Bevel", "BEVEL")
lb_bev.width = 0.025
lb_bev.segments = 2
b.ops.object.modifier_apply(modifier=lb_bev.name)
lap_base.data.materials.append(MAT_DARK_ALU)
link_only(lap_base, foc_col)
smooth(lap_base)

# Laptop keyboard keycap rows (crisp dark anodized keys!)
for r in range(4):
    for c in range(10):
        kx = -0.98 + c * 0.14
        ky = -0.2 + r * 0.13
        b.ops.mesh.primitive_cube_add(size=1, location=(kx, ky, 0.072))
        kc = b.context.object
        kc.scale = (0.115, 0.1, 0.018)
        b.ops.object.transform_apply(scale=True)
        kc.data.materials.append(MAT_KEYCAP)
        link_only(kc, foc_col)

# Laptop lid + warm screen
b.ops.mesh.primitive_cube_add(size=1, location=(-0.35, 0.62, 0.58), rotation=(-0.34, 0, 0))
lap_lid = b.context.object
lap_lid.scale = (1.8, 0.045, 1.18)
b.ops.object.transform_apply(scale=True)
ll_bev = lap_lid.modifiers.new("Bevel", "BEVEL")
ll_bev.width = 0.02
ll_bev.segments = 2
b.ops.object.modifier_apply(modifier=ll_bev.name)
lap_lid.data.materials.append(MAT_DARK_ALU)
link_only(lap_lid, foc_col)
smooth(lap_lid)

b.ops.mesh.primitive_cube_add(size=1, location=(-0.35, 0.59, 0.59), rotation=(-0.34, 0, 0))
scr = b.context.object
scr.scale = (1.64, 0.015, 1.02)
b.ops.object.transform_apply(scale=True)
scr.data.materials.append(MAT_SCREEN)
link_only(scr, foc_col)

# Mini AIWA coffee cup beside laptop
b.ops.mesh.primitive_cone_add(vertices=36, radius1=0.26, radius2=0.34, depth=0.82, location=(1.02, -0.18, 0.41))
c_body = b.context.object
c_body.data.materials.append(MAT_CUP_PAPER)
link_only(c_body, foc_col)
smooth(c_body)

b.ops.mesh.primitive_cone_add(vertices=36, radius1=0.295, radius2=0.33, depth=0.36, location=(1.02, -0.18, 0.4))
c_sl = b.context.object
c_sl.data.materials.append(MAT_CUP_SLEEVE)
link_only(c_sl, foc_col)
smooth(c_sl)

b.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.36, depth=0.12, location=(1.02, -0.18, 0.85))
c_lid = b.context.object
l_bev = c_lid.modifiers.new("Bevel", "BEVEL")
l_bev.width = 0.028
l_bev.segments = 3
b.ops.object.modifier_apply(modifier=l_bev.name)
c_lid.data.materials.append(MAT_CUP_LID)
link_only(c_lid, foc_col)
smooth(c_lid)

cam.location = (2.35, -4.65, 2.35)
cam.data.lens = 52
aim(cam, (0.05, 0.05, 0.32))
s.render.filepath = str(out_dir / "badge-focus.webp")
b.ops.render.render(write_still=True)

# Re-enable all collections for clean .blend inspection
for col in (pf_col, pin_col, mos_col, foc_col):
    set_collection_visible(col, True)

blend_path = src_dir / "pages-3d.blend"
b.ops.wm.save_as_mainfile(filepath=str(blend_path))
print(f"SAVED {blend_path}")
