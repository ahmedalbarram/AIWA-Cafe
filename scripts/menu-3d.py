import bpy as b
import bmesh
import math
import pathlib
import random
import sys
from math import sin, cos, pi
from mathutils import Vector, Matrix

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

# --- Cycles settings: 24 samples + OIDN + 512x512 transparent WebP + AgX ---
s.render.engine = "CYCLES"
s.cycles.device = "CPU"
s.cycles.samples = 24
s.cycles.use_denoising = True
s.cycles.use_adaptive_sampling = True
s.cycles.adaptive_threshold = 0.025
s.cycles.max_bounces = 6
s.cycles.transmission_bounces = 6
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
s.view_settings.exposure = 0.1

# --- Studio HDRI World ---
world = b.data.worlds.new("Menu 3D HDRI")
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

# --- Camera & Lights ---
b.ops.object.camera_add(location=(0, -7, 4))
cam = b.context.object
cam.rotation_euler = (-cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.type = "ORTHO"
s.camera = cam

for loc, power, size, color in [
    ((-3.6, -4.4, 5.2), 620, 4.2, (1.0, 0.96, 0.90)),
    ((3.8, 1.8, 3.2), 520, 3.2, (1.0, 0.88, 0.66)),
    ((1.6, -4.8, 1.1), 120, 3.6, (0.95, 0.97, 1.0)),
]:
    b.ops.object.light_add(type="AREA", location=loc)
    l = b.context.object
    l.rotation_euler = (-l.location).to_track_quat("-Z", "Y").to_euler()
    l.data.energy = power
    l.data.size = size
    l.data.color = color


# --- Helpers ---
def set_input(bsdf, name, val):
    if name in bsdf.inputs:
        bsdf.inputs[name].default_value = val


def make_mat(name, color, rough=0.4, coat=0.0, coat_rough=0.1, sss=0.0, trans=0.0, ior=1.45, metal=0.0):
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


def add_noise_bump(m, scale=18.0, detail=6.0, strength=0.12):
    n = m.node_tree.nodes
    l = m.node_tree.links
    p = n.get("Principled BSDF")
    tex = n.new("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = scale
    tex.inputs["Detail"].default_value = detail
    bump = n.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = strength
    l.new(tex.outputs["Fac"], bump.inputs["Height"])
    l.new(bump.outputs["Normal"], p.inputs["Normal"])


def use_mat(o, m):
    o.data.materials.clear()
    o.data.materials.append(m)
    return o


def smooth(o):
    for poly in o.data.polygons:
        poly.use_smooth = True
    return o


def ball(loc, scale, m, seg=36, ring=20):
    b.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, location=loc)
    o = use_mat(b.context.object, m)
    o.scale = scale
    return smooth(o)


def cyl(z, r, h, m, top=None, loc_xy=(0, 0)):
    b.ops.mesh.primitive_cone_add(
        vertices=72, radius1=r, radius2=top if top is not None else r, depth=h, location=(loc_xy[0], loc_xy[1], z)
    )
    o = use_mat(b.context.object, m)
    mod = o.modifiers.new("SoftEdges", "BEVEL")
    mod.width = 0.018
    mod.segments = 2
    return smooth(o)


def ring(loc, r, t, m):
    b.ops.mesh.primitive_torus_add(
        major_radius=r, minor_radius=t, major_segments=80, minor_segments=24, location=loc
    )
    return smooth(use_mat(b.context.object, m))


def lathe(name, profile, m, n=80):
    bm = bmesh.new()
    verts = [
        bm.verts.new((r * sin(i * math.tau / n), -r * cos(i * math.tau / n), z))
        for r, z in profile
        for i in range(n)
    ]
    for j in range(len(profile) - 1):
        for i in range(n):
            ni = (i + 1) % n
            bm.faces.new((verts[j * n + i], verts[j * n + ni], verts[(j + 1) * n + ni], verts[(j + 1) * n + i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = b.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = b.data.objects.new(name, me)
    b.context.collection.objects.link(o)
    use_mat(o, m)
    return smooth(o)


def hide_current(tag):
    for o in list(s.objects):
        if o.type == "MESH" and not o.hide_render:
            o.hide_render = True
            o.name = f"{tag}_{o.name}"


def render(name, ortho_size, cam_loc=(0, -6.8, 3.8), bg_strength=0.72):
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


# Shared materials
thin_glass = make_mat("ThinGlass", (1.0, 0.99, 0.97), rough=0.05, coat=1.0, coat_rough=0.02, trans=0.92, ior=1.04)
ice_mat = make_mat("Ice", (0.92, 0.96, 1.0), rough=0.07, coat=1.0, coat_rough=0.04, trans=0.88, ior=1.22)
drop_mat = make_mat("Drop", (0.98, 0.99, 1.0), rough=0.02, coat=1.0, coat_rough=0.01, trans=0.94, ior=1.08)
porcelain = make_mat("Porcelain", (0.99, 0.92, 0.80), rough=0.18, coat=0.75, coat_rough=0.06, sss=0.10)
cream_mat = make_mat("Cream", (0.99, 0.94, 0.85), rough=0.45, sss=0.35)
dark_choc = make_mat("DarkChoc", (0.048, 0.014, 0.005), rough=0.20, coat=0.85, coat_rough=0.08)
caramel_mat = make_mat("Caramel", (0.68, 0.28, 0.03), rough=0.18, coat=0.85, coat_rough=0.07)
mint_mat = make_mat("Mint", (0.048, 0.34, 0.025), rough=0.38, sss=0.22)
wood_mat = make_mat("WoodBoard", (0.36, 0.19, 0.08), rough=0.55)
add_noise_bump(wood_mat, scale=12.0, detail=7.0, strength=0.08)


# ============================================================
# 1. tea-herbs.webp — glass mug + amber tea + saucer + mint + cinnamon
# ============================================================
def build_tea_herbs():
    # Saucer
    lathe(
        "Saucer",
        [(0, -0.78), (0.85, -0.78), (1.35, -0.62), (1.42, -0.56), (1.38, -0.52), (0.82, -0.68), (0, -0.68)],
        porcelain,
    )
    # Clear glass tea mug
    lathe(
        "TeaGlass",
        [(0, -0.66), (0.64, -0.66), (0.72, -0.58), (0.84, 0.68), (0.86, 0.72), (0.80, 0.72), (0.78, 0.66), (0.67, -0.56), (0, -0.56)],
        thin_glass,
    )
    # Handle
    h = ring((0.92, 0, 0.05), 0.31, 0.068, thin_glass)
    h.rotation_euler.x = pi / 2
    h.scale = (0.86, 1.0, 1.15)
    # Warm amber herbal tea liquid
    tea_liq = make_mat("AmberTea", (0.62, 0.19, 0.015), rough=0.08, coat=0.9, coat_rough=0.04, sss=0.45)
    cyl(-0.04, 0.65, 1.02, tea_liq, top=0.77)
    # Cinnamon stick leaning inside
    cinn_mat = make_mat("Cinnamon", (0.28, 0.10, 0.03), rough=0.78)
    add_noise_bump(cinn_mat, scale=28.0, strength=0.14)
    stick = cyl(0.32, 0.065, 1.38, cinn_mat, loc_xy=(0.24, 0.0))
    stick.rotation_euler = (0.08, 0.42, 0.15)
    # Mint leaves on surface
    for i in range(3):
        leaf = ball((-0.24 + i * 0.13, -0.10 + i * 0.06, 0.56), (0.20, 0.09, 0.03), mint_mat, seg=20, ring=12)
        leaf.rotation_euler = (0.22, i * 0.35 - 0.3, i * 0.9)


build_tea_herbs()
render("tea-herbs", 3.35, cam_loc=(0.2, -6.8, 3.8))


# ============================================================
# 2. mojito.webp — tall glass, lime-mint infusion, ice, lime wedge, drops
# ============================================================
def build_mojito():
    lathe(
        "MojitoGlass",
        [(0, -1.30), (0.58, -1.30), (0.64, -1.24), (0.86, 1.16), (0.89, 1.22), (0.84, 1.22), (0.82, 1.16), (0.60, -1.20), (0, -1.20)],
        thin_glass,
    )
    # Emerald-lime gradient layers
    layers = [
        (-0.82, 0.59, 0.72, 0.65, (0.04, 0.44, 0.11)),
        (-0.10, 0.65, 0.72, 0.72, (0.14, 0.66, 0.16)),
        (0.62, 0.72, 0.72, 0.78, (0.45, 0.85, 0.25)),
    ]
    for z, r1, h, r2, col in layers:
        lmat = make_mat(f"Moj_{z}", col, rough=0.14, coat=0.7, sss=0.35)
        cyl(z, r1, h, lmat, top=r2)
    # Melted ice cubes
    for i in range(6):
        b.ops.mesh.primitive_cube_add(
            size=0.40,
            location=(0.43 * cos(i * 2.1), 0.43 * sin(i * 2.1), 0.95 + 0.06 * sin(i * 2.5)),
        )
        ic = smooth(use_mat(b.context.object, ice_mat))
        ic.rotation_euler = (i * 0.3, i * 0.7, i * 0.4)
        bev = ic.modifiers.new("Bev", "BEVEL")
        bev.width = 0.08
        bev.segments = 3
    # Fresh lime wedge on rim
    lime_rind = make_mat("LimeRind", (0.09, 0.48, 0.03), rough=0.42)
    lime_pulp = make_mat("LimePulp", (0.58, 0.86, 0.16), rough=0.25, sss=0.35)
    b.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.44, depth=0.11, location=(-0.80, -0.1, 1.24))
    w_outer = smooth(use_mat(b.context.object, lime_rind))
    w_outer.rotation_euler = (pi / 2, 0.25, -0.35)
    b.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.37, depth=0.13, location=(-0.80, -0.1, 1.24))
    w_in = smooth(use_mat(b.context.object, lime_pulp))
    w_in.rotation_euler = (pi / 2, 0.25, -0.35)
    # Straw + mint sprig
    straw = cyl(1.36, 0.052, 1.05, make_mat("MojStraw", (0.03, 0.03, 0.03), rough=0.25, coat=0.4))
    straw.location.x = 0.40
    straw.rotation_euler.y = 0.25
    for i in range(4):
        lf = ball((-0.18 + i * 0.10, -0.15, 1.28 + 0.05 * (i % 2)), (0.15, 0.045, 0.34), mint_mat, seg=20, ring=12)
        lf.rotation_euler = (0.15, i * 0.55 - 0.8, i * 0.3)
    # Condensation drops
    rng = random.Random(101)
    for i in range(60):
        a = i * 2.3999632
        z = rng.uniform(-1.08, 0.96)
        r = 0.65 + ((z + 1.24) / 2.40) * 0.23
        ball((r * sin(a), r * cos(a), z), (0.018, 0.018, 0.025), drop_mat, seg=10, ring=8)


build_mojito()
render("mojito", 3.95, cam_loc=(0.15, -6.8, 3.6))


# ============================================================
# 3. frappe-shake.webp — dome-lid iced cup + mocha blend + whipped cream + drizzle
# ============================================================
def build_frappe():
    lathe(
        "FrappeCup",
        [(0, -1.24), (0.60, -1.24), (0.66, -1.18), (0.89, 1.02), (0.93, 1.06), (0.87, 1.08), (0.85, 1.02), (0.62, -1.14), (0, -1.14)],
        thin_glass,
    )
    # Creamy mocha-caramel blend
    blend1 = make_mat("FrappeBot", (0.74, 0.46, 0.22), rough=0.22, sss=0.28)
    blend2 = make_mat("FrappeTop", (0.38, 0.17, 0.065), rough=0.24, sss=0.25)
    cyl(-0.62, 0.61, 0.96, blend1, top=0.72)
    cyl(0.32, 0.72, 0.96, blend2, top=0.83)
    # Caramel ring swirl
    sw = ring((0, 0, -0.14), 0.70, 0.06, caramel_mat)
    sw.scale = (1.0, 1.0, 0.85)
    # Piped whipped cream swirl dome
    for k in range(5):
        t = k / 4.0
        rad = 0.68 * (1.0 - 0.68 * t)
        z = 0.94 + k * 0.17
        ring((0, 0, z), max(rad, 0.12), 0.15 - 0.02 * t, cream_mat)
    ball((0, 0, 1.66), (0.14, 0.14, 0.24), cream_mat, seg=24, ring=16)
    # Dark chocolate drizzle spiral
    for i in range(18):
        t = i / 17.0
        ang = t * math.tau * 2.2
        rad = 0.72 * (1.0 - 0.72 * t)
        z = 1.00 + t * 0.68
        ball((rad * cos(ang), rad * sin(ang), z), (0.042, 0.042, 0.036), dark_choc, seg=12, ring=8)
    # Clear dome lid rim
    dome = ring((0, 0, 1.03), 0.89, 0.052, thin_glass)
    dome.scale = (1, 1, 0.75)
    # Straw
    straw = cyl(1.42, 0.058, 1.32, make_mat("FrapStraw", (0.04, 0.025, 0.02), rough=0.25))
    straw.location.x = 0.34
    straw.rotation_euler.y = 0.26


build_frappe()
render("frappe-shake", 4.15, cam_loc=(0.15, -6.8, 3.45))


# ============================================================
# 4. soda-water.webp — chilled sparkling bottle + cap + condensation
# ============================================================
def build_soda_water():
    bottle_glass = make_mat("SodaGlass", (0.82, 0.95, 0.98), rough=0.06, coat=1.0, coat_rough=0.02, trans=0.82, ior=1.06)
    lathe(
        "Bottle",
        [
            (0, -1.42),
            (0.54, -1.42),
            (0.60, -1.34),
            (0.60, 0.16),
            (0.56, 0.44),
            (0.42, 0.78),
            (0.24, 1.08),
            (0.22, 1.40),
            (0.25, 1.42),
            (0.25, 1.46),
            (0, 1.46),
        ],
        bottle_glass,
    )
    # Chilled sparkling water liquid inside
    spark_liq = make_mat("SparkWater", (0.72, 0.91, 0.99), rough=0.04, coat=0.9, trans=0.86, ior=1.05)
    cyl(-0.22, 0.54, 1.88, spark_liq, top=0.52)
    # AIWA yellow minimal label band (illustrative concept)
    label_mat = make_mat("BottleLabel", (0.98, 0.62, 0.0), rough=0.38)
    cyl(-0.46, 0.608, 0.76, label_mat)
    # Metallic cap
    cap_mat = make_mat("CapMetal", (0.06, 0.06, 0.06), rough=0.26, metal=0.85, coat=0.4)
    cyl(1.50, 0.245, 0.24, cap_mat)
    # Crisp condensation drops
    rng = random.Random(202)
    for i in range(68):
        a = i * 2.3999632
        z = rng.uniform(-1.26, 0.30)
        r = 0.608
        ball((r * sin(a), r * cos(a), z), (0.02, 0.02, 0.028), drop_mat, seg=10, ring=8)
    # Parent all bottle meshes to a single pivot before tilting
    pivot = b.data.objects.new("BottleRoot", None)
    b.context.collection.objects.link(pivot)
    for o in list(s.objects):
        if o.type == "MESH" and not o.hide_render:
            o.parent = pivot
    pivot.rotation_euler.y = -0.12


build_soda_water()
render("soda-water", 3.95, cam_loc=(0.0, -6.8, 2.2))


# ============================================================
# 5. waffle.webp — Belgian waffle with deep pockets + drizzle + cream scoop
# ============================================================
def build_waffle():
    dough = make_mat("WaffleDough", (0.44, 0.18, 0.028), rough=0.56, sss=0.14)
    add_noise_bump(dough, scale=26.0, detail=7.0, strength=0.16)

    # Real pocketed Belgian waffle grid built via bmesh
    bm = bmesh.new()
    nx, ny = 32, 32
    size = 1.98
    verts_top = []
    verts_bot = []
    for iy in range(ny + 1):
        row_t = []
        row_b = []
        for ix in range(nx + 1):
            u = ix / nx
            v = iy / ny
            x = (u - 0.5) * size
            y = (v - 0.5) * size
            rx = abs(u - 0.5) * 2.0
            ry = abs(v - 0.5) * 2.0
            corner = max(0.0, (rx ** 4 + ry ** 4) - 0.85) * 0.22
            gx = sin(u * 4.0 * pi) ** 2
            gy = sin(v * 4.0 * pi) ** 2
            border = 1.0 if (u < 0.06 or u > 0.94 or v < 0.06 or v > 0.94) else 0.0
            pocket = 0.0 if border else (gx * gy)
            zt = 0.18 - 0.20 * pocket - corner * 0.22
            zb = -0.16 + corner * 0.14
            row_t.append(bm.verts.new((x, y, zt)))
            row_b.append(bm.verts.new((x, y, zb)))
        verts_top.append(row_t)
        verts_bot.append(row_b)

    for iy in range(ny):
        for ix in range(nx):
            bm.faces.new((verts_top[iy][ix], verts_top[iy][ix + 1], verts_top[iy + 1][ix + 1], verts_top[iy + 1][ix]))
            bm.faces.new((verts_bot[iy][ix], verts_bot[iy + 1][ix], verts_bot[iy + 1][ix + 1], verts_bot[iy][ix + 1]))
    for ix in range(nx):
        bm.faces.new((verts_top[0][ix], verts_bot[0][ix], verts_bot[0][ix + 1], verts_top[0][ix + 1]))
        bm.faces.new((verts_top[ny][ix + 1], verts_bot[ny][ix + 1], verts_bot[ny][ix], verts_top[ny][ix]))
    for iy in range(ny):
        bm.faces.new((verts_top[iy + 1][0], verts_bot[iy + 1][0], verts_bot[iy][0], verts_top[iy][0]))
        bm.faces.new((verts_top[iy][nx], verts_bot[iy][nx], verts_bot[iy + 1][nx], verts_top[iy + 1][nx]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = b.data.meshes.new("Waffle")
    bm.to_mesh(me)
    bm.free()
    w = b.data.objects.new("Waffle", me)
    b.context.collection.objects.link(w)
    use_mat(w, dough)
    smooth(w)

    # Smooth continuous diagonal drizzle ribbons sitting flush on the grid
    for j in range(5):
        off = -0.58 + j * 0.29
        mat_d = dark_choc if j % 2 == 0 else caramel_mat
        b.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.036, depth=1.68, location=(off * 0.42, off * 0.35, 0.175))
        rb = smooth(use_mat(b.context.object, mat_d))
        rb.rotation_euler = (pi / 2, 0.0, 0.72)

    # Smaller cream scoop off-center so pockets remain the hero
    ball((-0.30, 0.24, 0.34), (0.35, 0.34, 0.27), cream_mat, seg=32, ring=18)

    pivot = b.data.objects.new("WaffleRoot", None)
    b.context.collection.objects.link(pivot)
    for o in list(s.objects):
        if o.type == "MESH" and not o.hide_render:
            o.parent = pivot
    pivot.rotation_euler = (-0.16, 0.0, 0.26)


build_waffle()
render("waffle", 3.25, cam_loc=(0.0, -6.5, 4.35))


# ============================================================
# 6. dessert-cake.webp — molten chocolate cake on plate + lava glaze + scoop
# ============================================================
def build_dessert_cake():
    # Porcelain plate
    lathe(
        "Plate",
        [(0, -0.58), (1.02, -0.58), (1.42, -0.44), (1.48, -0.38), (1.44, -0.34), (1.00, -0.48), (0, -0.48)],
        porcelain,
    )
    # Rich dark sponge body
    cake_mat = make_mat("CakeSponge", (0.09, 0.032, 0.015), rough=0.78, sss=0.06)
    add_noise_bump(cake_mat, scale=32.0, detail=8.0, strength=0.18)
    cyl(-0.08, 0.80, 0.82, cake_mat, top=0.73)
    # Glossy flowing molten chocolate lava glaze cap + drips
    ball((0, 0, 0.32), (0.75, 0.75, 0.14), dark_choc, seg=40, ring=16)
    for i in range(9):
        ang = i * math.tau / 9.0 + 0.2
        dl = 0.22 + 0.24 * (sin(i * 2.3) ** 2)
        ball((0.73 * cos(ang), 0.73 * sin(ang), 0.28 - dl * 0.45), (0.11, 0.11, dl * 0.65), dark_choc, seg=18, ring=12)
    # Lava pool around base
    ball((0.28, -0.38, -0.45), (0.48, 0.34, 0.045), dark_choc, seg=28, ring=12)
    # Ice cream scoop neatly beside cake on the plate (clear of sponge wall)
    ball((-0.98, -0.34, -0.22), (0.31, 0.31, 0.25), cream_mat, seg=32, ring=18)


build_dessert_cake()
render("dessert-cake", 3.35, cam_loc=(0.1, -6.6, 3.8))


# ============================================================
# 7. sandwich.webp — toasted panini with grill marks + layered fillings + board
# ============================================================
def build_sandwich():
    # Wood serving board
    b.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, -0.42))
    board = use_mat(b.context.object, wood_mat)
    board.scale = (2.65, 1.95, 0.14)
    bev = board.modifiers.new("Bev", "BEVEL")
    bev.width = 0.04
    bev.segments = 3
    smooth(board)

    bread_mat = make_mat("ToastedBread", (0.58, 0.28, 0.085), rough=0.68, sss=0.10)
    add_noise_bump(bread_mat, scale=26.0, detail=7.0, strength=0.15)
    cheese_mat = make_mat("MeltedCheese", (0.98, 0.68, 0.09), rough=0.32, coat=0.35, sss=0.25)
    lettuce_mat = make_mat("Greens", (0.09, 0.42, 0.05), rough=0.48, sss=0.25)
    chicken_mat = make_mat("Chicken", (0.64, 0.40, 0.22), rough=0.58, sss=0.12)
    grill_mat = make_mat("GrillMark", (0.14, 0.055, 0.015), rough=0.72)

    def loaf(z, h):
        b.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, z))
        o = use_mat(b.context.object, bread_mat)
        o.scale = (1.88, 1.24, h)
        bv = o.modifiers.new("Bev", "BEVEL")
        bv.width = 0.12
        bv.segments = 4
        return smooth(o)

    loaf(-0.22, 0.24)
    # Layered fillings
    b.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.02, -0.04))
    ch = smooth(use_mat(b.context.object, chicken_mat))
    ch.scale = (1.82, 1.20, 0.14)
    b.ops.mesh.primitive_cube_add(size=1.0, location=(0, -0.04, 0.05))
    cz = smooth(use_mat(b.context.object, cheese_mat))
    cz.scale = (1.92, 1.28, 0.075)
    for i in range(6):
        lf = ball((-0.72 + i * 0.29, -0.58, 0.01), (0.28, 0.16, 0.045), lettuce_mat, seg=18, ring=10)
        lf.rotation_euler = (0.18, 0.1, i * 0.5)
    loaf(0.22, 0.25)
    # Toasted diagonal grill marks on top crust
    for i in range(4):
        b.ops.mesh.primitive_cube_add(size=1.0, location=(-0.56 + i * 0.37, 0, 0.352))
        gm = smooth(use_mat(b.context.object, grill_mat))
        gm.scale = (0.09, 1.06, 0.02)
        gm.rotation_euler.z = 0.38


