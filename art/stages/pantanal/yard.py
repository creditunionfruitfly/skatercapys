"""Pantanal pontoon kit, all authoring in metres with Y up and +X down the roll-in."""
from math import sin, cos, pi, sqrt, tau
from mathutils import Vector
from collections import defaultdict

groups = defaultdict(list)
nodes = {}
origins = {}
tags = {}
textures = {}
deck, oak, hull = 'surface_wood_deck', 'surface_wood_ply', 'surface_metal_plate'
trim, iron = 'surface_wood', 'surface_metal'
ivory, blue, red, gold, dark = 'fff0bd', '147879', 'd34828', 'ffb326', '233038'


def marker(name, p, **data):
    nodes[name] = p, data


def line(name, a, b, material='metal', **data):
    marker(name, (0,0,0), points=[float(v) for v in (*a,*b)], material=material, **data)


def face(group, color, *points, shade=1, uv=None):
    groups[group].append((points,color,shade,uv))


def box(group, color, x, y, z, w, h, d):
    p = [(x+i*w,y+j*h,z+k*d) for j in (0,1) for k in (0,1) for i in (0,1)]
    for ids,light in [('4675',1),('0132',.43),('0451',.64),('2376',.92),('0264',.88),('1573',.60)]:
        face(group,color,*(p[int(i)] for i in ids),shade=light)


def rod(group, color, a, b, r=.04, n=8, tip=None):
    a,b = Vector(a),Vector(b)
    axis = (b-a).normalized()
    u = axis.orthogonal().normalized()
    v = axis.cross(u)
    ring = [u*cos(i*tau/n) + v*sin(i*tau/n) for i in range(n)]
    s = [tuple(a+p*r) for p in ring]
    t = [tuple(b+p*(r if tip is None else tip)) for p in ring]
    for i,p in enumerate(ring):
        shade = .69+.29*p.dot(Vector((-.52,.66,.54)))
        if tip == 0:
            face(group,color,s[i-1],s[i],t[i],shade=shade)
        else:
            face(group,color,s[i-1],s[i],t[i],t[i-1],shade=shade)
    face(group,color,*s[::-1],shade=.65)
    if tip != 0:
        face(group,color,*t)


def mark(x, z, w, d, color=ivory, y=.008):
    face(trim,color,(x,y,z),(x,y,z+d),(x+w,y,z+d),(x+w,y,z))


def quarter(name, x, z, w, h, direction, depth, boat=False):
    col = 'col_ramp_'+name
    surf = hull if boat else oak
    tags[col] = dict(x=x,z=z,width=w,height=h,dir=direction,material='metal' if boat else 'wood')
    left,right = z-w/2,z+w/2
    lip = x+direction*h
    line('coping_'+name,(lip,h,left),(lip,h,right),dir=direction)
    rod(iron,'d4e2d8',(lip,h,left),(lip,h,right),.056,10)
    def point(i, side):
        return (x+direction*h*sin(i*pi/64),h*(1-cos(i*pi/64)),side)
    for i in range(32):
        pts = [point(i,left),point(i,right),point(i+1,right),point(i+1,left)]
        u = i*pi*h/64
        uv = [(0,u),(w,u),(w,u+pi*h/64),(0,u+pi*h/64)]
        if direction<0:
            pts.reverse()
            uv.reverse()
        face(col,ivory,*pts)
        tone = [ivory,red,red,blue][i-24] if 24<=i<28 else 'fff5da'
        face(surf,tone,*pts,shade=1-i*(.004 if direction==1 else .011),uv=uv)
        for side in (left,right):
            a,b = point(i,side),point(i+1,side)
            panel = [a,b,(b[0],0,side),(a[0],0,side)]
            if i==0:
                panel.pop()
            if (side==left)!=(direction==1):
                panel.reverse()
            face(surf,blue if side==right else dark,*panel)
            face(col,dark,*panel)
    for group in (col,surf):
        box(group,ivory,min(lip,lip+depth*direction),0,left,depth,h,w)


def street(name,x,z,w,h=0.52):
    y = h-.035
    line('rail_'+name,(x,h,z),(x+w,h,z))
    col = 'col_rail_'+name
    tags[col] = dict(diameter=.07,material='metal')
    for g in (iron,col):
        rod(g,red,(x,y,z),(x+w,y,z),.035)
        for dx in (.22,w/2,w-.22):
            rod(g,dark,(x+dx,0,z),(x+dx,y,z),.032,6)
            box(g,blue,x+dx-.08,0,z-.12,.16,.036,.24)


