"""One shared Cycles irradiance atlas for all riding decks, curves and quarter tops."""
import bpy
from mathutils import Vector
from yard import deck, oak, hull

SIZE = 2048


def light_uv(group, pts, coords):
    if group == deck and all(y==0 for _,y,_ in pts):
        return [((12+(x+42)*24)/SIZE,(12+(z+30)*24)/SIZE) for x,_,z in pts]
    if group in (oak,hull) and coords:
        x,z = pts[0][0],pts[0][2]
        # Independent 24 texel/m strips, in the unused part of the deck atlas.
        start = (0 if x<0 else 13) if -21<z<-7 else (26 if x<-5 else 33) if z<=-21 else (40 if z<12 else 49)
        return [((12+24*(start+u))/SIZE,(1570+24*v)/SIZE) for u,v in coords]
    if group in (oak,hull) and all(y>=1 for _,y,_ in pts) and len(set(y for _,y,_ in pts))==1:
        return [((12+(z+30)*24)/SIZE,(1750+(x+12.5 if x<-5 else x-5 if x>5 and x<20 else x-17 if x>20 else x+9)*18)/SIZE) for x,_,z in pts]
    return [(2016/SIZE,2016/SIZE)]*len(pts)


def bake(objects, path):
    # Merge a temporary target from the second UV set, omitting side faces with constant UV.
    scene = bpy.context.scene
    verts,faces,uv,shapes = [],[],[],[]
    for name,obj in objects.items():
        obj.hide_render = True
        if name.startswith(('col_','animal_','token_','water_','sky_')) or not obj.data:
            continue
        data = obj.data
        offset = len(verts)
        verts.extend(tuple(v.co+obj.location) for v in data.vertices)
        for f in data.polygons:
            corners = [tuple(data.uv_layers[1].data[i].uv) for i in f.loop_indices] if len(data.uv_layers)>1 else []
            idx = [offset+i for i in f.vertices]
            if len(set(corners))>2:
                faces.append(idx)
                uv.extend(corners)
            else:
                shapes.append(idx)
    for name,faceset in [('Occluders',shapes),('UV1',faces)]:
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(verts,[],faceset)
        mesh.update()
        target = bpy.data.objects.new(name,mesh)
        scene.collection.objects.link(target)
    uv_layer = mesh.uv_layers.new(name='UV1')
    for i,xy in enumerate(uv):
        uv_layer.data[i].uv = xy
    image = bpy.data.images.new('Direct',SIZE,SIZE,float_buffer=True)
    mat = bpy.data.materials.new('Cycles')
    mat.use_nodes = True
    sample = mat.node_tree.nodes.new('ShaderNodeTexImage')
    sample.image = image
    mat.node_tree.nodes.active = sample
    mesh.materials.append(mat)
    sun = bpy.data.lights.new(name='Afternoon',type='SUN')
    sun.energy = 3.5
    sun.angle = .077
    sun.color = 1,.90,.76
    light = bpy.data.objects.new('Sun',sun)
    light.rotation_euler = Vector((-.52,.54,.82)).to_track_quat('Z','Y').to_euler()
    scene.collection.objects.link(light)
    scene.world = bpy.data.worlds.new('Sky')
    scene.world.color = .24,.34,.49
    scene.render.engine = 'CYCLES'
    scene.render.threads_mode = 'FIXED'
    scene.render.threads = 5
    scene.cycles.samples = 12
    scene.cycles.max_bounces = 2
    scene.cycles.use_denoising = False
    scene.cycles.seed = 1441
    bpy.context.view_layer.objects.active = target
    target.select_set(True)
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=6,margin_type='EXTEND')
    # Light values stay linear on disk. The lower-right white texel lights uncharted faces.
    import numpy as np
    px = np.empty(SIZE*SIZE*4,dtype='f')
    image.pixels.foreach_get(px)
    a = px.reshape((SIZE,SIZE,4))
    print('Deck irradiance',np.percentile(a[20:1536,20:2016,0],[10,50,90]))
    a[1984:,1984:,:] = 1.
    np.save(path,a[::-1,:,:3])
