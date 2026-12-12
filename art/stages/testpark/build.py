"""Regenerate the original metric lab with bpy 5.3.1 from the repo root."""
from math import sin, cos, pi
from pathlib import Path
import bpy

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
groups = {}
extras = {}
floor, wood, steel = 'surface_concrete', 'surface_wood', 'surface_metal'
cream, red, ink, gold = 'ffedc9', 'cf4330', '29383f', 'ffc659'


def blender(p):
    return (p[0], -p[2], p[1])


def attach(name, data, point=(0,0,0), **tags):
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = blender(point)
    for key, value in tags.items():
        obj[key] = value
    return obj


def spline(name, a, b, material='metal', **tags):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    line = curve.splines.new('POLY')
    line.points.add(1)
    for point, xyz in zip(line.points, (a,b)):
        point.co = (*blender(xyz), 1)
    points = [float(v) for p in line.points for v in (p.co.x, p.co.z, -p.co.y)]
    attach(name, None, points=points, material=material, **tags)


def face(group, color, *coords, shade=1):
    groups.setdefault(group, []).append((coords, color, shade))


def box(group, color, x, y, z, w, h, d):
    vs = [(x+i*w, y+j*h, z+k*d) for j in (0,1) for k in (0,1) for i in (0,1)]
    for indices, shade in [('4675',1), ('0132',.52), ('0451',.74), ('2376',.84),
                            ('0264',.88), ('1573',.66)]:
        face(group, color, *(vs[int(i)] for i in indices), shade=shade)


def stripe(x, z, w, d, color=cream, y=.006):
    face(floor,color,(x,y,z),(x,y,z+d),(x+w,y,z+d),(x+w,y,z))


def pipe(x, y, z, length, color, axis=0, radius=.025, collision=None):
    def point(t, n):
        a, b = radius*cos(t*pi/6), radius*sin(t*pi/6)
        return (x+n,y+a,z+b) if axis==0 else (x+b,y+a,z-n)
    for i in range(12):
        v = [point(i,0), point(i+1,0), point(i+1,length), point(i,length)]
        face(steel,color,*v,shade=.7+.29*cos((i+1)*pi/6))
        if collision:
            face(collision,color,*v)
    for end in (0,length):
        v = [point(i,end) for i in range(12)]
        if not end:
            v.reverse()
        face(steel,ink,*v)
        if collision:
            face(collision,ink,*v)


def ramp(name, x, z, w, h, direction=1, deck=2):
    col = 'col_ramp_'+name
    extras[col] = dict(x=x,z=z,width=w,height=h,dir=direction,material='wood')
    left, right = z-w/2, z+w/2
    lip = x + direction*h
    spline('coping_'+name,(lip,h,left),(lip,h,right),dir=direction)
    pipe(lip,h,right,w,'bcc3c4',2,.048)
    def profile(i, side):
        t = i*pi/64
        return (x+direction*h*sin(t), h*(1-cos(t)), side)
    for i in range(32):
        flat = [profile(i,left),profile(i,right),profile(i+1,right),profile(i+1,left)]
        if direction<0:
            flat.reverse()
        face(col,cream,*flat)
        color = red if i in (27,28) else cream if i==26 else ['dcab78','e2b682'][i%2]
        face(wood,color,*flat,shade=1-i/110)
        for side in (left,right):
            a,b = profile(i,side),profile(i+1,side)
            panel = [a,b,(b[0],0,side),(a[0],0,side)]
            if (side==left) != (direction==1):
                panel.reverse()
            if not i:
                panel.pop()
            face(wood,ink,*panel)
            face(col,ink,*panel)
    for group in (wood, col):
        box(group,'b28158',min(lip,lip+direction*deck),0,left,deck,h,w)
    stripe(min(x,lip+direction*deck),right,h+deck,.34,'b4a18e')
    for side in (left-.025,right+.001):
        box(steel,red,min(lip,lip+direction*deck),0,side,deck,h,.024)
    if deck>1:
        back = lip+direction*(deck-.1)
        for i in range(6):
            box(steel,ink,back, h, left+i*w/5, .05,1,.05)
        pipe(back,h+1,right,w,ink,2,.04)
        pipe(back,h+.48,right,w,red,2,.03)


for name, pos in [('start',(-22,0,0)),('rails',(-23,0,5)),('halfpipe',(-14,0,-17))]:
    attach('spawn_'+name, None, pos, yaw=0.0)
box('col_floor',cream,-32,-.3,-24,64,.3,48)
box(floor,'b4a493',-32,-.3,-24,64,.296,48)
for i in range(-32,32,4):
    for j in range(-24,24,4):
        stripe(i+.012,j+.012,3.976,3.976,['decfbd','dfd1c1','ddcebb'][(i+2*j)%3],0)
for z in (-2.3,2.3):
    for x in range(-30,26):
        stripe(x,z-.04,.055, .34 if x%5==0 else .15, gold if x%5==0 else cream)
    stripe(-30,z-.08,56,.042,ink)
for x in (-25,-19,-13,-7,10,16,22):
    for side in (-1,1):
        face(floor, red,(x,.008,side*.6),(x+.54,.008,0),(x+.85,.008,0),(x+.31,.008,side*.6))
