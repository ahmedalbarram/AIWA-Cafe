import bpy as b
import bmesh
import math
import pathlib
import random
import sys
from math import sin, cos, pi
from mathutils import Vector

# Parse CLI flags
ONLY = None
SKIP_EXISTING = "--skip-existing" in sys.argv
for _arg in sys.argv:
    if _arg.startswith("--only="):
        ONLY = {x.strip() for x in _arg.split("=", 1)[1].split(",") if x.strip()}

root = pathlib.Path.cwd()
out = root / "public/menu-3d"
out.mkdir(parents=True, exist_ok=True)
src = root / "assets/source"
ph = root / "downloaded-3d/polyhaven"

b.ops.wm.read_factory_settings(use_empty=True)
s = b.context.scene

# Fast clean Cycles CPU settings for 64 unique 400x400 WebP icons
s.render.engine = "CYCLES"
s.cycles.device = "CPU"
s.cycles.samples = 14
s.cycles.use_denoising = True
s.cycles.use_adaptive_sampling = True
s.cycles.adaptive_threshold = 0.03
s.cycles.max_bounces = 5
s.cycles.transmission_bounces = 4
s.cycles.glossy_bounces = 3
s.cycles.diffuse_bounces = 2
s.cycles.transparent_max_bounces = 4
s.render.resolution_x = 400
s.render.resolution_y = 400
s.render.resolution_percentage = 100
s.render.film_transparent = True
s.render.image_settings.file_format = "WEBP"
s.render.image_settings.color_mode = "RGBA"
s.render.image_settings.quality = 88

try:
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    s.view_settings.view_transform = "Filmic"
s.view_settings.exposure = 0.12

# Studio HDRI World
world = b.data.worlds.new("Menu64 HDRI")
s.world = world
world.use_nodes = True
wn = world.node_tree.nodes
wl = world.node_tree.links
wn.clear()
w_out = wn.new("ShaderNodeOutputWorld")
w_bg = wn.new("ShaderNodeBackground")
w_bg.inputs["Strength"].default_value = 0.78
w_env = wn.new("ShaderNodeTexEnvironment")
hdri_path = root / "downloaded-3d/studio-hdri/studio_small_09_4k.exr"
if not hdri_path.exists():
    hdri_path = root / "public/product/studio.hdr"
w_env.image = b.data.images.load(str(hdri_path))
wl.new(w_env.outputs["Color"], w_bg.inputs["Color"])
wl.new(w_bg.outputs["Background"], w_out.inputs["Surface"])

