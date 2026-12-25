import bpy as b
import bmesh
import math
import pathlib
import random
import sys
from math import sin, cos, pi
from mathutils import Vector

ONLY = None
for _arg in sys.argv:
    if _arg.startswith("--only="):
        ONLY = {x.strip() for x in _arg.split("=", 1)[1].split(",") if x.strip()}

root = pathlib.Path.cwd()
out = root / "public/showcase"
out.mkdir(exist_ok=True)
src = root / "assets/source"

b.ops.wm.read_factory_settings(use_empty=True)
s = b.context.scene

# --- Cycles render settings (upgraded: 32 samples, OIDN, 640x640, HDRI) ---
s.render.engine = "CYCLES"
s.cycles.device = "CPU"
s.cycles.samples = 32
s.cycles.use_denoising = True
s.cycles.use_adaptive_sampling = True
s.cycles.adaptive_threshold = 0.02
s.cycles.max_bounces = 6
s.cycles.transmission_bounces = 6
s.cycles.glossy_bounces = 4
s.cycles.diffuse_bounces = 3
s.cycles.transparent_max_bounces = 6
s.render.resolution_x = 640
s.render.resolution_y = 640
s.render.resolution_percentage = 100
s.render.film_transparent = True
s.render.image_settings.file_format = "WEBP"
s.render.image_settings.color_mode = "RGBA"
s.render.image_settings.quality = 90

# Color management (AgX if available, clean fallback)
try:
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    s.view_settings.view_transform = "Filmic"
s.view_settings.exposure = 0.1

# --- Studio HDRI World Environment ---
world = b.data.worlds.new("Studio HDRI")
s.world = world
world.use_nodes = True
wn = world.node_tree.nodes
wl = world.node_tree.links
wn.clear()
w_out = wn.new("ShaderNodeOutputWorld")
w_bg = wn.new("ShaderNodeBackground")
w_bg.inputs["Strength"].default_value = 0.72
w_env = wn.new("ShaderNodeTexEnvironment")
hdri_path = root / "downloaded-3d/studio-hdri/studio_small_09_4k.exr"
if not hdri_path.exists():
    hdri_path = root / "public/product/studio.hdr"
w_env.image = b.data.images.load(str(hdri_path))
w_map = wn.new("ShaderNodeMapping")
w_map.inputs["Rotation"].default_value = (0, 0, 0.7)
w_coord = wn.new("ShaderNodeTexCoord")
wl.new(w_coord.outputs["Generated"], w_map.inputs["Vector"])
wl.new(w_map.outputs["Vector"], w_env.inputs["Vector"])
wl.new(w_env.outputs["Color"], w_bg.inputs["Color"])
wl.new(w_bg.outputs["Background"], w_out.inputs["Surface"])

# --- Camera & Key/Fill/Rim Studio Lights ---
b.ops.object.camera_add(location=(0, -7, 4))
cam = b.context.object
cam.rotation_euler = (-cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.type = "ORTHO"
s.camera = cam

lights = []
for loc, power, size, color in [
    ((-3.6, -4.4, 5.2), 640, 4.2, (1.0, 0.96, 0.90)),  # Warm key
    ((3.8, 1.8, 3.2), 540, 3.2, (1.0, 0.88, 0.66)),    # Golden rim
    ((1.6, -4.8, 1.1), 115, 3.6, (0.95, 0.97, 1.0)),   # Soft cool fill
]:
    b.ops.object.light_add(type="AREA", location=loc)
    l = b.context.object
    l.rotation_euler = (-l.location).to_track_quat("-Z", "Y").to_euler()
    l.data.energy = power
    l.data.size = size
    l.data.color = color
    lights.append(l)


# --- Material & geometry helpers ---
def set_input(bsdf, name, val):
    if name in bsdf.inputs:
        bsdf.inputs[name].default_value = val


def make_mat(name, color, rough=0.42, coat=0.0, coat_rough=0.1, sss=0.0, trans=0.0, ior=1.45):
    m = b.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    set_input(p, "Base Color", (*color, 1))
    set_input(p, "Roughness", rough)
    set_input(p, "Coat Weight", coat)
    set_input(p, "Coat Roughness", coat_rough)
    set_input(p, "Subsurface Weight", sss)
    if sss > 0:
        set_input(p, "Subsurface Scale", 0.04)
    set_input(p, "Transmission Weight", trans)
    set_input(p, "IOR", ior)
    return m


def use_mat(o, m):
    o.data.materials.clear()
    o.data.materials.append(m)
    return o


def smooth(o):
    for poly in o.data.polygons:
        poly.use_smooth = True
    return o


def ball(loc, scale, m, seg=44, ring=24):
    b.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, location=loc)
    o = use_mat(b.context.object, m)
    o.scale = scale
    return smooth(o)


