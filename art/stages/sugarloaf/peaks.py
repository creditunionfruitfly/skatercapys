"""The harbor braid. Timber quays on granite, two counter-wound climbs,
a high return over the switchback and a far ramp back into the basin."""
from kit import *
from routes import raised, arc, halo, high_quarter
from terraces import arrows, bar
from loop_ribbon import ribbon

sun, surf, ember, navy, sail = 'ffb322','16bdad','fd5a30','163651','ffefd6'
quay=surface('surface_quay','deck',5.5)

def clamp(t):
    return max(0,min(1,t))

def apron(x,z):
    # Start flush with the old waterfront. The east approach tapers along
    # the outer edge of the lower plaza to meet that level on both axes.
    bowl_grade=2*clamp((-39-z)/10)*clamp((-6-x)/10)
    run=x-42+20*clamp((-30-z)/37)
    return bowl_grade+6*clamp(run/34)

def basin(x,z):
    return 4+2*clamp((x-33)/10)

def slab(tint,corners,shade=1):
    # Back faces separate a deck above a landing from a solid hill.
    back=[(x,y-.36,z) for x,y,z in reversed(corners)]
    face(quay,tint,*corners,shade=shade)
    face(env,navy,*back)
    face('col_floor',tint,*corners)
    face('col_floor',navy,*back)

def grid(xs,zs,level,tint):
    def point(x,z):
        return x,level(x,z),z
    for i,(x,u) in enumerate(zip(xs,xs[1:])):
        for j,(z,v) in enumerate(zip(zs,zs[1:])):
            corners=point(x,z),point(x,v),point(u,v),point(u,z)
            slab(tint,corners,.96 if (i+j)%2 else 1)

def apron_mesh():
    volume('hazard_water',20,-2.1,-60,[280,3.6,275])
    grid([-42,-16,-6,13],[-67,-59,-49,-39,-30],apron,'f7e4c7')
    # A single oblique plane keeps both uphill lines and diagonal approaches
    # on one grade. The normal also remains below the 12 degree seam limit.
    for x0,x1,u0,u1 in ((13,13,22,42),(22,42,56,76),(56,76,82,82)):
        corners=[(x,apron(x,z),z) for x,z in ((x0,-67),(x1,-30),(u1,-30),(u0,-67))]
        slab('f9e3bf',corners)
    grid([42,76,82],[-30,-13,8],apron,'fceace')
    # The high basin is separated by open water beneath the cable.
    grid([56,64,82],[-75,-67],basin,'f9e3bf')
    grid([4,12,22,33,43,64,82],[-99,-82,-75],basin,'ecd6bc')
    grid([-42,-16],[-79,-67],apron,'f8dfbd')
    grid([-39,-15,5,31],[-148,-137,-111],lambda x,z:12,'f6dbb2')
    grid([-15,5,31],[-111,-98],lambda x,z:12,'f6dbb2')

def lines():
    spawn('loop',-31,-55,2)
    spawn('corkscrew',58,-86,6,pi)
    spawn('switchback',68,-70,6,-pi/2)
    spawn('summit',14,-117,12)
    spawn('descent',-33,-128,12,pi/2)
    ribbon('stone','loop',(3,0,-55),0,radius=1.85,span=3,color=sun,trim=ember)
    _,_,landing=ribbon('sky','corkscrew',(24,4,-86),pi,radius=1.85,span=-6,color=surf,trim=navy)
    # Helical exit feeds the suspended, climbing west shoulder. Tangents
    # at all joins share complete cross-sections with the landing decks.
    shoulder=[(4,4,landing),(-13,8.1,landing)]
    shoulder+=arc(-13,landing-9,9,pi/2,pi,8.1,9.72,14)[1:]
    shoulder+=[(-22,12,-111)]
    raised('shoulder',shoulder,8.6,'fbe0ac',edge=ember,stripe=True,rail_side=-1)
    # Switchback from the open shoulder of the station to the same summit.
    switchback=[(68,6,-99)]+arc(57,-117,11,0,-pi,8.1,10.4,26)
    switchback+=arc(38,-111,8,0,pi/2,10.98,11.75,13)+[(31,12,-103)]
    raised('switchback',switchback,9,'efdeb9',edge=surf,stripe=True,rail_side=-1)
    # High flyover above the north bend with a separate wide roll-in.
    over=[(31,12,-117),(42,15,-117)]+arc(65,-105,12,-pi/2,0,15,15,16)
    over+=[(77,14,-99)]
    raised('viaduct',over,9.5,'f6cb94',edge=sun,stripe=True)
    line('rail_summit_transfer',(43,15.081,-117),(61,15.081,-117))
    block('summit_inlay',ember,43,-117.10,18,.081,.20,'metal',iron,15)
    for side in (-1,1): mark(42.4,-117+side*.38,19.2,.081,ink,15.021)
    raised('station_descent',[(77,14,-99),(77,6,-67)],9.5,'f6cb94',edge=sun,
           stripe=True,base=5.97)
    raised('bowl_descent',[(-33,12,-111),(-33,2,-79)],10,'e5ebdc',edge=teal,
           stripe=True,rail_side=1)

    # The inter-basin shortcut doubles as a return from the upper bowl.
    meander=[(-16+20*t,2+2*t,-72-4*(1-cos(pi*t))) for t in (i/19 for i in range(20))]
    meander[1]=meander[1][0],meander[1][1],-72
    meander[-2]=meander[-2][0],meander[-2][1],-80
    raised('meander',meander,6.4,'f2d5aa',edge=surf,rail_side=1,stripe=True)
    bar('ridge',[(x,apron(x,-62)) for x in (22,25,59,64)],-62,ember)

