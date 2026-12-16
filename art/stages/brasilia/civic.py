"""Brasília's five connected levels. Distances in metres, Y up."""
from kit import *
from routes import raised, arc, halo, high_quarter
from terraces import arrows, bar, flight

blue='174bb1'
lake='0789a7'
ivory='fff7df'
brass='f3aa30'
terra='dc5238'
night='172b54'
mint='82d6cc'
marble=surface('galeria','concrete',4)

def slab(name,x,u,z,v,y=0,tone='f1f2da',edge=True):
    g='col_'+name
    tags.setdefault(g,dict(material='marble'))
    top=[(x,y,z),(x,y,v),(u,y,v),(u,y,z)]
    bottom=[(a,b-.32,c) for a,b,c in top]
    for surf in (marble,g):
        face(surf,tone,*top)
        face(surf,'7194a5',*bottom[::-1])
        if edge:
            for i in range(4): face(surf,lake,top[i-1],bottom[i-1],bottom[i],top[i])

def gallery(name,points,w=7.6,edge=blue,tone='f4f7e9',**kw):
    return raised(name,points,w,tone,'marble',edge=edge,plate=marble,stripe=True,**kw)

def dry():
    # Leave a continuous dry X=0 path beneath the balcony lift. Deep side
    # basins have distinct cobalt and white borders with a lower water plane.
    volume('hazard_water',0,-2.1,-34,[236,3.6,234])
    slab('floor',-80,80,-128,-85,edge=False)
    slab('floor',-32,32,-85,-43,edge=False)
    slab('floor',-80,80,-43,-30,edge=False)
    slab('floor',-80,80,30,72,edge=False)
    for side in (-1,1):
        x,u=sorted((side*80,side*56))
        slab('floor',x,u,-85,-43,edge=False)
        x,u=sorted((side*80,side*42))
        slab('floor',x,u,-30,30,edge=False)
        x,u=sorted((side*32,side*56))
        mark(x,-85,24,42,'3aa6bc',-.25)
        for j in range(6):
            mark(x+j*4.0,-85,2.8,42,'76c9d3',-.238)
        for j in range(64):
            mark(x+uniform(.13,20.2),uniform(-84.93,-43.2),uniform(.42,3.57),.085,
                 pick(('bce5e4','498daf','cfe4ca')),-.222)
        for z in (-85.8,-43):
            mark(x,z,24,.8,blue)
            mark(x,z+.23,24,.31,ivory,.014)
        for a in (x-.8,u):
            mark(a,-85,.8,42,blue)
            mark(a+.23,-85,.31,42,ivory,.014)

def saucers():
    # Preserve the western roll-in, turn both edges tangent to the gallery.
    for side,name in ((-1,'west'),(1,'east')):
        x=side*24
        start=pi if side<0 else 0
        orbit=arc(x,-14,8.5,start,start-side*pi/2,3.5,5.6,20)
        orbit[0]=(32.5*side,3.5,-14)
        orbit[1]=(32.5*side,3.605,-14.667)
        orbit[-1]=(24*side,5.6,-22.5)
        join=(side*32.5,7*3.5/13,-8)
        gallery('bank_entry_'+name,[(side*32.5,0,-1),join],base=-.03)
        gallery('balcony_'+name,[join]+orbit,rail_side=side)
        col='col_dish_'+name
        tags[col]=dict(material='marble')
        rows=[arc(x,-14,r,start,start-side*pi/2,3.5+dy,5.6+dy,20)
              for r,dy in ((4.7,0),(3.8,-.38),(2.8,-.65),(1.55,-.73))]
        for a,b in zip(rows,rows[1:]):
            for i in range(len(a)-1):
                pts=[a[i],a[i+1],b[i+1],b[i]][::side]
                for g in (col,marble):
                    face(g,'d9eeed',*pts)
                    face(g,'5f9397',*[(u,v-.25,w) for u,v,w in reversed(pts)])
        for p,q in zip(rows[-1],rows[-1][1:]):
            for g in (col,marble): face(g,lake,p,q,(q[0],q[1]-.25,q[2]),(p[0],p[1]-.25,p[2]))
        path('saucer_'+name,[(u,h+.33,v) for u,h,v in rows[-1]],brass,'marble')
        halo(side*32.5,0,3.72,1.64,blue)
        spawn(name,side*32.5,1,0,-pi/2)
    bridge=[(-24,5.6,-22.5),(-14,5.6,-22.5),(-5,6.7,-22.5),(3,6.7,-22.5),
            (14,5.6,-22.5),(24,5.6,-22.5)]
    gallery('skyway',bridge)
    path('gallery_high',[(x,y+.41,-26.12) for x,y,z in bridge[1:-1]],brass)
    gallery('dome_link',[(-9,3,-4),(-9,3,-7),(-14,5.6,-18.7)],4.5,edge=lake)
    for x in (-18,18): halo(x,5.6,-22.5,1.89)
    spawn('vista',-16,-22.5,5.6)
    spawn('podium',18,-27,5.6,pi)
    # The north stair and its raised landing make the old podium a return.
    gallery('podium_link',[(-15,5.6,-28.8)]+[(x,y,-28.8) for x,y,z in bridge[1:-1]]+
            [(15,5.6,-28.8)],5,edge=lake)
    flight('plenary',-2.95,-56.3,25,5.9,0,6.7,cross=True)
    bar('plenary',[(-56.3,0),(-31.3,6.7)],-2.87,brass,cross=True)