def cyl(z, r, h, m, top=None):
    b.ops.mesh.primitive_cone_add(
        vertices=96, radius1=r, radius2=top if top is not None else r, depth=h, location=(0, 0, z)
    )
    o = use_mat(b.context.object, m)
    mod = o.modifiers.new("SoftEdges", "BEVEL")
    mod.width = 0.024
    mod.segments = 3
    return smooth(o)


def ring(loc, r, t, m):
    b.ops.mesh.primitive_torus_add(
        major_radius=r, minor_radius=t, major_segments=96, minor_segments=28, location=loc
    )
    o = use_mat(b.context.object, m)
    return smooth(o)


def hide_current(tag):
    for o in list(s.objects):
        if o.type == "MESH" and not o.hide_render:
            o.hide_render = True
            o.name = f"{tag}_{o.name}"


def render(name, ortho_size, cam_loc=(0, -7, 4), bg_strength=0.72):
    if ONLY is not None and name not in ONLY:
        hide_current(name)
        print(f"RENDER_SKIP {name}")
        return
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = ortho_size
    cam.location = Vector(cam_loc)
    cam.rotation_euler = (-cam.location).to_track_quat("-Z", "Y").to_euler()
    w_bg.inputs["Strength"].default_value = bg_strength
    s.render.filepath = str(out / f"{name}.webp")
    b.ops.render.render(write_still=True)
    hide_current(name)
    print(f"RENDER_DONE {name}")


def make_chunk_mesh(seed=17):
    rng = random.Random(seed)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= rng.uniform(0.8, 1.25)
        v.co.y *= rng.uniform(0.7, 1.1)
        v.co.z *= rng.uniform(0.65, 1.0)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.14, segments=2, affect="EDGES", clamp_overlap=True)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = b.data.meshes.new(f"ChunkMesh_{seed}")
    bm.to_mesh(me)
    bm.free()
    for poly in me.polygons:
        poly.use_smooth = True
    return me


def mix_rgba(nodes, links, color_out, tint_color):
    mix = nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    mix.inputs["Factor"].default_value = 1.0
    mix.inputs["B"].default_value = (*tint_color, 1.0)
    links.new(color_out, mix.inputs["A"])
    return mix


# Shared PBR materials
porcelain = make_mat("Porcelain", (0.99, 0.91, 0.77), rough=0.18, coat=0.75, coat_rough=0.06, sss=0.12)
crema = make_mat("Crema", (0.34, 0.105, 0.024), rough=0.22, coat=0.35, coat_rough=0.12)
foam = make_mat("Foam", (0.99, 0.94, 0.84), rough=0.52, sss=0.35)
dark_choc = make_mat("DarkChoc", (0.045, 0.012, 0.005), rough=0.28, coat=0.45, coat_rough=0.14)
white_choc = make_mat("WhiteChoc", (0.97, 0.89, 0.72), rough=0.30, coat=0.35, coat_rough=0.16, sss=0.25)
clear_glass = make_mat("ClearGlass", (1.0, 0.99, 0.97), rough=0.05, coat=1.0, coat_rough=0.02, trans=0.92, ior=1.04)
ice_mat = make_mat("Ice", (0.92, 0.96, 1.0), rough=0.06, coat=1.0, coat_rough=0.04, trans=0.88, ior=1.31)
drop_mat = make_mat("Condensation", (0.98, 0.99, 1.0), rough=0.02, coat=1.0, coat_rough=0.01, trans=0.95, ior=1.333)
kraft_mat = make_mat("KraftSleeve", (0.48, 0.27, 0.12), rough=0.86)
lid_mat = make_mat("CafeLid", (0.022, 0.018, 0.015), rough=0.34, coat=0.18, coat_rough=0.24)
cup_paper = make_mat("CupPaper", (0.99, 0.91, 0.76), rough=0.72)

