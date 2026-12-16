"""Fictional turbine hall and overhead crane. Y up, metres, +X downriver."""
from math import dist
from kit import *
from morro_kit import bank, bench, sign

cyan, rust, steel, navy = '3ae6df', 'ec542b', '638fa1', '143e53'


def stripes(x,y,z,sx=1,d=.21,count=8):
    """Continuous warning band with a diagonal cut between stripes."""
    for i in range(count):
        u=x+i*sx
        face(iron,accent if i%2 else ink,(u,y,z),(u+.23,y,z+d),
             (u+.23+sx,y,z+d),(u+sx,y,z))


def direction(x,y,z,heading,c=accent,count=3):
    """Point a cluster of chevrons toward a turn or the next piece of steel."""
    def p(a,b): return x+cos(heading)*a-sin(heading)*b,y+.052,z+sin(heading)*a+cos(heading)*b
    for i in range(count):
        a=.72*i
        for s in (-1,1):
            face(paint,c,p(a,s*1.17),p(a+.37,s*1.17),p(a+1,0),p(a+.63,0))


def downhill(name,x,z,end,w,h0,h1,c,along_z=False,edge=accent,bridge=False):
    """Borrow the kit bank with the travel direction reversed on the stencil."""
    before=len(groups[paint])
    bank(name,x,z,end,w,h0,h1,along_z,c,hull,bridge=bridge,edge=edge)
    start=z if along_z else x
    for i in range(before,len(groups[paint])):
        pts,color,shade,uv=groups[paint][i]
        # Reflect in the bank midpoint, preserving the kit's 34 mm paint offset.
        groups[paint][i]=([(u if along_z else start+end-u,h0+h1-y+.068,
                            start+end-v if along_z else v) for u,y,v in pts],color,shade,uv)


def supported(name,points,color):
    """Mark both ends of every grind, following the grade at each joint."""
    path(name,points,color)
    for a,b in zip(points,points[1:]):
        n=max(1,round(dist(a,b)/3.4))
        for i in range(1,n+1):
            if b==points[-1] and i==n: continue
            x,y,z=(u+(v-u)*i/n for u,v in zip(a,b))
            if name=='jump_bypass' and -27<x<-20: continue
            rod(iron,ink,(x,y-.47,z),(x,y-.06,z),.054,5)
            rod(iron,accent,(x,y-.38,z),(x,y-.31,z),.063,5)
    for x,y,z in (points[0],points[-1]):
        rod(iron,ink,(x,y-.47,z),(x,y-.11,z),.071,6)
        rod(iron,ivory,(x,y-.29,z),(x,y-.17,z),.079,6)


def wheel(x,y,z,r,normal=1,axis='x'):
    """A painted handwheel with open spokes, a keyed hub and flange bolts."""
    def p(a,w=0,h=0):
        if axis=='x': return (x+normal*h*r,y+r*w*cos(a),z+r*w*sin(a))
        return (x+r*w*sin(a),y+r*w*cos(a),z+normal*h*r)
    for i in range(12):
        a=tau*i/12
        b=a+tau/12
        rod(iron,rust,p(a,.93),p(b,.93),.075*r,6)
        if i%2: rod(iron,orange,p(a,.15,.045),p(a,.9),.055*r,5)
        else: rod(iron,ivory,p(a,.295,.08),p(a,.295,.14),.055*r,5)
    rod(iron,navy,p(0,0,-.72),p(0,0,.11),.35*r,12)
    rod(iron,accent,p(0,0,.106),p(0,0,.29),.186*r,6)


