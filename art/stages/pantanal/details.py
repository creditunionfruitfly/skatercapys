"""Outfit the yard with moorings, the covered transfer line and retired airboats."""
from yard import *

slat = 'surface_wood_slat'
woven = 'surface_wood_bamboo'
tin = 'surface_metal_roof'
timber = 'surface_wood_timber'


def dress():
    textures.update({deck:('deck',5.6,3.2),oak:('ply',2.4,1.2),hull:('hull',2,2),
                     woven:('bamboo',4.2,4.2),tin:('roof',3.4,3.4),timber:('timber',2.5,3.3),
                     slat:('slat',2.4,1.4)})
    warehouse()
    paint()
    for z in (0,21):
        airboat(z)
    for x in (-10,10):
        side = x/10
        for z in (-20.05,-7.95):
            for i in range(1,5):
                u = x-side*3*(1-sin(i*pi/10))
                h = 3*(1-cos(i*pi/10))
                rod(iron,dark,(u,0,z),(u,h,z),.055,6)
            for i in range(10):
                def p(a):
                    return (x-side*3*(1-sin(a*pi/20)),3*(1-cos(a*pi/20)),z)
                rod(iron,ivory,p(i),p(i+1),.058,6)
            box(slat,'bed3c6',min(x,x+side*2.5),0,z-.031,2.5,3,.062)
            for y in (.6,2.85):
                rod(iron,gold,(x,y,z+.035),(x+side*2.5,y,z+.035),.048,6)
        u = x+2.35*side
        for z in range(-20,-7,2):
            rod(iron,blue,(u,3,z),(u,4.05,z),.052,6)
        for y in (3.48,4.05):
            rod(iron,red if y>4 else ivory,(u,y,-20),(u,y,-8),.045)
        for z in range(-19,-8):
            for i in range(6):
                def q(j):
                    return (x-side*3*(1-sin(j*pi/12)),3*(1-cos(j*pi/12))+.012,z)
                rod(iron,'85522f',q(i),q(i+1),.008,4)
    for x in (-14,-3,8):
        for i in range(6):
            crate(x+i,.0,5.95,i)
    for x,z,count in [(-41,4,4),(-41,-9,4),(39,-6,3),(39,16,4),(-12,-29,4),(-33,-28,4)]:
        for i in range(count):
            for j in range(count-i):
                crate(x+i*.24+j*.93,i*.48,z,i+j,False)
        box('col_packing','ffffff',x,0,z,count*.93,.48*count,.84)
    for x,z,w in [(-42,-30,84),(-42,34,84),(-23,10,41),(-23,16,41)]:
        for i in range(0,w,4):
            if abs(x+i+16)<2.5:
                continue
            moor(x+i,z)
    for x in (-42,42):
        for z in range(-26,34,4):
            moor(x,z)
    for x in (-18,18,-39,39):
        for z in (-29,33):
            rod(iron,blue,(x,0,z),(x,4.4,z),.07,7)
            for y in (1,2,3):
                rod(iron,ivory,(x,y,z),(x,y+.24,z),.074,7)
            windsock(x,4.3,z)
    for i in range(10):
        x=-38+i*8.4
        box(timber,'98633c',x,-1.15,-30,.36,.83,40)
        box(timber,'98633c',x,-1.15,16,.36,.83,5)


def moor(x,z):
    rod(timber,'cda375',(x,-1.5,z),(x,.52,z),.148,8)
    for y in (.12,.37):
        rod(iron,ivory,(x,y,z),(x,y+.09,z),.154,8)


def windsock(x,y,z):
    for i in range(5):
        def point(j):
            return x+j*.4,y-.03*j*j,z-j*.09
        rod(iron,red if i%2==0 else ivory,point(i),point(i+1),.28-.032*i,8,.248-.032*i)


