"""Street kit for the school, beach, stadium, terminal and lounge."""
from kit import *

def run(name,profile,center,width,color=ivory,material='concrete',cross=False,bridge=False,steps=False):
    """Deck, rising bank or suspended span, measured along X or (cross) Z."""
    col='col_'+name
    tags[col]=dict(material=material)
    mat='street_'+material
    surface(mat,'concrete' if material!='wood' else 'ply',3.7)
    a,b=center-width*.5,center+width*.5
    def p(s,h,t): return (t,h,s) if cross else (s,h,t)
    def skin(group,c,*points):
        face(group,c,*(points[::-1] if cross else points))
    layers=(col,) if steps else (mat,col)
    for (x,y),(u,v) in zip(profile,profile[1:]):
        l,h=(y-.24,v-.24) if bridge else (0.,0.)
        for group in layers:
            skin(group,color,p(x,y,a),p(x,y,b),p(u,v,b),p(u,v,a))
            for z,flip in [(a,False),(b,True)]:
                q=[p(x,y,z),p(u,v,z),p(u,h,z),p(x,l,z)]
                if y==l: q.pop()
                if v==h: q.pop(2)
                skin(group,primary,*(q[::-1] if flip else q))
            if bridge: skin(group,ink,p(x,l,b),p(x,l,a),p(u,h,a),p(u,h,b))
        if steps: continue
        for edge,sign in [(a,1),(b,-1)]:
            inside=edge+sign*.127
            skin(paint,accent,p(x,y+.02,edge),p(x,y+.02,inside),p(u,v+.02,inside),p(u,v+.02,edge))
            if min(y,v)>.35:
                rod(iron,ink,p(x,y-.18,edge),p(u,v-.18,edge),.071,5)
    for s,y,rev in [(*profile[0],False),(*profile[-1],True)]:
        if y<=0: continue
        low=y-.24 if bridge else 0
        for group in layers:
            q=[p(s,low,a),p(s,low,b),p(s,y,b),p(s,y,a)]
            skin(group,primary,*(q[::-1] if rev else q))

def flight(name,x,z,length,width,y,top,cross=False):
    """Nosings sit on a continuous collision slope so a wheel cannot catch a riser."""
    start=z if cross else x
    center=(x if cross else z)+width*.5
    run(name,[(start,y),(start+length,top)],center,width,cross=cross,steps=True)
    n=int(abs(top-y)/.126)+1
    step=length/n
    for j in range(n):
        h=y+(top-y)*(j+.5)/n
        if h<=0: continue
        if cross:
            box(env,ivory,x,0,z+step*j,width,h,step)
            box(paint,accent,x,h,z+step*j,width,.011,.065)
        else:
            box(env,ivory,x+step*j,0,z,step,h,width)
            box(paint,accent,x+step*j,h,z,.065,.011,width)

def bar(name,profile,offset,color=None,cross=False,h=.46):
    """A kinked rail follows the bank profile. Its legs have no extra snag colliders."""
    def p(x,y): return (offset,y,x) if cross else (x,y,offset)
    path(name,[p(x,y+h) for x,y in profile],color or accent)
    for (x,y),(u,v) in zip(profile,profile[1:]):
        n=max(1,int((u-x)/2.42))
        for j in range(n):
            t=(j+.5)/n
            a=x+(u-x)*t
            b=y+(v-y)*t
            rod(iron,ink,p(a,b),p(a,b+h-.04),.044,6)

def arrows(x,z,d=1,c=None,y=0,cross=False):
    """Arrowheads identify return routes even without color vision."""
    def p(x,z): return (z,y+.023,x) if cross else (x,y+.023,z)
    for i in range(2):
        s=x+i*.77*d
        for side in (-1,1):
            face(paint,c or accent,p(s,z+.72*side),p(s+d*.32,z+.72*side),p(s+d*.92,z),p(s+d*.60,z))
