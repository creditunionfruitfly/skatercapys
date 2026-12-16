"""Hand-built cedar wayfinding, pool guests and cablework on the approach."""
from valley import *


def soak(x,y,z,along_z=False):
    # The basalt rim and the residents stay outside the deck.
    disc(env,indigo,x,-15,z,5.2,y+14.5,4.3,12)
    disc(env,blue,x,y-.58,z,4.56,.93,4.92,16)
    disc(env,water,x,y+.38,z,4.41,.11,n=16)
    for i in range(14):
        a=tau*i/14
        oval(env,pick((indigo,blue,wine,sky)),(x+4.5*cos(a),y+.56,z+4.5*sin(a)),(1.07,.64,1.08),6,3)
    for j in range(3):
        ring(paint,cream,x,y+.51,z,1.76+j,.065)
    for i in (-1,1):
        u=x if along_z else x+i*1.78
        v=z+i*1.82 if along_z else z+.69*i
        s=1.38 if i==1 else 2
        capy(env,u,y+.42-.31*s,v,s,pick((jade,petal,plum,leaf)),wax)
        fruit(u-.12*s,y+.42+1.18*s,v,.27*s)
        for j in range(2):
            a=uniform(0,tau)
            fruit(x+2.61*cos(a),y+.61,z+2.61*sin(a),.187)


def gallery():
    # Cedar shelter above one of the two return roads, open to the switchback.
    x=-49
    for z,y in ((-64,PASS),(-45,BATH),(-33,BATH),(-10,0)):
        for d in (-1,1):
            # Cantilever the roof from the cliff wall on the outside only.
            u=x+(12.4 if d<0 else 9.19)*d
            rod(env,cedar,(u,-10 if d<0 else y+4.77,z),(u,y+7.38,z),.36,7)
            disc(env,peel,u,y+6.44,z,.46,.33,n=6)
            rod(env,plum,(u,y+5,z),(x+d*6.8,y+7.35,z),.22,6)
        rod(env,plum,(x-12.6,y+7.42,z),(x+10.8,y+7.42,z),.39,6)
        rod(env,redwood,(x-12.4,y-1.44,z),(x-7.78,y+7.4,z),.28,6)
    for z,a,t,b in ((-64,PASS,-45,BATH),(-45,BATH,-33,BATH),(-33,BATH,-10,0)):
        for d in (-1,1):
            # Ridge broad enough to see the next bank while descending.
            for offset,k,r,v,c in ((0,10.5,7.4,8.52,blue),(7.4,8.52,10.73,8.42,indigo)):
                p=(x+d*offset,a+k,z)
                q=(x+d*r,a+v,z)
                f=(x+d*offset,b+k,t)
                g=(x+d*r,b+v,t)
                # Actual soffit depth keeps the two colours distinct as the
                # camera moves through the shelter on double-sided materials.
                top=[p,q,g,f] if d<0 else [f,g,q,p]
                face(env,c,*top)
                face(env,plum,*[(u,v-.27,w) for u,v,w in reversed(top)])
                rod(env,peel,q,g,.132,5)
            if z!=-45:
                garland((x+8.35*d,a+7.57,z),(x+8.35*d,b+7.57,t),4,.88,.59)
    rod(env,redwood,(x-9,PASS+5.82,-64),(x+9,PASS+5.82,-64),.21,6)
    sign('CEDRO',x,PASS+5.91,-64.39,.29,'-z',plum,wax)
    sign('PONTE',x+9.31,BATH+5.93,-39,.23,'+x',jade,wax)
    # Low lamps on the underside of the old walk frame the street lanes.
    for x in (-26,-19,-11,11,19,26):
        h=9 if abs(x)<15 else 7.4
        rod(env,cedar,(x,h-.45,22.26),(x,h-.45,27.74),.25,6)
        for z in (22.42,27.62):
            paper(x,h-1.46,z,.68,peel)
    for x in (-40,40):
        garland((x,7,6.87),(x,7,16),3,.43,.56)
    sign('VAPOR',-29.43,5.78,25,.19,'-x',plum,cream)
    sign('VAPOR',29.43,5.78,25,.19,'+x',plum,cream)
    for d in (-1,1):
        for y,z in ((11,30),(19,60)):
            # Open lantern rungs over both terraced approaches.
            u=32*d
            rod(env,redwood,(u,y-6.5,z),(u,y+4.79,z),.23,7)
            rod(env,blue,(u,y-6.5,z),(27*d,6.93 if z==30 else 13.23,z),.32,6)
            rod(env,plum,(u,y+4.42,z),(14*d,y+4.42,z),.21,6)
            garland((u,y+4.12,z),(14*d,y+4.12,z),4,.73,.73)
        for z,y in ((47,11.3),(58,13.5)):
            # Support the lower edge of both ramps with triangular cedar frames.
            rod(env,redwood,(d*27.96,y-.13,z),(d*23.8,y-2.54,z),.2,6)
            rod(env,redwood,(d*23.8,y-2.54,z),(d*19.9,y-.13,z),.2,6)
        # Repeated ties make the two suspension levels read as one structure.
        pts=[(d*32,15.5,30),(d*31,14.3,39),(d*30.5,15.29,48),(d*32,23.47,60)]
        for p,q in zip(pts,pts[1:]):
            rod(env,peel,p,q,.13,6)
        for u,v,z in pts:
            rod(env,cedar,(27.98*d,7.12+(z-27.5)*.2,z),(u,v,z),.112,6)
        sign('COROA',d*24,23.64,59.64,.242,'-z',jade,cream)
        # No pillar feet inside any entry or return lane.
        x=10*d
        for z,h in ((-52,17.25),(-33,23.19)):
            rod(env,plum,(x-5,h-.55,z),(x+5,h-.55,z),.32,6)
            for u in (x-4.7,x+4.7):
                rod(env,redwood,(u,h-.56,z),(x,h-3.65,z),.23,6)
            paper(x,h-4.47,z,.84,peel)
        soak(65.64*d,-.31,23,True)
    soak(0,-.38,65.67)
    for x in (-24,24):
        soak(x,13.62,85.55)
    # Warm paired thresholds at the top and bottom of the downhill.
    for z,y in ((-71.5,PASS),(69,INN)):
        for x in (-10,10):
            for d in (-1,1):
                arrows(x+d*3.84,z,d,night,y)
    # Fringed curtain in front of the outside thermal pools.
    z=61.2
    for u in (-6.9,6.9):
        rod(env,plum,(u,-7,z),(u,6.3,z),.16,7)
    rod(env,plum,(-7.6,6.18,z),(7.6,6.18,z),.23,7)
    for d in (-1,1):
        for i in range(11):
            u=-6.41+.64*i
            if abs(u)<2: continue
            box(env,petal if i%2 else redwood,d*u-.28,3.56,z,.57,2.72,.041)
            box(env,cream,d*u-.28,3.78,z-.031,.57,.17,.055)
    sign('POMAR',0,5.26,z-.36,.218,'-z',plum,wax)
    for d in (-1,1):
        garland((d*13,6.41,63),(d*43,8.9,63),5,1.12,.85)
    for z in (-16,15):
        sign('FONTE',65,3.4,z,.213,'-x',jade,wax)


