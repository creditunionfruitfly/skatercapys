"""Hand-built Deco furnishings, lamps and dressed capys. The reels never spin."""
from lounge import *

lamp,berry,copper,sea='fff7df','bd2865','c47942','0b3a4d'
fur='c8804e'


def motif(g,x,y,z,r,style,normal=1):
    """Citrus, blossoms and a capy portrait on brass-set enamel."""
    for i,c in enumerate([brass,sea,teal]):
        a=z+normal*.024*i
        rod(g,c,(x,y,a),(x,y,a+.032*normal),r*(1-i*.085),14)
    def gem(c,a,b,u,v,layer=0):
        oval(g,c,(x+a*r,y+b*r,z+normal*(.083+layer*.057)),(u*r,v*r,.063),8,3)
    if style%3==0:
        gem(orange,0,-.12,.54,.54)
        gem(cream,-.21,.07,.14,.14,1)
        gem(mint,.22,.43,.29,.14,1)
    elif style%3==1:
        for s in (-1,1): gem(copper,.43*s,.38,.16,.18)
        gem(fur,0,.03,.68,.61,1)
        gem('783136',0,-.22,.49,.33,2)
        for s in (-1,1):
            gem(ink,s*.32,.17,.075,.08,2)
            gem(night,s*.16,-.12,.055,.06,3)
    else:
        for i in range(5):
            a=i*tau/5
            gem(coral,.4*sin(a),.4*cos(a),.24,.24)
        gem(cream,0,0,.25,.25,1)


def machine():
    """Deep-set citrus triptych. Everything fits behind the grind camera."""
    tags['col_machine']=dict(material='metal')
    box('col_machine',ink,-7.3,0,-6.06,14.6,7.09,2.97)
    box(env,sea,-7,0,-6.04,14,6.78,2.09)
    for x in (-4.38,0,4.38):
        for y,w,d,c in [(1,4.25,-3.93,brass),(1.07,4.04,-3.88,plum),(1.26,3.74,-3.82,cream)]:
            box(env,c,x-w/2,y,d,w,6.17-2*y+.97,.11)
        motif(iron,x,3.58,-3.68,1.78,int(1+x/4.37))
        for i in range(9):
            box(iron,berry if i%2 else copper,x-1.59+i*.37,1.52,-3.55,.26,.088,.096)
    for y,c,r in ((0,brass,.22),(.5,pink,.19),(5.84,aqua,.19),(6.24,brass,.23)):
        box(iron,c,-7.24,y,-4.14,14.48,r,.66)
    for s in (-1,1):
        x=7*s
        box(iron,plum,x-.093,.13,-6.04,.18,6.42,2.18)
        for i in range(10):
            box(iron,lamp,x-.16,.43+i*.58,-3.87,.32,.26,.26)
            box(iron,coral,x-.16,.43+i*.58,-5.92,.32,.26,.26)
        for j,c in enumerate((brass,aqua,berry,sea)):
            hoop(iron,c,(x+s*.144,3.37,-4.93),(0,1,0),(0,0,1),.9-.11*j,.09,20)
        for i in range(12):
            a=i*tau/12
            rod(iron,cream,(x+s*.17,3.37+.22*cos(a),-4.93+.22*sin(a)),
                (x+s*.17,3.37+.51*cos(a),-4.93+.51*sin(a)),.033,5)
    for i in range(5):
        box(iron,(berry,night,brass,teal,aqua)[i],-7.25+i*.24,6.28+i*.186,-6.06,
            14.5-i*.48,.18,2.63)
    sign('CAPY',0,6.8,-3.36,.13,'+z',night,cream)
    sign('TRILHO',-7.22,5.86,-4.81,.092,'-x',night,cream)