# Camera + Key/Rim/Fill
b.ops.object.camera_add(location=(0, -6.8, 3.8))
cam = b.context.object
cam.rotation_euler = (-cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.type = "ORTHO"
s.camera = cam

for loc, power, size, color in [
    ((-3.6, -4.4, 5.2), 640, 4.2, (1.0, 0.96, 0.90)),
    ((3.8, 1.8, 3.2), 540, 3.2, (1.0, 0.88, 0.66)),
    ((1.6, -4.8, 1.1), 130, 3.6, (0.95, 0.97, 1.0)),
]:
    b.ops.object.light_add(type="AREA", location=loc)
    l = b.context.object
    l.rotation_euler = (-l.location).to_track_quat("-Z", "Y").to_euler()
    l.data.energy = power
    l.data.size = size
    l.data.color = color

# Active item collection (wiped between renders)
item_col = b.data.collections.new("ActiveItem")
s.collection.children.link(item_col)

# Hidden library collection for preloaded scanned assets
lib_col = b.data.collections.new("Library")
lib_col.hide_render = True
lib_col.hide_viewport = True
s.collection.children.link(lib_col)


def set_input(bsdf, name, val):
    if name in bsdf.inputs:
        bsdf.inputs[name].default_value = val


def make_mat(name, color, rough=0.38, coat=0.0, coat_rough=0.12, sss=0.0, trans=0.0, ior=1.45, metal=0.0):
    if name in b.data.materials:
        return b.data.materials[name]
    m = b.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    set_input(p, "Base Color", (*color, 1))
    set_input(p, "Roughness", rough)
    set_input(p, "Metallic", metal)
    set_input(p, "Coat Weight", coat)
    set_input(p, "Coat Roughness", coat_rough)
    set_input(p, "Subsurface Weight", sss)
    if sss > 0:
        set_input(p, "Subsurface Scale", 0.04)
    set_input(p, "Transmission Weight", trans)
    set_input(p, "IOR", ior)
    return m


def link_to_item(o):
    for c in list(o.users_collection):
        c.objects.unlink(o)
    item_col.objects.link(o)
    return o


def smooth(o):
    if o.type == "MESH":
        for poly in o.data.polygons:
            poly.use_smooth = True
    return o


def use_mat(o, m):
    o.data.materials.clear()
    o.data.materials.append(m)
    return o


def preload_gltf(filepath, key, target_size=2.0):
    before = set(b.data.objects)
    b.ops.import_scene.gltf(filepath=str(filepath))
    added = [o for o in b.data.objects if o not in before and o.type == "MESH"]
    b.ops.object.select_all(action="DESELECT")
    for o in added:
        o.select_set(True)
    b.context.view_layer.objects.active = added[0]
    if len(added) > 1:
        b.ops.object.join()
    obj = b.context.view_layer.objects.active
    b.ops.object.transform_apply(location=True, rotation=True, scale=True)
    corners = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    min_c = Vector((min(v.x for v in corners), min(v.y for v in corners), min(v.z for v in corners)))
    max_c = Vector((max(v.x for v in corners), max(v.y for v in corners), max(v.z for v in corners)))
    center = (min_c + max_c) * 0.5
    size = max((max_c - min_c).x, (max_c - min_c).y, (max_c - min_c).z) or 1.0
    obj.location -= center
    b.ops.object.transform_apply(location=True, rotation=False, scale=False)
    obj.scale = (target_size / size, target_size / size, target_size / size)
    b.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.name = f"LIB_{key}"
    smooth(obj)
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    lib_col.objects.link(obj)
    return obj


def preload_parts(filepath, key_prefix):
    before = set(b.data.objects)
    b.ops.import_scene.gltf(filepath=str(filepath))
    parts = {}
    for o in b.data.objects:
        if o not in before and o.type == "MESH":
            clean = o.name.split(".")[0]
            o.name = f"LIB_{key_prefix}_{clean}"
            smooth(o)
            for c in list(o.users_collection):
                c.objects.unlink(o)
            lib_col.objects.link(o)
            parts[clean] = o
    return parts


print("Preloading CC0 Poly Haven + AIWA 3D library...")
LIB_CROISSANT = preload_gltf(ph / "croissant/croissant_1k.gltf", "croissant", 2.15)
LIB_CAKE = preload_gltf(ph / "strawberry_chocolate_cake/strawberry_chocolate_cake_1k.gltf", "cake", 2.0)
LIB_CARROT = preload_gltf(ph / "carrot_cake/carrot_cake_1k.gltf", "carrot", 1.95)
LIB_LIME = preload_gltf(ph / "food_lime_01/food_lime_01_1k.gltf", "lime", 0.72)
LIB_LEMON = preload_gltf(ph / "lemon/lemon_1k.gltf", "lemon", 0.85)
LIB_POM = preload_gltf(ph / "food_pomegranate_01/food_pomegranate_01_1k.gltf", "pom", 0.88)
LIB_BOARD = preload_gltf(ph / "wooden_cutting_board/wooden_cutting_board_1k.gltf", "board", 2.5)
LIB_COOKIE = preload_gltf(src / "cookie.glb", "cookie", 1.9)
LIB_BEAN = preload_gltf(src / "bean.glb", "bean", 0.28)
LIB_CUP_PARTS = preload_parts(src / "cup.glb", "cup")

# Prebuild reusable cookie material with PBR maps (we swap tint color per cookie)
def make_cookie_mat(key, tint):
    m = b.data.materials.new(f"Ck_{key}")
    m.use_nodes = True
    n = m.node_tree.nodes
    links = m.node_tree.links
    p = n.get("Principled BSDF")
    set_input(p, "Subsurface Weight", 0.16)
    set_input(p, "Subsurface Scale", 0.03)
    def lt(k, nc=False):
        t = n.new("ShaderNodeTexImage")
        t.image = b.data.images.load(str(root / f"public/product/cookie-{k}.webp"))
        if nc:
            t.image.colorspace_settings.name = "Non-Color"
        return t
    col = lt("color")
    norm = lt("normal", True)
    rough = lt("rough", True)
    nm = n.new("ShaderNodeNormalMap")
    nm.inputs["Strength"].default_value = 1.15
    links.new(norm.outputs["Color"], nm.inputs["Color"])
    links.new(nm.outputs["Normal"], p.inputs["Normal"])
    links.new(rough.outputs["Color"], p.inputs["Roughness"])
    mx = n.new("ShaderNodeMix")
    mx.data_type = "RGBA"
    mx.blend_type = "MULTIPLY"
    mx.inputs["Factor"].default_value = 1.0
    mx.inputs["B"].default_value = (*tint, 1.0)
    links.new(col.outputs["Color"], mx.inputs["A"])
    links.new(mx.outputs["Result"], p.inputs["Base Color"])
    return m


# Shared materials
porcelain = make_mat("Porcelain", (0.99, 0.92, 0.80), rough=0.18, coat=0.75, coat_rough=0.06, sss=0.10)
dark_mug = make_mat("DarkMug", (0.04, 0.035, 0.03), rough=0.28, coat=0.45)
copper_mat = make_mat("Copper", (0.76, 0.36, 0.16), rough=0.22, metal=0.92)
matte_cream = make_mat("MatteCream", (0.96, 0.89, 0.76), rough=0.58)
kraft_mat = make_mat("Kraft", (0.48, 0.27, 0.12), rough=0.86)
lid_mat = make_mat("Lid", (0.022, 0.018, 0.015), rough=0.34)
thin_glass = make_mat("Glass", (1.0, 0.99, 0.97), rough=0.05, coat=1.0, coat_rough=0.02, trans=0.92, ior=1.04)
ice_mat = make_mat("Ice", (0.92, 0.96, 1.0), rough=0.07, coat=1.0, trans=0.88, ior=1.22)
drop_mat = make_mat("Drop", (0.98, 0.99, 1.0), rough=0.02, coat=1.0, trans=0.94, ior=1.08)
foam_mat = make_mat("Foam", (0.99, 0.95, 0.87), rough=0.50, sss=0.35)
dark_choc = make_mat("DarkChoc", (0.048, 0.014, 0.005), rough=0.22, coat=0.85)
white_choc = make_mat("WhiteChoc", (0.97, 0.90, 0.74), rough=0.28, coat=0.4, sss=0.22)
caramel_mat = make_mat("Caramel", (0.68, 0.28, 0.03), rough=0.18, coat=0.85)
mint_mat = make_mat("Mint", (0.048, 0.34, 0.025), rough=0.38, sss=0.22)
berry_mat = make_mat("Berry", (0.76, 0.04, 0.09), rough=0.24, coat=0.6, sss=0.28)
cherry_mat = make_mat("Cherry", (0.45, 0.012, 0.035), rough=0.12, coat=0.95)
hazelnut_mat = make_mat("Hazelnut", (0.34, 0.14, 0.045), rough=0.36, coat=0.25)
cinn_mat = make_mat("Cinnamon", (0.28, 0.10, 0.03), rough=0.78)
waffle_mat = make_mat("WaffleDough", (0.46, 0.19, 0.032), rough=0.54, sss=0.14)
yellow_brand = make_mat("AiwaYellow", (0.98, 0.66, 0.0), rough=0.36)
cheese_mat = make_mat("Cheese", (0.98, 0.68, 0.09), rough=0.32, coat=0.35)
turkey_mat = make_mat("Turkey", (0.78, 0.36, 0.34), rough=0.46, sss=0.2)
bread_mat = make_mat("Bread", (0.58, 0.28, 0.085), rough=0.68, sss=0.10)
lettuce_mat = make_mat("Lettuce", (0.09, 0.44, 0.05), rough=0.48, sss=0.22)
chicken_mat = make_mat("Chicken", (0.64, 0.40, 0.22), rough=0.58, sss=0.12)
bean_mat = make_mat("Bean", (0.14, 0.055, 0.022), rough=0.42, coat=0.25)
straw_dark = make_mat("StrawDark", (0.04, 0.028, 0.02), rough=0.25)

# Reusable AIWA logo decal material
mark_mat = b.data.materials.new("AiwaMark")
mark_mat.use_nodes = True
mn, ml = mark_mat.node_tree.nodes, mark_mat.node_tree.links
mp = mn.get("Principled BSDF")
m_tex = mn.new("ShaderNodeTexImage")
m_tex.image = b.data.images.load(str(root / "public/product/mark.png"))
m_tex.extension = "CLIP"
ml.new(m_tex.outputs["Color"], mp.inputs["Base Color"])
ml.new(m_tex.outputs["Alpha"], mp.inputs["Alpha"])
set_input(mp, "Roughness", 0.55)

# Sculpted chunk mesh cache for cookies
def make_chunk_mesh():
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    rng = random.Random(7)
    for v in bm.verts:
        v.co.x *= rng.uniform(0.82, 1.2)
        v.co.y *= rng.uniform(0.72, 1.1)
        v.co.z *= rng.uniform(0.65, 1.0)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.15, segments=2, affect="EDGES", clamp_overlap=True)
    me = b.data.meshes.new("ChunkCache")
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    return me

