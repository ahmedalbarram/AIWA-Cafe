import bpy as b
import math
import pathlib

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


def paper_radius(z):
    # Matches the linear body wall from (.73, -1.14) to (.956, 1.06)
    return 0.73 + (0.956 - 0.73) * ((z + 1.14) / 2.20)


def corrugated_sleeve(name, z_bot=-0.88, z_top=0.46, n_theta=144, n_z=12, flutes=48):
    verts = []
    # Inner bottom edge -> outer corrugated body -> inner top edge
    rings = []

    def add_ring(z, r_offset, flute_amp=0.0):
        idx_start = len(verts)
        base_r = paper_radius(z) + r_offset
        for i in range(n_theta):
            ang = i * math.tau / n_theta
            rib = flute_amp * (0.5 + 0.5 * math.sin(ang * flutes))
            r = base_r + rib
            verts.append((r * math.sin(ang), -r * math.cos(ang), z))
        rings.append(idx_start)

    # Bottom tucked lip
    add_ring(z_bot, 0.002, 0.0)
    add_ring(z_bot, 0.015, 0.002)
    for k in range(n_z + 1):
        t = k / n_z
        z = z_bot + (z_top - z_bot) * t
        # Soften fluting gently right at the top and bottom rolled edges
        edge = math.sin(t * math.pi) ** 0.25
        add_ring(z, 0.016, 0.0075 * edge)
    add_ring(z_top, 0.015, 0.002)
    add_ring(z_top, 0.002, 0.0)

    faces = []
    for r_i in range(len(rings) - 1):
        a0 = rings[r_i]
        b0 = rings[r_i + 1]
        for i in range(n_theta):
            ni = (i + 1) % n_theta
            faces.append((a0 + i, a0 + ni, b0 + ni, b0 + i))

    mesh = b.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = b.data.objects.new(name, mesh)
    b.context.collection.objects.link(obj)
    for p in mesh.polygons:
        p.use_smooth = True
    return obj


# Paper cup body (recessed bottom rim, smooth tapered wall)
lathe(
    "Paper",
    [
        (0, -1.14),
        (0.68, -1.14),
        (0.68, -1.19),
        (0.692, -1.21),
        (0.715, -1.21),
        (0.726, -1.20),
        (0.73, -1.16),
        (0.73, -1.14),
        (0.956, 1.06),
        (0.956, 1.10),
        (0, 1.10),
    ],
)

# Rolled top paper lip
lathe(
    "Lip",
    [
        (0.94, 0.99),
        (0.966, 1.00),
        (0.986, 1.02),
        (0.992, 1.06),
        (0.972, 1.10),
        (0.94, 1.11),
    ],
)

# Refined specialty cafe lid with crisp snap rim, beveled shoulder, and recessed sip-well
lathe(
    "Lid",
    [
        (0, 1.055),
        (0.99, 1.055),
        (1.015, 1.062),
        (1.032, 1.084),
        (1.034, 1.115),
        (1.022, 1.126),
        (1.016, 1.132),
        (1.026, 1.146),
        (1.028, 1.178),
        (1.018, 1.198),
        (0.992, 1.212),
        (0.948, 1.218),
        (0.934, 1.236),
        (0.902, 1.358),
        (0.888, 1.388),
        (0.862, 1.402),
        (0.785, 1.406),
        (0.752, 1.396),
        (0.732, 1.374),
        (0.714, 1.305),
        (0.696, 1.288),
        (0.648, 1.282),
        (0.625, 1.286),
        (0.610, 1.304),
        (0.588, 1.314),
        (0.520, 1.316),
        (0, 1.312),
    ],
)

# Original corrugated kraft sleeve
corrugated_sleeve("Sleeve")

b.ops.wm.save_as_mainfile(filepath=str(src / "concept.blend"))
export("cup")

# Re-export normalized cookie & coffee bean GLBs from supplied assets
for name, path in [
    ("cookie", "cookie-with-chocolate-chips/unpacked/model/Cookie_0001_LOD0.fbx"),
    ("bean", "coffee-bean-pbr/source/coffee_bean_sketchfab.fbx"),
]:
    b.ops.wm.read_factory_settings(use_empty=True)
    b.ops.import_scene.fbx(filepath=str(src / path))
    obj = next(o for o in b.context.scene.objects if o.type == "MESH")
    b.context.view_layer.objects.active = obj
    obj.select_set(True)
    b.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
    obj.location = (0, 0, 0)
    obj.scale *= 2 / max(obj.dimensions)
    obj.name = name
    b.ops.object.transform_apply(location=True, rotation=True, scale=True)
    export(name)

# Downsize CC0 HDRI from 4K EXR to 1024x512 Radiance HDR
im = b.data.images.load(str(root / "downloaded-3d/studio-hdri/studio_small_09_4k.exr"))
im.scale(1024, 512)
im.file_format = "HDR"
im.filepath_raw = str(out / "studio.hdr")
im.save()
print("PRODUCT_BUILD_OK")
