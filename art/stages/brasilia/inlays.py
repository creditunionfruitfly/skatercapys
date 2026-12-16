"""Shape-coded inlays. Cobalt tiles follow the wheel route, yellow dots
run beside grinds, and offset circles invite a switch to another level."""
from pavilion import *

def stripe(x,z,u,v,tint,y=0,w=.21):
    # The short enameled tesserae follow a measured plane. Keep the leading
    # key clear from end marks so distant runs still show as dashed arrows.
    dx,dz=u-x,v-z
    length=sqrt(dx*dx+dz*dz)
    n=max(1,int(length/2.07))
    def p(a,b):
        t=a/n
        h=y(t) if callable(y) else y
        return (x+t*dx-b*dz/length,h+.029,z+t*dz+b*dx/length)
    for i in range(n):
        a=i+.071
        face(paint,tint,p(a,-w),p(a,w),p(a+.63,w),p(a+.63,-w))
        face(paint,night,p(a+.67,-w),p(a+.67,w),p(a+.78,w),p(a+.78,-w))

def tiles():
    for x in (-39.5,39.5):
        for z in range(-31,29,3):
            mark(x-.42,z,.84,2.82,white,.013)
            face(paint,blue,(x-.33,.02,z+.12),(x-.33,.02,z+2.7),(x+.36,.02,z+1.46))
    for z in (-39.3,33.2):
        for i in range(38):
            x=-38+i*2
            mark(x,z,1.94,.61,indigo,.014)
            mark(x+.065,z+.083,1.81,.44,white,.019)
            face(paint,blue,(x+.12,.026,z+.105),(x+1.83,.026,z+.105),(x+.87,.026,z+.47))
    # Thin paired rings and a stamp silhouette group the lower plaza exits.
    for x,z in ((-65,12),(65,12),(-26,-37),(27,-37),(-13,33),(17,33)):
        for d,c,t in ((0,blue,.025),(.93,brass,.019)):
            ring(paint,c,x+d,t,z,3.46,.17)
        for i in range(8):
            a=tau*i/8
            def p(r,t): return x+r*cos(a+t),.021,z+r*sin(a+t)
            face(paint,indigo,p(2,0),p(2,.12),p(2.61,.19),p(2.61,0))
    for side in (-1,1):
        x=side*32.5
        for h in (-2.27,2.27):
            stripe(x+h,-2,x+h,-14,blue,lambda t:3.5*(1+12*t)/13)
        for i in range(11):
            z=-2.04-i*.96
            h=lambda z:(-1-z)*3.5/13+.024
            a,b=z,z-.22
            for x0 in (x-1.32,x+1.32):
                face(paint,ivory,(x0,h(a),a),(x0,h(b),b),(x,h(b-.54),b-.54),(x,h(a-.54),a-.54))
        # The inner oval, the viaduct and the paper bridge have different
        # coloured travel lines and arrows at every split.
        for d in (-1,1):
            stripe(19.5*side+d*2.67,-36,19.5*side+d*2.67,-49,blue,lambda t:5.6+t*3.2)
            stripe(24*side,-31+d*2.17,42*side,-31+d*2.17,brass,lambda t:5.6+t*3.1)
            stripe(54*side+d*2.7,-43,54*side+d*2.7,-78,lake,lambda t:10.7+3.3*t)
            stripe(side*70+d*3.35,-81,side*70+d*3.35,-11,blue,lambda t:14-14*t)
            stripe(side*50+d*3,-16,side*50+d*3,7,blue,lambda t:5.6*t)
            stripe(side*50+d*3,32,side*50+d*3,56,lake,lambda t:5.6*(1-t))
            stripe(side*31,24+d*2.81,side*16,24+d*2.81,terra,lambda t:5.6+2.55*t)
            stripe(side*16,24+d*2.81,0,24+d*2.81,terra,8.15)
        arrows(side*20,-31,side,brass,5.6)
        arrows(-29,19.5*side,-1,blue,5.6,True)
        arrows(-34,19.5*side,-1,blue,5.6,True)
        arrows(-80,54*side,-1,lake,14,True)
        arrows(-82,70*side,1,blue,14,True)
        arrows(40*side,-103,side,blue,14)
        arrows(-93,54*side,1,lake,14,True)
        arrows(-17,50*side,1,blue,0,True)
        arrows(31,50*side,1,lake,5.6,True)
        for z in range(-97,-89,2):
            mark(side*42-.25,z,.5,1.52,blue,14.022)
        for x in range(27,63,3):
            a=x*side
            mark(a-.41,-100.96,.82,.21,brass,14.02)
            mark(a-.55,-99.92,1.11,.51,indigo,14.028)
        # Decorate the slip leading to each jump like the perforated edge of a page.
        for i in range(4):
            a,b=sorted((side*(8+i*1.46),side*(9.2+i*1.46)))
            for z in (-97,-93):
                mark(a,z,b-a,.44,white,14.022)
                mark(a+.24,z+.076,.62,.26,blue,14.034)
    stripe(-29,20.41,29,20.41,blue,0,.104)
    stripe(-31,10.83,-7,10.83,brass)
    stripe(-28,13.48,31,13.48,brass)
    # Pool line. Round brass medallions count the four sections.
    for i,x in enumerate((-28,-12.5,3,18.5)):
        for u in (x+.36,x+11.62):
            mark(u,14.45,.134,4.15,white,.024)
        for j in range(i+1):
            disc(paint,brass,x+4+j*1.11,.028,16.97,.397,.021,n=10)
            disc(paint,indigo,x+4+j*1.11,.049,16.97,.241,.017,n=10)
        for z in (14.4,18.46):
            mark(x,z,12,.104,blue,.036)
    for x in (-35,-32):
        arrows(x,14,1,brass)
        arrows(x,24,1,brass)
    for x in (34,37,43):
        arrows(x,14,1,blue)
    for z in (16.7,18.3):
        arrows(z,35,1,blue,0,True)
    for z in (-2.12,2.12):
        stripe(-28.87,z,-22,z,blue,lambda t:.13*1.5/7+(1-.13/7)*1.5*t)
        stripe(-22,z,-16,z,blue,lambda t:1.5+1.05*t)
        stripe(-16,z,-11,z,blue,lambda t:2.55+.45*t)
        stripe(-11,z,-4,z,blue,3)
    # Main already has two ochre arrows from the shared street kit.
    chevrons(-32.19,0,blue,count=2)
    arrows(-17,-24,1,brass)
    arrows(-14,-24,1,brass)
    for x in (-7,-4,-1,2): arrows(x,24,1,terra)