CHUNK_MESH = make_chunk_mesh()


def clone_lib(lib_obj, loc=(0, 0, 0), rot=(0, 0, 0), sc=1.0, mat=None):
    c = lib_obj.copy()
    c.data = lib_obj.data.copy() if mat is not None else lib_obj.data
    c.location = loc
    c.rotation_euler = rot
    c.scale = (sc, sc, sc) if isinstance(sc, (int, float)) else sc
    item_col.objects.link(c)
    if mat is not None:
        use_mat(c, mat)
    return c


def ball(loc, scale, m, seg=28, ring=16):
    b.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, location=loc)
    o = link_to_item(use_mat(b.context.object, m))
    o.scale = scale
    return smooth(o)


def cyl(z, r, h, m, top=None, xy=(0, 0)):
    b.ops.mesh.primitive_cone_add(
        vertices=64, radius1=r, radius2=top if top is not None else r, depth=h, location=(xy[0], xy[1], z)
    )
    o = link_to_item(use_mat(b.context.object, m))
    return smooth(o)


def ring(loc, r, t, m):
    b.ops.mesh.primitive_torus_add(
        major_radius=r, minor_radius=t, major_segments=64, minor_segments=18, location=loc
    )
    return smooth(link_to_item(use_mat(b.context.object, m)))


