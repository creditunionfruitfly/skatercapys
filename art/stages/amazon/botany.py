"""Wayfinding on the two experimental skateboard bridges. Petals flank the fast lines."""
from research import *


def bloom(x,y,z,s,sign,shade):
    """Composite corolla with folded inner and outer petals around a golden centre."""
    for j in range(21):
        a=j*2.4
        def p(u,v,t):
            return (x+sign*s*t,y+s*(u*cos(a)-v*sin(a)),z+s*(u*sin(a)+v*cos(a)))
        def leaf(size,dx,c):
            b=p(.08,0,dx+.05)
            l=p(.56*size,-.18*size,dx+.27)
            r=p(.56*size,.18*size,dx+.27)
            m=p(.61*size,0,dx+.4)
            t=p(size,0,dx+.12)
            for a,b,d,k in ((b,m,r,.78),(m,b,l,1),(t,l,m,.91),(t,m,r,.83)):
                face(plants,c,a,b,d,shade=k)
        if j<9:
            leaf(1,.05,shade)
        elif j<14:
            leaf(.72,.29,'ffb52b')
        else:
            leaf(.47,.44,'ffc839')
    oval(iron,'fba325',(x+.78*s*sign,y,z),(.24*s,.25*s,.25*s),8,4)
    for i in range(7):
        a=i*tau/7
        oval(iron,'ffed8e',(x+.967*s*sign,y+.139*s*sin(a),z+.139*s*cos(a)),(.12,.11,.11),5,3)


def gate(x,z,d,c,word):
    a,b=(80,93.52) if d<0 else (101.52,114)
    for edge,side in ((a,-1),(b,1)):
        # Curled stems grow from the water beside each ribbon. A skylight
        # between the arcs keeps both exits legible from the opposite side.
        for g in (env,station): rod(g,shade,(x,-4,edge),(x,6.72,edge),.48,6,.38)
        for i in range(9):
            def p(n):
                t=n*pi/18
                return (x,6.72+6.89*sin(t),z+(edge-z)*cos(t))
            rod(env,lagoon,p(i),p(i+1),.33,6)
            q=tuple(v+(0 if j else d*.276) for j,v in enumerate(p(i)))
            r=tuple(v+(0 if j else d*.276) for j,v in enumerate(p(i+1)))
            rod(iron,mint,q,r,.093,5)
        k=edge+1.35*side
        branch(shade,x,4.2,edge,x,8.34,k,.3,.17)
        for i in range(4):
            fan(x,6.25+i*.45,edge,3.84-i*.52,.93+1.48*i,pick(greens[1:5]))
        bloom(x,8.72,k,2.59,d,c)
    for side in (-1,1):
        sign(word,x+side*.31,12.09,z,.254,'-x' if side<0 else '+x',night,cream)
    for j in (-1,1): disc(env,flame,x,12.7,z+j*1.69,.084,.83,n=5)


def supports():
    # The deck ribs and tied piles double as a water-level gauge.
    for z in (85,91.5,95.6,99.4,103,110):
        for x in (-21,-8,8,21):
            y=2.48 if abs(x)<15 and not 94<z<101 else 4.46
            if abs(x)>=15 and not 94<z<101: y=3.69
            disc(env,gum,x,-3,z,.32,y+3,n=6)
            disc(env,cream,x,.32,z,.34,.32,n=6)
            disc(env,lagoon,x,.63,z,.347,.15,n=6)
            if abs(x)<15:
                for d in (-1,1): branch(gum,x,y-1.34,z,x+d*1.09,y+.071,z,.13,.07)
        box(env,redwood,-8,(4.19 if 94<z<101 else 2.2),z-.2,16,.31,.4)
    for z in (-21,-8,5,23,35,50,68,78,86,94,109):
        for x in ([44.8,60.8] if z<=16 else [46,58]):
            y=8.4 if z<16 else 8.4-(z-16)*3.6/26 if z<42 else h
            disc(env,redwood,x,-3,z,.34,y+2.72,n=7)
            disc(env,cream,x,y-.86,z,.43,.25,n=7)
            for s in (-1,1): branch(gum,x,y-2.5,z,x+s*2,y-.25,z,.127,.08)
        if z>52:
            for x in (-53,-34):
                disc(env,redwood,x,-3,z,.34,h+2.72,n=7)
                branch(gum,x,h-2.3,z,x+2,h-.25,z,.13,.09)
    for z in (79,114):
        for x in (-43,43):
            palm_tree(x,z,14.4,4.72,h,False)
            disc(station,night,x,h,z,.51,9,n=6)
            block('beds',night,x-1.52,z-1.52,3.04,.68,3.04,'wood',env,h)
            box(iron,mint,x-1.54,h+.49,z-1.54,3.08,.095,3.08)
            for j in range(3):
                a=tau*j/3
                rosette(x+.72*cos(a),h+.65,z+.72*sin(a),.93,True)


