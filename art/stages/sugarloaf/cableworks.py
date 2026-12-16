"""Original cableworks, ticket huts and harbor skyline for the peak run."""
from kit import *
from routes import high_quarter, arc
from peaks import sun,surf,ember,navy,sail,apron

glass='3e8292'
turquoise='0f636d'
coral='f0603d'

def cabin(x,y,z,coat):
    # Brake wheels on the haul rope, a triangular hanger and a wraparound
    # window band. Static cars on the distant uphill line have no ride cue.
    for u in (-.61,.61):
        rod(iron,ink,(x+u,y,z-.16),(x+u,y,z+.16),.27,9)
        rod(iron,ivory,(x+u,y,z),(x,y-1.2,z),.095,6)
    disc(iron,navy,x,y-1.8,z,.13,.77,n=7)
    for v,w,h,c in ((-4.65,3.35,.27,navy),(-4.42,4,1.03,coat),(-3.41,4.02,.13,sail),
                    (-3.27,3.87,1.31,glass),(-2.01,4.16,.19,navy),(-1.86,4.23,.12,coat)):
        box(env,c,x-w/2,y+v,z-w*.36,w,h,w*.72)
    for i in (-1,1):
        for j in range(4):
            u=j/3-.5
            rod(iron,ivory,(x+u*3.89,y-3.3,z+i*1.42),(x+u*3.89,y-1.9,z+i*1.42),.069,5)
            rod(iron,navy,(x+i*1.94,y-3.3,z+u*2.84),(x+i*1.94,y-1.9,z+u*2.84),.063,5)
        box(env,sun,x-1.74,y-4.31,z+i*1.46,3.48,.14,.06)

def crossrope(a,b,coat):
    def p(t,d=0):
        x,y,z=[v+(w-v)*t for v,w in zip(a,b)]
        return x,y-2.3*sin(t*pi),z+d
    for d in (0,2.4):
        for i in range(10):
            rod(iron,ink,p(i/10,d),p((i+1)/10,d),.081,5)
    cabin(*p(.36),coat)
    cabin(*p(.74,2.4),teal if coat==ember else ember)

def tower(x,h,z,base):
    for s in (-1,1):
        a=(x+1.73*s,base,z)
        b=(x+1.16*s,h-.5,z)
        rod(iron,navy,a,b,.46,8,.26)
        for j in range(6):
            q=x+(1.73-.091*j)*s
            r=x-(1.73-.091*(j+1))*s
            rod(iron,sail,(q,base+(h-base-.5)*j/6,z),(r,base+(h-base-.5)*(j+1)/6,z),.113,5)
    box(env,teal,x-2.4,h-.81,z-.34,4.8,.67,3.07)
    for u in (-1.8,0,1.8):
        for v in (0,2.4):
            rod(iron,ink,(x+u,h-.28,z+v-.47),(x+u,h-.28,z+v+.47),.48,10)
            rod(iron,sun,(x+u,h-.28,z+v-.48),(x+u,h-.28,z+v+.48),.32,10)
    for u in (-2.35,2.35):
        disc(iron,ember,x+u,h-.17,z,.12,1.37,n=6)
        disc(iron,sail,x+u,h+1,z,.21,.22,n=6)

def cableworks():
    # Anchor steelwork to the older gondola structure, then clear the
    # upper switchback and connect to the top of the solid granite peak.
    tower(13,15,-5.35,9.38)
    tower(52,22,-70,-10)
    tower(1,35,-122,29.47)
    tower(-42,24,-148,-11)
    crossrope((13,15,-5.35),(52,22,-70),ember)
    crossrope((52,22,-70),(1,35,-122),sun)
    crossrope((1,35,-122),(-42,24,-148),teal)
    crossrope((-42,24,-148),(-72,12,-86),ember)