# Subtle procedural crema noise bump
cn = crema.node_tree.nodes
cl = crema.node_tree.links
cp = cn.get("Principled BSDF")
c_tex = cn.new("ShaderNodeTexNoise")
c_tex.inputs["Scale"].default_value = 34.0
c_tex.inputs["Detail"].default_value = 6.0
c_bump = cn.new("ShaderNodeBump")
c_bump.inputs["Strength"].default_value = 0.06
cl.new(c_tex.outputs["Fac"], c_bump.inputs["Height"])
cl.new(c_bump.outputs["Normal"], cp.inputs["Normal"])


# ============================================================
# 1. Flat White porcelain mug + rosetta latte art
# ============================================================
def build_flat_white():
    ball((0, 0, -0.25), (1.02, 1.02, 0.50), porcelain)
    cyl(0.02, 1.02, 0.52, porcelain)
    # Foot ring
    ring((0, 0, -0.68), 0.56, 0.055, porcelain)
    # Rolled lip
    ring((0, 0, 0.27), 0.975, 0.052, porcelain)
    # Sculpted curved ear handle (joined cleanly to outer wall, clear of crema)
    handle = ring((1.09, 0, -0.11), 0.31, 0.075, porcelain)
    handle.rotation_euler.x = pi / 2
    handle.scale = (0.92, 1.0, 1.12)
    # Coffee crema surface
    cyl(0.268, 0.935, 0.025, crema)
    # Rosetta microfoam petals + central stem
    for i in range(6):
        for sign in (-1, 1):
            petal = ball(
                (sign * (0.24 - 0.032 * i), 0.31 - 0.125 * i, 0.285),
                (0.36 - 0.052 * i, 0.125 - 0.012 * i, 0.009),
                foam,
            )
            petal.rotation_euler.z = sign * (0.44 - 0.03 * i)
    ball((0, 0.02, 0.286), (0.022, 0.54, 0.010), foam)
    # Tiny heart topper
    for sign in (-1, 1):
        h = ball((sign * 0.06, -0.34, 0.286), (0.10, 0.09, 0.009), foam)
        h.rotation_euler.z = sign * 0.55


build_flat_white()
render("flat", 3.22, cam_loc=(0.2, -6.8, 4.35))


# ============================================================
# 2–4. Cookies: classic, red velvet, double cocoa (real cookie.glb + PBR + sculpted chunks)
# ============================================================
def make_cookie_mat(name):
    m = b.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree.nodes
    links = m.node_tree.links
    p = n.get("Principled BSDF")
    set_input(p, "Subsurface Weight", 0.18)
    set_input(p, "Subsurface Scale", 0.03)
    set_input(p, "Coat Weight", 0.08)
    set_input(p, "Coat Roughness", 0.45)

    def load_tex(key, non_color=False):
        t = n.new("ShaderNodeTexImage")
        t.image = b.data.images.load(str(root / f"public/product/cookie-{key}.webp"))
        if non_color:
            t.image.colorspace_settings.name = "Non-Color"
        return t

    col = load_tex("color")
    norm = load_tex("normal", True)
    rough = load_tex("rough", True)
    nm = n.new("ShaderNodeNormalMap")
    nm.inputs["Strength"].default_value = 1.15
    links.new(norm.outputs["Color"], nm.inputs["Color"])
    links.new(nm.outputs["Normal"], p.inputs["Normal"])
    links.new(rough.outputs["Color"], p.inputs["Roughness"])
    mix = mix_rgba(n, links, col.outputs["Color"], (1.0, 1.0, 1.0))
    links.new(mix.outputs["Result"], p.inputs["Base Color"])
    return m, mix


