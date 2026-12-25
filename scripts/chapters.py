import bpy as b
import bmesh
import math
import pathlib
import random
from mathutils import Vector, Matrix

root = pathlib.Path.cwd()
out = root / "public/product"
out.mkdir(exist_ok=True)
src = root / "assets/source"

b.ops.wm.read_factory_settings(use_empty=True)


def export(name):
    b.ops.export_scene.gltf(
        filepath=str(src / (name + ".glb")),
        export_materials="NONE",
        export_yup=True,
        export_tangents=False,
    )


def lathe(name, profile, n=96):
    verts = [
        (r * math.sin(i * math.tau / n), -r * math.cos(i * math.tau / n), z)
        for r, z in profile
        for i in range(n)
    ]
    faces = [
        (j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i)
        for j in range(len(profile) - 1)
        for i in range(n)
    ]
    mesh = b.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = b.data.objects.new(name, mesh)
    b.context.collection.objects.link(obj)
    for p in mesh.polygons:
        p.use_smooth = True
    return obj


def build_splash(name, radius_base, z_base, arc_span, height_amp, phase, seed, droplet_count=7):
    """Build an organic swept liquid splash crown ribbon + satellite teardrop droplets."""
    rng = random.Random(seed)
    bm = bmesh.new()
    n_u = 84
    n_v = 12

    ring_verts = []
    for i in range(n_u):
        u = i / (n_u - 1)
        ang = phase + (u - 0.5) * arc_span
        taper = math.sin(u * math.pi) ** 0.58

        # Radial sweep rising into cresting waves
        r = radius_base * (
            1.0
            + 0.16 * math.sin(u * math.pi * 2.0 + phase)
            + 0.08 * math.cos(u * math.pi * 5.0)
            + 0.11 * u
        )
        z = z_base + height_amp * (
            0.65 * math.sin(u * math.pi)
            + 0.28 * math.sin(u * math.pi * 3.0 + 0.6)
            + 0.14 * math.cos(u * math.pi * 6.0)
        )

        # Tangent & local frame along curve
        center = Vector((r * math.cos(ang), r * math.sin(ang), z))
        radial = Vector((math.cos(ang), math.sin(ang), 0.0))
        up = Vector((0.0, 0.0, 1.0))

        # Flattened curling ribbon thickness
        width = (0.045 + 0.135 * taper) * (0.8 + 0.35 * math.sin(u * math.pi * 4.0) ** 2)
        thick = 0.022 + 0.042 * taper
        twist = 0.55 * math.sin(u * math.pi * 2.5 + phase)

        c_tw, s_tw = math.cos(twist), math.sin(twist)
        ax1 = radial * c_tw + up * s_tw
        ax2 = -radial * s_tw + up * c_tw

        ring = []
        for j in range(n_v):
            phi = j * math.tau / n_v
            # Subtle crown lip flare
            fl = 1.0 + 0.22 * math.cos(phi * 3.0 + u * 8.0) * taper
            pos = center + ax1 * (math.cos(phi) * thick * fl) + ax2 * (math.sin(phi) * width * fl)
            ring.append(bm.verts.new(pos))
        ring_verts.append(ring)

    # Connect tube rings
    for i in range(n_u - 1):
        for j in range(n_v):
            nj = (j + 1) % n_v
            bm.faces.new(
                (ring_verts[i][j], ring_verts[i + 1][j], ring_verts[i + 1][nj], ring_verts[i][nj])
            )

    # Cap ends
    bm.faces.new(list(reversed(ring_verts[0])))
    bm.faces.new(ring_verts[-1])

    # Add sculpted teardrop satellite droplets around the splash crest
    for d in range(droplet_count):
        ang = phase + rng.uniform(-arc_span * 0.56, arc_span * 0.56)
        r = radius_base * rng.uniform(1.06, 1.42)
        z = z_base + height_amp * rng.uniform(0.32, 1.18)
        sz = rng.uniform(0.038, 0.088)
        drop_res = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=sz)
        for v in drop_res["verts"]:
            # Stretch top slightly into a teardrop
            if v.co.z > 0:
                v.co.z *= 1.45
                v.co.x *= 0.85
                v.co.y *= 0.85
            rot = Matrix.Rotation(rng.uniform(-0.6, 0.6), 3, "X") @ Matrix.Rotation(ang, 3, "Z")
            v.co = rot @ v.co + Vector((r * math.cos(ang), r * math.sin(ang), z))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = b.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    obj = b.data.objects.new(name, mesh)
    b.context.collection.objects.link(obj)
    for p in mesh.polygons:
        p.use_smooth = True
    return obj


# Iced latte tumbler & contents
lathe(
    "Glass",
    [
        (0, -1.36),
        (0.61, -1.36),
        (0.65, -1.35),
        (0.68, -1.31),
        (0.912, 1.19),
        (0.94, 1.21),
        (0.95, 1.25),
        (0.93, 1.28),
        (0.90, 1.28),
        (0.889, 1.24),
        (0.659, -1.27),
        (0.62, -1.30),
        (0, -1.30),
    ],
)
lathe(
    "Milk",
    [
        (0, -1.29),
        (0.616, -1.29),
        (0.65, -1.26),
        (0.744, -0.24),
        (0.741, -0.22),
        (0.70, -0.21),
        (0, -0.21),
    ],
)
lathe(
    "Brew",
    [
        (0, -0.215),
        (0.733, -0.215),
        (0.749, -0.20),
        (0.849, 0.88),
        (0.843, 0.90),
        (0.81, 0.91),
        (0, 0.91),
    ],
)
lathe(
    "Cover",
    [
        (0, 1.27),
        (0.93, 1.27),
        (0.97, 1.26),
        (0.98, 1.28),
        (0.97, 1.32),
        (0.91, 1.33),
        (0.86, 1.35),
        (0.83, 1.39),
        (0.81, 1.40),
        (0.72, 1.40),
        (0.69, 1.37),
        (0, 1.37),
    ],
)