def pictogram(x,y,z,w,turn,color,kind):
    # A cap, a white mountain silhouette, and a distinct summit or descent
    # motif read from both directions. No text or copied visual identities.
    def p(u,v,d=0):
        return (x+d,y+v,z+u) if turn else (x+u,y+v,z+d)
    def panel(t,left,right,bottom,top,d):
        face(env,t,p(left,bottom,d),p(right,bottom,d),p(right,top,d),p(left,top,d))
    def stroke(a,b,c,r=.1):
        rod(env,c,p(*a),p(*b),r,6)
    panel(navy,-w,w,-1.48,1.57,0)
    for s in (-1,1):
        d=.035*s
        panel(color,-w+.1,w-.1,1.02,1.46,d)
        panel(sail,-w+.1,w-.1,-1.35,-1.18,d)
        face(env,teal,p(-w+.48,-.93,d),p(-w+1.6,.7,d),p(-w+3.1,-.93,d))
        face(env,sail,p(-w+1.2,-.93,d*2),p(-w+2.45,.51,d*2),p(-w+3.75,-.93,d*2))
    if kind=='down':
        for u in (.15,1.51,2.87):
            for s in (-1,1): stroke((u+s*.61,.28),(u,-.52),color,.16)
    if kind=='loop':
        for u in (1.2,2.12):
            for i in range(14):
                def q(k): return (u+.78*cos(k*tau/14),-.06+.78*sin(k*tau/14))
                stroke(q(i),q(i+1),color,.115)
    if kind=='up':
        for u in (.1,1.46,2.82):
            for s in (-1,1): stroke((u+s*.63,-.54),(u,.36),color,.16)

def station():
    # Butterfly terminal. Seven radial fins leave bright alternating lanes
    # of daylight through a shaded concourse. Tall opening faces the bank.
    def shell(x,z):
        return (x,13.3+.032*(x-68)**2+.57*cos((z+59)*.22),z)
    for i in range(8):
        z=-74+i*3.4
        for j in range(10):
            x=50+j*3.6
            a,b,c,d=shell(x,z),shell(x+3.6,z),shell(x+3.6,z+3.19),shell(x,z+3.19)
            face(env,turquoise if i%2 else teal,a,b,c,d)
            rod(iron,sail,a,b,.164,6)
            if i==7: rod(iron,navy,c,d,.22,6)
            if j in (0,9):
                u=a if j==0 else b
                v=d if j==0 else c
                rod(iron,sun,u,v,.26,6)
                for n in (1,2):
                    delta=1 if j==0 else -1
                    rod(iron,ink,(u[0]+n*delta,u[1]-1,z),(u[0]+n*delta,u[1]-1,z+3.19),.073,5)
        if i%2:
            box(env,navy,51,12.35,z-.21,34,.42,.53)
            box(env,'ffe197',57,12.27,z-.12,16,.09,.24)
            for x in (54,82):
                for j in (-1,1):
                    rod(iron,coral,(x,12.53,z),shell(x+2.5*j,z),.166,6)
    for i,(x,z) in enumerate(((53,-42),(83,-47),(83,-70))):
        y=apron(x,z) if x<82 else -10
        g='col_mast_'+str(i)
        tags[g]=dict(material='metal')
        for group in (env,g): disc(group,navy,x,y,z,.63,12.72-y,.39,9)
        if x<82: rod(iron,navy,(x,11.75,z),(54,12.57,-48.2),.24,7)
        for h in (10,10.9,11.8): disc(iron,sun,x,h,z,.51,.26,n=9)
    pictogram(50,10.35,-55,4.36,True,sun,'up')
    pictogram(68,10.28,-73.6,4.36,False,surf,'up')
    pictogram(77,10.42,-46,4.13,False,sun,'down')
    for x,z,turn in ((50,-55,True),(68,-73.6,False),(77,-46,False)):
        for d in (-3.8,3.8):
            u,v=(x,z+d) if turn else (x+d,z)
            rod(iron,ink,(u,11.38,v),shell(u,v),.095,6)


def booth(name,x,y,z,color):
    # The solid counter and window box carry a guide capy and parasols.
    # Awnings and fascia stay over the booth's protected footprint.
    # One continuous skin. A second box for the stripe z-fought at
    # both ends, and at grazing angles along the serving sides.
    col='col_booth_'+name
    tags[col]=dict(material='wood')
    box(col,navy,x-4.1,y,z-1.81,8.2,1.28,3.62)
    rim=[(x-4.1,z-1.81),(x+4.1,z-1.81),(x+4.1,z+1.81),(x-4.1,z+1.81)]
    for a,b,light in zip(rim,rim[1:]+rim[:1],(.64,.60,.92,.88)):
        for low,high,coat in ((0,.31,navy),(.31,1.05,color),(1.05,1.16,navy)):
            face(env,coat,(a[0],y+low,a[1]),(a[0],y+high,a[1]),
                 (b[0],y+high,b[1]),(b[0],y+low,b[1]),shade=light)
    block('booth_glass_'+name,glass,x-4,z-.61,8,1.83,1.22,'metal',env,y+1.28)
    box(env,sail,x-4.15,y+1.16,z-1.85,8.3,.13,3.7)
    for i in range(5):
        box(env,navy,x-4+i*2-.12,y+1.28,z-.66,.24,1.82,1.32)
    box(env,ink,x-4.15,y+3.07,z-1.72,8.3,.17,3.44)
    for i in range(12):
        x0=x-4.14+i*.69
        c=color if i%3 else sail
        for d in (-1,1):
            u=z+d*1.75
            face(env,c,(x0,y+3.6,z),(x0+.69,y+3.6,z),(x0+.69,y+3.17,u),(x0,y+3.17,u))
            box(env,c,x0,y+2.96,u-.035,.69,.21,.07)
    for i in (-1,1):
        capy(env,x+1.32*i,y+1.24,z+1.11*i,.81,color,sail if i<0 else teal)
        for j in range(4):
            u=x-3+i*.33+2*j
            box(env,sun,u-.15,y+1.29,z+1.44*i,.33,.32,.25)
            box(env,navy,u-.16,y+1.61,z+1.44*i,.35,.13,.26)