def granite():
    # A solid granite boss, tapering continuously inwards from the deck.
    # Every visible face is a collision face, including the crown.
    g='col_peak'
    tags[g]=dict(material='concrete')
    n=26
    offsets=[uniform(.93,1.08) for _ in range(n)]
    tones=[pick(('9499a2','777f8a','878c93','989e9a','8a929b','858f8a')) for _ in range(n)]
    last=None
    for j,(y,r) in enumerate(((12,9.3),(12.34,9.1),(13.64,8.89),(18,8.14),(24,6.4),
                              (27,5.1),(29,3.1),(29.6,2.6))):
        ring_pts=[]
        for i in range(n):
            t=i*tau/n
            v=offsets[i]*r
            ring_pts.append((1+v*cos(t),y,-121+.86*v*sin(t)))
        if last:
            for i,c in enumerate(tones):
                color=teal if j==1 else ('5e8862' if j==7 else c)
                for a in (env,g):
                    face(a,color,last[i-1],ring_pts[i-1],ring_pts[i],last[i],
                         shade=(.81+.16*cos(tau*i/n))*(.67 if j==2 else 1))
                # A few outcrops have mineral veins that track the actual
                # stone face. Thin slivers of the underlying tint show
                # between marks, so the break remains clear at a distance.
                if 2<=j<=6 and i%4!=2:
                    def vein(t,f):
                        a=Vector(last[i-1]).lerp(Vector(last[i]),t)
                        b=Vector(ring_pts[i-1]).lerp(Vector(ring_pts[i]),t)
                        q=a.lerp(b,f)
                        return (1+1.002*(q.x-1),q.y,-121+1.002*(q.z+121))
                    for k in range(i%3+1):
                        t=.13+.29*k
                        c=('65717a','aeb7ac','667b7b','535765')[(i+k)%4]
                        face(paint,c,vein(t,.04),vein(t+.11,.77),vein(t+.17,.93),
                             vein(t+.039,.09),shade=.82)
                if j==2 and i%2:
                    # A pair of ochre and green survey bands around the foot.
                    for v,d in ((.18,sun),(.43,surf)):
                        def point(k,t):
                            a=Vector(last[k]).lerp(Vector(ring_pts[k]),t)
                            return (1+1.003*(a.x-1),a.y,-121+1.003*(a.z+121))
                        face(paint,d,point(i-1,v),point(i-1,v+.15),point(i,v+.15),point(i,v))
        last=ring_pts
    for a in (env,g):
        for i in range(n): face(a,'87ab5c',(1,29.6,-121),last[i],last[i-1])
    for x,z in ((1,-120),(0,-122),(2,-121)):
        for i in range(4):
            oval(plants,pick(('478a54','75963e','b1ba46')),(x+uniform(-1,1),29.81,z),(.72,.8,.79),7,4)
    # Contour rings and dash marks circle the tourist viewpoint.
    for r,c in ((11,teal),(11.3,navy),(11.37,chalk)):
        # The ring remains clear of both the southwest cut and the ascent.
        ring(paint,c,1,12.025,-121,r,.14)
    for i in range(72):
        a=i*tau/72
        def p(r,t=0): return (1+r*cos(a+t),12.018,-121+r*sin(a+t))
        face(paint,sun if i%3 else navy,p(17),p(16.7),p(16.7,.05),p(17,.05))
        if i%9==0:
            for side in (-1,1):
                s=side*1.42
                face(paint,teal,p(17+s,-.058),p(17+s,-.037),p(17,.004),p(17,-.017))
    # Two optional grind sections outside the circulation lane.
    for i,(a,b) in enumerate(((4.04,5.39),(.02,1.12))):
        pts=arc(1,-121,11.28,a,b,12.43,12.43,14)
        path('ring_'+str(i),pts,ember)
        for x,h,z in pts[::2]: rod(iron,navy,(x,12,z),(x,12.4,z),.045,5)

