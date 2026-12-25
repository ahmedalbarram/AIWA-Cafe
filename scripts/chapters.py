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
import bmesh
lathe('Glass',[(0,-1.36),(.61,-1.36),(.65,-1.35),(.68,-1.31),(.912,1.19),(.94,1.21),(.95,1.25),(.93,1.28),(.9,1.28),(.889,1.24),(.659,-1.27),(.62,-1.30),(0,-1.30)])
lathe('Milk',[(0,-1.29),(.616,-1.29),(.65,-1.26),(.744,-.24),(.741,-.22),(.70,-.21),(0,-.21)])
lathe('Brew',[(0,-.215),(.733,-.215),(.749,-.2),(.849,.88),(.843,.90),(.81,.91),(0,.91)])
lathe('Cover',[(0,1.27),(.93,1.27),(.97,1.26),(.98,1.28),(.97,1.32),(.91,1.33),(.86,1.35),(.83,1.39),(.81,1.40),(.72,1.4),(.69,1.37),(0,1.37)])
b.ops.mesh.primitive_cube_add(size=.5)
ice=b.context.object
ice.name='Ice'
bev=ice.modifiers.new('Rounded','BEVEL')
bev.width=.09
bev.segments=5
b.ops.object.modifier_apply(modifier=bev.name)
b.ops.wm.save_as_mainfile(filepath=str(src/'latte.blend'))
export('latte')
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(src/'cookie.glb'))
obj=next(o for o in b.data.objects if o.type=='MESH')
orig=obj.data.copy()
for i,sign in enumerate([-1,1]):
    half=obj if not i else obj.copy()
    if i:b.context.collection.objects.link(half)
    half.name=['Left','Right'][i]
    half.data=orig.copy()
    bm=bmesh.new()
    bm.from_mesh(half.data)
    cut=bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),plane_co=(0,0,0),plane_no=(sign,0,0),clear_inner=True,dist=.00001)
    edges=[e for e in cut['geom_cut'] if isinstance(e,bmesh.types.BMEdge)]
    caps=bmesh.ops.holes_fill(bm,edges=edges,sides=0)['faces']
    bmesh.ops.triangulate(bm,faces=caps)
    for v in bm.verts:
        x,y,z=v.co
        v.co.x+=(.045*math.sin(17*y)+.022*math.sin(47*y)+.04*math.sin(6*y))*max(0,1-abs(x)*3)
    bm.to_mesh(half.data)
    bm.free()
b.ops.wm.save_as_mainfile(filepath=str(src/'split.blend'))
export('split')