def wing(x,y,z,w,d):
    # White folded ribs and a cobalt clerestory frame each entrance.
    # A high arch, slightly skewed in plan, keeps both sightlines open.
    def p(a,b,t=0):
        return x+t+.057*a,y+b,z+a
    for i in range(12):
        a,b=pi*i/12,pi*(i+1)/12
        for t in (-.21,.21):
            outer=lambda a:p(w*cos(a),4.95*sin(a),t)
            inner=lambda a:p((w-.45)*cos(a),4.52*sin(a),t)
            face(env,white,outer(a),outer(b),inner(b),inner(a))
        rod(env,white,p(w*cos(a),4.95*sin(a)),p(w*cos(b),4.95*sin(b)),.215,5)
        rod(iron,d,p((w-.58)*cos(a),4.34*sin(a)),p((w-.58)*cos(b),4.34*sin(b)),.091,5)

def colonnade():
    # Deliberately separate the shoulder rail from arch feet.
    for j in range(7):
        x=-10.8+3.6*j
        wing(x,8.22,-22.38,4.09,blue)
        if j<6:
            for sign in (-1,1):
                z=-22.38+sign*4.1
                rod(iron,blue,(x,8.24,z),(x+3.61,8.24,z),.17,6)
            for i in range(4):
                z=-23.68+i*.89
                h=12.49-.12*(z+22.38)**2
                face(env,lake if i%2 else white,(x,h,z),(x,h,z+.53),(x+3.61,h,z+.53),(x+3.61,h,z))
    for sign in (-1,1):
        for x in (-9.86,9.86):
            z=-22.38+sign*4.09
            rod(iron,white,(x,6.06,z),(x,8.26,z),.128,7)
    # Twin wings suspended over the stamp bridge. Each portal leans in the
    # travel direction, mirroring the narrow rib band on the paper trail.
    for x in (-14,-8,-2,4,10,14):
        wing(x,8.68,24,5.41,brass)
    for z in (18.61,29.39):
        box(env,white,-14.6,7.95,z-.24,29.2,.78,.48)
    for i in range(8):
        x=-13.8+i*3.51
        box(env,terra,x,13.54,23.33,2.94,.16,1.34)
    # The lower row of structural piers remains inside the planted beds.
    for x in (-28,-19,19,28):
        h=5.04+min(2.46,(31-abs(x))*.17)
        rod(env,blue,(x,.51,29.17),(x,h,28.63),.29,7,.46)
        rod(env,white,(x,h-2.28,29.07),(x,h,25.63),.21,7,.49)
        disc(env,brass,x,.53,29.14,.48,.17,n=7)

def canopy(x,z,height):
    # Shell over a pair of civic counters. All feet are in the divider.
    for d in (-1,1):
        rod(env,indigo,(x,0,z),(x+d*2.41,height-1.13,z),.46,7,.14)
        rod(env,white,(x,0,z),(x,height-.32,z+3*d),.34,7,.62)
    for j in range(9):
        a=-4.38+j*.98
        def p(u,v):
            return x+u,height+.079*u*u+.084*v*v,z+v
        c=white if j%2 else pearl
        for u,v in ((-5,0),(0,5)):
            face(env,c,p(u,a),p(u,a+.93),p(v,a+.93),p(v,a))
            rod(iron,azure,p(u,a),p(v,a),.085,5)
    block('stand_'+str(x),lake,x-1.31,z-2.57,2.62,1.36,5.14,'marble')
    box(env,brass,x-1.33,1.11,z-2.59,2.66,.23,5.18)
    capy(env,x+.43,1.33,z-1.86,.85,white,blue)
    capy(env,x-.43,1.33,z+1.86,.85,white,terra)