def bores(x,y,z,r):
    """A rotary inlet tunnel open at both ends, sized around the landing."""
    def p(i,t,depth=0):
        a=pi*i/20
        return (x+depth,y+t*sin(a),z+t*cos(a))
    for i in range(20):
        j=i+1
        for d in (-.64,.64):
            face(iron,steel if i%2 else 'bcdad4',p(i,r+1.32,d),p(i,r,d),p(j,r,d),p(j,r+1.32,d))
            face(iron,accent if i%2 else ink,p(i,r+.96,d*1.01),p(i,r+.51,d*1.01),
                 p(j,r+.51,d*1.01),p(j,r+.96,d*1.01))
        face(iron,navy,p(i,r,-.64),p(i,r,.64),p(j,r,.64),p(j,r,-.64))
        face(iron,steel,p(i,r+1.32,-.64),p(i,r+1.32,.64),p(j,r+1.32,.64),p(j,r+1.32,-.64))
        for d in (-.34,.34): rod(iron,cyan,p(i,r-.02,d),p(j,r-.02,d),.058,5)
    for s in (-1,1):
        c=z+s*(r+.65)
        # Keep the centre, open edge, and strip under the bridge unobstructed.
        block('flange_'+str(int(x))+'_'+str(s),steel,x-.64,c-.62,1.28,y,1.24,'metal')
        for i in range(4):
            box(iron,accent if i%2 else ink,x-.67,.16+i*.29,c-.64,1.34,.3,1.28)
        wheel(x-.71,y+.7,c,.93,-1)


def capstan(x,y,z):
    """Cable drum, bearing plates, operator booth and the overhead trolley."""
    box(iron,steel,x-3.17,y-.29,z-.71,9.04,.31,1.42)
    box(iron,ink,x-2.78,y+.07,z-.7,5.56,.25,1.4)
    rod(iron,'637f94',(x-2.3,y+.95,z),(x+2.3,y+.95,z),.75,14)
    for i in range(14):
        u=x-1.59+i*.23
        rod(iron,'a9c3bf',(u,y+.95,z),(u+.087,y+.95,z),.8,10)
    for s in (-1,1):
        u=x+1.84*s
        rod(iron,rust,(u-.14,y+.95,z),(u+.14,y+.95,z),1.07,12)
        box(iron,navy,x+2.35*s-.24,y,z-.65,.48,1.25,1.3)
        rod(iron,ink,(x+2.7*s,y+.97,z),(x+2.7*s,y-.93,z),.065)
    box(iron,accent,x-2.2,y-.85,z-.95,4.4,.76,1.9)
    box(iron,steel,x+3.37,y-1.09,z-.95,2.2,2.32,1.9)
    box(iron,'275266',x+3.34,y-.44,z-.99,2.26,1.48,1.98)
    for u in (3.37,4.49,5.45):
        box(iron,accent,x+u,y-.47,z-1.03,.12,1.75,2.06)
    box(iron,accent,x+3.16,y+1.24,z-1.1,2.62,.23,2.2)
    for i in range(5):
        box(iron,'fffad1',x+3.51+.41*i,y-.88,z-1,.26,.24,2)


def crane(x,y,z,name):
    """Long-span hoist. Both feet sit outside the high and low wheel lanes."""
    for s in (-1,1):
        u=x+7*s
        block('gantry_'+name+'_'+str(s),navy,u-.46,z-.45,.92,y,.9,'metal')
        for j in range(2):
            box(iron,accent,u-.51,0,z-.49+.83*j,1.02,y,.15)
        for j in range(9):
            box(iron,accent if j%2 else ink,u-.55,j*.36,z-.5,1.1,.35,1)
        rod(iron,steel,(u,y-3,z),(u-2*s,y,z),.21,5)
        box(iron,navy,u-.8,y-1,z-.76,1.6,1.35,1.52)
        wheel(u,y-.43,z-.82,.75,-1,'z')
    for i in range(2):
        box(iron,accent,x-8,y+i*1.48,z-.6,16,.31,1.2)
    for i in range(14):
        u=x-7+i
        rod(iron,rust,(u,y+.21,z),(u+.5,y+1.52,z),.087,5)
        rod(iron,rust,(u+.5,y+1.52,z),(u+1,y+.21,z),.087,5)
    capstan(x,y+1.77,z)


def pipe(x,y,z,end,r):
    """Long penstock, with pale bands at the seams and twin marker strips."""
    rod(iron,navy,(x,y,z),(end,y,z),r,12)
    for i in range(int((end-x)/4)+1):
        a=x+i*4
        rod(iron,'9dc2c6',(a,y,z),(a+.24,y,z),r+.108,12)
    for s in (-1,1):
        rod(iron,cyan,(x,y-.3*r,z+s*r),(end,y-.3*r,z+s*r),.062,5)


