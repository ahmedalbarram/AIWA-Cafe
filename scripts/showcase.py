import bpy as b, math, pathlib, random
from mathutils import Vector
from math import sin,cos,pi
root=pathlib.Path.cwd()
out=root/'public/showcase'
out.mkdir(exist_ok=True)
src=root/'assets/source'
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=7
s.cycles.use_denoising=True
s.render.resolution_x=s.render.resolution_y=480
s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.image_settings.file_format='WEBP'
s.render.image_settings.color_mode='RGBA'
s.render.image_settings.quality=91
s.world=b.data.worlds.new('Cream studio')
s.world.color=(.35,.31,.27)
b.ops.object.camera_add(location=(0,-7,4))
cam=b.context.object
cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.type='ORTHO'
s.camera=cam
for loc,power,size in [((-3,-4,5),520,4),((3,2,3),460,3),((1,-4,1),80,3)]:
 b.ops.object.light_add(type='AREA',location=loc)
 l=b.context.object
 l.rotation_euler=(-l.location).to_track_quat('-Z','Y').to_euler()
 l.data.energy=power
 l.data.size=size
def mat(name,color,rough=.45):
 m=b.data.materials.new(name)
 m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*color,1)
 p.inputs['Roughness'].default_value=rough
 return m
def use(o,m):
 o.data.materials.clear()
 o.data.materials.append(m)
 return o
def ball(loc,scale,m):
 b.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=20,location=loc)
 o=use(b.context.object,m)
 o.scale=scale
 b.ops.object.shade_smooth()
 return o
def cyl(z,r,h,m,top=None):
 b.ops.mesh.primitive_cone_add(vertices=96,radius1=r,radius2=top or r,depth=h,location=(0,0,z))
 o=use(b.context.object,m)
 mod=o.modifiers.new('Soft edges','BEVEL')
 mod.width=.026
 mod.segments=3
 return o
def ring(loc,r,t,m):
 b.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=80,location=loc)
 o=use(b.context.object,m)
 b.ops.object.shade_smooth()
 return o
def render(name,size):
 cam.data.ortho_scale=size
 s.render.filepath=str(out/(name+'.webp'))
 b.ops.render.render(write_still=True)
 for o in list(s.objects):
  if o.type=='MESH':
   o.hide_render=True
   o.name=name+'_'+o.name
cream=mat('Porcelain',(.99,.88,.68),.22)
coffee=mat('Crema',(.37,.107,.026),.27)
foam=mat('Foam',(1,.93,.78))
choc=mat('Chocolate',(.049,.012,.004),.35)
def mug():
 ball((0,0,-.23),(1,1,.50),cream)
 cyl(.02,1,.49,cream)
 ring((0,0,.26),.962,.049,cream)
 ring((1,0,-.08),.36,.087,cream).rotation_euler.x=pi/2
 cyl(.263,.927,.025,coffee)
 for i in range(5):
  for sign in [-1,1]:
   a=ball((sign*(.23-.036*i),.28-.134*i,.28),(.37-.063*i,.13-.014*i,.009),foam)
   a.rotation_euler.z=sign*.42
 ball((0,0,.28),(.024,.56,.01),foam)
mug()
render('flat',3.16)
b.ops.import_scene.gltf(filepath=str(src/'cookie.glb'))
cookie=next(o for o in s.objects if o.type=='MESH' and not o.hide_render)
cookie.rotation_euler=(-.52,.17,-.4)
base=mat('Baked',(.5,.3,.1))
n=base.node_tree.nodes
links=base.node_tree.links
p=n.get('Principled BSDF')
def texture(key):
 t=n.new('ShaderNodeTexImage')
 t.image=b.data.images.load(str(root/('public/product/cookie-'+key+'.webp')))
 return t
tex=texture('color')
normal=texture('normal')
normal.image.colorspace_settings.name='Non-Color'
nm=n.new('ShaderNodeNormalMap')
links.new(normal.outputs[0],nm.inputs['Color'])
links.new(nm.outputs[0],p.inputs['Normal'])
mix=n.new('ShaderNodeMixRGB')
mix.blend_type='MULTIPLY'
mix.inputs[0].default_value=1
links.new(tex.outputs[0],mix.inputs[1])
links.new(mix.outputs[0],p.inputs[0])
use(cookie,base)
random.seed(22)
chips=[]
for i in range(18):
 a=i*2.4
 r=.84*((i+1)/18)**.5
 b.ops.mesh.primitive_cube_add(size=random.uniform(.105,.18))
 c=use(b.context.object,choc)
 c.parent=cookie
 c.location=(r*cos(a),r*sin(a),.076)
 c.rotation_euler=(.37,.36,a)
 bevel=c.modifiers.new('Rounded','BEVEL')
 bevel.width=.024
 bevel.segments=3
 chips.append(c)
for name,tint in [('cookie',(1.34,.93,.61)),('velvet',(1.2,.052,.09)),('cocoa',(.21,.14,.11))]:
 for c in chips:
  c.hide_render=False
  use(c,foam if name=='velvet' else choc)
 cookie.hide_render=False
 mix.inputs[2].default_value=(*tint,1)
 render(name,2.26)
for i in range(-5,6):
 t=i/5
 x=t*1.35
 y=-.74*t*t
 roll=ball((x,y,.04*cos(t*pi)),(.39-.19*abs(t),.69-.53*abs(t)**1.45,.57-.46*abs(t)**1.6),mat('Brioche',(.64+.14*cos(i*2),.185+.063*cos(i*2),.021),.34))
 roll.rotation_euler.z=-.94*t
 for v in roll.data.vertices:
  v.co*=1+.018*sin(42*v.co.x)+random.random()*.024
render('pastry',3.5)
for name,colors in [('fresh',[(1,.25,.007),(1,.44,.016),(1,.34,.01)]),('latte',[(.97,.73,.46),(.56,.258,.09),(.18,.046,.009)])]:
 for i,color in enumerate(colors):
  cyl(-.85+i*.75,.69+.055*i,.765,mat('Layer',color,.26),.745+.055*i)
 ring((0,0,1.14),.869,.041,cream)
 ring((0,0,-1.23),.67,.035,cream)
 for i in range(7):
  b.ops.mesh.primitive_cube_add(size=.445,location=(.52*cos(i*2.4),.51*sin(i*2.4),.93+.06*cos(i)))
  ice=use(b.context.object,mat('Ice',(.98,.76,.4) if name=='fresh' else (.54,.29,.136),.14))
  ice.rotation_euler=(i*.27,i*.86,i*.32)
  bevel=ice.modifiers.new('Rounded','BEVEL')
  bevel.width=.082
  bevel.segments=4
 straw=cyl(1.34,.057,.98,choc)
 straw.location.x=.43
 straw.rotation_euler.y=.29
 for i in range(64):
  a=i*2.4
  z=random.uniform(-1.14,.94)
  r=.78+z*.073
  ball((r*sin(a),r*cos(a),z),(.018,.018,.026),mat('Drop',(.9,.68,.4),.08))
 if name=='fresh':
  for i in range(3):
   leaf=ball((-.44+.14*i,-.14,1.3),(.13,.052,.37),mat('Leaf',(.049,.29,.02)))
   leaf.rotation_euler.y=i*.64-.95
 render(name,3.85)
b.ops.wm.save_as_mainfile(filepath=str(src/'showcase.blend'))
