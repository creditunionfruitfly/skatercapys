"""Botanic station built on stilts, from the wet lab to the weather mast."""
from forest import *

paper,redwood,pool,blueglass='ecf5d5','653934','3fb399','264559'
lime,flame,azure='d7eb4d','ff673c','4fe3ee'


def drum(x,y,z,r,segments,c,items):
    for dy,w,h,k in items: disc(env,k or c,x,y+dy,z,r*w,h,n=segments)


def lookout(x,z,r,y,colour=lime,antenna=True):
    """A cylindrical observation blind over water, with radial louvres and roof."""
    for i in range(6):
        a=i*tau/6
        u=x+.77*r*cos(a)
        v=z+.77*r*sin(a)
        rod(terrain,redwood,(u,-3,v),(u,y,v),.31,6,.19)
        rod(terrain,gum,(u,y-2.2,v),(x,y,z),.117,5)
    drum(x,y,z,r,12,colour,[(-.32,1.14,.32,redwood),(0,1.15,.22,None),
           (.22,.92,.92,paper),(1.14,.92,2.33,blueglass),(3.47,1.21,.2,None)])
    for i in range(12):
        a=i*tau/12
        def p(k,d,h): return (x+r*d*cos(a+k),y+h,z+r*d*sin(a+k))
        face(env,pool if i%3 else lagoon,p(.028,.964,1.24),p(.5,.964,1.24),
             p(.5,.964,3.24),p(.028,.964,3.24))
        face(env,'82ead7',p(.091,.973,1.36),p(.16,.973,1.36),p(.43,.973,3.16),p(.36,.973,3.16))
        rod(env,paper,p(0,.978,.07),p(0,.978,3.57),.074,5)
        if i%2==0: rod(env,redwood,p(0,1.07,1.08),p(0,1.14,3.78),.086,5)
    disc(env,lagoon,x,y+3.65,z,r*1.28,1.52,r*.36,12)
    disc(env,paper,x,y+5.17,z,r*.39,.28,n=12)
    if antenna:
        disc(iron,cream,x,y+5.3,z,.093,4.77,n=6)
        for i in range(4):
            rod(iron,flame,(x,y+5.5+i*.7,z),(x+1.1,y+5.5+i*.7,z),.064,5)
        oval(iron,lime,(x,y+10.18,z),(.21,.2,.21),7,3)
        face(iron,colour,(x,y+8.72,z),(x-2,y+9.21,z),(x,y+9.68,z))


def underpass():
    for x in (-27.5,-13.3,13.3,27.5):
        for z in (55.3,63.4,74.8):
            rod(env,redwood,(x,-3,z),(x,4.53,z),.32,6)
            for t in (-1,1):
                rod(env,gum,(x,2.49,z),(x+t*1.73,4.39,z),.111,5)
            disc(env,sky,x,1.52,z,.345,.31,n=6)
            rosette(x,-.88,z,1.36)
        box(env,gum,x-.29,4.1,54,.58,.41,22)
    for z in (54.3,64,75.6):
        box(env,night,-42,4.26,z,84,.3,.32)
        box(env,azure,-42,4.23,z,84,.097,.34)
    for d in (-1,1):
        x=20*d
        sign('BASE',x,3.93,54.18,.144,'-z',night,azure)
        for z in (57,62,67,72):
            box(iron,blueglass,x-1.25,4.34,z,2.5,.17,.26)
            box(iron,cream,x-1.07,4.29,z+.03,2.14,.06,.2)
            for k in (-1,1): mark(x+k*3.61,z-.33,.13,1.72,cream,.03)
    for x in range(-18,19,6):
        for z in (66.4,77.6):
            mark(x-1.66,z-.11,3.32,.22,night,.022)
            mark(x-1.66,z-.047,2.06,.094,sky,.031)


def surveyor(x,y,z):
    capy(env,x,y,z,1.09,'42b593','f8cb4a')
    # Paired lenses, strap and the staff member's field notebook.
    for d in (-1,1):
        rod(iron,night,(x-.46,y+1.1,z+d*.129),(x-.85,y+1.1,z+d*.129),.107,7,.139)
        rod(iron,azure,(x-.855,y+1.1,z+d*.129),(x-.872,y+1.1,z+d*.129),.103,7)
        rod(iron,night,(x-.51,y+.96,z+d*.23),(x-.32,y+.59,z),.021,4)
    box(env,cream,x-.069,y+.38,z+.349,.25,.41,.073)