def viaducts():
    """Piers in the cloud sea and lightweight bracing below every crossing."""
    def truss(a,b,n,h=1.35):
        def p(i,off=0):
            x,y,z=(u+(v-u)*i/n for u,v in zip(a,b))
            return x,y-off,z
        rod(env,redwood,p(0),p(n),.264,5)
        rod(env,peel,p(0,h),p(n,h),.141,5)
        for i in range(n):
            rod(env,cedar,p(i),p(i+.5,h),.162,4)
            rod(env,cedar,p(i+.5,h),p(i+1),.162,4)
    for d in (-1,1):
        for z,k,w,y in ((70,62,31,INN),(-73,-64,49,PASS)):
            for x in (w*d,d*8):
                disc(terrain,indigo,x,-18,z,2.9,y+15,1.91,7)
                disc(terrain,cedar,x,y-3,z,1.91,2.77,4.25,7)
                disc(terrain,peel,x,y-3.25,z,2.13,.38,n=7)
            truss((0,y-.51,k),(d*w,y-.51,k),6,2.47)
        for x in (5.32,14.68):
            truss((d*x,TOP-.49,24),(d*x,INN-.5,62),5)
            truss((d*x,TOP-.49,-24),(d*x,PASS-.5,-64),5)
        truss((0,BATH-.52,-39+d*5.75),(42,BATH-.52,-39+d*5.75),5,1.93)
        truss((-42,BATH-.52,-39+d*5.75),(0,BATH-.52,-39+d*5.75),5,1.93)
        truss((42.18*d,PASS-.48,-64),(42.18*d,BATH-.51,-45),3)
        truss((55.82*d,PASS-.48,-64),(55.82*d,BATH-.51,-45),3)
        truss((38*d,6.98,7),(38*d,6.98,16),2)
        truss((0,8.53,25+d*2.14),(11,8.53,25+d*2.14),2)
        truss((-11,8.53,25+d*2.14),(0,8.53,25+d*2.14),2)
        for s in (-1,1):
            # Pair the crown corners with the inner edge of each table approach.
            peak=(d*16.82,TOP+5.3,s*24.28)
            foot=(d*16.82,TOP-1.29,s*24.28)
            rod(env,plum,foot,peak,.22,6)
            rod(env,redwood,(d*14.5,TOP-.49,s*25),foot,.21,6)
            rod(env,peel,(d*26,TOP+5.7,s*15),peak,.095,6)
            rod(env,peel,peak,(d*17.33,TOP-4,s*39),.097,6)
            rod(env,peel,(d*17.33,TOP-4,s*39),(d*14.8,TOP-8.93,s*52),.097,6)
            paper(*peak,.81,wax)
        # Tall directional vanes beside the street bridges.
        for z in (7,16):
            rod(env,plum,(d*40.77,6.94,z),(d*40.77,11.6,z),.118,6)
            rod(env,redwood,(d*39.81,6.94,z),(d*40.77,6.94,z),.17,6)
            paper(d*40.77,11.97,z,.571,wax)
        for z in (-27,3,31):
            mark(44*d-2.3,z,4.6,.16,cream,.042)
            mark(52*d-2.3,z,4.6,.16,cream,.042)
    # Short tiled runs under the long arcades. Distinct dark break at each turn.
    for z in (-27.8,28):
        for x in range(-29,30,3):
            mark(x,z,1.84,.14,night,.033)
            mark(x,z+.22,.86,.09,peel,.038)
