"""Original civic pavilion. Curved precast frames, ceramic reliefs, two
filing towers, a giant brass stamp and a hall for impossible paperwork."""
from civic import *

white='fff7e5'
pearl='c8dfdf'
bronze='ae6331'
coral='e45137'
azure='3361bc'
sky='75acc3'
indigo='123c73'

def spot(g,x,y,z,w,v,c):
    rod(g,c,(x,y,z),(x,y,z+.06),w,v)

def medallion(x,y,z,r):
    # Custom capybara seal. Shapes stand proud of the face on separate planes.
    spot(paint,x,y,z,r,24,night)
    spot(paint,x,y,z+.074,.94*r,24,brass)
    spot(paint,x,y,z+.165,.84*r,24,blue)
    def dot(c,a,b,u,v,depth):
        oval(paint,c,(x+a*r,y+b*r,z+depth),(.025+u*r,.025+v*r,.05),10,5)
    for d in (-1,1):
        dot(bronze,d*.41,.44,.185,.17,.29)
        dot('793737',d*.41,.44,.11,.1,.36)
    dot(bronze,0,-.034,.611,.614,.45)
    dot('e9ae62',0,-.27,.45,.32,.57)
    for d in (-1,1):
        dot(ink,d*.29,.08,.075,.113,.65)
        dot(white,d*.27,.118,.031,.038,.73)
        dot('773c32',d*.133,-.25,.091,.051,.695)
    for j in range(18):
        a=j*tau/18
        spot(paint,x+r*.885*cos(a),y+r*.885*sin(a),z+.15,r*.033,5,white)

def towers():
    # Different heights and opposite sunshades. Everything seated on the
    # plaza has a solid core. Fins and reveals begin well above head height.
    for side,h,z in ((-1,54,-124.5),(1,62,-127)):
        x=side*32
        block('office_'+str(side),indigo,x-6,z,12,h,7.2,'concrete',env)
        for a in (-1,1):
            box(env,white,x+5.78*a-.22,0,z-.18,.45,h+.85,7.71)
            for i in range(5):
                box(env,sky,x+6.03*a-.065,1.18,z+i*1.35+.74,.13,h-2.11,.112)
        for j in range(int((h-1)/2.45)):
            b=1.09+j*2.45
            for i in range(6):
                color=pick((sky,'345995','3977a2','57acc5','568bba','ffd47f'))
                box(env,color,x-5.62+i*1.89,b,z+7.21,1.78,2,.125)
            box(env,pearl,x-5.8,b-.24,z+7.29,11.6,.31,.53)
            if j%3==0:
                box(env,white,x-6.18,b-.27,z+7.31,12.42,.45,1.32)
                box(env,brass,x-6.19,b-.26,z+8.64,12.44,.109,.15)
        for i in range(7):
            box(env,white,x-5.74+i*1.9,.2,z+7.37,.14,h+.42,1.05)
        box(env,white,x-6.63,h-.28,z-.5,13.26,1.29,9.84)
        box(env,blue,x-4,h+1.01,z+.65,8,2.76,5.29)
        disc(iron,white,x,h+3.69,z+3,.21,6,.1,7)
        disc(iron,coral,x,h+9.68,z+3,.24,.61,n=7)
    # Softly curved elevated clerestory. Open central sky frames the seal.
    for j in range(18):
        x=-26+52*j/18
        u=x+52/18
        def p(v,b,d): return (v,44-.007*v*v+b,-121+.0028*v*v+d)
        for h,k,c in ((0,.55,white),(.55,3.56,sky),(3.56,4.09,white)):
            face(env,c,p(x,h,0),p(u,h,0),p(u,k,0),p(x,k,0))
        rod(iron,white,p(x,0,.14),p(x,4.09,.14),.107,6)
        face(env,night,p(x,0,-4),p(u,0,-4),p(u,0,0),p(x,0,0))

