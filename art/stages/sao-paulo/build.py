"""Build one tour stop from the project root. See the shared kit README."""
from pathlib import Path
import sys
import json
import subprocess
import runpy
import bpy
from mathutils import Vector
import numpy as np

root = Path(__file__).resolve().parent
sys.path.extend((str(root), str(root.parent/'pantanal')))
from kit import *
from delivery import pack_yard
import bake
stage = json.loads(Path('data/stages.json').read_text())['stages'][number]
source = root.parent / stage['id']
out = Path('public/assets/art/stages') / stage['id']
out.mkdir(exist_ok=True)
cache = Path(sys.argv[2])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
runpy.run_path(str(source / 'course.py'))
finish()
assert len(holes)==6, holes

def light_uv(group, coords, uv):
    if group==deck and all(p[1]==0 for p in coords):
        return [((500+x*11)/1024,(350+z*11)/1024) for x,_,z in coords]
    if uv and id(uv) in charts:
        index=charts[id(uv)]
        return [((16+166*(index%6)+u*10)/1024,(734+110*(index//6)+v*10)/1024) for u,v in uv]
    return [(.987,.014)]*len(coords)


def xyz(p):
    return p[0], -p[2], p[1]


objects = {}
def attach(name, data, point=(0,0,0), **extras):
    obj = bpy.data.objects.new(name, data)
    objects[name] = obj
    scene.collection.objects.link(obj)
    obj.location = xyz(point)
    for k,v in extras.items():
        obj[k] = v
    return obj


def tile(coords, uv, plate):
    name,w,h = textures[plate]
    if uv is None:
        vec = [Vector(v) for v in coords[:3]]
        n = (vec[1]-vec[0]).cross(vec[2]-vec[0])
        axis = max(range(3),key=lambda i:abs(n[i]))
        u,v = [(2,1),(0,2),(0,1)][axis]
        uv = [(p[u],p[v]) for p in coords]
    return [(u/w,v/h) for u,v in uv]


for name,(p,data) in nodes.items():
    attach(name,None,p,**data)
mat = bpy.data.materials.new('Sun')
mat.use_nodes = True
nt = mat.node_tree
nt.nodes.remove(nt.nodes.get('Principled BSDF'))
shader = nt.nodes.new('ShaderNodeBackground')
nt.links.new(nt.nodes.new('ShaderNodeVertexColor').outputs[0],shader.inputs[0])
nt.links.new(shader.outputs[0],nt.nodes.get('Material Output').inputs[0])
for name,polygons in groups.items():
    col = name.startswith('col_')
    origin = origins.get(name,(0,0,0))
    pivot = (0,0,0) if name.startswith(('animal_caiman','animal_jabiru','animal_egret')) else origin
    verts,faces,colors,uv0,uv1 = [],[],[],[],[]
    for coords,color,shade,uv in polygons:
        faces.append(range(len(verts),len(verts)+len(coords)))
        verts.extend(xyz(tuple(a-b for a,b in zip(coord,pivot))) for coord in coords)
        if not col:
            rgb = tuple(((v/255+.055)/1.055)**2.4*shade for v in bytes.fromhex(color))
            colors.extend([(*rgb,1)]*len(coords))
        if name in textures:
            uv0.extend(tile(coords,uv,name))
            if name in (deck,oak,hull):
                uv1.extend(light_uv(name,coords,uv))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    if not col:
        mesh.materials.append(mat)
        attr = mesh.color_attributes.new('Color','BYTE_COLOR','POINT')
        for item,color in zip(attr.data,colors):
            item.color = color
    for i,uv in enumerate((uv0,uv1)):
        if uv:
            attr = mesh.uv_layers.new(name='UV'+str(i))
            for corner,xy in zip(attr.data,uv):
                corner.uv = xy
    meta = tags.get(name,dict(material='metal' if name.startswith('surface_metal') else 'wood'))
    obj = attach(name,mesh,origin,**meta)

path = cache/'park.glb'
bpy.ops.export_scene.gltf(filepath=str(path.resolve()), export_extras=True, export_animations=False,
                         export_vertex_color='ACTIVE', export_yup=True)
if '--blockout' in sys.argv:
    (out/'park.glb').write_bytes(path.read_bytes())
    sys.exit(0)
# Omit moving props from static shadows.
fixed = {key:obj for key,obj in objects.items() if key not in origins}
for key in origins:
    objects[key].hide_render = True
bake.SIZE=1024
bake.bake(fixed,cache/'sun.npy')
rgb=np.load(cache/'sun.npy')
rgb[995:,995:,:]=1
np.clip(rgb*197+55,0,255).astype('uint8').tofile(cache/'sun.rgb')
subprocess.run([sys.argv[3],'-B',str(root/'atlas.py'),str(cache)],check=True)
(source/'textures').mkdir(exist_ok=True)
(source/'textures'/'sun.webp').write_bytes((cache/'sun.webp').read_bytes())
pack_yard(path,cache,out/'park.glb')
print('Finished',stage['id'],(out/'park.glb').stat().st_size)
