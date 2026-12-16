"""Original one-turn ribbons shared by the peak and forest courses."""
from kit import Vector, Path, json, tau, sin, cos, marker, tags, face, surface, ink, chalk

def ribbon(name,kind,origin,yaw,radius=1.85,span=3,color='f1aa44',trim='e24d49',width=1.4):
    """Origin is first curved contact. The return value is last curved contact.
    Provide level decks for the approach and exit. The visual and collision
    sections use the same tangent frame as src/physics/loop-track.ts.
    """
    cfg=json.loads(Path('data/loop-track.json').read_text())
    helix=kind=='corkscrew'
    assert (helix or kind=='loop') and radius>=1.4 and abs(span)>width>.6
    g=surface('ribbon_'+name,'ply',4)
    col='col_ribbon_'+name
    tags[col]=dict(material='wood')
    marker('track_'+name,origin,kind=kind,radius=float(radius),span=float(span),
           width=float(width),yaw=float(yaw),material='wood')
    f=Vector((cos(yaw),0,sin(yaw)))
    side=Vector((-sin(yaw),0,cos(yaw)))
    p=abs(span)/tau
    hand=1 if span>0 else -1
    axis=(f*p-side*(hand*radius)).normalized() if helix else side*hand
    radial=(f*radius+side*(hand*p)).normalized() if helix else f
    up=Vector((0,1,0))
    def station(angle,flat=0):
        s,c=sin(angle),cos(angle)
        pos=Vector(origin)+axis*(p*(angle if helix else angle-s))+radial*(radius*s)+up*(radius*(1-c))+f*flat
        tangent=(axis*(p if helix else p*(1-c))+radial*(radius*c)+up*(radius*s)).normalized()
        normal=up*c-radial*s
        across=tangent.cross(normal)
        def point(w,h=0):
            return tuple(pos+across*w+normal*h)
        return point

    # The guard uses the whole width. Only the curved portion goes into
    # the dedicated contact query. Ordinary floor rays stay below the crown.
    count=cfg['segments']
    half=width/2
    start=station(0)
    for i in range(1,count+1):
        end=station(tau*i/count)
        face(col,color,start(-half),start(half),end(half),end(-half))
        start=end
    # Timber grain follows travel, including upside down. A chased pair of
    # shoulder stripes and fine timing marks make the bank direction clear.
    length=cfg['straight']
    path=[station(0,-length)]+[station(tau*i/count) for i in range(0,count+1,2)]+[station(tau,length)]
    distance=0
    for i,(a,b) in enumerate(zip(path,path[1:])):
        run=(Vector(b(0))-Vector(a(0))).length
        tone=color if i%8 else chalk
        for left,right,tint in ((-half,-half+.09,trim),(-half+.09,-half+.13,ink),
                                (-half+.13,half-.13,tone),(half-.13,half-.09,ink),(half-.09,half,trim)):
            points=a(left,.009),a(right,.009),b(right,.009),b(left,.009)
            uv=[(distance,left),(distance,right),(distance+run,right),(distance+run,left)]
            face(g,tint,*points,uv=uv)
        for edge in (-half,half):
            face(g,ink,a(edge,.01),b(edge,.01),b(edge,-.052),a(edge,-.052))
        distance+=run
    for angle,offset in ((0,-length),(tau,0)):
        for flip in (0,1):
            def stripe(at,w):
                return station(angle,offset+at if not flip else offset+length-at)(w,.023)
            for base in (.48,1.12,1.76):
                for d in (-1,1):
                    face(g,chalk,stripe(base,d*.47),stripe(base+.24,d*.47),
                         stripe(base+.57,0),stripe(base+.33,0))
    return station(tau)(0)