def stamping_press():
    # Stack of papers on the upper plinth, then a brass die, shaft, carved
    # red handle and enamel crest. A balcony keeps the floor approach dry.
    x,z=0,-109.8
    block('press',indigo,-6,-114.4,12,4.5,7.8,'marble',env,14)
    for j in range(10):
        y=14.4+j*.31
        box(env,white if j%3 else pearl,-5.8+.16*cos(j),y,-113.04,11.6,.26,6.73)
    box(env,terra,-6.42,17.53,-114.2,12.84,.72,8.08)
    box(env,brass,-6.6,18.26,-114.5,13.2,.37,8.78)
    # A deeply stepped silhouette reads from the low plaza.
    for y,w,h,u,c in ((18.7,4.95,.83,4.95,night),(19.53,4.75,1.35,4.15,brass),
                      (20.88,4.17,.52,4.2,bronze),(21.4,4.2,.44,4.2,brass),
                      (21.84,3.8,.83,1.88,coral),(22.67,1.88,3.85,1.53,'96322c'),
                      (26.52,1.53,1.35,2.54,coral),(27.87,2.54,.52,2.7,brass)):
        disc(env,c,x,y,z,w,h,u,22)
    oval(env,coral,(x,31.65,z),(5.32,4.93,4.2),24,11)
    medallion(x,31.72,z+4.19,3.53)
    for s in (-1,1):
        a=8.55*s
        # Polished guides are outside the transfer and the direct lift line.
        block('shaft_'+str(s),night,a-1,-114,2,30.8,4.9,'metal',env,0)
        for j in range(3):
            disc(iron,white,a-.39+.39*j,0,-109.03,.18,31,n=7)
        for i in range(6):
            box(env,brass,a-1.08,15.1+2.12*i,-110.24,2.16,.41,1.47)
        rod(iron,indigo,(s*5.2,20.45,z),(a,20.45,z),.72,8)
        rod(iron,brass,(s*3.16,20.45,z),(a,22.17,z),.25,7)
    box(env,white,-10,29.69,-115,20,1.7,4.6)

def folding_desk():
    # The player sees this after the fourth pool grind from the lower plaza.
    # The reveal mesh rises with the existing gag timing on the east veranda.
    x,z=58.6,13.72
    block('podium',indigo,x-2.96,z-5.21,6.14,1.53,10.42,'marble',env,5.6)
    for i,c in enumerate((white,brass,white)):
        box(env,c,x-2.98,5.97+i*.36,z-5.23,6.18,.165,10.46)
    block('desk_cove',lake,x+.83,z-5.02,2.32,5.68,10.04,'metal',env,7.13)
    for j in range(14):
        box(env,white,x+.67,7.13,z-4.99+j*.746,.2,5.65,.164)
    box(env,white,x-2.92,12.8,z-5.24,6.4,.47,10.48)
    g='reveal_clerk'
    capy(g,x-1,7.14,z+1.41,3.18,blue,ivory)
    # A thick handle and an ink pad fill the negative space beside the clerk.
    disc(g,ink,x-1.55,7.19,z-2.32,1.33,.4,n=13)
    disc(g,brass,x-1.55,7.59,z-2.32,1.19,.52,.93,13)
    disc(g,coral,x-1.55,8.11,z-2.32,.54,1.2,.33,13)
    oval(g,coral,(x-1.55,9.64,z-2.32),(.88,.91,.88),13,6)
    for i in range(4):
        box(g,white,x-2.71,7.16+i*.053,z+.03*i,1.34,.049,1.87)
    badge(x-2.99,10.23,z-4.06,1.21,-1)

