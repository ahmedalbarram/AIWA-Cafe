import bpy,json,os
root='C:/AIWA-Project'
files=[('cookie-vnouk','assets/source/chocolate-chip-cookie/source/raw (1).glb'),('cookie-texturecan','assets/source/cookie-with-chocolate-chips/unpacked/model/Cookie_0001_LOD0.fbx'),('bean','assets/source/coffee-bean-pbr/source/coffee_bean_sketchfab.fbx'),('ice','assets/source/ice-cube/unpacked/Ice.fbx')]
report=[]
for name,path in files:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try:
        if path.endswith('.glb'): bpy.ops.import_scene.gltf(filepath=root+'/'+path)
        else: bpy.ops.import_scene.fbx(filepath=root+'/'+path)
        meshes=[o for o in bpy.data.objects if o.type=='MESH']
        report.append(dict(name=name,file=path,triangles=sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in meshes),objects=[dict(name=o.name,dimensions=list(o.dimensions),vertices=len(o.data.vertices),uv_layers=len(o.data.uv_layers),materials=[m.name for m in o.data.materials if m]) for o in meshes],images=[dict(name=i.name,size=list(i.size),filepath=i.filepath,packed=bool(i.packed_file)) for i in bpy.data.images]))
    except Exception as e: report.append(dict(name=name,error=str(e)))
with open(root+'/docs/geometry-audit.json','w') as f: json.dump(report,f,indent=2)