def layout():
    for name,x,z in [('start',-27,0),('rails',-27,6),('halfpipe',-4,-14),
                     ('wetland',-24,26),('warehouse',-21,-25),('airboat',3,0),('dock',20,2)]:
        marker('spawn_'+name,(x,0,z),yaw=pi/2 if name=='dock' else 0.)
    for letter,p in zip('CAPY',[(-16,1.2,0),(-10,3.7,-14),(11,1.4,6),(0,1.2,26)]):
        marker('letter_'+letter+'_1',p)
    marker('yuzu_golden',(-32,1,-25))
    marker('hazard_water',(0,-2.2,2),size=[100.,3.6,80.])
    for name,a,b,z,w in [('the-marshmallow-hop',-17,-15,0,3.4),
                         ('warehouse-transfer',-5.56,-4.44,-25,6),('yuzu-express',-13,13,6,1.6),
                         ('airboat-alley',11,24,0,5),('dock-skip',11.4,14.6,20,3.5),
                         ('over-the-reeds',-2,2,26,5)]:
        for key,x in [('start',a),('end',b)]:
            swap = name=='dock-skip'
            pos = (z,2.52,x) if swap else (x,2.52,z)
            marker('gap_'+name+'_'+key,pos,size=[w,5.,.42] if swap else [.46,5.,w])
    line('rail_caiman',(-16,.36,-1.65),(-16,.36,19),'wood',boardingLength=3.3,ferrySpeed=8.)
    box('col_caiman',dark,-16.23,0,-1.5,.46,.36,3)
    # One concave collider with a navigable cut between the northern and southern docks.
    tags['col_floor'] = dict(material='wood')
    for x,z,w,d in [(-42,-30,84,40),(-42,10,19,6),(23,10,19,6),
                    (18,10,5,1.5),(18,14.5,5,1.5),(-42,16,84,6),
                    (-42,22,40.75,8),(1.25,22,40.75,8),(-42,30,84,4)]:
        for g in ('col_floor',deck):
            box(g,'fff0d4',x,-.32,z,w,.32,d)
    bank('north',-18,8)
    bank('south',19,9)
    quarter('half_left',-7,-14,12,3,-1,2.5)
    quarter('half_right',7,-14,12,3,1,2.5)
    quarter('spine_left',-6.5,-25,6,1,1,.5)
    quarter('spine_right',-3.5,-25,6,1,-1,.5)
    for n,z in enumerate([0,21],1):
        quarter('airboat_'+str(n),26,z,8,2,1,2,True)
    for i,x in enumerate((-14,-3,8),1):
        line(f'ledge_yuzu_{i}',(x,.48,6),(x+6,.48,6),'wood')
        for g in (oak,'col_yuzu_'+str(i)):
            box(g,'fcaf3b',x,0,5.95,6,.48,.84)
            tags['col_yuzu_'+str(i)] = dict(material='wood')
    for g in (hull,'col_wall'):
        box(g,'78d8db',2,0,-29,14,3,.4)
    tags['col_wall'] = dict(material='metal')
    street('warehouse',3,-25,9)
    street('jetty',-8,20,15,.4)
    street('marsh',-24,-11,7,.45)
    street('alley',11,-2,13,.38)
    street('slip',-9,9.65,19,.42)


def oval(group,color,pos,scale,n=7,m=4):
    """Faceted spindle or ellipsoid, cap faces share pole vertices."""
    x,y,z=pos
    w,h,d=scale
    def p(i,j):
        u,v = tau*i/n, pi*(j/m-.5)
        return (x+w*cos(u)*cos(v),y+h*sin(v),z+d*sin(u)*cos(v))
    for j in range(m):
        for i in range(n):
            v = [p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)]
            if j==0:
                v.pop()
            if j==m-1:
                v.pop(1)
            a = tau*(i+.5)/n
            face(group,color,*v,shade=.48+.41*(j+.5)/m-.111*cos(a)+.09*sin(a))


def hoop(group,color,center,a,b,r,thickness=.04,n=24):
    x,y,z = center
    for i in range(n):
        def p(j,w):
            t = tau*j/n
            return tuple(c+(u*cos(t)+v*sin(t))*w for c,u,v in zip((x,y,z),a,b))
        face(group,color,p(i,r),p(i+1,r),p(i+1,r-thickness),p(i,r-thickness))


def bank(id,z,width):
    """Low practice tables beside the return path, with naturally rideable inclines."""
    col = 'col_bank_'+id
    tags[col] = dict(material='wood')
    pts = [(-38,0.),(-35.64,.55),(-32.36,.55),(-30,0.)]
    for i,((x,y),(u,h)) in enumerate(zip(pts,pts[1:])):
        corners = [(x,y,z),(x,y,z+width),(u,h,z+width),(u,h,z)]
        face(col,ivory,*corners)
        face(oak,ivory,*corners,shade=(1 if i==0 else .92 if i==1 else .8))
    for v in (z,z+width):
        side = [(x,y,v) for x,y in pts]
        face(col,blue,*side)
        face(trim,blue,*side)
        for a,b in zip(side,side[1:]):
            rod(iron,gold,a,b,.045,6)
    for v in (-35.7,-32.4):
        mark(v,z,.1,width,ivory,.56)
    line('ledge_bank_'+id,(-35.64,.57,z),(-32.36,.57,z),'wood')
