"""A victory lap on two flying ribbons behind the trophy bowl."""
from kit import *
from terraces import run, bar, arrows, flight

def medal(x,y,z,r):
    """Compass-like ribbon rosette at the visible direction changes."""
    ring(paint,ink,x,y+.027,z,r,r*.15)
    for i in range(12):
        def spoke(u,l):
            a = (i+u)*tau/12
            return (x+l*r*cos(a),y+.028,z+l*r*sin(a))
        face(paint,chalk if i%2 else accent,spoke(0,.91),spoke(.5,1.25),spoke(1,.91))
        face(paint,'ff9527' if i%2 else 'ffe369',spoke(0,.82),spoke(1,.82),spoke(0,0))
    ring(paint,ivory,x,y+.036,z,r*.62,r*.046)

def score_end():
    # Shift the back stands out by one 29 m concourse. Uncharted concrete
    # uses the same licensed plate as the rest of the promenade.
    for g in ('col_floor',surface('arcade_tile','concrete',4.5)):
        box(g,'358b7b',-42,-.32,30,84,.32,29)
    volume('hazard_water',0,-2.1,14.5,[100,3.6,109])
    for z in (28,57.6):
        mark(-40,z,80,.17)
    for x in range(-39,40,3):
        for z in (30.15,57.75):
            mark(x,z,1.48,.48,ivory if x%2 else gold)
    for d,name in ((-1,'sun'),(1,'star')):
        # Broad landings make the right-angle turns possible even on touch.
        x=d*31.5
        run('wingway_'+name,[(26.88,0),(46.5,4),(56.5,4)],x,8,'f1c75b','concrete',True)
        bar('wingway_'+name,[(27.35,.0958),(45.8,3.85729)],x+d*3.78,teal,True)
        for z in (23,24.87): arrows(z,x,1,chalk,0,True)
        medal(x,4,51.52,2.08)
        # Open-sided below both aprons, with room for a return beneath.
        side=sorted([(d*27.5,4),(d*15.5,6.55),(d*10.5,6.55)])
        run('sky_'+name,side,51.5,10,'fef5d2','wood',bridge=True)
        bar('sky_'+name,side,56.28,teal)
        for z in (48.45,54.64):
            arrows(d*14.8,z,-d,primary,6.55)
            arrows(d*30.8,z,-d,primary,4)
        for z in (46.5,56.5):
            # Gold braces rise from each entrance. The opening faces the line.
            for k in range(9):
                u=abs(k-4)
                box(env,'fd9126' if k%2 else gold,d*13+(k-4)*.54-.26,5.29+.127*u,z-.17,.53,.986-.127*u,.34)
            rod(iron,chalk,(d*10.5,5.82,z),(d*15.5,5.82,z),.068)
        for z in (49.4,53.5):
            ring(paint,primary,x,4.025,z,3.56,.061)
    # Choose the high medal bridge or the low mint dip. The 2 m cut
    # between the bridges only begins beyond the two wide transfer decks.
    crest=[(-10.5,6.55),(-5,7.65),(5,7.65),(10.5,6.55)]
    dip=[(-10.5,6.55),(-4,5.3),(4,5.3),(10.5,6.55)]
    run('crown',crest,48.5,4,'ffc446','metal',bridge=True)
    run('mint',dip,54.5,4,'5cd2b7','wood',bridge=True)
    medal(0,7.65,48.5,1.46)
    medal(0,5.3,54.5,1.46)
    bar('victory',dip,56.28,chalk)
    # Keep the painted sections and collision exactly as laid. One scoring
    # spline removes the false dismounts where teal meets white and back.
    west=nodes.pop('rail_sky_sun')[1]['points']
    east=nodes.pop('rail_sky_star')[1]['points']
    middle=nodes['rail_victory'][1]['points']
    assert west[-3:]==middle[:3] and middle[-3:]==east[:3]
    nodes['rail_victory'][1]['points']=west[:-3]+middle+east[3:]
    bar('medal',[(-8,7.05),*crest[1:],(15.5,6.55),(20.5,5.4875)],50.33,'f65136')
    for d in (-1,1):
        for z,rim in ((48.5,7.65),(54.5,5.3)):
            arrows(d*3.62,z,-d,primary,rim)
    # The third ascent runs parallel to the pitch. Keep the stairs and bank
    # on the same 1:5 slope, allowing the high deck to run out on both sides.
    run('podium_drop',[(-24.5,0),(8.25,6.55)],42.35,4.7,'e6ff94')
    flight('podium_steps',-24.5,44.7,32.75,1.8,0,6.55)
    bar('parade',[(-24.5,0),(8.25,6.55)],44.68,red)
    run('parade_deck',[(8.25,6.55),(15.5,6.55)],43.25,6.5,'fef5d2','wood',bridge=True)
    arrows(-26.7,42.35,1,chalk)
    arrows(43.4,12.9,1,primary,6.55,True)
    arrows(48.51,12.9,-1,primary,6.55,True)
    # A lower three-kicker lane along the painted forecourt.
    for i,(x,w,h) in enumerate(((-14,3.3,.67),(-1,3.91,.77),(12,2.9,.55))):
        run('stepover_'+str(i),[(x-w-1,0),(x-1,h),(x+1,h),(x+w+1,0)],
            33.85,3.4,('f9ae5a','89f4ed','ffd365')[i])
        ring(paint,primary,x,h+.023,33.85,.81,.08)
    path('rally',[(-21,.42,31.36),(-4,.68,31.72),(6,.68,31.72),(21,.42,31.36)],chalk)
    for x,d in ((-22,1),(21,-1)):
        arrows(x,33.85,d,ivory)
    # Small return islands line up with the opening beneath the crown.
    for x in (-9.6,0,9.6):
        table('drum_'+str(int(x)),[(x-3.64,0),(x-1,.54),(x+1,.54),(x+3.64,0)],
              52.19,3.8,'e88e3b',group=surface('arcade_tile','concrete',4.5))
        ring(paint,ivory,x,.562,52.19,.74,.08)
        line('ledge_drum_'+str(int(x)),(x-1,.54,50.29),(x+1,.54,50.29),'metal')
    for z in (47.9,55.54):
        arrows(-21,z,1,chalk)
        arrows(21,z,-1,chalk)
    path('encore',[(-18,.42,48.28),(-8,.42,47.5),(8,.42,47.5),(18,.42,48.28)],gold)
    spawn('victory',-31.5,22,0,pi/2)
    spawn('medal',-18.55,49.68,5.901875)
    spawn('dip',-23.52,54.5,4.84575)
    spawn('drums',-21,52.19)
    spawn('parade',-26.12,42.35)


