"""Blender 5.3.1 • small reusable product meshes, local axes Z-up.
Run through scripts/film-build.ps1 with the desired batch number.
The animation player assigns materials by mesh name and scrubs local transforms.
"""
import bpy as b
from pathlib import Path
from math import sin,cos,tau,pi
import sys
dest=Path(__file__).resolve().parents[1]/'assets/source/film'
dest.mkdir(exist_ok=True)
batch=int(sys.argv[-1])

def reset():
    b.ops.wm.read_factory_settings(use_empty=True)

def save(key):
    b.ops.export_scene.gltf(filepath=str(dest/(key+'.glb')),export_format='GLB',
        export_materials='NONE',export_texcoords=False,export_yup=True)

def finish(o,name,bevel=0):
    o.name=name
    if bevel:
        b.ops.object.transform_apply(location=False,rotation=False,scale=True)
        mod=o.modifiers.new("rolled edges","BEVEL")
        mod.width=bevel
        mod.segments=3
        mod.harden_normals=True
        b.ops.object.modifier_apply(modifier=mod.name)
    for f in o.data.polygons:
        f.use_smooth=True
    return o

def lathe(name,profile,n=56):
    vs=[(r*cos(tau*j/n),r*sin(tau*j/n),z) for r,z in profile for j in range(n)]
    faces=[]
    for i in range(len(profile)-1):
        for j in range(n):
            a=i*n+j
            k=i*n+(j+1)%n
            faces.append((a,k,k+n,a+n))
    m=b.data.meshes.new(name)
    m.from_pydata(vs,[],faces)
    m.update()
    o=b.data.objects.new(name,m)
    b.context.collection.objects.link(o)
    return finish(o,name)

def ball(name,loc,scale):
    b.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=loc)
    o=b.context.object
    o.scale=scale
    return finish(o,name)

def box(name,loc,dim,r=.04):
    b.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=b.context.object
    o.dimensions=dim
    return finish(o,name,r)

def loop(name,loc,r,t,rot=(0,0,0)):
    b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=48,minor_segments=10,location=loc,rotation=rot)
    return finish(b.context.object,name)

def disk(name,z,r,h):
    b.ops.mesh.primitive_cylinder_add(vertices=56,radius=r,depth=h,location=(0,0,z))
    return finish(b.context.object,name,min(.024,h*.25))

if batch==1:
    for key,r,h in [('short',.84,.58),('mug',1,.75),('tea',.85,.88),('tall',.76,1.25)]:
        reset()
        glass=key in ['tea','tall']
        t=.026 if glass else .072
        base=r*(.79 if glass else .54)
        profile=[(.001,-h),(base-.06,-h),(base,-h+.025),
            (base+.04,-h+.12),(r*.95,-.18 if not glass else h*.44),
            (r,h-.08),(r,h),(r-t*.5,h+t*.36),(r-t,h),
            (r-t,h-.08),(r*.95-t,-.18 if not glass else h*.44),
            (base,-h+.14),(.001,-h+.14)]
        lathe("Glass" if glass else "Body",profile)
        loop("Trim",(0,0,h-.02),r,.009)
        if key!='tall':
            handle=loop("Grip",(r+.12,0,.02),h*.52,t+.036,(pi/2,0,0))
            handle.scale.x=1.14
            lathe("Saucer",[(.001,-h-.09),(.63,-h-.09),(1.27,-h+.05),(1.34,-h+.11),(1.34,-h+.14),(1.31,-h+.14),(.72,-h-.004),(.001,-h-.004)])
            loop("Edge",(0,0,-h+.13),1.335,.012)
        save(key)
if batch==2:
    for key,r,h in [('juice',.87,1.08),('cooler',.69,1.34),('shake',.92,1.23),('bottle',.58,1.57),('can',.69,1.18)]:
        reset()
        if key=='can':
            lathe('Body',[(.001,-h),(.56,-h),(r,-h+.13),(r,h-.15),(.58,h-.02),(.58,h)])
            disk('Seal',h,.58,.04)
            loop('Rim',(0,0,h),.59,.026)
            loop('Pull',(0,.07,h+.041),.122,.034).scale.y=1.48
            loop('Base',(0,0,-h),.57,.023)
        elif key=='bottle':
            lathe('Glass',[(.001,-h),(r-.11,-h),(r,-h+.11),(r,.63),(.5,.84),(.27,1.08),(.24,1.19),(.24,1.45),(.214,1.45),(.214,1.12)])
            for i in range(6):
                loop('Rib'+str(i),(0,0,-1.31+i*.118),r,.022)
            disk('Seal',1.43,.267,.28)
        else:
            base=.73*r if key!='cooler' else .91*r
            lathe('Glass',[(.001,-h),(base,-h),(base+.024,-h+.1),(r,h),(r-.027,h),(base-.026,-h+.16),(.001,-h+.16)])
            loop('Rim',(0,0,h),r,.016)
            box('Ice',(0,0,0),(.34,.34,.34),.056)
        save(key)
def join(parts,key):
    b.ops.object.select_all(action='DESELECT')
    for o in parts:
        o.select_set(True)
    b.context.view_layer.objects.active=parts[0]
    b.ops.object.join()
    parts[0].name=key