def staff(i,x,y,z,sidestep,coat):
    """Dealers face −X. Paws pivot at the shoulders, heels at the hip."""
    name='staff_'+str(i)
    g=pivot(name,x,y,z,refuge=sidestep)
    def ell(c,dx,dy,dz,w,h,d,n=7):
        oval(g,c,(x+dx,y+dy,z+dz),(w,h,d),n,4)
    ell(coat,0,.76,0,.36,.47,.396,9)
    ell(fur,-.041,1.36,0,.42,.371,.38,10)
    ell('834034',-.37,1.23,0,.272,.214,.301,9)
    ell(cream,-.262,.887,0,.106,.27,.218)
    for s in (-1,1):
        ell('724030',.082,1.653,.247*s,.083,.16,.097)
        ell('f19678',.038,1.688,.262*s,.046,.091,.06)
        ell(ink,-.578,1.288,s*.132,.063,.04,.06)
        ell(ink,-.36,1.456,s*.191,.065,.067,.059)
        ell(lamp,-.42,1.476,s*.184,.019,.024,.018)
        # Twin satin lapels and the sprung bow tie.
        face(g,night,(x-.18,y+1.124,z+.245*s),(x-.351,y+.91,z+.21*s),(x-.38,y+.66,z))
        ell(berry,-.417,.974,s*.095,.057,.091,.085)
        for label,h,r,d in [('arm',.926,.114,.374),('leg',.411,.125,.177)]:
            v=z+d*s
            part=pivot(name+'_'+label+str(s),x,y+h,v)
            rod(part,coat if label=='arm' else night,(x,y+h,v),(x-.04,y+h-.262,v),r,7)
            rod(part,cream if label=='arm' else brass,(x-.04,y+h-.26,v),(x-.054,y+h-.318,v),r,7)
            oval(part,'915435' if label=='arm' else ink,(x-.083,y+h-.346,v),(.159,.088,.112))
    ell(brass,-.46,.967,0,.05,.06,.051)
    for dy in (.664,.777):
        ell(brass,-.368,dy,0,.026,.022,.022)
    if i%2:
        disc(g,night,x,y+1.706,z,.36,.066,n=10)
        disc(g,coat,x,y+1.757,z,.26,.184,.238,10)
        disc(g,brass,x,y+1.782,z,.264,.048,n=10)
    else:
        for s in (-1,1):
            hoop(g,brass,(x-.417,y+1.459,z+.19*s),(0,0,1),(0,1,0),.115,.022,12)
        box(g,brass,x-.439,y+1.44,z-.08,.028,.027,.16)


def cast():
    for i,position in enumerate([(-19,0,2.15,2.05,teal),(10,0,2.15,2.05,plum),
          (-13,0,39,3.4,berry),(13,0,37,-3.4,teal),(2,3.6,75,3.25,night)]):
        staff(i,*position)


def panel(x,z,dx,dz,w,index):
    """One fluted wall bay in a local frame. +V faces into the room."""
    def p(u,y,v=0): return x+dx*u-dz*v,y,z+dz*u+dx*v
    def plate(c,left,y,right,top,v):
        face(terrain,c,p(left,y,v),p(right,y,v),p(right,top,v),p(left,top,v))
    r=w/2
    # Tile a single facade. Even centimetre-spaced layers can interfere
    # at the far end of the room, especially in an oblique view.
    def frame(c,u,b,t):
        l,h=-r+u,r-u
        plate(c,l,b,h,t,.02)
    frame(night,0,-1,1.48)
    frame(night,0,9.14,14)
    for side in (-1,1):
        a,b=sorted((side*r,side*(r-.38)))
        plate(night,a,1.48,b,9.14,.02)
    for color,i,j in ((copper,.38,.48),(plum,.48,.56),(brass,.56,.69)):
        frame(color,i,1.1+i,1.1+j)
        frame(color,i,9.52-j,9.52-i)
        for side in (-1,1):
            a,b=sorted((side*(r-i),side*(r-j)))
            plate(color,a,1.1+j,b,9.52-j,.02)
    frame(sea,.69,1.79,8.83)
    for y,c,h in ((.6,brass,.12),(.92,coral,.054),(9.88,brass,.19),
                    (10.10,mint,.07),(11.65,copper,.13),(13.45,aqua,.12)):
        plate(c,-r,y,r,y+h,.16)
    for j in range(7):
        u=-r+.86+(2*r-1.52)*j/7
        plate('583765' if (j+index)%4 else 'fab593',u,10.54,u+.56,11.35,.14)
    # Stylized mercury-glass fan with a low frosted pendant.
    for j in range(9):
        def fan(t,s):
            a,b=j*pi/9,(j+1)*pi/9
            return p(2.95*s*((1-t)*cos(a)+t*cos(b)),5.09+3.22*s*((1-t)*sin(a)+t*sin(b)),.128)
        # Share the exact edges of each spoke, pane and rim. Keep the
        # copper wide enough to read from the far end of the aisle.
        for lo,hi,c in ((0,.074,copper),(.074,1,'135662' if j%2 else '137479')):
            face(terrain,c,fan(lo,.21),fan(lo,.936),fan(hi,.936),fan(hi,.21))
            face(terrain,mint,fan(lo,.936),fan(lo,1),fan(hi,1),fan(hi,.936))
    for s in (-1,1):
        face(terrain,copper,p(0,2.1,.11),p(s*2.55,4.56,.11),p(s*2.45,4.56,.11),p(0,2.27,.11))
    rod(terrain,brass,p(0,3.26,.18),p(0,5.54,.18),.37,6,.49)
    rod(terrain,lamp,p(0,3.51,.21),p(0,5.33,.21),.4,6,.51)
    if index%2: return
    # Alternating stepped piers give the edge depth without intruding on a route.
    a,b,c=p(-r,0,.2)
    for y,h,t,color in [(-.3,1.1,.75,copper),(.8,.44,.69,brass),(1.24,7.93,.5,'80576b'),
                           (9.17,.27,.65,brass),(9.44,.58,.78,cream),(10.02,3.97,.61,velvet)]:
        disc(terrain,color,a,y,c,t,h,n=8)
    for side in (-.27,.27):
        rod(terrain,pink,p(-r+side,1.27,.66),p(-r+side,9.16,.66),.061,5)