def volute(x,z,s):
    """Fictional powerhouse drives in silhouette beyond the outer bank."""
    box(terrain,'5c8094',x-7.65,-7,z,15.31,25,3)
    for i in (-7.38,6.83):
        box(terrain,ivory,x+i,-7,z-.8,.6,27,2.43)
    box(terrain,navy,x-7.36,3,z-.3,14.4,11.46,.41)
    rod(terrain,ink,(x,8.32,z-1.05),(x,8.32,z-.35),5.27,20)
    for i in range(12):
        def p(t,d):
            a=tau*(i+t)/12
            return x+d*cos(a),8.32+d*sin(a),z-1.12
        face(terrain,'7bc7c5' if i%3 else 'c1e3db',p(-.1,1.3),p(.48,1.1),p(1.4,4.96),p(.63,4.92))
    for r,c in ((5.8,'e8dfba'),(5.28,teal),(2.21,accent)):
        hoop(terrain,c,(x,8.32,z-1.2),(1,0,0),(0,-1,0),r,.41,28)
    wheel(x,8.32,z-2.1,1.86,-1,'z')
    for i in (0,1,2):
        box(terrain,navy,x-7,14.57+.9*i,z-.52,14,.16,.6)
        for j in range(10):
            box(terrain,'1a4e67' if (i+j+s)%3 else 'ffe29a',
                x-6.93+j*1.4,14.8+.9*i,z-.09,1.28,.6,.1)
    box(terrain,accent,x-7.7,17.46,z-.92,15.4,.66,4)


def penstocks():
    # Pressure vessels rise from the river just beyond the exposed western edge.
    # Gaps reveal the water and avoid boxing in the sunsets above the lift.
    for i in range(6):
        x,z=-86,-48+18*i
        h=15+(i%3)*3
        rod(terrain,navy,(x,-4,z),(x,h,z),4.36,16)
        rod(terrain,steel,(x,h,z),(x,h+2,z),4.36,16,2.16)
        for y in (1,h-8,h-3,h):
            rod(terrain,ivory,(x,y,z),(x,y+.31,z),4.45,16)
            rod(terrain,accent,(x,y-.26,z),(x,y-.59,z),4.47,16)
        rod(terrain,steel,(x+4,8,z),(x+4.77,8,z),2,12)
        wheel(x+5,8,z,1.96)
        for s in (-1,1):
            rod(terrain,steel,(x,-2,z+6*s),(x,h,z+6*s),.64,8)
            rod(terrain,steel,(x,h,z+6*s),(x,h+2,z),.64,8)
        if i: rod(terrain,navy,(x,4,z-4.2),(x,4,z-13.8),1.44,12)
    for x in (-31,-7,12):
        # Braced cantilevers off the dam leave both the upper rail and its
        # ground-level counterpart clear. A thin line of lamps lights the walk.
        box(terrain,steel,x-.35,14.72,-69,.7,.71,17)
        rod(terrain,ivory,(x,22,-69),(x,15.31,-52),.15,6)
        rod(terrain,ivory,(x,21,-69),(x,15.31,-59),.15,6)
        for i in range(6):
            box(terrain,'ffedb9',x-.33,14.62,-61.76+i*1.64,.66,.16,1.27)
        wheel(x-.42,15.97,-53,1.13,-1)
    pipe(-32,16.24,-53,13,.94)
    pipe(-32,16.24,-61.43,13,.94)
    sign('PONTE',-31.51,14.53,-57,.198)
    sign('VOLTA',11.49,14.53,-57,.198)


def uprights(x,z,h):
    # Protect the end of each clear span with a striped, solid bearing.
    block('brace_'+str(abs(x))+'_'+str(abs(z)),steel,x-.44,z-.49,.88,h-.32,.98,'metal')
    box(iron,navy,x-.53,h-1.2,z-.58,1.06,.87,1.16)
    for i in range(4):
        box(iron,accent if i%2 else ink,x-.48,.24+.27*i,z-.53,.96,.26,1.06)