def football(center,radius,panel):
    """Trim the edges of an icosahedron into twelve dark five-sided patches
    and twenty ivory hexagons. Inset each panel to leave a visible gold seam."""
    from math import atan2
    phi=(1+sqrt(5))/2
    points=[]
    for a in (-1,1):
        for b in (-phi,phi):
            points.extend(Vector(p) for p in ((0,a,b),(a,b,0),(b,0,a)))
    neighbors=[[j for j,q in enumerate(points) if i!=j and (p-q).length<2.01]
               for i,p in enumerate(points)]
    def edge(i,j):
        return Vector(center)+points[i].lerp(points[j],1/3).normalized()*radius
    def patch(vertices,color):
        mid=sum(vertices,Vector((0,0,0)))/len(vertices)
        normal=(mid-Vector(center)).normalized()
        shade=.68+.28*normal.dot(Vector((-.56,.8,-.21)))
        inset=[v.lerp(mid,.045)+normal*(radius*.025) for v in vertices]
        for i,v in enumerate(vertices):
            face(terrain,accent,vertices[i-1],v,inset[i],inset[i-1],shade=shade)
        face(terrain,color,*inset,shade=shade)
    for i,ring in enumerate(neighbors):
        u=points[i].orthogonal().normalized()
        v=points[i].normalized().cross(u)
        ring.sort(key=lambda j:atan2(points[j].dot(v),points[j].dot(u)))
        patch([edge(i,j) for j in ring],panel)
        for j,k in zip(ring,ring[1:]+ring[:1]):
            if i<j and i<k:
                patch([edge(i,j),edge(j,i),edge(j,k),edge(k,j),edge(k,i),edge(i,k)],chalk)
    # Tilted orbits, with little golden satellites at each crossing.
    for d in (-1,1):
        hoop(terrain,'ffcf3d',center,(.9,.435*d,0),(0,0,1),radius*1.43,.059*radius,40)
    for j in range(8):
        a=j*tau/8+.16
        p=tuple(c+v*radius*1.43 for c,v in zip(center,(.9*cos(a),.435*cos(a),sin(a))))
        oval(terrain,ivory if j%2 else 'ffbd19',p,(radius*.1,)*3,6,3)