b.ops.import_scene.gltf(filepath=str(src / "cookie.glb"))
ck = next(o for o in s.objects if o.type == "MESH" and not o.hide_render)
ck.rotation_euler = (-0.50, 0.16, -0.36)
ck_mat, ck_mix = make_cookie_mat("CookiePBR")
use_mat(ck, ck_mat)
smooth(ck)

rng = random.Random(22)
chunk_meshes = [make_chunk_mesh(10 + i) for i in range(4)]
chunks = []
for i in range(20):
    a = i * 2.3999632
    r = 0.82 * ((i + 0.7) / 20) ** 0.52
    c_obj = b.data.objects.new(f"Chunk_{i}", chunk_meshes[i % len(chunk_meshes)])
    b.context.collection.objects.link(c_obj)
    c_obj.parent = ck
    c_obj.location = (r * cos(a), r * sin(a), rng.uniform(0.068, 0.088))
    c_obj.scale = (
        rng.uniform(0.11, 0.19),
        rng.uniform(0.10, 0.17),
        rng.uniform(0.08, 0.13),
    )
    c_obj.rotation_euler = (rng.uniform(-0.35, 0.35), rng.uniform(-0.35, 0.35), a)
    chunks.append(c_obj)

for cname, tint, cmat in [
    ("cookie", (1.28, 0.90, 0.58), dark_choc),
    ("velvet", (1.18, 0.045, 0.085), white_choc),
    ("cocoa", (0.19, 0.12, 0.09), dark_choc),
]:
    ck.hide_render = False
    for c_obj in chunks:
        c_obj.hide_render = False
        use_mat(c_obj, cmat)
    ck_mix.inputs["B"].default_value = (*tint, 1.0)
    render(cname, 2.32, cam_loc=(0, -6.5, 4.2))


# ============================================================
# 5. Laminated buttery croissant with procedural flaky crust bump
# ============================================================
croissant_mat = make_mat("Croissant", (0.48, 0.16, 0.022), rough=0.38, coat=0.15, coat_rough=0.45, sss=0.12)
cr_n = croissant_mat.node_tree.nodes
cr_l = croissant_mat.node_tree.links
cr_p = cr_n.get("Principled BSDF")
cr_noise = cr_n.new("ShaderNodeTexNoise")
cr_noise.inputs["Scale"].default_value = 18.0
cr_noise.inputs["Detail"].default_value = 8.0
cr_noise.inputs["Roughness"].default_value = 0.6
cr_ramp = cr_n.new("ShaderNodeValToRGB")
cr_ramp.color_ramp.elements[0].position = 0.28
cr_ramp.color_ramp.elements[0].color = (0.16, 0.04, 0.005, 1.0)
cr_ramp.color_ramp.elements[1].position = 0.74
cr_ramp.color_ramp.elements[1].color = (0.48, 0.16, 0.022, 1.0)
cr_l.new(cr_noise.outputs["Fac"], cr_ramp.inputs["Fac"])
cr_l.new(cr_ramp.outputs["Color"], cr_p.inputs["Base Color"])
cr_bump = cr_n.new("ShaderNodeBump")
cr_bump.inputs["Strength"].default_value = 0.16
cr_l.new(cr_noise.outputs["Fac"], cr_bump.inputs["Height"])
cr_l.new(cr_bump.outputs["Normal"], cr_p.inputs["Normal"])

rng_p = random.Random(55)
for i in range(-6, 7):
    t = i / 6.0
    x = t * 1.28
    y = -0.82 * (t ** 2)
    z = 0.06 * cos(t * pi * 0.9)
    seg = ball(
        (x, y, z),
        (0.36 - 0.18 * abs(t), 0.72 - 0.50 * (abs(t) ** 1.38), 0.54 - 0.39 * (abs(t) ** 1.5)),
        croissant_mat,
        seg=48,
        ring=24,
    )
    seg.rotation_euler = (0.08 * t, 0.14 * abs(t), -0.96 * t)
    for v in seg.data.vertices:
        v.co *= 1.0 + 0.022 * sin(26 * v.co.x + 11 * v.co.y) + rng_p.uniform(-0.008, 0.012)
render("pastry", 3.55, cam_loc=(0, -6.5, 4.4))