def vault():
    # Match all four corners. The last long bay used to extend beyond
    # the end wall, with a lamp in the path of the neighbouring fan.
    long=(86.4+32.1)/15
    short=89.2/11
    for i in range(15):
        panel(-44.6,86.4-long*(i+.5),0,-1,long,i)
        panel(44.6,-32.1+long*(i+.5),0,1,long,i)
    for i in range(11):
        panel(-44.6+short*(i+.5),-32.1,1,0,short,i)
        panel(44.6-short*(i+.5),86.4,-1,0,short,i)
    # Glazed coffered ceiling over lobby and salon. The final span is open
    # to the sky over the raised promenade.
    for z,r,top in ((-.25,31.75,21.6),(48.5,17,17.7)):
        def p(x,i,d=0):
            return x,13.72+(top-13.72)*sin(pi*i/14)-d,z+r*(i/7-1)
        for i in range(14):
            for j in range(7):
                a,b=-44.45+12.7*j,-44.45+12.7*(j+1)
                # Cut the bands into the vault instead of stacking curved
                # chords that pass through the underside of neighbouring bands.
                edge='37203e' if (j+i)%2 else '43243d'
                for lo,hi,c in ((0,.09,edge),(.09,.13,'7c4d64'),(.13,.87,night),
                                (.87,.91,'7c4d64'),(.91,1,edge)):
                    face(terrain,c,p(a,i+lo),p(b,i+lo),p(b,i+hi),p(a,i+hi))
            for x in (-44.45,-31.75,-19.05,-6.35,6.35,19.05,31.75,44.45):
                rod(terrain,brass,p(x,i,.12),p(x,i+1,.12),.145,5)
                rod(terrain,cream,p(x,i,.26),p(x,i+1,.26),.075,5)
            if i%2: rod(terrain,pink,p(-44.45,i,.12),p(44.45,i,.12),.083,5)
    box(terrain,night,-44.5,13.62,65.34,89,.38,.42)


def portal(x,z,r,label,along_x=False):
    """Hanging marquee with clear space below the two stepped cornices."""
    def p(u,y,d): return (x+d,y,z+u) if along_x else (x+u,y,z+d)
    def curve(t,a,d): return p(a*r*cos(t*pi/20),4.37+4.88*a*sin(t*pi/20),d)
    for i in range(20):
        for d in (-.31,.31):
            for a,b,c in [(1,1.05,aqua),(1.05,1.16,sea),(1.16,1.29,plum if i%2 else berry),(1.29,1.34,brass)]:
                face(iron,c,curve(i,a,d),curve(i,b,d),curve(i+1,b,d),curve(i+1,a,d))
        face(iron,brass,curve(i,1,-.31),curve(i,1,.31),curve(i+1,1,.31),curve(i+1,1,-.31))
        face(iron,teal,curve(i,1.34,-.31),curve(i,1.34,.31),curve(i+1,1.34,.31),curve(i+1,1.34,-.31))
        for s in (-1,1):
            a=curve(i+.5,1.22,.31*s)
            rod(iron,lamp,a,curve(i+.5,1.22,.45*s),.094,6)
    for s in (-1,1):
        a,b,c=p(s*1.12*r,4.38,0)
        disc(iron,brass,a,4.19,c,.39,.28,n=8)
        rod(iron,brass,(a,4.4,c),(a,15,c),.089,5)
        u=.84*r*s
        rod(iron,copper,p(u,7.37,0),p(u,15,0),.09,5)
    size=min(.274,1.58*r/(4*len(label)+3))
    h=7.49
    for j,c in enumerate((brass,teal,pink,night)):
        w=(4*len(label)+4)*size+.76-.18*j
        a,b=h-1.48+j*.093,h+1.48-j*.093
        if along_x: box(iron,c,x-.46-j*.03,a,z-w/2,.92+j*.06,b-a,w)
        else: box(iron,c,x-w/2,a,z-.46-j*.03,w,b-a,.92+j*.06)
    for s in (-1,1):
        sign(label,*p(0,h,.565*s),size,('+' if s>0 else '-')+('x' if along_x else 'z'),night,lamp)