build_sandwich()
render("sandwich", 3.45, cam_loc=(0.2, -6.5, 3.65))


# ============================================================
# 8. croafel.webp — pressed flaky croafel (croissant-waffle) + caramel glaze
# ============================================================
def build_croafel():
    dough = make_mat("CroafelDough", (0.46, 0.17, 0.025), rough=0.38, coat=0.65, coat_rough=0.18, sss=0.14)
    add_noise_bump(dough, scale=22.0, detail=8.0, strength=0.16)

    # Flattened curved crescent laminated bands with pressed waffle grid impression
    rng = random.Random(303)
    for i in range(-5, 6):
        t = i / 5.0
        x = t * 1.12
        y = -0.58 * (t ** 2)
        seg = ball(
            (x, y, 0.02 * cos(t * pi)),
            (0.36 - 0.12 * abs(t), 0.72 - 0.36 * (abs(t) ** 1.3), 0.28 - 0.11 * (abs(t) ** 1.4)),
            dough,
            seg=36,
            ring=18,
        )
        seg.rotation_euler.z = -0.85 * t
        for v in seg.data.vertices:
            if v.co.z > 0.05:
                v.co.z -= 0.068 * (sin(v.co.x * 10.0) ** 2) * (sin(v.co.y * 10.0) ** 2)
            v.co *= 1.0 + rng.uniform(-0.012, 0.016)

    # Center cream dollop + glossy caramel crown pool (flush on surface)
    ball((0.0, -0.05, 0.27), (0.42, 0.32, 0.065), caramel_mat, seg=28, ring=14)
    ball((0.0, -0.05, 0.42), (0.28, 0.26, 0.20), cream_mat, seg=28, ring=16)

    pivot = b.data.objects.new("CroafelRoot", None)
    b.context.collection.objects.link(pivot)
    for o in list(s.objects):
        if o.type == "MESH" and not o.hide_render:
            o.parent = pivot
    pivot.rotation_euler.x = -0.15


build_croafel()
render("croafel", 3.35, cam_loc=(0.0, -6.5, 4.4))

b.ops.wm.save_as_mainfile(filepath=str(src / "menu-3d.blend"))
print("MENU_3D_ALL_OK")