def lathe(profile, m, n=64):
    bm = bmesh.new()
    verts = [bm.verts.new((r * sin(i * math.tau / n), -r * cos(i * math.tau / n), z)) for r, z in profile for i in range(n)]
    for j in range(len(profile) - 1):
        for i in range(n):
            ni = (i + 1) % n
            bm.faces.new((verts[j * n + i], verts[j * n + ni], verts[(j + 1) * n + ni], verts[(j + 1) * n + i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = b.data.meshes.new("Lathe")
    bm.to_mesh(me)
    bm.free()
    o = b.data.objects.new("Lathe", me)
    item_col.objects.link(o)
    use_mat(o, m)
    return smooth(o)


def clear_item():
    for o in list(item_col.objects):
        b.data.objects.remove(o, do_unlink=True)


def add_aiwa_cup(loc=(0, 0, 0), rot=(0.15, 0, 0.08), sc=0.82, body_mat=None, sleeve_mat=None):
    root_e = b.data.objects.new("CupRoot", None)
    item_col.objects.link(root_e)
    root_e.location = loc
    root_e.rotation_euler = rot
    root_e.scale = (sc, sc, sc)
    for k, src_o in LIB_CUP_PARTS.items():
        if k == "Lid":
            mm = lid_mat
        elif k == "Sleeve":
            mm = sleeve_mat or kraft_mat
        else:
            mm = body_mat or matte_cream
        c = clone_lib(src_o, mat=mm)
        c.parent = root_e
    # Curved logo decal outside sleeve
    bm = bmesh.new()
    arc, z0, z1, r0, r1, segs = 1.364, -0.555, 0.505, 0.818, 0.930, 32
    uv = bm.loops.layers.uv.new("UVMap")
    grid = [[(bm.verts.new((r * sin(-arc / 2 + ci / segs * arc), -r * cos(-arc / 2 + ci / segs * arc), z)), ci / segs, ri) for ci in range(segs + 1)] for ri, (z, r) in enumerate([(z0, r0), (z1, r1)])]
    for ci in range(segs):
        v00, u00, w00 = grid[0][ci]
        v10, u10, w10 = grid[0][ci + 1]
        v11, u11, w11 = grid[1][ci + 1]
        v01, u01, w01 = grid[1][ci]
        f = bm.faces.new((v00, v10, v11, v01))
        for loop, uvp in zip(f.loops, [(u00, w00), (u10, w10), (u11, w11), (u01, w01)]):
            loop[uv].uv = uvp
    me = b.data.meshes.new("Mark")
    bm.to_mesh(me)
    bm.free()
    mo = b.data.objects.new("Mark", me)
    item_col.objects.link(mo)
    use_mat(mo, mark_mat)
    smooth(mo)
    mo.parent = root_e
    return root_e


def add_hot_mug(liq_color, mug_mat=porcelain, foam_top=False, rosetta=False, whip=False, drizzle=None, saucer=True, scale=1.0, beans=0, extra_prop=None):
    root_e = b.data.objects.new("MugRoot", None)
    item_col.objects.link(root_e)
    root_e.scale = (scale, scale, scale)
    objs = []
    if saucer:
        objs.append(lathe([(0, -0.78), (0.85, -0.78), (1.35, -0.60), (1.42, -0.54), (1.36, -0.50), (0.82, -0.68), (0, -0.68)], mug_mat))
    objs.append(ball((0, 0, -0.26), (0.98, 0.98, 0.48), mug_mat))
    objs.append(cyl(0.02, 0.98, 0.52, mug_mat))
    objs.append(ring((0, 0, 0.27), 0.94, 0.05, mug_mat))
    h = ring((1.05, 0, -0.10), 0.30, 0.072, mug_mat)
    h.rotation_euler.x = pi / 2
    objs.append(h)
    liq = make_mat(f"Liq_{liq_color}", liq_color, rough=0.18, coat=0.55)
    objs.append(cyl(0.278, 0.90, 0.024, liq))
    if foam_top:
        objs.append(ball((0, 0, 0.305), (0.86, 0.86, 0.13), foam_mat))
    if rosetta:
        for i in range(5):
            for sg in (-1, 1):
                p = ball((sg * (0.22 - 0.03 * i), 0.26 - 0.12 * i, 0.298), (0.32 - 0.05 * i, 0.11, 0.012), foam_mat)
                p.rotation_euler.z = sg * 0.42
                objs.append(p)
        objs.append(ball((0, 0, 0.302), (0.022, 0.48, 0.012), foam_mat))
    if whip:
        for k in range(4):
            rad = 0.60 * (1.0 - 0.65 * k / 3.0)
            objs.append(ring((0, 0, 0.33 + k * 0.14), max(rad, 0.14), 0.13, foam_mat))
        objs.append(ball((0, 0, 0.90), (0.14, 0.14, 0.22), foam_mat))
    if drizzle:
        for j in range(4):
            b.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.025, depth=1.18, location=(0, -0.32 + j * 0.22, 0.44 if foam_top else 0.308))
            d = smooth(link_to_item(use_mat(b.context.object, drizzle)))
            d.rotation_euler = (pi / 2, 0, 0.5 + pi / 2)
            objs.append(d)
    if extra_prop == "marshmallow":
        for i in range(5):
            a = i * 1.25
            b.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.14, depth=0.16, location=(0.34 * cos(a), 0.34 * sin(a), 0.34))
            objs.append(smooth(link_to_item(use_mat(b.context.object, foam_mat))))
    elif extra_prop == "hazelnuts":
        for pos in [(-0.88, -0.68, -0.58), (-0.56, -0.82, -0.58), (0.92, -0.65, -0.58)]:
            objs.append(ball(pos, (0.14, 0.13, 0.12), hazelnut_mat))
    elif extra_prop == "cinnamon":
        st = cyl(0.45, 0.055, 1.05, cinn_mat, xy=(0.30, 0.0))
        st.rotation_euler = (0.1, 0.48, 0.2)
        objs.append(st)
    for i in range(beans):
        a = i * 1.9 + 0.3
        objs.append(clone_lib(LIB_BEAN, loc=(0.95 * cos(a), -0.78 + 0.3 * sin(a), -0.58), rot=(1.2, 0.3, a), sc=0.85, mat=bean_mat))
    for o in objs:
        o.parent = root_e
    return root_e


def add_tall_glass_drink(layers, garnish="none", dome=False, whip=False, drizzle=None, bottle=False, cap_mat=dark_mug, label_mat=yellow_brand):
    if bottle:
        root_e = b.data.objects.new("BotRoot", None)
        item_col.objects.link(root_e)
        bt = lathe([(0, -1.40), (0.54, -1.40), (0.60, -1.32), (0.60, 0.16), (0.55, 0.44), (0.40, 0.78), (0.24, 1.08), (0.22, 1.40), (0.25, 1.44), (0, 1.44)], thin_glass)
        liq = cyl(-0.22, 0.54, 1.88, make_mat(f"BL_{layers[0]}", layers[0], rough=0.05, trans=0.84, ior=1.05), top=0.52)
        lbl = cyl(-0.46, 0.608, 0.72, label_mat)
        cap = cyl(1.48, 0.245, 0.22, cap_mat)
        for o in (bt, liq, lbl, cap):
            o.parent = root_e
        for i in range(36):
            a = i * 2.3999
            z = -1.2 + (i / 36.0) * 1.5
            ball((0.608 * sin(a), 0.608 * cos(a), z), (0.02, 0.02, 0.026), drop_mat, seg=8, ring=6).parent = root_e
        root_e.rotation_euler.y = -0.10
        return root_e

    g = lathe([(0, -1.26), (0.58, -1.26), (0.64, -1.20), (0.87, 1.12), (0.90, 1.18), (0.84, 1.18), (0.82, 1.12), (0.60, -1.16), (0, -1.16)], thin_glass)
    h_tot = 2.15 / len(layers)
    for i, col in enumerate(layers):
        z0 = -1.12 + i * h_tot + h_tot * 0.5
        r1 = 0.60 + (i / len(layers)) * 0.20
        r2 = 0.60 + ((i + 1) / len(layers)) * 0.20
        cyl(z0, r1, h_tot + 0.02, make_mat(f"GL_{col}", col, rough=0.14, coat=0.65, sss=0.28), top=r2)
    if whip:
        for k in range(5):
            rad = 0.64 * (1.0 - 0.68 * k / 4.0)
            ring((0, 0, 0.96 + k * 0.16), max(rad, 0.12), 0.14, foam_mat)
        ball((0, 0, 1.66), (0.14, 0.14, 0.22), foam_mat)
    else:
        for i in range(6):
            b.ops.mesh.primitive_cube_add(size=0.38, location=(0.42 * cos(i * 2.1), 0.42 * sin(i * 2.1), 0.95 + 0.05 * sin(i * 2.5)))
            ic = smooth(link_to_item(use_mat(b.context.object, ice_mat)))
            ic.rotation_euler = (i * 0.3, i * 0.7, i * 0.4)
            bv = ic.modifiers.new("Bv", "BEVEL")
            bv.width = 0.075
            bv.segments = 2
    if dome:
        ring((0, 0, 1.06), 0.87, 0.05, thin_glass)
    if drizzle:
        ring((0, 0, -0.08), 0.70, 0.055, drizzle)
    st = cyl(1.38, 0.052, 1.15, straw_dark, xy=(0.38, 0))
    st.rotation_euler.y = 0.24
    # Garnish props using real Poly Haven fruits!
    if garnish == "lime":
        clone_lib(LIB_LIME, loc=(-0.72, -0.1, 1.24), rot=(0.4, 0.5, 0.2), sc=0.88)
        for i in range(3):
            ball((-0.18 + i * 0.12, -0.12, 1.26), (0.14, 0.04, 0.32), mint_mat).rotation_euler = (0.15, i * 0.5 - 0.6, 0.2)
    elif garnish == "lemon":
        clone_lib(LIB_LEMON, loc=(-0.72, -0.12, 1.24), rot=(0.3, 0.6, 0.1), sc=0.88)
    elif garnish == "pom":
        clone_lib(LIB_POM, loc=(-0.76, -0.15, 1.20), rot=(0.2, 0.4, 0.5), sc=0.92)
    elif garnish == "mint":
        for i in range(4):
            ball((-0.26 + i * 0.12, -0.15, 1.28), (0.15, 0.045, 0.36), mint_mat).rotation_euler = (0.15, i * 0.5 - 0.8, 0.2)
    elif garnish == "cherry":
        for pos in [(-0.22, -0.2, 1.26), (0.04, -0.16, 1.32)]:
            ball(pos, (0.18, 0.18, 0.17), cherry_mat)
    elif garnish == "berry":
        for pos in [(-0.28, -0.18, 1.25), (0.0, -0.22, 1.28), (0.22, -0.12, 1.22)]:
            ball(pos, (0.15, 0.15, 0.20), berry_mat)
    elif garnish == "mango":
        for pos in [(-0.28, -0.12, 1.22), (0.02, -0.18, 1.26)]:
            b.ops.mesh.primitive_cube_add(size=0.28, location=pos)
            smooth(link_to_item(use_mat(b.context.object, make_mat("MChunk", (1.0, 0.55, 0.02), rough=0.25))))
    elif garnish == "passion":
        for i in range(10):
            ball((0.28 * cos(i * 1.1), 0.28 * sin(i * 1.1), 1.12), (0.045, 0.045, 0.03), dark_mug)
    elif garnish == "orange":
        w = cyl(1.22, 0.42, 0.10, make_mat("OrRind", (1.0, 0.38, 0.01), rough=0.35), xy=(-0.74, -0.1))
        w.rotation_euler = (pi / 2, 0.25, -0.3)
    elif garnish == "guava":
        w = cyl(1.20, 0.36, 0.10, make_mat("GuavaOut", (0.72, 0.85, 0.34), rough=0.35), xy=(-0.72, -0.1))
        w.rotation_euler = (pi / 2, 0.25, -0.3)
    elif garnish == "pineapple":
        b.ops.mesh.primitive_cone_add(vertices=3, radius1=0.42, depth=0.14, location=(-0.72, -0.1, 1.28))
        pw = smooth(link_to_item(use_mat(b.context.object, make_mat("PineW", (1.0, 0.78, 0.08), rough=0.32))))
        pw.rotation_euler = (pi / 2, 0.4, -0.2)
    for i in range(32):
        a = i * 2.3999
        z = -1.0 + (i / 32.0) * 1.9
        r = 0.65 + ((z + 1.2) / 2.32) * 0.22
        ball((r * sin(a), r * cos(a), z), (0.018, 0.018, 0.025), drop_mat, seg=8, ring=6)
    return g


def add_cookie(key, tint, chip_mat, extra=None, loc=(0, 0, 0), rot=(0.22, 0.08, -0.28), sc=1.0):
    root_e = b.data.objects.new(f"Cookie_{key}", None)
    item_col.objects.link(root_e)
    root_e.location = loc
    root_e.rotation_euler = rot
    root_e.scale = (sc, sc, sc)
    ck = clone_lib(LIB_COOKIE, mat=make_cookie_mat(key, tint))
    ck.parent = root_e
    rng = random.Random(hash(key) & 0xFFFF)
    for i in range(16):
        a = i * 2.3999
        r = 0.78 * ((i + 0.6) / 16) ** 0.52
        ch = b.data.objects.new(f"C_{i}", CHUNK_MESH)
        item_col.objects.link(ch)
        ch.parent = root_e
        ch.location = (r * cos(a), r * sin(a), 0.082)
        ch.scale = (rng.uniform(0.10, 0.18), rng.uniform(0.09, 0.16), rng.uniform(0.07, 0.11))
        ch.rotation_euler = (rng.uniform(-0.3, 0.3), rng.uniform(-0.3, 0.3), a)
        use_mat(ch, chip_mat)
    if extra == "nutella":
        sw = ball((0, 0, 0.11), (0.48, 0.48, 0.08), dark_choc)
        sw.parent = root_e
        for p in [(-0.28, -0.18, 0.14), (0.28, 0.22, 0.14)]:
            ball(p, (0.12, 0.11, 0.10), hazelnut_mat).parent = root_e
    elif extra == "lotus":
        b.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.15))
        bs = smooth(link_to_item(use_mat(b.context.object, caramel_mat)))
        bs.scale = (0.76, 0.46, 0.09)
        bs.rotation_euler.z = 0.3
        bs.parent = root_e
    elif extra == "walnut":
        for p in [(-0.32, 0.18, 0.12), (0.28, -0.22, 0.12), (0.04, 0.34, 0.12)]:
            ball(p, (0.18, 0.13, 0.09), hazelnut_mat).parent = root_e
    return root_e