def pendant(x,z,r=1,y=10.5,h=21):
    rod(terrain,copper,(x,y+1,z),(x,h,z),.068,5)
    for level,k in enumerate((.35,.68,1)):
        a=y+level*.67
        disc(terrain,brass,x,a,z,r*k,.17,n=16)
        disc(terrain,cream,x,a+.17,z,r*k-.06,.21,n=16)
        disc(terrain,coral,x,a+.38,z,r*k-.12,.11,n=16)
    for j in range(16):
        a=j*tau/16
        u,v=x+r*.94*sin(a),z+r*.94*cos(a)
        d=y+.61-.45*(j%2)
        rod(terrain,lamp,(u,d,v),(u,y+1.4,v),.095,5)
        rod(terrain,mint,(u,d,v),(u,d-.39,v),.151,5,0)
        if not j%2: rod(terrain,brass,(u,y+1.72,v),(x,y+3.51,z),.044,5)


def compass(x,z,r,y):
    """Point the long axis of the brass compass down the route."""
    for radius,c in ((r,sea),(.94*r,brass),(.9*r,night)):
        disc(paint,c,x,y,z,radius,.011,n=32)
        y+=.013
    for i in range(16):
        a=i*tau/16
        def p(t,w): return x+r*w*cos(a+t),y,z+r*w*sin(a+t)
        for side in (-1,1):
            face(paint,cream if side>0 else brass,p(0,.12),p(.102*side,.33),p(0,.86-.23*(i%2)))
    disc(paint,coral,x,y,z,.14*r,.016,n=12)
    ring(paint,brass,x,y+.023,z,.17*r,.045)


def fixtures():
    vault()
    portal(-19.05,0,6.62,'CAPY LOUNGE',True)
    portal(18.75,0,6.7,'TERMAS',True)
    portal(-32,31.53,5.4,'RODA')
    portal(30,31.53,5.4,'PONTE')
    portal(0,31.53,4.26,'PISTA')
    pendant(-26,0,2.15,6.78)
    pendant(0,6,3.23)
    pendant(26,3,2.55,7.16)
    pendant(0,55,3.51,10.54,17.2)
    for x in (-27,27): pendant(x,40,1.74,9.6,16.24)
    for i in range(10):
        mark(-41+i*2.06,-4.8,2.04,9.6,'eabf99',.017)
    for z in (-4.72,-4.58,4.58,4.72): mark(-41,z,22,.058,brass,.025)
    compass(-30,0,3.96,.036)
    compass(0,55,2.36,.373)
    compass(24.5,0,2.56,.02)
    compass(0,74,2.93,3.625)
    for x in range(-40,42,4):
        for z in (-28,-25,27.77,32.8,42.28,64):
            w=.46 if x%8 else .63
            face(paint,'e68980',(x-w,.038,z),(x,.038,z+w),(x+w,.038,z),(x,.038,z-w))
        for z in (5,10,22.9,30.2,35):
            mark(x,z,3.75,.053,'bb785d',.016)