def hut():
    """An open-ended field lab. The specimen bays leave the centre free to skate."""
    y=8.4
    for x in (43.2,60.8):
        d=1 if x<52 else -1
        for z in (-12,-4,4,12):
            block('field','354450',x-.28,z-.28,.56,6.58,.56,'wood',env,y)
            for h,t,c in ((0,.78,flame),(.8,.3,cream),(5,.34,pool)):
                box(iron,c,x-.32,y+h,z-.32,.64,t,.64)
            rod(env,gum,(x,y+4.35,z),(x+2.5*d,y+6.12,z),.131,5)
        for z in (-8,0,8):
            block('lab_station',night,x-.73,z-2.55,1.46,1.17,5.1,'wood',env,y)
            box(iron,cream,x-.84,y+1.16,z-2.65,1.68,.078,5.3)
            for k in (-1,0,1):
                # Cutaway specimen cylinders with broad leaves and a lit header.
                a=z+1.55*k
                drum(x,y+1.25,a,.62,8,cream,[(0,1,.19,lagoon),(.19,.84,1.21,blueglass),(1.4,1,.13,None)])
                rosette(x+.51*d,y+1.42,a,.42,k!=0)
                box(env,azure,x+.49*d-.026,y+2.74,a-.44,.054,.07,.88)
            box(env,night,x-.17,y+3,z-3.92,.34,1.87,7.84)
            for j in range(6):
                t=z-3.43+j*1.17
                box(env,pool,x-.19,y+3.14,t,.38,1.5,1.08)
                box(env,blueglass,x-.26,y+3.21,t,.52,.58,.94)
                box(env,cream,x-.24,y+4.37,t,.48,.12,.75)
        for z in (-8,8):
            box(env,flame,x-.62,y-.73,z-4,1.24,.48,8)
        for z in range(-12,13,2):
            rod(env,night,(x,y+6.29,z),(52,y+8.12,z),.145,4)
            face(env,cream if z%4 else 'cddaba',(x,y+6.5,z),(52,y+8.33,z),
                  (52,y+8.33,z+1.96),(x,y+6.5,z+1.96))
            box(iron,azure,x+d*2.43,y+6.55,z,.24,.22,1.26)
        for z in (-12,12):
            rod(iron,flame,(x,y+6.34,z),(52,y+8.2,z),.2,5)
            rod(iron,night,(x,y+6,z),(52,y+6,z),.153,5)
        for u in (-1,1): mark(x+3*d+u*.31,-13,.096,28,pool,y+.029)
    for z,d,t in ((-12.24,'-z','ESTUFA'),(12.24,'+z','COPA')):
        sign(t,52,y+5.54,z,.244,d,night,cream)
    sign('BASE',52,y+5.54,11.72,.244,'-z',night,cream)
    sign('COPA',52,y+5.54,-11.72,.244,'+z',night,cream)
    for z in (-11,12):
        for x in (43.2,60.8):
            if z<0 and x==43.2: continue
            block('post',lagoon,x-.59,z-.59,1.18,.19,1.18,'wood',env,y)
            surveyor(x,y+.19,z)
    # On the entrance side the roof carries a glazed weather instrument.
    for z in (-6,5):
        drum(52,y+8.1,z,1.19,12,lagoon,[(0,1,.37,None),(.37,.8,.41,pool)])
        oval(iron,paper,(52,y+8.93,z),(1,1,1),8,4)
        disc(iron,amber,52,y+9.7,z,.11,1.77,n=5)


def pavilions():
    lookout(4,-39,4.6,8.86)
    lookout(-20,-37.5,3.61,4.48,amber,False)
    lookout(-5,38.7,4.8,5.43,flame)
    lookout(6,39,3.3,1.13,lagoon,False)
    lookout(-63.15,62,4.32,2.28)
    lookout(70,59,5.3,3.82,flame)
    lookout(-63.15,96,4.6,5.06,flame)
    lookout(70,100,5.4,3.62,sky)
    lookout(2,124,5.3,4.79)
    hut()
    underpass()


def riverbank():
    # Inlaid threshold tiles point toward the launch and reset lines.
    for side in (-1,1):
        mark(-38,3*side-.27,28,.54,night,.016)
        mark(-38,3*side-.076,28,.154,lime,.021)
        for x in range(-37,-10,2):
            z=side*3.41
            face(paint,flame,(x,.029,z),(x+.67,.029,z+.55*side),(x+1.35,.029,z))
        for x in (11,17,24,31):
            mark(x,1.98*side,5,.127,night,.022)
            mark(x,2.14*side,3,.124,mint,.022)
        for x in (-30,-22,-16):
            arrows(x,side*1.84,1,lagoon)
        for z in (-4.82,11.86):
            for i in range(7):
                x=i*2.08-6.24
                box(iron,redwood,x-.51,-.77,z,1.02,.21,.23)
    for x,bg in ((-12,night),(12,lagoon)):
        for k in (-1,1):
            sign('RIO',x+.29*k,9.06,0,.21,'-x' if k<0 else '+x',bg,cream)
    # Panoramic research seals. Large simplified plant diagrams on the deck.
    for x,z,r,base in ((-34,0,2.5,0),(21,0,1.69,0),(-2,24,1.91,0),
                       (-34,80,2.2,h),(34,80,2.2,h),(52,42,2.81,h)):
        disc(paint,night,x,base+.018,z,r,.012,n=20)
        ring(paint,lime,x,base+.036,z,r*.87,.09)
        for i in range(7):
            a=tau*i/7
            def p(d,u): return (x+r*d*cos(a+u),base+.04,z+r*d*sin(a+u))
            face(paint,pool if i%2==0 else mint,p(.11,0),p(.43,.24),p(.75,0),p(.41,-.29))
        disc(paint,gold,x,base+.039,z,r*.14,.012,n=8)
    mark(3.88,6.57,.13,2.88,cream,.051)
    mark(9.16,6.32,.19,3.36,gold,.049)
    for x in (-17,-14,10,18): arrows(x,8,1,lagoon)
    # Foliage and exposed amber strata above both sides of the cave mouth.
    for z in (3.82,12.46):
        for i in range(8):
            a=tau*i/8
            x=28.8+1.84*cos(a)
            v=z+1.84*sin(a)
            r=uniform(.23,.39)
            branch(pick((flame,orange,gold)),x,3.32,v,x+.52*cos(a),4.31+.51*sin(a),v+.52*sin(a),r,.07)
        rosette(28.8,7.33,z,1.97,True)
    sign('GRUTA',24.32,5.64,8,.151,'-x',night,warm)
