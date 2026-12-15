"""Original elevated street kit for the hill and spillway. Axes match the tour kit."""
from kit import *


def district(north, color):
    """Extend the downhill course with connected walkable back streets."""
    slab = surface('courtyard','concrete',5)
    for g in ('col_floor',slab):
        box(g,color,-42,-.32,north,84,.32,-30-north)
    volume('hazard_water',0,-2.1,(north+30)/2,[100,3.6,46-north])


def bank(name, x,z, end, width, h0,h1, along_z=False, c=ivory, g=oak,
         stairs=False, railing=False, edge=gold, bridge=False):
    """The same sloped plane carries the wheels across every tread."""
    assert end > (z if along_z else x)
    col = 'col_'+name
    tags[col]=dict(material='metal' if g==hull else 'wood')
    length=end-(z if along_z else x)
    def p(t,s,y=0):
        a,b=x+s if along_z else x+t*length,z+t*length if along_z else z+s
        return (a,h0+(h1-h0)*t+y,b)
    l,r=-width/2,width/2
    top=[p(0,l),p(0,r),p(1,r),p(1,l)]
    if along_z: top.reverse()
    face(col,c,*top)
    if not stairs: face(g,c,*top)
    if bridge:
        for group in (col,env):
            face(group,ink,*[(a,b-.32,c) for a,b,c in top[::-1]])
    for a,b in zip(top,top[1:]+top[:1]):
        panel = [a,b]
        if b[1]: panel.append((b[0],b[1]-.32 if bridge else 0,b[2]))
        if a[1]: panel.append((a[0],a[1]-.32 if bridge else 0,a[2]))
        if len(panel)>2:
            for group in (col,env):
                face(group,primary,*panel[::-1],shade=.77)
    count=max(2,round(length/.43)) if stairs else max(2,round(length/2))
    for i in range(count):
        u,v=i/count,(i+1)/count
        if stairs:
            # A piecewise visual stair over a smooth truck collider.
            f=p(u,l)
            y=p(max(u,v) if h1>=h0 else u,l)[1]
            w,d=(width,length/count) if along_z else (length/count,width)
            box(env,c,f[0],y-.26,f[2],w,.26,d)
            box(env,edge,f[0],y-.053,f[2],w if along_z else .08,.057,.08 if along_z else d)
        elif i:
            rod(iron,'7c837c',p(u,l,.012),p(u,r,.012),.018,5)
    for s in (l,r):
        rod(iron,edge,p(0,s,.03),p(1,s,.03),.065,6)
        if railing:
            path(name+('_l' if s==l else '_r'),[p(0,s,.49),p(1,s,.49)],edge)
            for i in range(5):
                t=.05+.225*i
                rod(iron,ink,p(t,s),p(t,s,.43),.046,6)
    if not stairs:
        for t in (.23,.33,.68,.78):
            d=.6/length*(1 if h1>=h0 else -1)
            for s in (-1,1):
                face(paint,edge,p(t-d,s*.86,.034),p(t,s*.86,.034),p(t+d,0,.034),p(t,0,.034))


def roof(name,x,z,w,d,h,color,top=ivory,surf=oak,material='wood'):
    """Solid roofs without an internal cap hidden under the riding surface."""
    for group in ('col_'+name,env):
        box(group,color,x,0,z,w,h,d)
    tags['col_'+name]=dict(material=material)
    # Replace the colored top with its tiled material.
    groups[env].pop(-6)
    face(surf,top,(x,h,z),(x,h,z+d),(x+w,h,z+d),(x+w,h,z))
    for u in (z,z+d): rod(iron,accent,(x,h,u),(x+w,h,u),.048,6)
    for u in (x,x+w): rod(iron,accent,(u,h,z),(u,h,z+d),.048,6)
    box(env,'ffedcd',x-.075,h-.22,z-.075,w+.15,.12,d+.15)


def elevated(name,x,z,w,h,dir,y,depth=1.5,metal=False):
    """Lift a whole transition, matching the coping, collision and vert metadata."""
    indices={g:len(polys) for g,polys in groups.items()}
    transition(name,x,z,w,h,dir,depth,metal)
    for g,polys in groups.items():
        for i in range(indices.get(g,0),len(polys)):
            pts,c,s,uv=polys[i]
            polys[i]=([(a,b+y,d) for a,b,d in pts],c,s,uv)
    tags['col_ramp_'+name]['y']=y
    points=nodes['coping_'+name][1]['points']
    points[1]+=y
    points[4]+=y


def bench(name,x,z,length,y,color=ivory,depth=.55,h=.34):
    block('parapet_'+name,color,x,z,length,h,depth,y=y)
    line('ledge_'+name,(x,y+h,z),(x+length,y+h,z),'concrete')
    box(iron,accent,x,y+h-.094,z-.018,length,.093,depth+.036)


# Tiny original stencil type drawn directly on the boards, in Portuguese.
glyphs = dict(A='25755',B='65656',C='34443',D='65556',E='74747',F='74744',G='34553',
              H='55755',I='72227',J='11152',K='55655',L='44447',M='57755',N='57775',
              O='25552',P='65644',Q='25573',R='65655',S='34216',T='72222',U='55557',
              V='55552',X='55255',Y='55222',Z='71247')
def sign(text,x,y,z,size=.16,normal='-x',bg=ink,fg=chalk):
    """Offset the face a few centimetres from its wall. Anchor at its centre."""
    a,b={'-x':(-1,0),'+x':(1,0),'-z':(0,-1),'+z':(0,1)}[normal]
    def p(u,v,d): return (x+u*size*b+d*a,y+v*size,z-u*size*a+d*b)
    def flat(c,u,v,w,h,d):
        face(paint,c,p(u,v,d),p(u+w,v,d),p(u+w,v+h,d),p(u,v+h,d))
    width=len(text)*4-1
    flat(bg,-width/2-1.5,-4,width+3,8,0)
    flat(accent,-width/2-1.5,-4.5,width+3,.5,.002)
    for i,char in enumerate(text):
        if char==' ': continue
        if char=='É':
            left=i*4-width/2+1
            face(paint,fg,p(left,2.82,.02),p(left+.75,2.82,.02),
                 p(left+1.63,3.72,.02),p(left+.71,3.72,.02))
            char='E'
        for j,k in enumerate(glyphs[char]):
            for s in range(3):
                if int(k)&(4>>s):
                    flat(fg,i*4-width/2+s,1.5-j,1.013,1.013,.02)