def wave():
    # Tall blue and white rib lines break up the delivery ramps. A yellow
    # wedge points toward the dock at the eastern end of the plaza.
    for d in (-1,1):
        x=63.97*d
        for j in range(15):
            z=-85+j*4.58
            h=min(13.25,(-17-z)*.197)
            for i,c in ((0,white),(1,brass)):
                a,b=z+.86*i,z+.86*i+.72
                face(env,c,(x,.11,a),(x,h,a+.38),(x,h,b+.51),(x,.11,b))
        for x in (58.32*d,61.84*d):
            for z in range(-80,-47,4):
                mark(x,z,.19,2.79,blue,.019)
        # Four offset paper lips give the downramp an unambiguous approach.
        for j in range(5):
            x=d*(67+1.46*j)
            mark(x-.24,-91.89,.48,2.8,brass,14.019)
            mark(x-.28,-89.02,.56,.25,indigo,14.031)
        for z in (-108.87,-100):
            for i in range(5):
                a=d*(52.1+i*1.81)
                mark(a,z,.81,.27,lake,14.019)
        for x in (25*d,61*d):
            for z in (54,61):
                mark(x,z,.23,2.77,blue,.017)

def detailing():
    tiles()
    colonnade()
    wave()
    canopy(65,42,6.3)
    canopy(-65,42,6.3)


def sign(x,y,z,kind,tone):
    # Two-sided, language-independent symbols. Short broken bars show the
    # jump, round studs count linked rails and an arrow points to the lift.
    box(env,night,x-.083,y-1.22,z-3.1,.166,2.44,6.2)
    box(env,tone,x-.112,y+.92,z-3.13,.224,.34,6.26)
    box(env,white,x-.102,y-1.13,z-3.12,.204,.112,6.24)
    for d in (-1,1):
        def p(a,b): return x+d*.139,y+b,z+a
        def stroke(a,b,c=white,w=.083):
            rod(env,c,p(*a),p(*b),w,5)
        if kind=='jump':
            for side in (-1,1):
                stroke((side*2.47,-.66),(side*.71,-.66),brass,.11)
                stroke((side*.71,-.66),(side*.71,-.37),brass,.11)
            for i in range(9):
                def q(k):
                    a=-1.68+3.36*k/9
                    return a,.62-.31*a*a
                stroke(q(i),q(i+1))
        elif kind=='pool':
            for v in (-1.95,-.65,.65,1.95):
                for i in range(10):
                    def q(k): return (v+.46*cos(tau*k/10),.04+.46*sin(tau*k/10))
                    stroke(q(i),q(i+1),brass,.074)
                stroke((v-.56,-.66),(v+.56,-.66))
        else:
            for v in (-1.73,0,1.73):
                stroke((v-.54,-.11),(v,.58))
                stroke((v+.54,-.11),(v,.58))
                stroke((v,-.7),(v,.41),brass,.145)

def pictograms():
    for d in (-1,1):
        x=d*28
        sign(x,19,-95,'jump',terra)
        for z in (-99.34,-90.66):
            g='col_jump_post_'+str(d)+'_'+str(round(z))
            tags[g]=dict(material='metal')
            for a in (env,g):
                disc(a,indigo,x,14,z,.179,6.31,n=7)
            rod(iron,ivory,(x,18.51,z),(x,19.82,-95+(z+95)*.61),.123,6)
            disc(iron,brass,x,15.21,z,.198,.33,n=7)
        rod(iron,ivory,(x,20.33,-99.5),(x,20.33,-90.5),.14,6)
    # Cantilever from the edge of the paper bridge. Open lower sightlines
    # leave room for jumping between the first two pool-edge bars.
    x=-27
    sign(x,5.82,14,'pool',blue)
    for z in (11.5,16.5):
        rod(iron,indigo,(x,6.9,z),(x,7.51,z),.102,6)
    rod(iron,indigo,(x,7.51,10.84),(x,7.51,19.84),.14,6)
    rod(iron,indigo,(x,5.73,19.1),(x,7.53,16.47),.117,6)
    # A lift-direction flag above the High Gallery turn.
    sign(13.6,11.74,-22.5,'up',lake)
    for z in (-25.14,-19.86):
        rod(iron,indigo,(13.6,12.93,z),(10.77,12.91,-22.38),.104,6)
    for d in (-1,1):
        for j in range(10):
            # Exterior balconies repeat the painted perforation underfoot.
            z=-86+j*4.25
            for i in range(3):
                u=d*(63.95-i*.01)
                v=z+i*.48
                face(paint,white,(u,1.85,v),(u,2.51,v),(u,2.51,v+.22),(u,1.85,v+.22))

def clean_joints():
    # Turn identical counter-facing caps and rail ends into one visual face.
    # Leave truck surfaces untouched, including the separate moving mesh.
    for g,polys in groups.items():
        if g.startswith('col_'): continue
        seen=set()
        unique=[]
        for poly in polys:
            key=tuple(sorted(tuple(round(t,5) for t in p) for p in poly[0]))
            if key in seen: continue
            unique.append(poly)
            seen.add(key)
        polys[:]=unique