def star(x,y,z,r,d=1):
    """A bevelled five-point medal with a pair of trailing ribbons."""
    def point(i):
        a=i*pi/5
        l=r*(.5 if i%2 else 1)
        return (x+l*sin(a),y+l*cos(a),z)
    for i in range(10):
        face(terrain,'fff2a4' if i%2 else 'ffbe23',point(i),point(i+1),(x,y,z-d*r*.28))
    for side in (-1,1):
        a=x+r*.25*side
        b=x+r*.65*side
        face(terrain,teal if side==1 else red,(a,y-r*.23,z),(x,y-r*.23,z),
             (b-side*r*.4,y-r*1.45,z),(b,y-r*1.61,z))

def sky_balls():
    football((0,18.5,45),4.6,primary)
    football((37.5,14.4,0),2.63,ink)
    for d in (-1,1):
        football((d*30.5,12.55,43.8),2.09,'c0382c' if d<0 else teal)
        # Stars climb from wing pitches to the floating ball. Match each
        # roughly 2 m interval with a bright circular rim at bridge turns.
        for i in range(7):
            x=10.4+2.53*i
            star(d*x,15.8-4.32*sin(i*pi/6),44.4,.72 if i%2 else 1.16)
        hoop(terrain,ivory,(d*30.5,12.55,43.8),(1,0,0),(0,1,0),3.26,.116,32)
        hoop(terrain,gold,(d*30.5,12.55,43.8),(1,0,0),(0,1,0),3.49,.17,32)
        # Suspend the touchline banner from the upper trusses, clear of
        # the ramp and both camera approaches. A pattern fills the reverse.
        rod(terrain,chalk,(d*9.85,12.2,30.54),(d*37,16,41.87),.071)
        rod(terrain,ink,(d*9.85,12.13,30.53),(d*21,16,57.12),.066)
        for i in range(6):
            star(d*(1+1.63*i),10.23,30.77,.66,-1)
        # Recessed floodlights and team pennants on the upper tiers.
        for z in range(-27,57,4):
            x=d*43.94
            box(terrain,ink,x-.12,15.31,z,.24,.69,3.87)
            box(terrain,'ffebb1',x-.17,15.47,z+.25,.34,.28,3.26)
            face(terrain,(primary,accent,red,teal)[z//4%4],(x,15.28,z),
                 (x,15.28,z+3.8),(x,13.21,z+1.89))
    box(terrain,ink,-10.73,7.91,30.34,21.46,4.18,.39)
    for y in (7.82,12.15):
        rod(terrain,gold,(-10.95,y,30.38),(10.95,y,30.38),.093)
    # Sunbursts across the solid face of the parade bank.
    for j in range(7):
        x=-16+j*3.44
        r=(24.5+x)*.081
        y=(24.5+x)*.097
        hoop(env,gold,(x,y,39.969),(1,0,0),(0,1,0),r,.085*r,20)
        hoop(env,teal,(x,y,39.968),(1,0,0),(0,1,0),.86*r,.06*r,20)
        star(x,y+r*.12,39.95,r*.48)