def oval_route():
    for side,name in ((-1,'west'),(1,'east')):
        x,u=sorted((side*15,side*24))
        slab('terrace_'+name,x,u,-36,-26.3,5.6)
        gallery('ring_'+name,[(19.5*side,5.6,-36),(19.5*side,8.8,-49)],9)
        points=arc(7.5,-49,12,0,-pi/2,8.8,8.8,22)
        gallery('arc_'+name,[(a*side,b,c) for a,b,c in points],9,rail_side=-side)
    gallery('bridge',[(-7.5,8.8,-61),(7.5,8.8,-61)],9)
    gallery('lobby',[(0,8.8,-65.5),(0,8.8,-78.5)],10)
    halo(0,8.8,-61,2.39,blue)
    # Lift top spans Z −78.5…−88.5, Y 8.8…14. Ground beneath remains
    # fully playable, even at the low stop. No walls obstruct the exit.
    name='moving_gondola_balcony'
    g=pivot(name,0,11.4,-83.5,[10,.25,10],travel=[0.,2.6,0.],
            period=720,phase=-390,material='metal',thickness=.35)
    box(g,night,-5,11.05,-88.5,10,.24,10)
    box(g,ivory,-5,11.29,-88.5,10,.11,10)
    for d in (-4.88,4.61):
        box(g,brass,d,11.4,-88.45,.23,.018,9.9)
    ring(g,blue,0,11.435,-83.5,3.28,.22)
    ring(g,brass,0,11.435,-83.5,2.78,.15)
    for j in range(4):
        box(g,blue,-1.28+j*.72,11.4,-84.5,.33,.021,2)
    spawn('lift',0,-61,8.8,-pi/2)
    spawn('hall',0,-63,0,-pi/2)

def verandas():
    # The offset bookends hold the optional tower transfers. Each has
    # 5.5 m of catch surface below it leading down to the open lower hall.
    slab('balcony',-21,21,-111,-88.5,14)
    spawn('tower',-8,-95,14,pi)
    for side,name in ((-1,'west'),(1,'east')):
        x,u=sorted((side*24.62,side*76))
        z=-112 if side<0 else -119
        slab('veranda_'+name,x,u,z,-88.5,14)
        x,u=sorted((side*21,side*24.62))
        slab('south_'+name,x,u,-91.5,-88.5,14)
        slab('north_'+name,x,u,-111,-98.5,14)
        gallery('catch_'+name,[(22.5*side,6.75,-102),(22.5*side,6.75,-88.5),
                               (22.5*side,0,-57.5)],11.7,base=-.04,edge=lake)
        x,u=sorted((side*28.35,side*46.5))
        slab('apron_'+name,x,u,-102,-88.5,6.75)
        s=side*70
        gallery('bank_'+name,[(s,14,-88.5),(s,14,-81),(s,0,-11)],12,
                edge=lake,base=-.04,rail_side=side)
        # Stand above the pool on a white arc. The lower route crosses
        # underneath at the north and south aprons.
        pts=[(24,5.6,-31)]+arc(42,-43,12,pi/2,0,8.7,10.7,22)
        pts.extend(((54,14,-78),(54,14,-88.5)))
        gallery('viaduct_'+name,[(side*a,b,c) for a,b,c in pts],9,
                edge=blue,rail_side=-side)
    spawn('arc',17,-31,5.6)
    halo(0,14,-94.4,2.5,lake)

def passage():
    dry()
    saucers()
    oval_route()
    verandas()
    stamping()

def stamping():
    # The brass paper bridge over Plaza Shift doubles as an uninterrupted
    # return in both directions. Visitors pass under the balcony at grade.
    for side,name in ((-1,'west'),(1,'east')):
        x,u=sorted((side*42,side*63))
        slab('clerk_'+name,x,u,7,32,5.6)
        s=side*50
        gallery('stamp_up_'+name,[(s,0,-16),(s,5.6,7)],11,base=-.04,edge=blue)
        gallery('stamp_down_'+name,[(s,5.6,32),(s,0,56)],11,base=-.04,
                edge=lake,rail_side=side)
        halo(s,5.6,12,2.08,blue)
        halo(s,5.6,27,2.08,terra)
        # An outer quarter opens an optional turnaround above the pavilion.
        high_quarter('print_'+name,side*58.2,5.6,25.5,9.2,2.12,side)
    gallery('paper',[(-42,5.6,24),(-31,5.6,24),(-16,8.15,24),
                     (16,8.15,24),(31,5.6,24),(42,5.6,24)],10,
            edge=terra,rail_side=1)
    path('stamp',[(x,8.54,20.06) for x in (-15,0,15)],brass)
    for x in (-54,54):
        halo(x,0,61,3.25,lake)
    # Two open-shell seating bowls shelter the ride back from the arcade.
    for side,name in ((-1,'west'),(1,'east')):
        s=side*30
        center=(s,51)
        pts=arc(*center,10,0,pi,0,0,28)
        # A broad split bank climbs to the curved lip and back down.
        crest=[(x,3.65*sin(pi*i/28),z) for i,(x,_,z) in enumerate(pts)]
        gallery('petal_'+name,crest,6.2,edge=terra,base=-.06,rail_side=-1)
        bar('petal_low_'+name,[(s-6,0),(s+6,0)],52,brass)
    # The footprint provides recovery south of both ramps.
    for d in (-1,1):
        high_quarter('court_'+str(d),d*12.5,0,48,12,3.1,d)
    for i,x in enumerate((-19,14)):
        flight('courtyard_'+str(i),x,37,5,4,0,1.45)