def portals():
    # Paired split pylons, graduated stops, and amber dots mark the moving
    # deck. Sight through the lift and walk straight below at ground level.
    for sign in (-1,1):
        x=sign*5.44
        for i,z in enumerate((-78.45,-88.58)):
            g='col_portal_'+str(sign)+'_'+str(i)
            tags[g]=dict(material='metal')
            for a in (g,env): disc(a,night,x,0,z,.35,19,n=8)
            for h in (8.42,13.6):
                disc(iron,brass,x,h,z,.378,.43,n=8)
            box(env,white,x-.172,2,z-.41,.345,16.62,.15)
            for j in range(9):
                disc(iron,sky,x,9+j*.53,z,.359,.12,n=8)
        for v in (8.79,13.99):
            rod(iron,brass,(x,v,-78.44),(x,v,-88.55),.094,6)
        box(env,blue,x-.47,18.95,-89,.94,.96,11.21)
    for z in (-78.47,-88.51):
        box(env,white,-6.18,18.98,z-.31,12.36,.74,.62)
        box(env,brass,-4.49,18.73,z-.154,8.98,.24,.32)
    # A series of floating lift chevrons on the approach.
    for i in range(4):
        arrows(-66.21-i*2.88,0,-1,blue,8.8,True)
    for x in (-4.74,4.74): mark(x,-78.31,.11,12.35,brass,8.82)
    for i in range(9):
        mark(-4.48+i*1.04,-78.38,.71,.28,terra,8.825)
        mark(-4.48+i*1.04,-88.96,.71,.28,lake,14.023)
    for sign in (-1,1):
        for i in range(5):
            mark(sign*(18+.69*i),-98,.21,5.91,brass if i%2 else blue,14.017)
            mark(sign*(24.92+.69*i),-98,.21,5.91,brass if i%2 else blue,14.017)
        arrows(sign*14.2,-95,sign,blue,14)

def build():
    towers()
    stamping_press()
    folding_desk()
    portals()
    backdrop()
    avenue()
    counter()
    hall()

def backdrop():
    # Three different skylines frame the civic walk. The long axes lead
    # to the changing profiles of a convex and concave assembly chamber.
    for side in (-1,1):
        x=side*102
        base=x-16.5
        box(terrain,indigo,base,-4,-57,33,11.9,108)
        box(terrain,white,base-1.3,7.8,-57.4,35.6,.92,109.4)
        for j in range(25):
            z=-55+4.26*j
            box(terrain,sky,base-.05 if side>0 else x+16.41,-1,z,.17,8.47,4.11)
            for h in (2.1,4.18,6.22):
                box(terrain,pearl,x-side*16.8-.18,h,z,.38,.16,4.24)
            rod(terrain,white,(x-side*17,0,z),(x-side*17.9,7.8,z),.19,6,.48)
            rod(terrain,white,(x-side*17.88,7.56,z),(x-side*17.88,7.8,z+2.61),.33,6,.21)
        # Fluted white assemblies on paired circular bases, hand-built
        # profiles with open sky between. Intentionally different footprints.
        for s in (-1,1):
            z=s*19-2
            if side*s<0:
                seq=[(8.72,15),(9.6,15.6),(10.4,15.4),(14.6,14.4),(18.6,11.7),
                     (21.2,8.28),(23.2,4.89),(23.8,.15)]
            else:
                seq=[(8.72,6.4),(9.3,7.23),(12,9.17),(15.9,13.17),(19.65,15.75),
                     (21.6,16.81),(22.32,16.83),(22.42,14.82)]
            for i,((h,r),(v,w)) in enumerate(zip(seq,seq[1:])):
                disc(terrain,indigo if i==0 else pearl if i==1 else white,x,h,z,r,v-h,w,32)
                if i>1:
                    for j in range(18):
                        a=tau*j/18
                        rod(terrain,pearl,(x+r*cos(a),h,z+r*sin(a)),(x+w*cos(a),v,z+w*sin(a)),.074,5)
            if side*s>0:
                disc(terrain,brass,x,21.27,z,16.91,.21,n=32)
        for j in range(11):
            z=-133+j*7.4
            h=uniform(8.1,25.2)
            x=side*(87+uniform(0,4))
            box(terrain,pick((pearl,white,'f4c07e','dfa47b')),x-3,-2,z,6,h+2,7.2)
            for i in range(int(h/2.91)):
                box(terrain,pick((sky,indigo,'547db4')),x-3.01,i*2.91+.64,z+.34,6.02,1.91,6.54)
            box(terrain,white,x-3.33,h,z-.23,6.66,.62,7.66)
    for i in range(19):
        x=-85+i*9
        h=uniform(9,21)
        box(terrain,pearl,x,-4,81,9.16,h+4,7)
        box(terrain,indigo,x+.3,.32,80.91,8.4,h-.94,.1)
        for k in range(5): box(terrain,white,x+k*1.8,-2,80.55,.26,h+2,.52)
        for k in range(int(h/3)):
            box(terrain,white,x-.1,k*3,80.48,9.2,.31,.61)