def ledges():
    # Ledges below the pilings, inset well inside the overhangs. These
    # contours remain below the water recovery band and outside flat play.
    for x,z,w,d,y in ((-17,-47,22,19,0),(23,-40,22,14,0),(61,-61,16,29,4),
                      (25,-87,18,10,3),(-29,-70,11,7,1),(1,-124,24,20,10),
                      (-22,-129,15,14,10),(59,-9,16,14,0)):
        for i in range(3):
            oval(env,('535e71','82928e','53655f')[i],(x+i-1,-17,z+i),
                 (w*(1-i*.14),y+15+i*.53,d*(1-i*.09)),13,8)
    # Bridge piers stand only in open water.
    for x,y,z in ((-33,5.45,-95),(-22,8.2,-100),(-4,4.75,-91),(-6,1.9,-76),
                  (46,9.1,-116),(68,6.9,-117),(30,10.7,-104),(77,13.4,-106)):
        disc(env,'44516a',x,-13,z,1.04,y+12.6,n=10)
        disc(env,teal,x,y-2.3,z,1.06,.45,n=10)
        disc(env,navy,x,y-1.2,z,1.07,.79,2.8,10)
        for dx in (-1,1):
            rod(iron,sun,(x,y-4,z),(x+dx*2.9,y-.41,z),.14,6)

def edge(a,b,color=surf):
    x,y,z=a
    u,h,v=b
    low=(x,y-.36,z),(u,h-.36,v)
    for g in (env,'col_floor'): face(g,navy,a,b,low[1],low[0])
    rod(iron,color,a,b,.064,6)
    rod(iron,ink,*low,.119,6)
    # Flat gold keys make the difference between a drop and a painted join visible.
    n=max(1,int(sqrt((x-u)**2+(z-v)**2)/2.8))
    for i in range(n):
        def p(t): return tuple(l+t/n*(r-l) for l,r in zip(a,b))
        rod(iron,ivory,p(i+.09),p(i+.43),.068,6)

def facings():
    def skirt(points,f,color=surf):
        pts=[(x,f(x,z),z) for x,z in points]
        for a,b in zip(pts,pts[1:]): edge(a,b,color)
    skirt([(-42,-30),(-42,-39),(-42,-49),(-42,-79),(-38,-79)],apron)
    skirt([(-28,-79),(-16,-79),(-16,-75.2)],apron)
    skirt([(-16,-68.8),(-16,-67),(-6,-67),(22,-67),(56,-67),(56,-75)],apron)
    skirt([(82,-75),(82,8),(76,8),(42,8)],apron)
    skirt([(4,-76.8),(4,-75),(33,-75),(43,-75),(56,-75)],basin)
    skirt([(4,-83.2),(4,-87.032)],basin)
    skirt([(4,-95.632),(4,-99),(33,-99),(43,-99),(63.5,-99)],basin)
    skirt([(82,-99),(82,-75)],basin)
    skirt([(-26.3,-111),(-28,-111)],lambda x,z:12)
    skirt([(-17.7,-111),(-15,-111),(-15,-98),(31,-98),(31,-98.5)],lambda x,z:12)
    skirt([(31,-107.5),(31,-112.25)],lambda x,z:12)
    skirt([(31,-121.75),(31,-148),(-39,-148),(-39,-111),(-38,-111)],lambda x,z:12)