for name,a,b,z,d in [('stripe',1,4,0,4),('rail',-13,-3,5,2)]:
    for end,x in [('start',a),('end',b)]:
        attach('gap_'+name+'_'+end,None,(x,1.5,z),size=[.3,3.,float(d)])
        stripe(x-.12,z-d/2,.24,d)
        stripe(x-.04,z-d/2,.08,d,red,.008)
for h,z in enumerate((-18,-9,0,10),1):
    ramp('q'+str(h),29-h,z,8,h)
ramp('half_left',-20,-17,10,3,-1)
ramp('half_right',-7,-17,10,3)
ramp('spine_left',6,12,8,2,1,.5)
ramp('spine_right',11,12,8,2,-1,.5)

for i in range(5):
    h, z, name = .3+.15*i,5+4*i,'rail_'+str(i+1)
    spline(name,(-12,h,z),(-4,h,z))
    col = 'col_'+name
    extras[col] = dict(material='metal',diameter=.05)
    pipe(-12,h,z,8,red,collision=col)
    for x in (-11.75,-8,-4.25):
        box(steel,ink,x-.12,0,z-.14,.24,.025,.28)
        for group in (steel,col):
            box(group,red,x-.025,0,z-.025,.05,h,.05)
    stripe(-12,z+.09,8,.09,'b19e8a')
    stripe(-12,z+.5,8,.05,gold)
stripe(-14,-7,18,1.12,'bcaa98')
stripe(7,-5,9,.28,'bcaa98')
for group in ('col_wall',floor):
    box(group,'526b70',-14,0,-7.4,18,3,.4)
for group in ('col_ledge',floor):
    box(group,'b4a08c',7,0,-6,9,.6,1)
spline('ledge_east',(7,.6,-5),(16,.6,-5),'concrete')
box(steel,ink,7,.52,-5,9,.08,.02)
for i in range(-14,4):
    box(steel,red if i%2 else cream,i,2.73,-7.425,1,.19,.45)
    box(steel,ink,i,0,-7.425,.03,2.73,.45)

# The outer wall, trusses and stepped factory roofline frame the open slab.
for z in (-24,24):
    box(steel,ink,-32,-.3,z-.1,64,.85,.2)
    box(steel,red,-32,.5,z-.12,64,.07,.24)
    for x in range(-32,33,4):
        box(steel,ink,x,0,z-.07,.14,2.5,.14)
    for y in (.94,1.7,2.5):
        pipe(-32,y,z,64,ink)
for x in (-32,32):
    box(steel,ink,x-.1,-.3,-24,.2,.85,48)
    box(steel,red,x-.12,.5,-24,.24,.07,48)
    for z in range(-24,25,4):
        box(steel,ink,x-.07,0,z,.14,2.5,.14)
    for y in (.94,1.7,2.5):
        pipe(x,y,24,48,ink,2)
box(steel,'90746a',-65,-7,-65,130,4,130)
for i in range(42):
    a = 2*pi*i/42
    x,z,h = 54*cos(a),48*sin(a),3+(i*13)%9
    box(steel,'bda995',x-5,-6,z-5,10,6+h,10)
    box(steel,'d3bba0',x-5.1,h-.35,z-5.1,10.2,.45,10.2)
    for j in range(4):
        offset = -4.5+j*2.4
        pane = ['859599','829292','cca780'][(i+j)%3]
        box(steel,pane,x+offset,h-2.5,z-5.08,1.86,1.25,10.16)
        box(steel,pane,x-5.08,h-2.5,z+offset,10.16,1.25,1.86)
    if i%3==1:
        box(steel,'a58773',x,h,z,.9,4,.9)
        box(steel,'ce7a57',x,h+3,z,.9,.45,.9)

mat = bpy.data.materials.new('Primer')
mat.use_nodes = True
nodes = mat.node_tree.nodes
shader = nodes.new('ShaderNodeBackground')
nodes.remove(nodes.get('Principled BSDF'))
link = mat.node_tree.links.new
link(nodes.new('ShaderNodeVertexColor').outputs[0],shader.inputs[0])
link(shader.outputs[0],nodes.get('Material Output').inputs[0])
for name, polygons in groups.items():
    vertices, faces, colors = [], [], []
    for coords, color, shade in polygons:
        faces.append(range(len(vertices),len(vertices)+len(coords)))
        vertices.extend(map(blender,coords))
        linear = tuple(((v/255+.055)/1.055)**2.4*shade for v in bytes.fromhex(color))
        colors.extend([(*linear,1)]*len(coords))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    if name.startswith('surface_'):
        mesh.materials.append(mat)
        attr = mesh.color_attributes.new('Color','BYTE_COLOR','POINT')
        for item, color in zip(attr.data,colors):
            item.color = color
    tags = extras.get(name,dict(material=name[8:] if name.startswith('surface_') else 'concrete'))
    attach(name,mesh,**tags)
bpy.ops.export_scene.gltf(filepath=str(Path('public/assets/art/stages/testpark/park.glb').resolve()),
                          export_extras=True, export_animations=False, export_vertex_color='ACTIVE',
                          export_cameras=False, export_lights=False, export_yup=True)
