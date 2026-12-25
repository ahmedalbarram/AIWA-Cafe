import bpy as b, math, pathlib, json
root=pathlib.Path.cwd()
out=root/'public/product'
out.mkdir(exist_ok=True)
src=root/'assets/source'
b.ops.wm.read_factory_settings(use_empty=True)
def export(name):
    b.ops.export_scene.gltf(filepath=str(src/(name+'.glb')),export_materials='NONE',export_yup=True,export_tangents=False)
def lathe(name,profile):
    n=96
    verts=[(r*math.sin(i*math.tau/n),-r*math.cos(i*math.tau/n),z) for r,z in profile for i in range(n)]
    faces=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(profile)-1) for i in range(n)]
    mesh=b.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    obj=b.data.objects.new(name,mesh)
    b.context.collection.objects.link(obj)
    for p in mesh.polygons:p.use_smooth=True
lathe('Paper',[(0,-1.14),(.68,-1.14),(.68,-1.19),(.69,-1.21),(.715,-1.21),(.725,-1.2),(.73,-1.16),(.73,-1.14),(.956,1.06),(.956,1.10),(0,1.1)])
lathe('Lip',[(.94,.99),(.966,1),(.986,1.02),(.99,1.06),(.97,1.1),(.94,1.11)])
lathe('Lid',[(0,1.055),(.99,1.055),(1.012,1.06),(1.025,1.08),(1.025,1.11),(1.019,1.12),(1.015,1.125),(1.015,1.132),(1.023,1.14),(1.023,1.17),(1.016,1.19),(.998,1.20),(.947,1.205),(.934,1.22),(.894,1.36),(.88,1.383),(.855,1.39),(.77,1.39),(.75,1.385),(.736,1.37),(.716,1.30),(.705,1.29),(.68,1.285),(.62,1.285),(.61,1.29),(.60,1.305),(.59,1.31),(0,1.31)])
b.ops.wm.save_as_mainfile(filepath=str(src/'concept.blend'))
export('cup')
for name,path in [('cookie','cookie-with-chocolate-chips/unpacked/model/Cookie_0001_LOD0.fbx'),('bean','coffee-bean-pbr/source/coffee_bean_sketchfab.fbx')]:
    b.ops.wm.read_factory_settings(use_empty=True)
    b.ops.import_scene.fbx(filepath=str(src/path))
    obj=next(o for o in b.context.scene.objects if o.type=='MESH')
    b.context.view_layer.objects.active=obj
    obj.select_set(True)
    b.ops.object.origin_set(type='ORIGIN_GEOMETRY',center='BOUNDS')
    obj.location=(0,0,0)
    obj.scale*=2/max(obj.dimensions)
    obj.name=name
    b.ops.object.transform_apply(location=True,rotation=True,scale=True)
    export(name)
im=b.data.images.load(str(root/'downloaded-3d/studio-hdri/studio_small_09_4k.exr'))
im.scale(1024,512)
im.file_format='HDR'
im.filepath_raw=str(out/'studio.hdr')
im.save()