def add_waffle(ribbons, scoop_mat=foam_mat, quadrants=False):
    bm = bmesh.new()
    nx, ny, size = 24, 24, 1.92
    vt, vb = [], []
    for iy in range(ny + 1):
        rt, rb = [], []
        for ix in range(nx + 1):
            u, v = ix / nx, iy / ny
            gx, gy = sin(u * 4 * pi) ** 2, sin(v * 4 * pi) ** 2
            border = 1.0 if (u < 0.06 or u > 0.94 or v < 0.06 or v > 0.94) else 0.0
            pocket = 0.0 if border else (gx * gy)
            rt.append(bm.verts.new(((u - 0.5) * size, (v - 0.5) * size, 0.17 - 0.18 * pocket)))
            rb.append(bm.verts.new(((u - 0.5) * size, (v - 0.5) * size, -0.15)))
        vt.append(rt)
        vb.append(rb)
    for iy in range(ny):
        for ix in range(nx):
            bm.faces.new((vt[iy][ix], vt[iy][ix + 1], vt[iy + 1][ix + 1], vt[iy + 1][ix]))
            bm.faces.new((vb[iy][ix], vb[iy + 1][ix], vb[iy + 1][ix + 1], vb[iy][ix + 1]))
    for ix in range(nx):
        bm.faces.new((vt[0][ix], vb[0][ix], vb[0][ix + 1], vt[0][ix + 1]))
        bm.faces.new((vt[ny][ix + 1], vb[ny][ix + 1], vb[ny][ix], vt[ny][ix]))
    for iy in range(ny):
        bm.faces.new((vt[iy + 1][0], vb[iy + 1][0], vb[iy][0], vt[iy][0]))
        bm.faces.new((vt[iy][nx], vb[iy][nx], vb[iy + 1][nx], vt[iy + 1][nx]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = b.data.meshes.new("Waf")
    bm.to_mesh(me)
    bm.free()
    w = b.data.objects.new("Waf", me)
    item_col.objects.link(w)
    use_mat(w, waffle_mat)
    smooth(w)
    piv = b.data.objects.new("WafRoot", None)
    item_col.objects.link(piv)
    w.parent = piv
    if quadrants:
        q_mats = [dark_choc, white_choc, caramel_mat, berry_mat]
        for qi, (qx, qy) in enumerate([(-0.44, -0.44), (0.44, -0.44), (-0.44, 0.44), (0.44, 0.44)]):
            b.ops.mesh.primitive_cube_add(size=1.0, location=(qx, qy, 0.16))
            q = smooth(link_to_item(use_mat(b.context.object, q_mats[qi])))
            q.scale = (0.76, 0.76, 0.05)
            q.parent = piv
    else:
        for j, m_d in enumerate(ribbons):
            off = -0.52 + j * (1.04 / max(1, len(ribbons) - 1))
            b.ops.mesh.primitive_cylinder_add(vertices=18, radius=0.04, depth=1.62, location=(off * 0.4, off * 0.35, 0.175))
            rb = smooth(link_to_item(use_mat(b.context.object, m_d)))
            rb.rotation_euler = (pi / 2, 0, 0.72)
            rb.parent = piv
    ball((-0.26, 0.22, 0.34), (0.32, 0.32, 0.26), scoop_mat).parent = piv
    piv.rotation_euler = (-0.18, 0, 0.26)


def add_sandwich(mode="grilled"):
    clone_lib(LIB_BOARD, loc=(0, 0, -0.44), rot=(0, 0, 0.08), sc=1.05)
    def loaf(z, h, sx=1.82, sy=1.18):
        b.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, z))
        o = smooth(link_to_item(use_mat(b.context.object, bread_mat)))
        o.scale = (sx, sy, h)
        bv = o.modifiers.new("Bv", "BEVEL")
        bv.width = 0.11
        bv.segments = 3
        return o
    if mode == "cheese":
        loaf(-0.18, 0.20, 1.72, 1.16)
        b.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.04, 0.0))
        smooth(link_to_item(use_mat(b.context.object, cheese_mat))).scale = (1.84, 1.24, 0.12)
        loaf(0.18, 0.20, 1.72, 1.16)
    elif mode == "turkey":
        loaf(-0.26, 0.18)
        b.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.03, -0.11))
        smooth(link_to_item(use_mat(b.context.object, turkey_mat))).scale = (1.86, 1.20, 0.10)
        b.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.05, 0.01))
        smooth(link_to_item(use_mat(b.context.object, cheese_mat))).scale = (1.90, 1.24, 0.08)
        for i in range(5):
            ball((-0.68 + i * 0.34, -0.56, 0.08), (0.24, 0.15, 0.045), lettuce_mat)
        loaf(0.22, 0.20)
    else:
        loaf(-0.22, 0.22)
        b.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.02, -0.04))
        smooth(link_to_item(use_mat(b.context.object, chicken_mat))).scale = (1.78, 1.16, 0.14)
        b.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.04, 0.06))
        smooth(link_to_item(use_mat(b.context.object, cheese_mat))).scale = (1.86, 1.22, 0.07)
        for i in range(5):
            ball((-0.68 + i * 0.34, -0.56, 0.01), (0.24, 0.14, 0.045), lettuce_mat)
        loaf(0.22, 0.22)
        for i in range(4):
            b.ops.mesh.primitive_cube_add(size=1.0, location=(-0.54 + i * 0.36, 0, 0.345))
            gm = smooth(link_to_item(use_mat(b.context.object, dark_choc)))
            gm.scale = (0.08, 1.02, 0.02)
            gm.rotation_euler.z = 0.38