# ============================================================
# 6–7. Iced Latte & Fresh Juice — real clear tumbler + liquid layers + melted ice + drops
# ============================================================
def build_iced_drink(name, layer_colors, is_fresh=False):
    # Clear tapered outer glass tumbler
    bm_g = bmesh.new()
    n = 96
    profile = [
        (0, -1.28),
        (0.62, -1.28),
        (0.67, -1.24),
        (0.89, 1.12),
        (0.92, 1.16),
        (0.91, 1.20),
        (0.87, 1.20),
        (0.855, 1.15),
        (0.64, -1.20),
        (0, -1.20),
    ]
    verts = [bm_g.verts.new((r * sin(i * math.tau / n), -r * cos(i * math.tau / n), z)) for r, z in profile for i in range(n)]
    for j in range(len(profile) - 1):
        for i in range(n):
            ni = (i + 1) % n
            bm_g.faces.new((verts[j * n + i], verts[j * n + ni], verts[(j + 1) * n + ni], verts[(j + 1) * n + i]))
    bmesh.ops.recalc_face_normals(bm_g, faces=bm_g.faces)
    g_me = b.data.meshes.new(f"Tumbler_{name}")
    bm_g.to_mesh(g_me)
    bm_g.free()
    g_obj = b.data.objects.new(f"Tumbler_{name}", g_me)
    b.context.collection.objects.link(g_obj)
    use_mat(g_obj, clear_glass)
    smooth(g_obj)

    # Layered internal liquids
    for i, col in enumerate(layer_colors):
        lmat = make_mat(f"Liq_{name}_{i}", col, rough=0.14, coat=0.7, coat_rough=0.08, sss=0.28)
        cyl(-0.82 + i * 0.72, 0.63 + 0.062 * i, 0.75, lmat, 0.692 + 0.062 * i)

    # Translucent slightly melted ice cubes
    for i in range(7):
        b.ops.mesh.primitive_cube_add(size=0.42, location=(0.48 * cos(i * 2.4), 0.48 * sin(i * 2.4), 0.90 + 0.07 * cos(i * 1.8)))
        ice = use_mat(b.context.object, ice_mat)
        ice.rotation_euler = (i * 0.34, i * 0.82, i * 0.28)
        bev = ice.modifiers.new("Rounded", "BEVEL")
        bev.width = 0.088
        bev.segments = 4
        smooth(ice)

    # Drinking straw
    straw = cyl(1.36, 0.055, 1.02, make_mat(f"Straw_{name}", (0.04, 0.025, 0.02), rough=0.28, coat=0.4))
    straw.location.x = 0.42
    straw.rotation_euler.y = 0.28

    # Condensation droplets on glass surface
    rng_d = random.Random(77 if is_fresh else 33)
    for i in range(76):
        a = i * 2.3999632
        z = rng_d.uniform(-1.12, 0.96)
        r = 0.68 + ((z + 1.24) / 2.36) * 0.23
        ball((r * sin(a), r * cos(a), z), (rng_d.uniform(0.014, 0.024), rng_d.uniform(0.014, 0.024), rng_d.uniform(0.018, 0.032)), drop_mat, seg=14, ring=10)

    # Fresh sculpted mint leaves
    if is_fresh:
        leaf_mat = make_mat("MintLeaf", (0.045, 0.32, 0.022), rough=0.38, sss=0.25)
        for i in range(3):
            leaf = ball((-0.38 + 0.14 * i, -0.16, 1.28 + 0.04 * i), (0.14, 0.042, 0.38), leaf_mat, seg=24, ring=16)
            leaf.rotation_euler = (0.18, i * 0.62 - 0.92, i * 0.25)


build_iced_drink("fresh", [(1.0, 0.24, 0.008), (1.0, 0.46, 0.018), (0.98, 0.36, 0.012)], is_fresh=True)
render("fresh", 3.92, cam_loc=(0.15, -6.8, 3.65))

build_iced_drink("latte", [(0.96, 0.78, 0.54), (0.52, 0.23, 0.08), (0.14, 0.038, 0.008)], is_fresh=False)
render("latte", 3.92, cam_loc=(0.15, -6.8, 3.65))