def avenue():
    # Native-inspired pink, yellow and violet spring blossom crowns. The
    # outer colonnades alternate flowering trees and little shallow basins.
    def bloom(x,y,z,s):
        rod(plants,'825f56',(x,y,z),(x+.11,y+4.7*s,z),.28*s,6,.16*s)
        tint=pick(('c94667','ffc23b','f48295','e977aa','9c64c5'))
        for i in range(5):
            a=i*tau/5
            u=x+1.41*s*cos(a)
            h=y+s*(5.16+uniform(-.77,.69))
            v=z+1.41*s*sin(a)
            rod(plants,'937562',(x,y+3.2*s,z),(u,h,v),.14*s,5,.06)
            oval(plants,tint,(u,h,v),(1.85*s,1.41*s,1.57*s),6,4)
        oval(plants,tint,(x,y+6*s,z),(2.25*s,1.52*s,2.29*s),7,4)
    for d in (-1,1):
        for j in range(25):
            z=-119+j*7.72
            x=d*82.7
            box(terrain,leaf,x-1.87,-2,z-3.9,3.81,2.24,7.83)
            if j%3==0: bloom(x,0,z,uniform(1.13,1.62))
            else: palm(x,z,uniform(5.8,10.03),0)
        for i in range(9):
            x=d*(3+i*8.3)
            box(terrain,leaf,x-4.32,-2,72,8.77,2.17,5.92)
            if i%2: bloom(x,0,75,1.2)
            else: palm(x,75,8)
    # Open drive past the high verandas with sculpted tribune silhouettes.
    box(terrain,blue,-91,-5,-140,182,8.3,9)
    for i in range(28):
        x=-86+6.2*i
        rod(terrain,white,(x,-4,-131),(x,9,-131),.28,6,.6)
        for d in (-1,1):
            rod(terrain,pearl,(x,3.8,-131),(x+3.15*d,9,-131),.37,6,.76)
    box(terrain,white,-90,8.8,-140,180,1.76,11.51)

def counter():
    # Low opening at the end of the four rails. The upper and lower reveals
    # use the same stunt timing. A bright ink seal faces the pool line.
    g='reveal_clerk'
    block('desk_low',azure,51.37,8.7,6.06,.87,10.47,'marble',env)
    block('desk_back',indigo,54.1,8.7,3.33,4.44,10.47,'marble',env,.87)
    box(env,white,51.34,.62,8.65,6.2,.262,10.57)
    box(env,brass,51.28,4.64,8.56,6.22,.48,10.75)
    for i in range(10):
        box(env,white,53.94,.9,8.79+1.08*i,.21,3.65,.15)
    capy(g,52.84,.88,14.9,2.46,ivory,blue)
    disc(g,ink,52.44,.89,11.8,1.02,.27,n=12)
    disc(g,brass,52.44,1.16,11.8,1,.46,.8,12)
    disc(g,coral,52.44,1.62,11.8,.48,.9,.32,12)
    oval(g,coral,(52.44,2.75,11.8),(.71,.73,.71),11,5)
    for x,z in ((-55,16),(-54,11)):
        block('booth_'+str(z),sky,x-3,z-1.9,3.9,1.18,3.87,'marble',env)
        capy(env,x,1.17,z,1.47,ivory,terra)
        box(env,blue,x-2.92,1.18,z-1.84,1.96,4.17,3.71)
        for i in range(5):
            box(env,brass,x-.89,1.24,z-1.72+i*.78,.064,4.12,.11)
    # Gentle planters and benches below the stamp bridge.
    for side in (-1,1):
        for i in (0,1):
            x=side*(19+i*9)
            block('garden_'+str(side)+'_'+str(i),blue,x-2.32,28.56,4.64,.58,1.37,'marble',env)
            for j in range(4):
                oval(plants,pick(('58a451','2b9a65','81ae58')),(x-1.64+j*1.1,.74,29.22),(.75,.57,.64),7,4)