def guest(x,z,s,index):
    """Seated guests share a static mesh and look toward the table."""
    coat=(plum,teal,night,berry)[index%4]
    coat_fur=('a15748','dc925c','b9714f')[index%3]
    def ell(c,a,b,d,u,v,w,n=6): oval(env,c,(x+a,b,z+s*d),(u,v,w),n,3)
    ell(coat,0,.955,0,.342,.412,.31)
    ell(coat_fur,0,1.51,0,.39,.365,.438,8)
    ell('7a4233',0,1.411,.333,.291,.202,.25,7)
    for d in (-1,1):
        ell(copper,.23*d,1.811,-.125,.088,.129,.077,5)
        ell(ink,.22*d,1.579,.301,.057,.064,.069,5)
        ell(night,.121*d,1.441,.527,.038,.037,.038,4)
        rod(env,coat,(x+.32*d,1.127,z),(x+.312*d,1.137,z+.383*s),.1,5)
        ell(coat_fur,.314*d,1.125,.429,.134,.096,.091,5)
    if index%2:
        disc(env,ink,x,1.77,z,.458,.053,n=9)
        disc(env,coat,x,1.823,z,.298,.179,.235,8)
        disc(env,brass,x,1.828,z,.302,.043,n=8)
    else:
        box(env,cream,x-.168,1.082,z-.3,.34,.09,.6)
        ell(brass,0,1.086,.312,.079,.082,.044,5)


def table_group(x,z,idx,compact=False):
    """Keep the full stool footprint inside a solid banquet island."""
    r=1.63 if compact else 2.4
    base=1.21 if compact else 1.68
    tags['col_banquet']=dict(material='wood')
    box('col_banquet',velvet,x-r,0,z-base,r*2,1.18,2*base)
    box(env,night,x-r,.09,z-base,r*2,.19,2*base)
    box(iron,brass,x-r,.02,z-base,r*2,.085,2*base)
    box(env,plum,x-r+.23,.26,z-.61,2*r-.46,.67,1.22)
    for i,(c,w) in enumerate([(brass,.81),(night,.89),(mint,.84),('087466',.77)]):
        box(env,c,x-r+.12,.9+i*.067,z-w,2*r-.24,.068,2*w)
    for s in (-1,1):
        box(iron,cream,x-r+.3,1.187,z+.72*s,2*r-.6,.015,.026)
        if compact and s>0: continue
        v=z+s*(.84 if compact else 1.28)
        for i,u in enumerate((x-1.13,x+1.13)):
            if compact: u=x+(u-x)*.79
            disc(env,brass,u,.26,v,.195,.39,.133,7)
            disc(env,berry,u,.65,v,.387,.144,n=8)
            box(env,velvet,u-.36,.668,v+s*.28-.05,.72,.51,.1)
            box(env,brass,u-.36,1.131,v+s*.28-.065,.72,.066,.13)
            if s<0 or i==1: guest(u,v,-s,idx+i+(s+1))
    ring(paint,brass,x,1.198,z,.584,.051)
    disc(iron,night,x,1.19,z,.355,.059,n=10)
    disc(iron,brass,x,1.239,z,.081,.37,n=7)
    disc(iron,lamp,x,1.55,z,.281,.28,.173,8)


def cabinets(x,z,s,idx):
    """Three backlit theatrical reels, no controls or moving parts."""
    for i in (-1,0,1):
        a=x+2.83*i
        def case(c,y,d,w,h,b): box(env,c,a-w/2,y,z+s*d-b/2,w,h,b)
        case((berry,teal,plum)[i+1],0,0,2.71,5.03,1.48)
        case(night,.3,.73,2.55,1.04,.15)
        case(brass,1.24,.76,2.74,.136,.36)
        case(brass,1.48,.764,2.55,2.64,.12)
        case(night,1.57,.834,2.42,2.45,.07)
        case(cream,4.38,.78,2.46,.29,.16)
        case(pink,4.91,.78,2.68,.072,.22)
        motif(iron,a,2.82,z+.88*s,1.1,idx+i,s)
        for j,c in enumerate((brass,coral,aqua,cream,mint)):
            box(iron,c,a-.88+j*.366,.71,z+.839*s-.046,.29,.18,.092)
    for d in (-1,1):
        box(iron,brass,x+4.22*d-.13,.02,z-.961,.26,5.13,1.922)
        box(iron,coral,x+4.22*d-.052,.08,z-.984,.104,5.19,1.968)