# ============================================================
# 8. Story Editorial Macro 1 — Upgraded concept cup + kraft sleeve + orbiting beans
# ============================================================
b.ops.import_scene.gltf(filepath=str(src / "cup.glb"))
cup_objs = [o for o in s.objects if o.type == "MESH" and not o.hide_render]
cup_root = b.data.objects.new("StoryCupRoot", None)
b.context.collection.objects.link(cup_root)
for o in cup_objs:
    o.parent = cup_root
    if o.name.startswith("Lid"):
        use_mat(o, lid_mat)
    elif o.name.startswith("Sleeve"):
        use_mat(o, kraft_mat)
    else:
        use_mat(o, cup_paper)
    smooth(o)

# Add AIWA mark decal on a curved cylinder sitting cleanly outside the fluted sleeve
bm_m = bmesh.new()
n_seg = 48
n_rows = 2
arc = 1.364
z0, z1 = -0.555, 0.505
r0, r1 = 0.818, 0.930
uv_layer = bm_m.loops.layers.uv.new("UVMap")
grid = []
for ri, (z, r) in enumerate([(z0, r0), (z1, r1)]):
    row = []
    for ci in range(n_seg + 1):
        u = ci / n_seg
        ang = -arc / 2.0 + u * arc
        row.append((bm_m.verts.new((r * sin(ang), -r * cos(ang), z)), u, ri))
    grid.append(row)
for ci in range(n_seg):
    v00, u00, w00 = grid[0][ci]
    v10, u10, w10 = grid[0][ci + 1]
    v11, u11, w11 = grid[1][ci + 1]
    v01, u01, w01 = grid[1][ci]
    f = bm_m.faces.new((v00, v10, v11, v01))
    uvs = [(u00, w00), (u10, w10), (u11, w11), (u01, w01)]
    for loop, uv in zip(f.loops, uvs):
        loop[uv_layer].uv = uv
bmesh.ops.recalc_face_normals(bm_m, faces=bm_m.faces)
mark_me = b.data.meshes.new("CupMark")
bm_m.to_mesh(mark_me)
bm_m.free()
mark_obj = b.data.objects.new("CupMark", mark_me)
b.context.collection.objects.link(mark_obj)
mark_obj.parent = cup_root
mark_mat = b.data.materials.new("AiwaMark")
mark_mat.use_nodes = True
mn = mark_mat.node_tree.nodes
ml = mark_mat.node_tree.links
mp = mn.get("Principled BSDF")
m_tex = mn.new("ShaderNodeTexImage")
m_tex.image = b.data.images.load(str(root / "public/product/mark.png"))
m_tex.extension = "CLIP"
ml.new(m_tex.outputs["Color"], mp.inputs["Base Color"])
ml.new(m_tex.outputs["Alpha"], mp.inputs["Alpha"])
set_input(mp, "Roughness", 0.55)
use_mat(mark_obj, mark_mat)
smooth(mark_obj)

cup_root.rotation_euler = (0.20, -0.18, 0.12)
cup_root.location = (0, 0, -0.06)

# Orbiting PBR roasted coffee beans
bean_mat = b.data.materials.new("RoastBean")
bean_mat.use_nodes = True
bn = bean_mat.node_tree.nodes
bl = bean_mat.node_tree.links
bp = bn.get("Principled BSDF")
for key, inp, nc in [("color", "Base Color", False), ("rough", "Roughness", True)]:
    bt = bn.new("ShaderNodeTexImage")
    bt.image = b.data.images.load(str(root / f"public/product/bean-{key}.webp"))
    if nc:
        bt.image.colorspace_settings.name = "Non-Color"
    bl.new(bt.outputs["Color"], bp.inputs[inp])
bnorm = bn.new("ShaderNodeTexImage")
bnorm.image = b.data.images.load(str(root / "public/product/bean-normal.webp"))
bnorm.image.colorspace_settings.name = "Non-Color"
bnm = bn.new("ShaderNodeNormalMap")
bl.new(bnorm.outputs["Color"], bnm.inputs["Color"])
bl.new(bnm.outputs["Normal"], bp.inputs["Normal"])