def guide(points,f,color,wide=.19):
    for (x,z),(u,v) in zip(points,points[1:]):
        dx,dz=u-x,v-z
        length=sqrt(dx*dx+dz*dz)
        n=max(1,round(length/3))
        for i in range(n):
            def p(t,l):
                xx=x+dx*(i+t)/n-dz*l/length
                zz=z+dz*(i+t)/n+dx*l/length
                return (xx,f(xx,zz)+.017,zz)
            for side in (-1,1):
                face(paint,color,p(.17,side*wide*2),p(.46,side*wide*2),p(.69,0),p(.4,0))

def launch_marks(f,a,b,c,z,tone):
    # All strokes end before the common entrance plate so they work with
    # both the plain run-through and the opt-in inversion.
    for s in (-1,1):
        for (x,u,r,r1) in ((a,b,2.25,1.45),(b,c,1.45,.88)):
            def p(t,o):
                xx=x+t*(u-x)
                zz=z+s*(r+t*(r1-r)+o)
                return (xx,f(xx,zz)+.021,zz)
            for w,h,k in ((0,.10,navy),(.13,.47,tone)):
                face(paint,k,p(0,w),p(0,h),p(1,h),p(1,w))
        for i in range(6):
            x=b+(c-b)*(i+.18)/6
            u=x+(c-b)*.045
            w=(.74-i*.055)*s
            face(paint,sail,(x,f(x,z)+.017,z+w),(u,f(u,z)+.017,z+w),
                 (u+.44*(1 if c>b else -1),f(u+.44*(1 if c>b else -1),z)+.017,z),
                 (x+.44*(1 if c>b else -1),f(x+.44*(1 if c>b else -1),z)+.017,z))

def trail():
    launch_marks(apron,-29,-16,-6,-55,ember)
    launch_marks(basin,56,43,33,-86,surf)
    # Main harbor approach branches from the old start. The broad chevrons
    # follow the slower ascent and the signed uninterrupted way back down.
    guide([(-34,-3),(-38,-8),(-38,-23),(-38,-35),(-31,-39),(-9,-39),
           (8,-39),(27,-44),(48,-46),(62,-47),(68,-53),(68,-99)],apron,teal,.42)
    guide([(-38,-36),(-37,-48),(-32,-55)],apron,ember,.28)
    guide([(12,-52),(65,-52),(65,-72)],apron,ember,.38)
    guide([(65,-72),(64,-81),(60,-86),(56,-86)],basin,ember,.38)
    guide([(13,-91.33),(4,-91.33)],basin,teal,.42)
    guide([(-33,-127),(-33,-111)],lambda x,z:12,teal,.49)
    guide([(-33,-79),(-34,-60),(-36,-34),(-36,-26)],apron,teal,.4)
    guide([(12,-117),(31,-117)],lambda x,z:12,ember,.47)
    guide([(77,-67),(77,-34),(73,-21),(63,-9),(56,-4),(42,-1)],apron,sun,.47)
    guide([(25,-103),(8,-103),(-9,-104)],lambda x,z:12,teal,.45)
    # Timber bands over the seam between the two rises.
    for z in (-58,-49,-42):
        a=42-20*clamp((-30-z)/37)
        for x in (a,a+34):
            for j in range(3):
                for side in (-1,1):
                    u=x+(1 if x==a else -1)*(1+j*.43)
                    v=u+.19
                    s=z+side*.53
                    t=z+side*2.19
                    face(paint,sail if j else navy,*[(k,apron(k,p)+.024,p) for k,p in
                         ((u,s),(v,s),(v,t),(u,t))])
    for x,y,z,c in ((16,0,-52,ember),(68,6,-59,surf),(48,6,-86,sun),
                    (-33,2,-70,surf),(20,12,-117,ember),(-23,12,-122,surf)):
        halo(x,y,z,2.19,c)
    # Low-profile wayfinding on the summit bypass.
    for a,b,c in ((-67,-99,teal),(-67,-32,sun)):
        for i in range(4):
            z=a+(b-a)*(.15+.17*i)
            u=68 if b<a else 77
            for x in (u-3.26,u+3.26): mark(x,z,.26,2.07,c,6.018)

def build_peaks():
    apron_mesh()
    lines()
    granite()
    facings()
    ledges()
    trail()