def salon():
    # Double-sided alcoves divide the lower hall into three wide portals.
    for i,x in enumerate((-15,14.30)):
        tags['col_foyer']=dict(material='metal')
        box('col_foyer',night,x-9.18,0,30.4,18.36,9.4,2.54)
        box(env,night,x-9.18,0,31.33,18.36,9.4,.68)
        for s in (-1,1):
            for j in (-1,1): cabinets(x+4.4*j,31.67+s*.114,s,i+1)
            for y,c,h in ((5.28,brass,.146),(5.49,aqua,.091),(5.75,teal,2.8),
                          (8.6,pink,.15),(8.83,copper,.33),(9.26,mint,.16)):
                box(iron,c,x-9.32,y,31.67+s*1.31-.13,18.64,h,.26)
            sign('FLORES' if i else 'CITROS',x,7.16,31.67+s*1.47,.317,
                 '+z' if s==1 else '-z',sea,cream)
            for j in (-1,1):
                u=x+j*6.44
                for k in range(3):
                    box(iron,brass,u-1.05+k*.281,6.48+.52*k,31.67+1.44*s-.04,2.1-.562*k,.145,.08)
    for i,(u,v) in enumerate([(-19,43),(19,43),(-18,62.41),(18,62.41),
                               (26.82,-5.09),(10,28.83)]):
        table_group(u,v,i)
    table_group(-24.5,-2.92,6,True)
    for i,x in enumerate((-25.1,26.16)): table_group(x,20.87,7+i,True)


def promenade():
    # A third visual language for the high route: brass stars in a tiled
    # terrazzo ribbon. Keep its pale landing distinct from the lower floor.
    for x in range(-38,39,4):
        for z,c in ((67.4,coral),(80.36,aqua),(71.2,teal),(76.55,teal)):
            mark(x,z,3.96,.066,c,3.633)
            if abs(x)<5: continue
            face(paint,sea,(x-.56,3.645,z),(x,3.645,z+.52),(x+.56,3.645,z),(x,3.645,z-.52))
            face(paint,brass,(x-.37,3.65,z),(x,3.65,z+.33),(x+.37,3.65,z),(x,3.65,z-.33))
        for z in (66.05,81.94):
            box(iron,berry,x-2,2.98,z-.08,4,.32,.16)
            box(iron,cream,x-2,3.28,z-.09,4,.068,.18)
            box(iron,brass,x-2,2.94,z-.09,4,.074,.18)
            for i in range(4):
                box(iron,aqua,x-1.74+i,3.071,z-.11,.48,.111,.22)
    for x in (-32,30):
        for z in (49,52,58,61):
            def k(a,v): return (x+a,(v-46)*.18+.032,v)
            for s in (-1,1):
                face(paint,sea,k(s*1.45,z),k(s*1.45,z+.42),k(0,z+1.24),k(0,z+.82))
        for z in (56,63):
            rod(iron,brass,k(-3.88,z),k(3.88,z),.047,5)
    # Giant citrus moons glow above the promenade. Long pennants at
    # the turns give the rider a landmark to aim at from either side.
    for s in (-1,1):
        x=s*42.83
        for i in range(24):
            def spoke(t,r):
                a=(i+t)*tau/24
                return (x,8.22+r*cos(a),74+r*sin(a))
            face(terrain,brass if i%2 else coral,spoke(.03,3.94),spoke(.97,3.94),spoke(.5,6.1))
        rod(terrain,berry,(x,8.22,74),(x-.11*s,8.22,74),3.9,28)
        hoop(terrain,brass,(x-.127*s,8.22,74),(0,1,0),(0,0,1),3.71,.139,28)
        sign('CAPY',x-s*.17,8.22,74,.326,'-x' if s>0 else '+x',sea,cream)
        for j,tone in enumerate((aqua,cream,coral)):
            for side in (-1,1):
                rod(iron,tone,(x-.13*s,7.74+j*.52,74+side*5.38),
                    (x-.13*s,7.74+j*.52,74+side*10.8),.091,5)
    for x in range(-39,40,3):
        for z in (34.1,41.3,45.75,48.25):
            mark(x,z,2.91,.034,'db7568',.018)
            if abs(x)<10 or (z>41 and abs(x)>24): continue
            face(paint,brass,(x-.23,.03,z),(x,.03,z+.25),(x+.23,.03,z),(x,.03,z-.25))
    # Potted palms sit outside the skateable edge and frame the hall.
    for x in (-43.25,43.25):
        for z in (-17,4,26,41,60):
            disc(terrain,teal,x,0,z,.63,1.37,.84,8)
            disc(terrain,brass,x,1.26,z,.85,.14,n=8)
            palm(x,z,4.28,1.36)


def decor():
    fixtures()
    salon()
    promenade()