def wedge(name,z,depth,r):
    b.ops.mesh.primitive_cylinder_add(vertices=40,radius=r,depth=depth,location=(0,0,z))
    o=b.context.object
    for v in o.data.vertices:
        v.co.x *= max(.24,1+v.co.y*.64)
    return finish(o,name,.038)

def waffle():
    box('Crust',(0,0,-.08),(2.34,2.34,.27),.11)
    grid=[]
    for i in range(-4,5):
        grid.append(box('ridge',(i*.276,0,.083),(.104,2.26,.145),.042))
        grid.append(box('ridge',(0,i*.276,.083),(2.26,.104,.145),.042))
    join(grid,'Grid')

if batch==3:
    reset()
    waffle()
    save('waffle')
    reset()
    lathe("Crust",[(.001,-.6),(.95,-.6),(1,-.54),(.82,.46),(.78,.52),(.55,.52),(.36,.43),(.001,.39)])
    disk("Heart",.49,.43,.08)
    save('molten')
    reset()
    wedge('Crust',-.49,.24,1.08)
    wedge('Cream',.02,.8,1.065)
    wedge('Glaze',.45,.08,1.08)
    save('slice')
    reset()
    lathe('Dish',[(.001,-.91),(.55,-.91),(.61,-.88),(.23,-.78),(.19,-.56),(.45,-.47),(.94,-.18),(1,.08),(.98,.1),(.9,.06),(.64,-.14),(.001,-.4)])
    ball('Cream',(0,0,.33),(.85,.85,.84))
    for i in range(12):
        a=i*tau/12
        ball('Curl'+str(i),(.71*sin(a),.71*cos(a),.19+.026*sin(3*a)),(.18,.17,.14))
    save('scoop')

if batch==4:
    # 1. filling.glb — pairs with Poly Haven CC0 croissant.glb
    reset()
    lathe('Plate',[(.001,-.62),(.86,-.62),(1.34,-.50),(1.43,-.44),(1.43,-.41),(1.39,-.41),(.90,-.53),(.001,-.53)])
    bt=box('Butter',(0,-.06,.04),(.56,.34,.22),.07)
    bt.rotation_euler=(.08,.12,.22)
    ch=box('Cheese',(0,.02,.04),(1.46,.90,.075),.025)
    for v in ch.data.vertices:
        v.co.z+=.028*sin(v.co.x*3.1)*cos(v.co.y*2.4)
    ch.rotation_euler=(0,0,.11)
    tk=box('Turkey',(0,-.04,-.06),(1.34,.84,.065),.022)
    for v in tk.data.vertices:
        v.co.z+=.038*sin(v.co.x*3.8)+.018*cos(v.co.y*4.1)
    tk.rotation_euler=(0,0,-.09)
    lf=box('Leaf',(0,.0,.0),(1.52,.98,.045),.016)
    for v in lf.data.vertices:
        v.co.z+=.042*sin(v.co.x*4.7+v.co.y*2.2)+.02*cos(v.co.y*6.2)
    lf.location=(0,.04,-.12)
    save('filling')

    # 2. sandwich.glb — exploded toasted panini stack
    reset()
    box('Board',(0,0,-.66),(2.42,1.56,.14),.04)
    box('Bottom',(0,0,-.34),(1.94,1.18,.28),.09)
    gl=box('Greens',(0,0,-.14),(1.82,1.10,.065),.018)
    for v in gl.data.vertices:
        v.co.z+=.036*sin(v.co.x*5.2+v.co.y*2.5)+.016*cos(v.co.y*6.4)
    box('Core',(0,0,.05),(1.74,1.04,.24),.06)
    sc=box('Cheese',(0,0,.22),(1.76,1.06,.07),.022)
    sc.rotation_euler=(0,0,.14)
    for v in sc.data.vertices:
        v.co.z+=.018*sin(v.co.x*3.5)*cos(v.co.y*2.9)
    box('Top',(0,0,.44),(1.94,1.18,.30),.10)
    sears=[]
    for i in range(-2,3):
        s=box('sear',(i*.34,0,.595),(.095,1.02,.038),.012)
        s.rotation_euler=(0,0,-.44)
        sears.append(s)
    join(sears,'Grill')
    save('sandwich')

    # 3. croafel.glb — pressed oval-crescent croissant-waffle hybrid
    reset()
    base=disk('Base',-.04,1.0,.28)
    for v in base.data.vertices:
        v.co.x*=1.28
        v.co.y*=.88+.14*cos(v.co.x*1.1)
        v.co.y+=.10*(1-min(1,(v.co.x/1.28)**2))
    ridges=[]
    for i in range(-3,4):
        x=i*.30
        span=1.62*max(.28,(1-(x/1.22)**2)**.5)
        ridges.append(box('ridge',(x,.04,.13),(.085,span,.115),.035))
    for i in range(-2,3):
        y=i*.27
        span=2.36*max(.32,(1-(y/.88)**2)**.5)
        ridges.append(box('ridge',(0,y+.04,.13),(span,.085,.115),.035))
    join(ridges,'Pockets')
    swirls=[
        ball('p0',(0,.02,.29),(.39,.36,.17)),
        ball('p1',(.02,.03,.41),(.26,.25,.15)),
        ball('p2',(0,.02,.52),(.13,.13,.12)),
    ]
    join(swirls,'Cream')
    save('croafel')