def terrace():
    booth('coffee',-23,0,-33,surf)
    booth('passes',-26,2,-75,sun)
    booth('juice',25,12,-142,coral)
    booth('vista',-24,12,-142,teal)
    booth('harbor',20,0,-64,sun)
    booth('ticket',46,6,-96,teal)
    # Painted granite-to-cedar parapet and a bench at the scenic pause.
    for i,(x,z) in enumerate(((-13,-145),(5,-145),(24,-129))):
        block('bench_'+str(i),'b95e37',x,z,4,.5,1.31,'wood',oak,12)
        for j in range(5):
            box(env,ivory,x,12.5,z+j*.25,4,.013,.069)
        line('rail_bench_'+str(i),(x,12.51,z+1.31),(x+4,12.51,z+1.31))
    # Two bearing gantries, outside the helix's camera orbit. The cables
    # and portals visually join both high landings to the station.
    for i,(x,y,z,w,c) in enumerate(((-10,1,-55,9,ember),(39,5.2,-86,9.5,surf),
                                   (29,12,-117,6.7,sun),(-33,12,-115,5.5,teal))):
        turn=i!=3
        def p(u,h,t=0):
            return (x+t,y+h,z+u) if turn else (x+u,y+h,z+t)
        for j,s in enumerate((-1,1)):
            g='col_pier_'+str(i)+'_'+str(j)
            tags[g]=dict(material='metal')
            for a in (env,g):
                rod(a,navy,p(s*w,-1.3),p(s*w,8),.31,7)
            for h in (3.1,3.8,4.5):
                rod(iron,c,p(s*w,h),p(s*w,h+.23),.324,7)
            for j in (0,1):
                rod(iron,sail,p(s*w,4.62+j*.88),p(s*(w-2),7.97),.12,5)
        for h,c0 in ((7.95,c),(8.41,navy)):
            rod(iron,c0,p(-w-.34,h),p(w+.34,h),.24,8)
        pictogram(x,y+6.27,z,4,turn,c,'loop' if i<2 else 'down')

def buttress(x,z,top,w,d):
    oval(env,pick(('596979','617581','68747e','57596d')),(x,-10,z),(w,top+10.35,d),8,5)
    oval(plants,pick(('65a047','7dac46','347d57')),(x,top-.13,z),(.63*w,.94,.62*d),6,4)

def harbor():
    # Additional distant domes silhouette each major turn. Keep every
    # skyline rock six metres beyond the expanded deck on at least one axis.
    for x,z,h,w in ((-75,-44,21,24),(-74,-96,34,23),(-61,-141,18,12),
                    (49,-187,25,32),(102,-120,12,13),(115,-75,24,24)):
        assert x+w<=-48 or x-w>=88 or z+.84*w<=-154
        mountain(x,z,h,w,pick(('48616b','798d8e','66777e')),-19)
    for i in range(27):
        # Narrow bright apartment fronts beneath the two eastern crags.
        x,z=(uniform(91,103),-25-i*3.93) if i<20 else (i*4-77,-157)
        h=uniform(4.1,15.4)
        c=pick(('db9d6a','d8654b','f4dca7','7cb7b1','cbdacf','efb93c'))
        box(terrain,c,x,-11,z,5,h+11,3.73)
        for j in range(int((h+9)/2)):
            box(terrain,navy,x-.03,h-2-j*2,z+.29,.17,.95,3.08)
            box(terrain,sail,x-.23,h-2.18-j*2,z+.08,.36,.19,3.61)
        box(terrain,navy,x+.7,h,z+.98,1.23,.86,1.72)
    for side in (-1,1):
        for i in range(12):
            x=85 if side>0 else -45
            z=-39-i*8.12
            base=apron(x,z)-3
            if z < -108 and side<0: base=7
            palm(x,z,uniform(8,12.8),base)
            buttress(x,z,base,2.6,6.5)
    for x in range(-39,38,5):
        palm(x,-151,uniform(9,15),4)
        buttress(x,-151,4,4.7,2.7)
    for x in (-47,88):
        for z in range(-27,28,7): buttress(x,z,-1,3.6,5.8)
    for i in range(12):
        z=uniform(-161,-68)
        x=uniform(-65,-38) if i%2 else uniform(78,92)
        oval(terrain,ivory,(x,-10.86,z),(2.77,1.02,1.13),7,4)
        rod(terrain,navy,(x,-11,z),(x,-3,z),.073,5)
        face(terrain,ember if i%3 else teal,(x,-10,z),(x,-4,z),(x+2.44,-10,z))
        face(terrain,sail,(x-.28,-10,z),(x-.28,-4,z),(x-1.9,-10,z))
    for _ in range(240):
        mark(uniform(-112,118),uniform(-183,-66),uniform(1,6),.14,pick((surf,water,sail)),-10.98)