def bridges():
    gate(-13,87,-1,rose,'ANEL')
    gate(13,107,1,flame,'GIRO')
    for x,z,r in ((-21,79,3.8),(21,79,3.9),(-12,117,3.1),(14,117,3.5)):
        palm_tree(x,z,14.41,r)
        for i in range(5):
            rosette(x+1.79*cos(i),-.93,z+1.79*sin(i),1.21)
    for d in (-1,1):
        for i in range(9):
            z=97.5+d*2.36
            x=-24+i*6
            mark(x-.12,z-.18,.24,.36,cream,h+.031)
            mark(x-.24,z-.09,.48,.18,night,h+.04)
        bar('walk_'+str(d),[(-23,h),(-12,h),(12,h),(23,h)],97.5+d*3.08,cream)
        for i in range(14):
            z=55+i*4.25
            x=-55.35 if d<0 else 61.35
            mark(x,z,.29,2.3,night,h+.027)
            mark(x-.034,z+.76,.37,.38,pool,h+.035)
    for x in (-53.2,59.6):
        for i in range(16):
            z=53.6+i*3.86
            mark(x,z,.12,3.61,lagoon,h+.023)
            mark(x+1.19,z,.12,3.61,lime,h+.023)
    # Brackets distinguish entrances from the double-bar runout.
    for d,z,u,c in [(1,87,90,flame),(-1,109,103.67,lagoon)]:
        for side in (-1,1):
            for j in range(6):
                x=-d*(20+j*2.71)
                stripe(x,h+.042,z+side*.87,-d*.85,side*.71,night,breadth=.2)
            for j in range(3):
                x=d*(26+j*3.3)
                mark(x,u+side*.98,.37,.41,night,h+.031)
                mark(x+.41,u+side*.98,.37,.41,c,h+.031)
    supports()


def markers():
    # The crest is visible in both directions, even from the lower pier.
    for x in (-34,34):
        for d in (-1,1):
            u=x+d*6.23
            disc(env,night,u,-2,52,.18,12,n=7)
            for v in (4,7.84,9.51): disc(env,lime,u,v,52,.26,.25,n=7)
            rod(iron,lagoon,(u,8,52),(u-d*2,9.96,52),.13,5)
        box(iron,lagoon,x-6.6,9.77,51.81,13.2,.65,.38)
        box(iron,mint,x-6.6,10.44,51.8,13.2,.14,.4)
        for d in (-1,1):
            sign('TRILHA' if d<0 else 'RIO',x,10.04,52+.25*d,.196,'-z' if d<0 else '+z',night,cream)
            for k in (-1,1):
                u=x+k*4
                face(paint,cream,(u-.4,10.31,52+.23*d),(u+.4,10.31,52+.23*d),(u,9.78,52+.23*d))
        for z in (21,25): arrows(z,x,1,lagoon,0,True)
    for x in (23,30,41): arrows(x,-22.5,1,lagoon,8.4)
    for x in (-2,2): arrows(x,-23.32,1,lagoon,9.7)
    for t in (-1,1):
        mark(-31,-22.5+1.62*t,9,.15,cream,.02)
        mark(39,-22.5+1.62*t,10,.15,cream,8.43)
    # Amber seal around the hollow log, plus upper trusses at the lab bridge.
    for x in (-29.04,-17.04):
        for j in range(9):
            a=.82+2.63*j/9
            def p(t,r): return (x,.78+r*sin(t),-14+r*cos(t))
            face(env,lime if j%2 else cream,p(a,2.8),p(a,3.2),p(a+.245,3.2),p(a+.245,2.8))
    for x in (-14,16,32):
        for z in (-24.3,-20.7):
            for d in (-1,1): branch(gum,x,5.36,z,x+d*3.81,8.11,z,.12,.095)
            for y in (4.21,4.4):
                disc(env,lime,x,y,z,.28,.12,n=7)
    for d in (-1,1):
        for i in range(7):
            x=-30+i*1.24
            face(paint,lagoon,(x,.022,-22.5+1.44*d),(x+.48,.022,-22.5+d),(x,.022,-22.5+.57*d))
    for x,z in ((-25,24),(-14,24),(8,24),(18,24),(12,16),(-11,16)):
        for d in (-1,1):
            mark(x-.5,z+1.47*d,.95,.15,cream,.025)