def guides():
    # Read the new turns from board height. Yellow follows the high line.
    # Twin aqua bands and the two-way fork mark the channel shortcut.
    direction(-20,2.8,-1.1,-pi/2,cyan)
    direction(-22.2,2.8,.52,0,chalk)
    direction(-31,0,19.75,pi)
    direction(-20.5,5.9,-44,pi)
    direction(-37.5,8.2,-44.8,pi)
    direction(-62,12.4,-44.8,pi,accent,4)
    direction(-69,12.4,-43,pi/2,accent,5)
    for x in (-74.5,-63.7):
        mark(x,-54.7,.21,17.4,accent,12.43)
    for z in (-52,-39.6):
        stripes(-78,12.45,z,.37,1.14,8)
        stripes(-63,12.45,z,.37,1.14,12)
    direction(-69,0,18,pi/2)
    direction(-59,0,-22,pi/2,cyan,5)
    direction(-59,0,-2,pi/2,cyan,5)
    direction(-59,0,15,pi/2,cyan,4)
    direction(-49,4.2,-11.3,pi/2,cyan,4)
    direction(-49,4.2,-12.7,-pi/2,cyan,3)
    stripes(-45.9,4.26,-15.6,.2,11.2,8)
    for z in (43.6,49.4):
        mark(-76.7,z,21.3,.18,accent,4.53)
        stripes(-76.7,4.55,z-.5,.4,1.22,8)
        direction(-65,4.5,z+(-1 if z<46 else 1),0)
    for z in (31.14,38.66):
        mark(-55,z,43.3,.19,cyan)
    direction(-55,0,35,0,cyan,4)
    direction(-34.4,0,35.61,0,cyan,4)
    direction(-6,3.8,43.4,-pi/2,cyan)
    direction(26,0,43,-pi/2,cyan)
    for z in (2,11.1):
        direction(-39,0,z,-pi/2,cyan)
    # Signal a left turn before the last southbound bank, ahead of the rail.
    sign('GALERIA',-69,11.72,2.22,.226,'-z')
    for x in (-73.6,-65.2):
        for s in (-1,1):
            rod(iron,cyan,(x,11.72+s*.66,2.22),(x+.69,11.72,2.22),.09,5)