b.ops.import_scene.gltf(filepath=str(src / "bean.glb"))
bean_src = next(o for o in s.objects if o.type == "MESH" and not o.hide_render and o.name.startswith("bean"))
bean_data = bean_src.data
for idx, (loc, rot, sc) in enumerate([
    ((-1.32, -0.2, 0.72), (1.1, 0.4, 0.8), 0.22),
    ((1.28, -0.35, 0.42), (0.8, 1.3, 2.1), 0.17),
    ((-1.15, 0.1, -0.78), (1.6, 0.2, 1.2), 0.15),
    ((1.18, 0.15, 1.05), (0.6, 1.1, 0.3), 0.13),
    ((-0.65, -0.5, -1.18), (1.3, 0.7, 2.4), 0.14),
]):
    bo = bean_src if idx == 0 else b.data.objects.new(f"Bean_{idx}", bean_data)
    if idx > 0:
        b.context.collection.objects.link(bo)
    bo.location = loc
    bo.rotation_euler = rot
    bo.scale = (sc, sc, sc)
    use_mat(bo, bean_mat)
    smooth(bo)

render("story-espresso", 3.65, cam_loc=(0.1, -6.9, 2.4), bg_strength=0.48)


# ============================================================
# 9. Story Editorial Macro 2 — Upgraded split.glb broken cookie + chunks + crumbs
# ============================================================
b.ops.import_scene.gltf(filepath=str(src / "split.glb"))
for o in list(s.objects):
    if o.type == "MESH" and not o.hide_render and (o.name == "Chunk" or o.name.startswith("Chunk.")):
        b.data.objects.remove(o, do_unlink=True)
halves = [o for o in s.objects if o.type == "MESH" and not o.hide_render and (o.name.startswith("Left") or o.name.startswith("Right"))]
ck_mix.inputs["B"].default_value = (1.26, 0.88, 0.56, 1.0)
for h in halves:
    is_left = h.name.startswith("Left")
    sign = -1 if is_left else 1
    use_mat(h, ck_mat)
    smooth(h)
    h.rotation_euler = (-1.08, sign * 0.14, sign * -0.15)
    h.location = (sign * 0.28, 0.0, sign * 0.05)

    # Embedded sculpted chocolate chunks on each half
    for i in range(6):
        ch_o = b.data.objects.new(f"BreakChunk_{h.name}_{i}", chunk_meshes[i % len(chunk_meshes)])
        b.context.collection.objects.link(ch_o)
        ch_o.parent = h
        cx = sign * rng.uniform(0.18, 0.66)
        cy = rng.uniform(-0.56, 0.56)
        ch_o.location = (cx, cy, rng.uniform(0.065, 0.088))
        ch_o.scale = (rng.uniform(0.11, 0.18), rng.uniform(0.10, 0.16), rng.uniform(0.08, 0.12))
        ch_o.rotation_euler = (rng.uniform(-0.4, 0.4), rng.uniform(-0.4, 0.4), rng.uniform(0, pi))
        use_mat(ch_o, dark_choc)

# Floating crumbs along the fracture seam
crumb_mat = make_mat("Crumb", (0.44, 0.21, 0.075), rough=0.88)
rng_cr = random.Random(91)
for i in range(28):
    cr = b.data.objects.new(f"Crumb_{i}", chunk_meshes[i % len(chunk_meshes)])
    b.context.collection.objects.link(cr)
    cr.location = (
        rng_cr.uniform(-0.22, 0.22),
        rng_cr.uniform(-0.28, 0.28),
        rng_cr.uniform(-0.55, 0.55),
    )
    sc = rng_cr.uniform(0.028, 0.072)
    cr.scale = (sc * rng_cr.uniform(0.7, 1.4), sc * rng_cr.uniform(0.7, 1.3), sc * rng_cr.uniform(0.6, 1.1))
    cr.rotation_euler = (rng_cr.uniform(0, pi), rng_cr.uniform(0, pi), rng_cr.uniform(0, pi))
    use_mat(cr, crumb_mat)

render("story-cookie-break", 3.10, cam_loc=(0, -6.5, 2.2), bg_strength=0.48)

b.ops.wm.save_as_mainfile(filepath=str(src / "showcase.blend"))
print("SHOWCASE_ALL_OK")
