"""Original normalized liquid surfaces for reversible AIWA scroll playback."""
import bpy
from math import sin, cos, tau
from pathlib import Path

bpy.ops.wm.read_factory_settings(use_empty=True)
root = Path(__file__).resolve().parents[1]
def surface(name, rows, columns, sample):
    points = [sample(i/rows, tau*j/columns) for i in range(rows+1) for j in range(columns)]
    faces = []
    for i in range(rows):
        for j in range(columns):
            a = i*columns+j
            b = i*columns+(j+1)%columns
            faces.append((a,b,b+columns,a+columns))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(points, [], faces)
    mesh.update()
    for face in mesh.polygons:
        face.use_smooth = True
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)

def stream(t,a):
    r=(.048+.038*t*t+.055*(1-t)**16)*(1+.08*sin(4*a+19*t)+.05*sin(29*t))
    return (.44*t*t+.012*sin(t*12)+r*cos(a),r*sin(a),t*3.6)

def crown(t,a):
    r=.16+.36*t+.04*sin(7*a)*t
    h=t**3*(.11+.29*abs(sin(4*a))**6+.05*sin(a*13))
    return (r*cos(a),r*sin(a),h)

surface("Ribbon",48,16,stream)
surface("Crown",8,96,crown)
bpy.ops.export_scene.gltf(filepath=str(root/"public/product/film-pour.glb"),export_format='GLB',export_materials='NONE',export_texcoords=False)