def crate(x,y,z,i,fruit=True):
    # Each grind follows the continuous front rim. Fruit sits behind the board.
    wood = (ivory,'ffe8a9','d2b783')[i%3]
    if not fruit:
        box(timber,wood,x,y,z,.925,.48,.84)
    for u in (x+.045,x+.91):
        for v in (z+.016,z+.72):
            box(timber,'ffc684',u,y,v,.081,.48,.108)
    for v in (z-.015,z+.83):
        for j in range(3):
            box(timber,wood,x,y+.16*j,v,.993,.125,.023)
        box(trim,blue if i%2 else red,x+.25,y+.08,v+(-.006 if v<z else .024),.47,.30,.005)
        rod(trim,gold,(x+.49,y+.2,v-.012),(x+.49,y+.2,v+.036),.107,8)
        rod(trim,'5ab441',(x+.5,y+.3,v-.012),(x+.6,y+.36,v+.025),.036,5,.004)
    if fruit:
        box(iron,blue,x,y+.443,z-.033,.995,.04,.11)
        for k in range(6):
            pos = (x+.18+.31*(k%3),y+.57+(k+i)%3*.036,z+.37+.284*(k//3))
            oval(trim,('ffc71a','ffdb24','ffaa0a')[(k+i)%3],pos,(.151,.14,.145),6,3)
            u,v,w=pos
            rod(trim,'97cd40',(u,v+.136,w),(u+.14,v+.19,w-.055),.045,4,.003)


def airboat(z):
    x=29.15
    for sign in [-1,1]:
        v=z+sign*4.02
        for j,tone in enumerate((blue,red,ivory)):
            top = .64*(j+1)
            face(iron,tone,(26+.51*j,top-.64,v),(27+.5*j,top,v),(30,top,v),(30.23,top-.64,v))
        rod(iron,dark,(26.1,.09,v),(30.24,.09,v),.09)
        rod(iron,ivory,(28,2,v),(30,2,v),.084)
        rod(iron,blue,(28.2,2,v),(28.2,3.8,v),.046)
        windsock(28.2,3.75,v)
        rod(iron,dark,(x,2,z+2.2*sign),(x,4.3,z+sign*.38),.16)
        box(tin,'d9462a',x-.45,2,z+sign*3.36-.3,.9,.4,.6)
    # Caged five-blade propeller perched behind the skateable hull.
    for dx in [-.39,.39]:
        for i in range(24):
            def q(j,r=2.32):
                return x+dx,4.43+r*cos(j*tau/24),z+r*sin(j*tau/24)
            rod(iron,red if i%6<4 else ivory,q(i),q(i+1),.096,6)
            rod(iron,dark,q(i),q(i,.24),.022,4)
            if dx<0:
                rod(iron,dark,q(i),(x-dx,*q(i)[1:]),.028,4)
        hoop(iron,dark,(x+dx,4.43,z),(0,1,0),(0,0,1),1.55,.03)
    g='fan_'+str(z)
    origins[g]=(x,4.43,z)
    for i in range(5):
        u=i*tau/5
        def blade(r,t):
            return (x,4.43+r*cos(u+t),z+r*sin(u+t))
        face(g,dark,blade(.19,0),blade(1.74,-.1),blade(1.78,.22),blade(.32,.5))
        face(g,gold,blade(1.74,-.1),blade(2.17,-.06),blade(2.18,.15),blade(1.78,.22))
    rod(iron,blue,(x-.52,4.43,z),(x+.52,4.43,z),.43,12)
    rod(iron,gold,(x-.54,4.43,z),(x+.54,4.43,z),.23,10)


def warehouse():
    # Open sides maintain a clear line between the vert deck and transfer.
    for x in range(-20,23,6):
        for z in (-29.43,-20.92):
            rod(timber,'ffde9b',(x,0,z),(x,6.26,z),.18)
            for y in (.56,.98,5.48):
                rod(iron,blue,(x,y,z),(x,y+.22,z),.19)
            rod(timber,'ffd8ad',(x,4.33,z),(x,6.1,-25.2),.096)
            rod(timber,'ffe1a7',(x,6.14,z),(x,8.32,-25.2),.155)
            for side in (-1,1):
                rod(timber,'fedfa7',(x,4.9,z),(x+1.21*side,6.12,z),.094)
            rod('col_posts',dark,(x,0,z),(x,6.23,z),.17,6)
        rod(timber,'fed59d',(x,6,-29.7),(x,6,-20.6),.14)
        box(woven,'ffe5bf',x-2.99,1.5,-29.91,5.97,4.7,.18)
        box(slat,'ffffff',x-2.99,0,-29.93,5.97,1.7,.24)
    for z in (-30,-20.24):
        rod(iron,blue,(-23,5.87,z),(25,5.87,z),.14)
        for i in range(16):
            p=-23+i*3
            face(tin,'fff2db' if i%3 else 'e6dfc0',(p,6,z),(p+3,6,z),
                 (p+3,8.5,-25.2),(p,8.5,-25.2),uv=[(0,0),(3,0),(3,5.5),(0,5.5)])
        box(timber,'ffc77e',-23,5.94,z-.13,48,.36,.27)
    for x in (-23,25):
        face(woven,ivory,(x,6,-30),(x,8.5,-25.2),(x,6,-20.24))
    rod(iron,ivory,(-23,8.5,-25.2),(25,8.5,-25.2),.12)
    for i in range(5):
        x=-20+i*9
        rod(iron,dark,(x,6.35,-25.1),(x,5.05,-25.1),.036,6)
        rod(iron,blue,(x,5.04,-25.1),(x,4.77,-25.1),.158,10,.47)
        rod(iron,ivory,(x,4.75,-25.1),(x,4.81,-25.1),.421,10)
    for i in range(63):
        x=-21+i*.68
        y=5.86-.61*sin(i*pi/9)**2
        face(iron,(gold,red,ivory,blue)[i%4],(x,y,-20.1),(x+.44,y,-20.1),(x+.21,y-.56,-20.03))
        rod(iron,dark,(x,y,-20.1),(x+.68,5.86-.61*sin((i+1)*pi/9)**2,-20.1),.018,4)
    box(slat,'649491',-8,5.86,-20.12,16,2.5,.22)
    for y in (5.9,8.26):
        box(iron,gold,-8.08,y,-19.89,16.16,.068,.045)
    legend('PANTANAL',-5.94,6.25,-19.83,1.65)


glyphs = {'P':'06 00 30 41 42 33 03','A':'06 01 10 30 41 46,03 43','N':'06 00 46 40',
          'T':'00 40,20 26','L':'00 06 46','C':'41 30 10 01 05 16 36 45','Y':'00 23 40,23 26'}


def legend(text,x,y,z,h):
    for i,c in enumerate(text):
        for poly in glyphs[c].split(','):
            verts = [(x+(i*5.6+int(a)+.08*(6-int(b)))*h/6,y+(6-int(b))*h/6,z) for a,b in poly.split()]
            for a,b in zip(verts,verts[1:]):
                rod(trim,ivory,a,b,.112*h,6)


def paint():
    # Pier edge bands and painted approach marks leave the landing surfaces readable.
    for z in (-29.81,9.6,16.27,33.57):
        mark(-42,z,84,.19,blue)
        for x in range(-42,42,2):
            mark(x,z-.12,1,.083,ivory)
    for x in (-41.8,41.65):
        mark(x,-30,.15,64,gold)
    for z in (-1.92,1.92):
        mark(-35,z,60,.104,ivory)
        for x in range(-34,24,3):
            mark(x,z+.16,1.6,.066,red)
    for x in (-34,-30,-24,-20,-12,-2,7,15,21):
        for side in (-1,1):
            face(trim,ivory,(x,.013,side*.54),(x+.48,.013,0),(x+.82,.013,0),(x+.34,.013,side*.54))
    for x,z,d in [(-17,0,3.46),(-15,0,3.46),(-1.48,26,8),(1.32,26,8)]:
        mark(x,z-d/2,.165,d,red)
        for j in range(int(d*2)):
            mark(x,z-d/2+.5*j,.166,.24,ivory,.012)
    for z in (11.17,14.68):
        mark(18,z,5,.14,gold)
    for x in (-14,-3,8):
        mark(x,5.42,6,.099,gold)
        mark(x,7.26,6,.099,gold)
    for sign in (-1,1):
        mark(sign*6.84,-20,.10,12,ivory)
    for radius,col,scale in [(3.26,red,.32),(2.8,ivory,.126),(2.34,blue,1.8)]:
        hoop(trim,col,(0,.016,-14),(1,0,0),(0,0,1),radius,scale,44)
    for i in range(12):
        u = i*pi/6
        def p(r,a):
            return (r*cos(u+a),.022,-14+r*sin(u+a))
        face(trim,gold,p(1.47,-.1),p(2.19,.05),p(1.47,.25))
    hoop(trim,gold,(0,.024,-14),(1,0,0),(0,0,1),1.38,1.38,24)
    for x in (-11,-6,5,10):
        sign=1 if x<0 else -1
        for i in range(2):
            u=x+i*.68*sign
            for v in (-.69,.69):
                face(trim,ivory,(u,.018,26+v),(u+sign*.48,.018,26),
                     (u+sign*.8,.018,26),(u+.32*sign,.018,26+v))
    for z in (7.5,9.1,17.2,18.8):
        d = 1 if z<11 else -1
        for v in (-1.14,1.14):
            face(trim,ivory,(20+v,.014,z),(20,.014,z+.45*d),(20,.014,z+.7*d),(20+v,.014,z+.25*d))