def hall():
    # The arcade is seen from the upper loop and from the dry wheel lane.
    # Curved buttresses leave a broad sightline through the lift to the dais.
    for side in (-1,1):
        x=side*16.23
        for i in range(7):
            z=-64.2-i*6.78
            g='col_pillar_'+str(side)+'_'+str(i)
            tags[g]=dict(material='marble')
            for mesh in (env,g):
                disc(mesh,pearl,x,0,z,.41,5.26,.58,9)
            disc(env,brass,x,1.12,z,.485,.29,n=9)
            rod(iron,white,(x,4.76,z),(side*14.8,6.13,z),.45,7,.82)
            rod(iron,sky,(side*14.8,6.13,z),(side*12.77,6.4,z),.79,7,.53)
        box(env,ivory,x-2.15,6.26,-106.2,4.3,.41,44.8)
        for i in range(12):
            box(env,lake,x-side*1.38,6.65,-104+i*3.56,.36,.56,2.2)
    for z in (-61,-69,-98,-105):
        for side in (-1,1):
            x=side*15.04
            rod(iron,white,(x,6.67,z),(x*.6,7.46,z),.61,7,.26)
            rod(iron,white,(x*.6,7.46,z),(0,7.46,z),.26,7,.24)
        box(env,brass,-6,7.08,z-.18,12,.27,.36)
    # A stamped tile frieze and a shaft of warm light draw the player through.
    for i in range(10):
        z=-64.43-3.71*i
        for x in (-7.6,7.6):
            mark(x,z,.31,2.67,blue,.014)
        arrows(z,0,-1,blue,0,True)
    medallion(0,5.3,-112,3.11)
    block('stamp_end',indigo,-7.34,-116.2,14.68,12.55,4.17,'marble',env)
    for z in (-102,-110):
        ring(paint,brass,0,.017,z,3.91,.26)
    for side in (-1,1):
        # Long, bright wayfinding arrows define the sloping emergency exits.
        for i in range(7):
            z=-87+i*4.23
            for dx in (-3.24,3.24):
                p=lambda x,t:(22.5*side+dx+x,6.75*(-57.5-z-t)/31+.028,z+t)
                face(paint,ivory,p(0,0),p(.26,0),p(.26,1.7),p(0,1.7))
        for i in range(4):
            arrows(-99+i*2.42,22.5*side,1,lake,6.75,True)
        # Piers stand in the deep pools under the viaducts.
        for j in range(5):
            z=-47-j*8.5
            h=min(13.54,10.68+.092*(-z-43))
            disc(env,indigo,side*53,-1.2,z,.86,h-.44,n=9)
            disc(env,brass,side*53,h-3.95,z,.96,.31,n=9)
            for d in (-1,1):
                rod(env,white,(side*53,h-3.75,z),(side*53+d*3.02,h-.79,z),.32,7,.57)
        for i in range(9):
            x=side*(32.2+i*2.66)
            for z in (-78.2,-66.3,-54.4):
                disc(env,ivory,x,-.38,z,.15,uniform(.43,.93),.08,6)
