"""Metric elevated skateways. A continuous strip has the same mesh for render and trucks."""
from kit import *
from math import hypot

def raised(name, route, width, tone=ivory, material='wood', *, edge=None, base=None,
           rail_side=0, plate=oak, braces=0, stripe=False):
    """Sweep a bank or skywalk through (x,y,z) samples. Cut mitres on turns."""
    edge = edge or accent
    collision='col_'+name
    tags[collision]=dict(material=material)
    left,right=[],[]
    vectors=[]
    for a,b in zip(route,route[1:]):
        dx,dz=b[0]-a[0],b[2]-a[2]
        length=hypot(dx,dz)
        vectors.append((-dz/length,dx/length))
    for i,(x,y,z) in enumerate(route):
        a,b=vectors[max(0,i-1)],vectors[min(i,len(vectors)-1)]
        scale=width*.5/(1+a[0]*b[0]+a[1]*b[1])
        dx,dz=(a[0]+b[0])*scale,(a[1]+b[1])*scale
        left.append((x-dx,y,z-dz))
        right.append((x+dx,y,z+dz))
    def bottom(p):
        x,y,z=p
        return (x,base if base is not None else y-.28,z)
    def panel(g,c,pts):
        face(collision,c,*pts)
        face(g,c,*pts)
    def middle(a,b,f,h=.016):
        return (a[0]+f*(b[0]-a[0]),a[1]+h,a[2]+f*(b[2]-a[2]))
    for i in range(len(route)-1):
        a,b,c,d=left[i],right[i],right[i+1],left[i+1]
        panel(plate,tone,(a,b,c,d))
        panel(env,ink,tuple(bottom(v) for v in (d,c,b,a)))
        for j,(p,q) in enumerate(((a,d),(c,b))):
            panel(env,primary,(q,p,bottom(p),bottom(q)))
            rod(iron,edge,p,q,.048,6)
            rod(iron,ink,middle(p,p,0,-.145),middle(q,q,0,-.145),.073,5)
        if stripe:
            for p,q,r,s in [(a,b,d,c),(b,a,c,d)]:
                face(paint,edge,middle(p,q,.03),middle(p,q,.09),middle(r,s,.09),middle(r,s,.03))
        if base is None and braces and i%braces==0 and a[1]>2:
            for f in (.08,.92):
                x,y,z=middle(a,b,f,-.22)
                rod(env,primary,(x,0,z),(x,y,z),.16,8)
                disc(env,edge,x,y-1,z,.23,.25,n=8)
    for a,b in ((right[0],left[0]),(left[-1],right[-1])):
        panel(env,ink,(a,b,bottom(b),bottom(a)))
        rod(iron,edge,a,b,.043,6)
    if rail_side:
        pts=left if rail_side<0 else right
        path(name,[(x,y+.43,z) for x,y,z in pts],edge,material,.062)
        for i,(x,y,z) in enumerate(pts):
            rod(iron,primary,(x,y,z),(x,y+.39,z),.042,6)
    return left,right

def arc(x,z,r,a,b,y,h,n=24):
    return [(x+r*cos(a+(b-a)*i/n),y+(h-y)*i/n,z+r*sin(a+(b-a)*i/n)) for i in range(n+1)]

def halo(x,y,z,r,c=None):
    """A flush concentric landing target, with dark keys visible in low contrast."""
    for radius,t,color in ((r,.135,ink),(r-.19,.19,c or accent),(r*.55,.064,chalk)):
        ring(paint,color,x,y+.025,z,radius,t)
    for i in range(4):
        a=i*tau/4
        disc(paint,chalk,x+cos(a)*r,y+.034,z+sin(a)*r,.13,.022,n=8)

def high_quarter(name,x,y,z,w,h,d,depth=1.6):
    """Raise render mesh, solid, ramp metadata and coping together."""
    start={k:len(v) for k,v in groups.items()}
    transition(name,x,z,w,h,d,depth)
    for key,polys in groups.items():
        for i in range(start.get(key,0),len(polys)):
            pts,c,shade,uv=polys[i]
            polys[i]=([(u,v+y,t) for u,v,t in pts],c,shade,uv)
    tags['col_ramp_'+name]['y']=float(y)
    data=nodes['coping_'+name][1]['points']
    for i in range(1,len(data),3): data[i]+=y

def stair_run(name,x,z,width,height,n,tone,mat='marble'):
    # A bank envelope keeps the trucks rolling over risers.
    run=.52*n
    col='col_steps_'+name
    tags[col]=dict(material=mat)
    face(col,tone,(x,0,z),(x,0,z+width),(x+run,height,z+width),(x+run,height,z))
    for i in range(n):
        h=height*(i+1)/n
        box(env,tone,x+i*.52,0,z,.52,h,width)
        box(env,primary,x+i*.52,h-.045,z,.043,.045,width)
    for v in (z,z+width):
        face(col,tone,(x,0,v),(x+run,0,v),(x+run,height,v))
    face(col,tone,(x+run,0,z),(x+run,0,z+width),(x+run,height,z+width),(x+run,height,z))
    path(name,[(x,.52,z+width/2),(x+run,height+.52,z+width/2)],accent)
    for i in range(0,n+1,4):
        rod(iron,primary,(x+i*.52,height*i/n,z+width/2),(x+i*.52,.47+height*i/n,z+width/2),.045)