# Organically melted beveled ice cube
b.ops.mesh.primitive_cube_add(size=0.50)
ice = b.context.object
ice.name = "Ice"
bev = ice.modifiers.new("Rounded", "BEVEL")
bev.width = 0.095
bev.segments = 4
b.ops.object.modifier_apply(modifier=bev.name)
bm_ice = bmesh.new()
bm_ice.from_mesh(ice.data)
for v in bm_ice.verts:
    x, y, z = v.co
    # Gentle multi-frequency organic melt wobble
    wobble = (
        0.018 * math.sin(10.5 * x + 6.2 * y)
        + 0.014 * math.cos(11.3 * y - 8.4 * z)
        + 0.010 * math.sin(16.0 * z + 5.1 * x)
    )
    v.co *= 1.0 + wobble * 1.6
bmesh.ops.recalc_face_normals(bm_ice, faces=bm_ice.faces)
bm_ice.to_mesh(ice.data)
bm_ice.free()
for p in ice.data.polygons:
    p.use_smooth = True

# Sculpted coffee & milk splash ribbons with floating droplets
build_splash(
    "CoffeeSplash",
    radius_base=1.18,
    z_base=0.38,
    arc_span=math.pi * 1.52,
    height_amp=0.62,
    phase=-0.25,
    seed=11,
    droplet_count=9,
)
build_splash(
    "MilkSplash",
    radius_base=1.06,
    z_base=-0.42,
    arc_span=math.pi * 1.46,
    height_amp=0.50,
    phase=1.85,
    seed=29,
    droplet_count=8,
)

b.ops.wm.save_as_mainfile(filepath=str(src / "latte.blend"))
export("latte")

# Upgraded split cookie with craggy 3D fracture seam + sculpted broken chocolate Chunk
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(src / "cookie.glb"))
obj = next(o for o in b.data.objects if o.type == "MESH")
orig = obj.data.copy()

for i, sign in enumerate([-1, 1]):
    half = obj if not i else obj.copy()
    if i:
        b.context.collection.objects.link(half)
    half.name = ["Left", "Right"][i]
    half.data = orig.copy()
    bm = bmesh.new()
    bm.from_mesh(half.data)
    cut = bmesh.ops.bisect_plane(
        bm,
        geom=list(bm.verts) + list(bm.edges) + list(bm.faces),
        plane_co=(0, 0, 0),
        plane_no=(sign, 0, 0),
        clear_inner=True,
        dist=0.00001,
    )
    edges = [e for e in cut["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
    caps = bmesh.ops.holes_fill(bm, edges=edges, sides=0)["faces"]
    bmesh.ops.triangulate(bm, faces=caps)
    # Subdivide cap slightly for richer craggy break interior
    bmesh.ops.subdivide_edges(bm, edges=list({e for f in caps for e in f.edges}), cuts=1, use_grid_fill=True)
    for v in bm.verts:
        x, y, z = v.co
        # Fade displacement cleanly away from the central fracture seam
        mask = max(0.0, 1.0 - abs(x) * 2.8) ** 1.35
        crag = (
            0.052 * math.sin(13.0 * y + 7.5 * z)
            + 0.031 * math.cos(29.0 * y - 19.0 * z)
            + 0.019 * math.sin(47.0 * z + 23.0 * y)
            + 0.024 * math.sin(5.5 * y)
        )
        v.co.x += crag * mask
        # Tiny vertical roughness along the fractured edge
        if abs(x) < 0.14:
            v.co.z += 0.014 * math.sin(31.0 * y + 17.0 * z) * mask
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(half.data)
    bm.free()

# Irregular beveled chocolate chunk node to replace low-poly dodecahedrons
rng_c = random.Random(42)
bm_ch = bmesh.new()
bmesh.ops.create_cube(bm_ch, size=1.35)
for v in bm_ch.verts:
    v.co.x *= rng_c.uniform(0.82, 1.24)
    v.co.y *= rng_c.uniform(0.68, 1.06)
    v.co.z *= rng_c.uniform(0.76, 1.22)
bmesh.ops.bevel(
    bm_ch,
    geom=list(bm_ch.edges),
    offset=0.14,
    segments=2,
    affect="EDGES",
    clamp_overlap=True,
)
bmesh.ops.recalc_face_normals(bm_ch, faces=bm_ch.faces)
chunk_mesh = b.data.meshes.new("Chunk")
bm_ch.to_mesh(chunk_mesh)
bm_ch.free()
chunk_obj = b.data.objects.new("Chunk", chunk_mesh)
chunk_obj.hide_render = True
b.context.collection.objects.link(chunk_obj)
for p in chunk_mesh.polygons:
    p.use_smooth = True

b.ops.wm.save_as_mainfile(filepath=str(src / "split.blend"))
export("split")
print("CHAPTERS_BUILD_OK")