def add_croafel(flavored=False):
    cr = clone_lib(LIB_CROISSANT, loc=(0, 0, -0.05), rot=(0.06, 0, 0.20), sc=(1.02, 1.02, 0.56))
    plate = lathe([(0, -0.40), (1.05, -0.40), (1.42, -0.28), (1.46, -0.24), (1.02, -0.34), (0, -0.34)], porcelain)
    ball((0, 0, 0.24), (0.46, 0.36, 0.06), caramel_mat)
    if flavored:
        ball((-0.24, 0.04, 0.30), (0.34, 0.28, 0.06), berry_mat)
        ball((0.26, -0.04, 0.30), (0.30, 0.24, 0.06), dark_choc)
        ball((0.0, 0.02, 0.48), (0.28, 0.26, 0.22), foam_mat)
    else:
        ball((0.0, 0.0, 0.42), (0.24, 0.24, 0.18), foam_mat)
    return cr, plate


# ============================================================
# 64 UNIQUE RECIPES (aiwa-001 through aiwa-064)
# ============================================================
def render_recipe(pid):
    out_file = out / f"{pid}.webp"
    if ONLY is not None and pid not in ONLY:
        return
    if SKIP_EXISTING and out_file.exists() and out_file.stat().st_size > 1000:
        print(f"SKIP {pid}")
        return

    clear_item()
    ortho = 3.25
    cloc = (0.15, -6.8, 3.85)

    # Hot Coffee (001–018)
    if pid == "aiwa-001": add_hot_mug((0.12, 0.03, 0.008), dark_mug, scale=0.80, beans=3)
    elif pid == "aiwa-002": add_hot_mug((0.14, 0.04, 0.01), porcelain, foam_top=True, scale=0.82, drizzle=caramel_mat, beans=2)
    elif pid == "aiwa-003": add_tall_glass_drink([(0.95, 0.80, 0.56), (0.32, 0.12, 0.04)], garnish="none") ; ortho = 3.7
    elif pid == "aiwa-004": add_hot_mug((0.22, 0.08, 0.025), porcelain, whip=False, drizzle=dark_choc, extra_prop="hazelnuts")
    elif pid == "aiwa-005": add_hot_mug((0.04, 0.015, 0.006), dark_mug, saucer=False, beans=2)
    elif pid == "aiwa-006": add_hot_mug((0.36, 0.14, 0.035), porcelain, foam_top=True, drizzle=dark_choc)
    elif pid == "aiwa-007": add_hot_mug((0.58, 0.30, 0.11), matte_cream, rosetta=True)
    elif pid == "aiwa-008": add_hot_mug((0.38, 0.12, 0.028), porcelain, rosetta=True)
    elif pid == "aiwa-009": add_hot_mug((0.20, 0.06, 0.018), dark_mug, whip=True, drizzle=dark_choc)
    elif pid == "aiwa-010": add_hot_mug((0.24, 0.075, 0.022), matte_cream, extra_prop="marshmallow")
    elif pid == "aiwa-011": add_tall_glass_drink([(0.98, 0.86, 0.64), (0.48, 0.20, 0.06), (0.85, 0.48, 0.12)], drizzle=caramel_mat) ; ortho = 3.85
    elif pid == "aiwa-012": add_tall_glass_drink([(0.96, 0.78, 0.54), (0.52, 0.23, 0.08), (0.14, 0.038, 0.008)], drizzle=caramel_mat) ; ortho = 3.85
    elif pid == "aiwa-013":
        add_hot_mug((0.10, 0.03, 0.008), copper_mat, scale=0.72, beans=2)
        cyl(0.05, 0.42, 1.05, copper_mat, top=0.34, xy=(-1.12, 0.0))
        b.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.045, depth=0.82, location=(-1.54, 0, 0.34))
        smooth(link_to_item(use_mat(b.context.object, dark_mug))).rotation_euler.y = -0.95
        ortho = 4.35
    elif pid == "aiwa-014":
        add_hot_mug((0.08, 0.025, 0.006), copper_mat, scale=0.88, beans=4)
        cyl(0.05, 0.46, 1.15, copper_mat, top=0.36, xy=(-1.22, 0.0))
        ortho = 3.9
    elif pid == "aiwa-015": add_hot_mug((0.46, 0.24, 0.085), matte_cream, foam_top=True, beans=1)
    elif pid == "aiwa-016": add_aiwa_cup(sc=0.88) ; clone_lib(LIB_BEAN, loc=(-1.25, -0.3, -0.85), sc=0.85, mat=bean_mat) ; ball((1.15, -0.4, -0.85), (0.16, 0.14, 0.13), hazelnut_mat) ; ortho = 3.55
    elif pid == "aiwa-017": add_hot_mug((0.28, 0.42, 0.05), thin_glass, saucer=True) ; ball((-0.18, -0.1, 0.30), (0.24, 0.09, 0.03), mint_mat)
    elif pid == "aiwa-018": add_hot_mug((0.72, 0.46, 0.22), matte_cream, extra_prop="cinnamon")

    # Herbs (019–021)
    elif pid == "aiwa-019": add_hot_mug((0.74, 0.38, 0.04), thin_glass, extra_prop="cinnamon") ; ball((-0.2, -0.1, 0.30), (0.18, 0.08, 0.03), mint_mat)
    elif pid == "aiwa-020": add_hot_mug((0.36, 0.44, 0.06), thin_glass, extra_prop="cinnamon") ; clone_lib(LIB_LEMON, loc=(0.95, -0.62, -0.52), sc=0.68)
    elif pid == "aiwa-021": add_hot_mug((0.58, 0.10, 0.025), thin_glass, extra_prop="cinnamon")

    # AIWA Fresh (022–029)
    elif pid == "aiwa-022": add_tall_glass_drink([(1.0, 0.46, 0.01), (1.0, 0.64, 0.02), (0.98, 0.36, 0.01)], garnish="mango") ; ortho = 3.9
    elif pid == "aiwa-023": add_tall_glass_drink([(1.0, 0.30, 0.006), (1.0, 0.48, 0.012)], garnish="orange") ; ortho = 3.9
    elif pid == "aiwa-024": add_tall_glass_drink([(0.88, 0.90, 0.68), (0.80, 0.85, 0.56)], garnish="guava") ; ortho = 3.9
    elif pid == "aiwa-025": add_tall_glass_drink([(0.72, 0.03, 0.07), (0.94, 0.12, 0.18)], garnish="berry") ; ortho = 3.9
    elif pid == "aiwa-026": add_tall_glass_drink([(0.98, 0.95, 0.82), (0.98, 0.80, 0.24)], garnish="pineapple") ; ortho = 3.9
    elif pid == "aiwa-027": add_tall_glass_drink([(0.95, 0.14, 0.24), (0.98, 0.84, 0.18)], garnish="lemon") ; ortho = 3.9
    elif pid == "aiwa-028": add_tall_glass_drink([(0.96, 0.88, 0.22), (0.99, 0.95, 0.52)], garnish="lemon") ; ortho = 3.9
    elif pid == "aiwa-029": add_tall_glass_drink([(0.48, 0.82, 0.14), (0.88, 0.92, 0.28)], garnish="lime") ; ortho = 3.9

    # Mojito (030–033)
    elif pid == "aiwa-030": add_tall_glass_drink([(0.04, 0.46, 0.12), (0.28, 0.78, 0.22)], garnish="lime") ; ortho = 3.95
    elif pid == "aiwa-031": add_tall_glass_drink([(0.45, 0.01, 0.04), (0.86, 0.06, 0.16)], garnish="pom") ; ortho = 3.95
    elif pid == "aiwa-032": add_tall_glass_drink([(0.96, 0.42, 0.01), (1.0, 0.76, 0.04)], garnish="passion") ; ortho = 3.95
    elif pid == "aiwa-033": add_tall_glass_drink([(0.38, 0.01, 0.03), (0.76, 0.03, 0.09)], garnish="cherry") ; ortho = 3.95

    # Other Cold Drinks (034–039)
    elif pid == "aiwa-034": add_tall_glass_drink([(0.44, 0.08, 0.52), (0.82, 0.22, 0.46)], garnish="berry", dome=True) ; ortho = 4.0
    elif pid == "aiwa-035": add_tall_glass_drink([(0.96, 0.48, 0.56), (0.99, 0.72, 0.76)], whip=True, garnish="cherry") ; ortho = 4.15
    elif pid == "aiwa-036": add_tall_glass_drink([(0.72, 0.44, 0.22), (0.36, 0.16, 0.06)], whip=True, dome=True, drizzle=dark_choc) ; ortho = 4.15
    elif pid == "aiwa-037": add_tall_glass_drink([(0.88, 0.56, 0.18), (0.48, 0.72, 0.34)], whip=True, dome=True, drizzle=caramel_mat) ; ortho = 4.15
    elif pid == "aiwa-038": add_tall_glass_drink([(0.74, 0.92, 1.0)], bottle=True, cap_mat=make_mat("BlueCap", (0.04, 0.32, 0.78), rough=0.25), label_mat=make_mat("WaterLbl", (0.08, 0.52, 0.92), rough=0.35)) ; ortho = 3.85
    elif pid == "aiwa-039": add_tall_glass_drink([(0.24, 0.09, 0.02)], bottle=True, cap_mat=dark_mug, label_mat=yellow_brand) ; ortho = 3.85

    # Cookies & Desserts (040–044)
    elif pid == "aiwa-040": add_cookie("040", (0.20, 0.12, 0.09), dark_choc) ; ortho = 2.45
    elif pid == "aiwa-041": add_cookie("041", (1.18, 0.05, 0.09), white_choc) ; ortho = 2.45
    elif pid == "aiwa-042": add_cookie("042", (1.12, 0.78, 0.48), dark_choc, extra="nutella") ; ortho = 2.45
    elif pid == "aiwa-043": add_cookie("043", (1.28, 0.74, 0.28), caramel_mat, extra="lotus") ; ortho = 2.45
    elif pid == "aiwa-044": add_cookie("044", (1.36, 1.08, 0.72), dark_choc, extra="walnut") ; ortho = 2.45

    # Waffle (045–048)
    elif pid == "aiwa-045": add_waffle([caramel_mat, caramel_mat, caramel_mat, caramel_mat])
    elif pid == "aiwa-046": add_waffle([dark_choc, dark_choc, dark_choc, dark_choc])
    elif pid == "aiwa-047": add_waffle([dark_choc, caramel_mat, dark_choc, caramel_mat], scoop_mat=hazelnut_mat)
    elif pid == "aiwa-048": add_waffle([], quadrants=True)

    # Extras (049–051) — real Poly Haven scanned cakes!
    elif pid == "aiwa-049": clone_lib(LIB_CAKE, rot=(0.08, 0, -0.35), sc=1.08) ; ortho = 2.85
    elif pid == "aiwa-050": clone_lib(LIB_CARROT, rot=(0.08, 0, 0.45), sc=1.08) ; ortho = 2.85
    elif pid == "aiwa-051":
        lathe([(0, -0.60), (0.65, -0.60), (1.05, -0.10), (1.10, 0.05), (1.02, 0.05), (0.60, -0.48), (0, -0.48)], porcelain)
        ball((-0.34, 0.08, 0.14), (0.42, 0.40, 0.36), foam_mat)
        ball((0.36, 0.06, 0.14), (0.42, 0.40, 0.36), dark_choc)
        ball((0.02, -0.18, 0.44), (0.40, 0.38, 0.34), berry_mat)
        ortho = 3.0

    # Light Bites (052–057) — real Poly Haven croissant & wooden board!
    elif pid == "aiwa-052": clone_lib(LIB_CROISSANT, rot=(0.12, 0, 0.28), sc=1.05) ; ortho = 2.75
    elif pid == "aiwa-053":
        clone_lib(LIB_CROISSANT, rot=(0.12, 0, 0.18), sc=1.05)
        b.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.02, 0.18))
        smooth(link_to_item(use_mat(b.context.object, cheese_mat))).scale = (1.1, 0.48, 0.08)
        ortho = 2.75
    elif pid == "aiwa-054":
        clone_lib(LIB_BOARD, loc=(0, 0, -0.34), rot=(0, 0, 0.06), sc=1.0)
        clone_lib(LIB_CROISSANT, loc=(0, 0, 0.04), rot=(0.08, 0, 0.18), sc=0.92)
        b.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.12, 0.12))
        smooth(link_to_item(use_mat(b.context.object, turkey_mat))).scale = (0.95, 0.42, 0.07)
        b.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.16, 0.19))
        smooth(link_to_item(use_mat(b.context.object, cheese_mat))).scale = (0.98, 0.44, 0.06)
        ortho = 3.25
    elif pid == "aiwa-055": add_sandwich("grilled") ; ortho = 3.35
    elif pid == "aiwa-056": add_sandwich("cheese") ; ortho = 3.35
    elif pid == "aiwa-057": add_sandwich("turkey") ; ortho = 3.35

    # Croafel (058–059)
    elif pid == "aiwa-058": add_croafel(False) ; ortho = 3.25
    elif pid == "aiwa-059": add_croafel(True) ; ortho = 3.25

    # AIWA Bundles (060–064) — matching cup + matching cookie!
    elif pid == "aiwa-060":
        add_aiwa_cup(loc=(-0.56, 0.0, 0.08), rot=(0.14, 0, 0.18), sc=0.72)
        add_cookie("b060", (0.20, 0.12, 0.09), dark_choc, loc=(0.68, -0.18, -0.32), rot=(0.24, -0.06, -0.22), sc=0.68)
        ortho = 3.65
    elif pid == "aiwa-061":
        add_aiwa_cup(loc=(-0.56, 0.0, 0.08), rot=(0.14, 0, 0.18), sc=0.72, sleeve_mat=hazelnut_mat)
        add_cookie("b061", (1.12, 0.78, 0.48), dark_choc, extra="nutella", loc=(0.68, -0.18, -0.32), rot=(0.24, -0.06, -0.22), sc=0.68)
        ortho = 3.65
    elif pid == "aiwa-062":
        add_aiwa_cup(loc=(-0.56, 0.0, 0.08), rot=(0.14, 0, 0.18), sc=0.72, body_mat=porcelain)
        add_cookie("b062", (1.18, 0.05, 0.09), white_choc, loc=(0.68, -0.18, -0.32), rot=(0.24, -0.06, -0.22), sc=0.68)
        ortho = 3.65
    elif pid == "aiwa-063":
        add_aiwa_cup(loc=(-0.56, 0.0, 0.08), rot=(0.14, 0, 0.18), sc=0.72, sleeve_mat=dark_mug)
        add_cookie("b063", (1.28, 0.74, 0.28), caramel_mat, extra="lotus", loc=(0.68, -0.18, -0.32), rot=(0.24, -0.06, -0.22), sc=0.68)
        ortho = 3.65
    elif pid == "aiwa-064":
        add_aiwa_cup(loc=(-0.56, 0.0, 0.08), rot=(0.14, 0, 0.18), sc=0.72, body_mat=dark_mug)
        add_cookie("b064", (1.36, 1.08, 0.72), dark_choc, extra="walnut", loc=(0.68, -0.18, -0.32), rot=(0.24, -0.06, -0.22), sc=0.68)
        ortho = 3.65

    cam.data.ortho_scale = ortho
    cam.location = Vector(cloc)
    cam.rotation_euler = (-cam.location).to_track_quat("-Z", "Y").to_euler()
    s.render.filepath = str(out_file)
    b.ops.render.render(write_still=True)
    print(f"DONE {pid}")


for i in range(1, 65):
    render_recipe(f"aiwa-{i:03d}")

print("MENU_64_UNIQUE_OK")
