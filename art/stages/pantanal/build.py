"""Build the Pantanal course with Blender 5.3.1. See README.md for the three passes."""
from pathlib import Path
import bpy
from mathutils import Vector
import sys
from yard import groups, origins, tags, nodes, layout, textures, deck, oak, hull
from bake import light_uv, bake

OUT = Path('public/assets/art/stages/pantanal')
block = '--blockout' in sys.argv
cache = None if block else Path(sys.argv[1])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
layout()
if not block:
    from details import dress
    dress()
    from marsh import marsh
    marsh()
    from fauna import animals
    animals()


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
    if name.startswith('token_'):
        obj.parent = objects[name[6:]]
if not block:
    # Build the pose pieces in caiman-local axes, with rigid pivots at the neck and tail.
    for name in ('animal_head','animal_tail'):
        objects[name].parent = objects['animal_caiman']
if '--bake' in sys.argv:
    bake(objects,cache/'sun.npy')
else:
    path = (OUT if block else cache)/'park.glb'
    bpy.ops.export_scene.gltf(filepath=str(path.resolve()),export_extras=True,
                              export_animations=False,export_vertex_color='ACTIVE',export_yup=True)
    if not block:
        from delivery import pack_yard
        pack_yard(path,cache,cache/'yard.glb' if '--proof' in sys.argv else OUT/'park.glb')