def galleries(terrace,walk):
    # Extend the slab along two edges, keeping the spillway cut unchanged.
    floor = surface('courtyard','concrete',5)
    for group in ('col_floor',floor):
        box(group,'b4ccce',-80,-.32,-64,38,.32,94)
        box(group,'b7d4db',-80,-.32,30,122,.32,24)
    volume('hazard_water',-19,-2.1,-5,[142,3.6,138])

    # Turn uphill off the pier. A wide landing at each change of direction
    # leaves room to carve at speed before the next descent.
    bank('lift',-58,-44.8,-40,8.4,12.4,8.2,c='d2e8ed',g=hull,bridge=True,railing=True)
    terrace('crane',-78,-55,20,18,12.4)
    downhill('fast',-69,-37,-16,10,12.4,7.4,'b6dce0',True,bridge=True)
    walk('flyover',-76,-16,12,12,7.4)
    downhill('downrun',-69,-4,17,10,7.4,0,'c7e5e7',True)
    supported('crane',[(-72.9,12.86,-40),(-72.9,12.86,-37),(-72.9,7.86,-16),
                  (-72.9,7.86,-13.9)],accent)
    supported('tailstock',[(-65.15,7.86,-4),(-65.15,3.63,8)],cyan)
    spawn('gantry',-69,-46,12.4,pi/2)
    spawn('trilho',-72.9,-51,12.4,pi/2)

    # A lateral branch crosses the ground-level pumping channel. It can be
    # skated on wheels, popped over the drop or linked to the side grind.
    downhill('crosspipe',-64,-10,-54,7,7.4,4.2,'b9ebe4',edge=cyan,bridge=True)
    walk('valves',-54,-16,10,12,4.2)
    bank('riser_west',-49,-34,-16,9,0,4.2,True,'b9ebe4',hull,edge=cyan)
    downhill('riser_east',-49,-4,10,9,4.2,0,'b9ebe4',True,edge=cyan)
    supported('valves',[(-67,7.87,-12.9),(-64,7.87,-12.9),(-54,4.67,-12.9),(-52.2,4.67,-12.9)],cyan)
    supported('drainpipe',[(-45,3.47,0),(-45,.47,10)],accent)
    spawn('crossover',-74,-10,7.4)
    spawn('channel',-59,-32,0,pi/2)
    for x in (-62.8,-55.4):
        mark(x,-37,.27,58,cyan)
    supported('channel',[(-60.9,.42,-28),(-60.9,.42,-9),(-60.9,.42,10)],cyan)
    table('hydraulic',[(-77,0),(-74,1),(-72,1),(-66,0)],-26,6,'beded9','metal',hull)

    # The lower landing and an uninterrupted inside rail make a missed
    # jump recoverable. Neither line requires a respawn to keep the lap.
    bank('gallery_in',-69,23,40,10,0,4.5,True,'bddbc8',hull,railing=True)
    terrace('gallery',-77,40,22,13,4.5)
    downhill('gallery_run',-55,46.5,-27,10,4.5,3.8,'c5dcdb',bridge=True)
    bank('catch',-26.5,46.5,-20,10,2.8,3.8,c='aaccdd',g=hull,edge=cyan)
    terrace('generator',-20,40,26,13,3.8)
    downhill('gallery_exit',6,46.5,23,10,3.8,0,'a7c6d0')
    bank('service_bank',-6,27,40,8,0,3.8,True,'bed1d5',hull,railing=True,edge=cyan)
    supported('intake',[(-59,4.95,42.55),(-55,4.95,42.55),(-32,4.375,42.55)],accent)
    supported('jump_bypass',[(-38,4.525,50.5),(-27,4.25,50.5),(-13,4.25,50.5)],cyan)
    # Leave the mouth of the service bank open in both directions.
    supported('exhaust',[(-1,4.25,42.55),(6,4.25,42.55),(23,.45,42.55)],accent)
    bench('compressor',-16,51.29,11.5,3.8,steel)
    table('piston',[(-49,0),(-44,1.32),(-40,1.32),(-35,0)],35,6,'cce9ec','metal',hull)
    line('ledge_piston',(-44,1.32,32),(-40,1.32,32))
    rail('service',-31,34,13,.5,cyan)
    spawn('gallery',-67,46.5,4.5)
    spawn('relay',-43,46.5,4.2)
    spawn('piston',-56,35)
    transition('flywheel',34,46.5,11,3.8,1,2,True)

    # Frame the crane, generator and the old hydraulic lift as one plant.
    crane(-69,18.3,-34,'high')
    crane(-69,12.5,3,'low')
    for z in (-15,-5):
        uprights(-65,z,7.4)
        uprights(-53,z,4.2)
    for z in (42,51):
        uprights(-31,z,3.9)
    penstocks()
    guides()
    capstan(-18,12.25,-4.26)
    capstan(24,12.25,4.26)
    bores(-47.5,4.4,46.5,6.4)
    bores(-24,3.8,46.5,6.4)
    bores(9,3.8,46.5,6.4)
    for i in range(8): volute(-72+i*15.3,58.4,i)
    for i,z in enumerate(range(-60,49,12)):
        box(terrain,navy,44.31,0,z-5.98,.76,18.91,.23)
        box(terrain,accent,44.24,13.98,z-6,.78,.22,12)
        for j in range(10):
            for y in (15,16.72):
                box(terrain,'fff7c8' if (i+j+int(y))%4==0 else steel,
                    44.46,y,z-5.33+j*1.07,.3,1.15,.16)
        if i%2: wheel(43.91,8,z,1.97,-1)
    pipe(-81,2.1,55.46,43,.95)
    pipe(-81,20.32,56.63,43,.75)
    sign('GUINDASTE',-68.95,17.62,-34.77,.217,'-z')
    box(iron,navy,-53.48,2.72,-15.58,.99,1.17,11.16)
    sign('DUTOS',-53.51,3.31,-10,.155,'-x')
    sign('GALERIA',-48.2,11.77,46.5,.22)
    sign('SALTO',-24.71,11.21,46.5,.22)
    sign('USINA',8.28,11.21,46.5,.22)
    stripes(-29.2,3.88,41.78,.19,9.4,10)
    stripes(-19.94,3.84,41.78,.19,9.4,10)
    chevrons(-17,46.5,cyan,3.8,3)
    direction(-72.6,4.5,46.5,0,accent,6)
    direction(-64.6,4.5,46.5,0,accent,6)
    chevrons(-70.4,-10,cyan,7.4,3)