def build_cableworks():
    cableworks()
    station()
    terrace()
    harbor()
    bays()

def bays():
    # The bowl return opens into a short coping line. A second return at
    # the far summit faces the picnic huts on the observation terrace.
    high_quarter('basin',-37,2,-70,8.8,2.57,-1)
    high_quarter('panorama',-35,12,-138,9,2.16,-1)
    # The east bank, outside both ordinary return lines, climbs back to
    # the cable reservation. Twin rails crest above the tide line.
    for i,z in enumerate((-24,-17)):
        pts=[(x,apron(x,z)+.39,z) for x in (46,52,58,64)]
        path('harbor_'+str(i),pts,surf if i else ember)
        for x in range(46,65,3):
            h=apron(x,z)
            rod(iron,navy,(x,h,z),(x,h+.34,z),.054,5)
        for d in (-1,1):
            def p(x,s): return (x,apron(x,z)+.015,z+d*s)
            face(paint,teal if i else orange,p(45,.26),p(65,.26),p(65,.59),p(45,.59))
    # Striped sunshades guard the outer terrace. Matching solid bases keep
    # the open travel lanes clear of both spectators and posts.
    for i,z in enumerate((-24,-10,2)):
        x=79.5
        color=(surf,coral,sun)[i]
        g='col_sunshade_'+str(i)
        tags[g]=dict(material='concrete')
        for group in (env,g):
            disc(group,navy,x,6,z,1.86,.51,n=11)
            disc(group,sail,x,6.51,z,1.86,.28,n=11)
            disc(group,color,x,6.79,z,1.6,.63,n=11)
            disc(group,teal,x,7.42,z,.18,2.43,n=7)
        for j in range(10):
            def p(j): return x+cos(tau*j/10)*2.28,9.44,z+sin(tau*j/10)*2.28
            face(env,sail if j%2 else color,(x,10.2,z),p(j+1),p(j))
        capy(env,x-1,7.38,z,.8,ivory,color)
    # Painted inlays across the tall retaining face beneath the high return.
    for i in range(7):
        z=-98+3*i
        h=13.75-.75*i
        for x in (72.24,81.76):
            for j,c in enumerate((navy,sun,sail)):
                a=(x,6.24+j*.25,z)
                b=(x,h-.53-j*.25,z+1.22)
                d=(x,6.24+j*.25,z+2.48)
                for u,v in ((a,b),(b,d)): rod(iron,c,u,v,.112,5)
    # Short horizontal highlights on the terminal frontage frame the
    # glass service counter and the route beneath the ascending cable.
    for z in (-48,-54,-60):
        for i,c in enumerate((surf,sun,sail)):
            x=80.6-.38*i
            mark(x,z,.22,4.71,c,6.023)
    for i,(x,z) in enumerate(((14,-32),(-8,-64),(16,-144))):
        y=12 if z<-100 else apron(x,z)
        if x==-8: continue
        block('garden_'+str(i),navy,x-1.69,z-1.58,3.38,1.08,3.16,'concrete',env,y)
        box(env,sail,x-1.7,y+.74,z-1.59,3.4,.19,3.18)
        for j in range(7):
            a=tau*j/7
            oval(plants,pick(('3a8453','78ae4e','619647')),(x+cos(a),y+1.2,z+sin(a)),(.55,.55,.55),6,4)
        palm(x,z,6.7,y+.94)
