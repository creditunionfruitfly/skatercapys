"""Telhados do Morro. A courtyard, five stepped terraces and three high varais."""
from kit import *
sys.path.append(str(Path('art/stages/morro').resolve()))
from morro_kit import bank, bench, district, elevated, roof, sign

main('ecd7be','tile')
district(-63,'e7b991')
tags['col_floor']['pumpHills']=True
pickups([(-21,0,2.98),(10,0,2.5),(18,8),(-4,15,2)],(35,25))
palette=('ffb24f','e66346','70baac','fbdca5','69bfd7','df7881')
tin=surface('corrugated','roof',3.1)
# Ascent and signature. The lower face of the landing is a recovery bank.
table('hill',[(-30,0),(-21,3),(-16,3),(-1.7,2.5)],0,7,'ffffff','metal',tin)
table('terrace',[(-1.57,1.48),(2.74,2.5),(12,2.5),(25,0)],0,7,'fad9a4',group=env)
gap(0,-1.8,2.58,0,6,4.5,2.5)
slope(-30,-21,3,0,7)
chevrons(-5.2,0,chalk,2.65,2)
for x,y in ((-1.8,2.52),(2.84,2.52),(10.8,2.52)):
    mark(x-.08,-3.4,.17,6.8,accent,y)
for z in (-3.25,3.25):
    for j in range(12): mark(3+j*.58,z-.115,.45,.23,chalk,2.538)
bank('steps',-30,-5,-21,3,0,3,stairs=True,railing=True)
roof('laje',-21,-11,12,7.5,3,'de7344','ead6be')
spawn('terrace',-17,-6,3,-pi/2)
bank('rise',-16,-19,-11,7,5.4,3,True,'ffdeab')
bank('steps_north',-11,-19,-11,3,5.4,3,True,stairs=True,railing=True)
bench('courtyard',-20.9,-10.8,1.35,3,'57b8aa')
# Beyond the alley the player can transfer from the pipe into the eastern lane.
bowl(8,-11.5,8,3.2,6)
mural(-3.21,-11.5,8,3.2)
transition('landing',22.3,-11.5,7,3.1,-1,.12)
spawn('transfer',7,-11.5)
# Lower street. Two strings cross the kite path and lead to the hot-tub drop.
spawn('wires',-27,8)
for i,x in enumerate((-20,1),1):
    pts=[(x+2.2*j,.338+.15*((j-4)/4)**2,8) for j in range(9)]
    path('wire_'+str(i),pts,'272344','cable',.051)
    for a,y,z in (pts[0],pts[-1]): disc(iron,orange,a,0,z,.091,y-.06,n=6)
    g=pivot('npc_kite_'+str(i),x+9,1.3,8,[.94,1.24,1.2],travel=[0.,.28,3.25],period=238,phase=i*45)
    for j in (-1,1):
        face(g,pink if j==1 else accent,(x+9,2.08,8),(x+9.13,1.45,8+.63*j),(x+9,.72,8))
    for j in range(6):
        rod(g,chalk,(x+9+j*.36,.72+.16*sin(j),8),(x+9+(j+1)*.36,.72+.16*sin(j+1),8),.031,5)
gap(2,-19.4,-3,8,2,1,2)
table('pool',[(-20,0),(-11,2),(0,2)],15,6,'ffc3a2',group=env)
spawn('party',-10,15,2)
volume('gag_1',4,.75,15,[4,2.5,5])
disc(env,'064ba3',4,-.12,15,2.75,.15)
disc(env,water,4,.03,15,2.56,.024)
ring(env,'488ded',4,.065,15,2.64,.17)
for i in range(4):
    a=tau*(i+.5)/4
    capy(env,4+2.26*cos(a),-.53,15+2.26*sin(a),1,None,gold)
wall(15,28)
rail('roofs',-31,-42,10)
ledge('brick',-25,-12,11,'d26c4f')
spawn('street',-4,24)
rail('express',3,24,12)
gap(3,3.4,14.6,24,1.8)
table('boxes',[(-23,0),(-20.35,.62),(-17.65,.62),(-15,0)],24,5)
line('ledge_boxes',(-20.35,.62,21.5),(-17.65,.62,21.5),'wood')

def tank(x,y,z,s=1):
    disc(env,'064684',x,y,z,s,s*1.2,s*1.16,12)
    disc(env,'2e98e4',x,y+1.2*s,z,s*1.22,s*.26,s*.73,12)
    for j in range(2): disc(env,'2072c5',x,y+s*(.31+j*.52),z,s*(1.08+j*.07),.055,n=12)

for i,(x,z) in enumerate(((-31,16),(27,15),(10,27.75))):
    block('tank_'+str(i),pick(palette),x-2,z-1.7,4,1.4,3.4)
    tank(x,1.4,z,1.6)
    palm(x+1,z+1,4.5)

# The high routes wrap around an open north-south pedestrian alley. Each upper
# landing is broad enough to turn on. The yellow edges are the downhill exits.
for name,x,z,w,d,h,c,material in [
    ('hub',-21,-32,16,13,5.4,'60b8a6',tin),
    ('west',-36,-39,9,19,5.4,'e5a13e',oak),
    ('lines',-19,-55,16,14,8.5,'df6644',tin),
    ('tank',8,-56,29,17,11.5,'eba8a2',oak),
    ('quadra',21,-22,16,6.5,3.2,'6cb1dd',tin),
]:
    roof(name,x,z,w,d,h,c,'ffe7c9' if material==oak else 'ffffff',material)
    for i in range(round(w/3.4)):
        for j in range(int(h//2.61)):
            a=x+1.1+i*3.4
            y=h-2.28-2.61*j
            for f in (-1,1):
                u=z if f<0 else z+d
                box(env,ink,a,y,u-.05,1.42,1.44,.1)
                box(env,pick(('efcc85','4196aa','7e728c')),a+.1,y+.1,u-.058,1.2,1.26,.116)
                box(env,ivory,a+.64,y,u-.065,.124,1.44,.13)
                box(env,chalk,a-.18,y-.13,u-.22,1.74,.16,.44)
                if f>0 and (i+j)%4==0: planter(a+.56,y,u+.18,.66)
    for i in range(int(d//3.4)):
        y=h-2.28
        u=z+1.2+i*3.4
        for a in (x,x+w):
            box(env,'6b3d34',a-.034,y,u,.07,1.4,1.67)
            box(env,'75bdb3',a-.05,y+.16,u+.13,.1,1.22,1.41)
            box(env,chalk,a-.13,y-.065,u-.16,.26,.16,1.99)

bank('west_alley',-32,-20,-8.4,6,5.4,0,True,'e2ae85',edge=accent,railing=True)
bank('footbridge',-27,-23,-21,5,5.4,5.4,c='f4e7cf',edge=accent,bridge=True)
bank('north',-13.5,-41,-32,7,8.5,5.4,True,'ebd8b9',railing=True,bridge=True)
bank('canopy',-3,-50,8,7,8.5,11.5,c='9dd8d5',bridge=True,railing=True)
bank('east',-5,-21.75,21,5,5.4,3.2,c='fff0cd',bridge=True)
bank('fall',33,-39,-22,7.8,11.5,3.2,True,'d7b979',railing=True)
bank('return',31.5,-15.5,-5.8,8,3.2,0,True,'fcd498')
# Roll through from the spine onto the descent. The fan rounds the junction
# on both sides instead of exposing the banks' two-metre vertical sides.
for side,x0,x1 in [(-1,22.31,27.5),(1,41,35.5)]:
    group='col_fan_'+('west' if side<0 else 'east')
    tags[group]=dict(material='wood')
    a,b=(x0,0,-15.5),(x1,3.2,-15.5)
    d,e=(x0,0,-11.5),(x1,0,-5.8)
    for g in (group,oak):
        for tri in ((d,b,a),(d,e,b)):
            face(g,'e1bc8e',*(tri if side<0 else tri[::-1]))
    for g in (group,env): face(g,primary,a,b,(x1,0,-15.5))
    rod(iron,accent,a,b,.06)
transition('park',37,4,8,2.65,1,1.75)
# Technical alternatives. Parapets, short rails, kicker island and tank lip.
bench('west',-35.7,-38.75,6.5,5.4,'3c9ea3')
bench('cafe',-10.4,-31.75,5.2,5.4,'da6947')
bench('sill',-17.9,-54.8,8.35,8.5,'86b6a2')
bench('view',12,-55.65,12.3,11.5,'f8c366')
bench('edge',21.1,-15.95,6,3.2,'d86841')
path('hub_short',[(-12,5.8,-28),(-8,5.8,-28)],teal)
path('varanda',[(13.6,11.93,-52.7),(27,11.93,-52.7)],teal)
gap(5,14.2,26.3,-52.7,1.46,12.22,1.54)
spawn('view',9.35,-52.7,11.5)
for i,(x,y,z,r) in enumerate([(-33.7,5.4,-33,1.45),(-8.5,8.5,-53,1.5),(23.2,11.5,-45,2.35)]):
    block('tower_'+str(i),'fca44e',x-r,z-r,r*2,.56,r*2,y=y)
    tank(x,y+.56,z,r*.76)
    block('water_'+str(i),'145599',x-r*.54,z-r*.54,r*1.08,r*1.09,r*1.08,y=y+.55)
    line('ledge_tank_'+str(i),(x-r,y+.56,z+r),(x+r,y+.56,z+r),'concrete')
elevated('lookout',34,-51,7,2.25,1,11.5,.75)
sign('LAJE',-21.19,1.69,-7.9,.214,'-x')
sign('SUBIDA',-7.28,4.31,-18.74,.14,'+z')
sign('MIRANTE',-6.95,7.15,-40.73,.19,'+z')
sign('QUADRA',24.2,2.16,-15.24,.16,'+z')
sign('BECO',-24,4.99,-20.42,.103,'+z')
# A compact downhill line on foot through the alley also opens to the street.
rail('alley',-20,-35.6,9)
table('small',[(-34,0),(-31,.68),(-28,.68),(-25,0)],-50,5)
transition('west',-37,-47,12,2.75,-1,1.3)
stairs('court',2,-32,7,3,.14)
path('court',[(2,.43,-31.8),(5.2,1.39,-31.8)],teal)
# Clothes hang below the actual grind spline. End runs stay level on the roofs.
def varal(name,a,b,slack,left,right,gap_index=None):
    x,y,z=a
    u,v,w=b
    def p(t):
        f=max(0,min(1,(t-left)/(1-left-right)))
        if name=='descent':
            # Clear the transverse bridge, round the corner and run out parallel
            # to the court parapet rather than straight over its edge.
            h=y-(y-6.2)*min(1,f/.235)+(v-6.2)*max(0,(f-.73)/.27)
            return (x+(u-x)*t,h,z+(w-z)*min(1,t/(1-right)))
        return (x+(u-x)*t,y+(v-y)*f-slack*sin(pi*f),z+(w-z)*t)
    points=[p(0)]+[p(left+(1-left-right)*i/16) for i in range(17)]+[p(1)]
    path(name,points,accent,'cable',.06)
    dx,dz=u-x,w-z
    k=sqrt(dx*dx+dz*dz)
    dx,dz=dx/k,dz/k
    for t in (0,1):
        X,Y,Z=p(t)
        disc(iron,ink,X,Y-.46,Z,.079,.398,n=6)
        disc(iron,accent,X,Y-.148,Z,.116,.15,n=6)
        ring(paint,chalk,X,Y-.414,Z,.94,.108)
    for i in range(3,15,2):
        X,Y,Z=points[i]
        c=pick(('e75541','03acc0','f5b43c','f4f2c5','ff6f8e'))
        def textile(u,v):
            return (X+dx*u-dz*.13*v,Y-.09-v,Z+dz*u+dx*.13*v)
        face(env,c,textile(-.41,0),textile(.41,0),textile(.41,1.14),textile(-.41,1.14))
        face(env,c,textile(-.66,.12),textile(.66,.12),textile(.66,.46),textile(-.66,.46))
        for j in (-.32,.32): box(iron,ivory,X+dx*j-.05,Y-.24,Z+dz*j-.05,.1,.24,.1)
        face(paint,ivory,textile(-.36,.7),textile(.36,.7),textile(.36,.78),textile(-.36,.78))
    if gap_index is not None:
        name=record['gaps'][gap_index]['id']
        holes.add(name)
        for end,t in [('start',left+.04),('end',.96-right)]:
            volume('gap_'+name+'_'+end,*p(t),[1.25,1.8,1.57])

varal('clothesline',(-17.1,8.92,-45),(-28.45,5.82,-33),.53,.21,.14,1)
varal('laundry',(14,11.92,-41.32),(-6.65,5.82,-26),.64,.162,.095,4)
varal('descent',(-4.63,8.92,-42.29),(27.9,3.62,-16.87),.55,.068,.08)
spawn('clothesline',-13.6,-48.7,8.5,2.328)
spawn('laundry',19.1,-45.11,11.5,2.504)
spawn('hub',-14.5,-20.22,5.4,-.637)
spawn('tank',20,-50,11.5,2.388)
spawn('descent',-10.42,-47.21,8.5,.705)
spawn('west-alley',-32,-8,0,-pi/2)
spawn('tank-climb',33,-21.6,3.2,-pi/2)
# Open back lanes and verandas face the city on both sides.
for i,z in enumerate((-66,32)):
    for j,x in enumerate(range(-48,49,6)):
        h=uniform(5,12) if i==0 else uniform(1,4)
        box(terrain,pick(palette),x,-12,z-2,5.7,h+12,4.7)
        box(terrain,'d98450',x-.16,h,z-2.3,6,.18,5.26)
        for y in range(0,int(h)-1,3):
            for dx in (.36,3.44):
                box(terrain,teal,x+dx,y+.33,z-2.08,1.84,1.47,4.9)
                box(terrain,ivory,x+dx-.12,y+.25,z-2.21,2.09,.16,5.12)
        if j%2: tank(x+1,h+.14,z,1.05)
frontage={}
for x in (-46,46):
    for z in range(-61,28,6):
        h=uniform(5,18)-z*.06
        frontage[x,z]=h
        box(terrain,pick(palette),x-3,-12,z,5.72,h+12,5.82)
        box(terrain,'bc6846',x-3.12,h,z-.05,6,.16,5.96)
        for a in (1.25,3.4):
            box(terrain,teal,x-3.06,h-2.15,z+a,6,1.45,1.66)
            box(terrain,ivory,x-3.15,h-2.28,z+a-.1,6.2,.2,1.94)
        if z%4==1: tank(x,h,z+1)
        if z%4==3: palm(x,z,4,h)

sea(-16)
mountain(59,33,9,18)
mountain(-47,44,12,15)
for x in range(-44,45,6):
    z=29.59
    planter(x+1.89,0,z,1.16)
    if x%4==0: palm(x+4,z,uniform(4,8))
for x in (-13,14):
    for z in (-3.49,3.45):
        for j in range(4):
            box(env,pick(palette),x+.7*j,1,z-.074,.58,1.05,.148)
        rod(env,'ffe3b4',(x,2.23,z),(x+3,2.23,z),.087)

# Painted gateways to the three grindable varais. Shirts span the outer
# arches and hang below the grindable cables, leaving clear headroom.
def gateway(name,x,y,z,a,colors):
    dx,dz=cos(a),sin(a)
    def p(u,v,t=0):
        return x-dz*u+dx*t,y+v,z+dx*u+dz*t
    for side in (-1,1):
        u=side*2.38
        X,Y,Z=p(u,0)
        block(name+('_a' if side<0 else '_b'),ink,X-.079,Z-.079,.158,3.78,.158,y=y)
        for j,c in enumerate((gold,'ec6649',ivory,teal,gold)):
            disc(iron,c,X,Y+j*.74,Z,.145,.7,n=8)
        disc(iron,'ec6649',X,Y+3.72,Z,.24,.21,.19,8)
        for u1 in (u-.5*side,u+.5*side):
            rod(iron,gold,p(u,2.89),p(u1,3.68),.08,6)
        ring(paint,ivory,X,Y+.046,Z,.48,.095)
    rod(iron,ink,p(-2.84,3.67),p(2.84,3.67),.105,7)
    for j,u in enumerate((-1.72,-.59,.59,1.72)):
        c=colors[j]
        # Slightly folded fabric, contrasting neck ribbing and stripe.
        def cloth(a,b):
            return p(u+a,3.58-b,-.06*(a+b)+.065*sin(j+b*2.6))
        for side in (-1,1):
            face(env,c,cloth(0,.06),cloth(.31*side,0),cloth(.33*side,.92),cloth(0,.88))
            face(env,c,cloth(.31*side,0),cloth(.54*side,.15),cloth(.48*side,.39),cloth(.31*side,.32))
            face(paint,ivory,cloth(0,.06),cloth(.18*side,.024),cloth(.1*side,.16),cloth(0,.17))
            rod(iron,gold,p(u+.25*side,3.7),p(u+.22*side,3.39,-.1),.035,5)
        rod(iron,ivory,cloth(-.32,.7),cloth(.32,.7),.043,5)
    # A compass in the roof tiles points to the exact anchor and gives
    # straight approaches the same runway both in sun and in shadow.
    for j in range(12):
        def spoke(f,r):
            b=tau*(j+f)/12
            return p(r*cos(b),.028 if r>1 else .04,r*sin(b))
        face(paint,colors[j%4],spoke(0,1.16),spoke(.5,1.92),spoke(1,1.16))
        face(paint,ivory,spoke(0,.98),spoke(.5,1.49),spoke(1,.98))
    ring(paint,ink,x,y+.022,z,1.08,.12)
    for j in range(6):
        t=-5.68+j*.61
        for s in (-1,1):
            face(paint,ink if j%2 else ivory,p(.51*s,.028,t),p(.51*s,.028,t+.26),p(0,.028,t+.56),p(0,.028,t+.30))

gateway('arch_west',-17.1,8.5,-45,2.328,('e94233','ffc93d','11a2c2','e63d78'))
gateway('arch_south',14,11.5,-41.32,2.504,('ac4c8a','ffa024','11888e','ef5239'))
gateway('arch_east',-5.74,8.5,-43.26,.705,('2387ad','f39435','ea574b','17b29f'))

def sunburst(x,y,z,r):
    ring(paint,'14848d',x,y+.034,z,r,r*.1)
    ring(paint,'ffe285',x,y+.035,z,r*.84,r*.04)
    for i in range(16):
        def q(f,d):
            a=(i+f)*tau/16
            return (x+r*d*cos(a),y+.028,z+r*d*sin(a))
        face(paint,'ffeeb3' if i%2 else 'f45c43',q(0,.46),q(.5,.9),q(1,.46))
        face(paint,'ff9a31',q(0,.46),q(1,.46),q(0,0))
    ring(paint,chalk,x,y+.043,z,r*.39,r*.058)

for item in [(-13,5.4,-25,2.2),(-31,5.4,-25,1.63),(-13.2,8.5,-51,2.06),
             (28.5,11.5,-49.6,2.7),(19,11.5,-53,1.8),(27,3.2,-19.03,1.72)]:
    sunburst(*item)

# Repeated roof-edge tiles, knotwork and pot gardens delineate landings.
for x,z,w,d,h in [(-21,-32,16,13,5.4),(-36,-39,9,19,5.4),(-19,-55,16,14,8.5),
                  (8,-56,29,17,11.5),(21,-22,16,6.5,3.2)]:
    for j in range(int(w*2)):
        for u in (z+.29,z+d-.29):
            mark(x+.02+j*.5,u-.21,.46,.42,'168492' if j%2 else 'f5e1ad',h+.025)
            if j%2==0:
                face(paint,'e75140',(x+.25+j*.5,h+.036,u-.19),(x+.45+j*.5,h+.036,u),
                     (x+.25+j*.5,h+.036,u+.19),(x+.05+j*.5,h+.036,u))
    for u in (x+.33,x+w-.33):
        for j in range(1,int(d*2)-1):
            mark(u-.21,z+.02+j*.5,.42,.46,'168492' if j%2 else 'f5e1ad',h+.025)

# Keep the tank's two gardens on the east side of its plinth. The west
# corner sits between the Laundry Day start and the chase camera.
for x,y,z in [(-35.3,5.74,-38.52),(-5.58,5.74,-31.42),(-17.22,8.84,-54.52),
              (-11.8,8.84,-54.52),(12.6,11.84,-55.35),(24,11.84,-55.35),
              (21.6,3.54,-15.73),(24.6,12.06,-43.52),(24.6,12.06,-46.7)]:
    planter(x,y,z,1.54)
    planter(x+.66,y,z,.93)
    for i in range(5):
        t=i*tau/5
        X,Y,Z=x+.48*cos(t),y+1.18+.12*sin(t*7),z+.48*sin(t)
        rod(iron,'277f59',(x,y+.76,z),(X,Y,Z),.023,5)
        oval(env,'ef6241' if i%2 else gold,(X,Y,Z),(.159,.15,.145),6,3)
# Colorful balcony rails and shutters across the lanes, with striped awnings
# and roof gardens at the skyline. The silhouette steps away from the deck.
for edge,x in ((-1,-43.28),(1,43)):
    for j,z in enumerate(range(-60,28,6)):
        u=x-edge*.12
        # Fine shutter and baluster details are inset planes, preserving
        # the layered shadows without building boxes behind the masonry.
        def detail(c,offset,y,z,h,w):
            X=u-edge*offset
            face(terrain,c,(X,y,z),(X,y+h,z),(X,y+h,z+w),(X,y,z+w))
        for y in (2.14,5.02,7.9,10.78):
            if y+2 > frontage[edge*46,z-1]: continue
            for a in (z+.61,z+2.87):
                detail('433947',.13,y,a,1.68,1.62)
                for k in range(2):
                    detail(('539093','925b4d','cb7346')[j%3],.18,y+.08,a+.045+k*.79,1.54,.7)
                    for h in range(4):
                        detail('ffe8b8',.21,y+.22+h*.32,a+.087+k*.79,.09,.61)
            box(terrain,'ffe1ad',u-.45,y-.2,z+.24,.9,.18,4.68)
            for k in range(9):
                a=z+.3+k*.56
                detail('4d5b5c',.42,y,a,.76,.079)
            rod(terrain,ink,(u-edge*.42,y+.77,z+.25),(u-edge*.42,y+.77,z+4.85),.047,6)
            if (j+int(y))%3==0:
                for k in range(9):
                    a=z+.23+k*.52
                    face(terrain,'f85e45' if k%2 else ivory,(x,y+1.94,a),(x,y+1.94,a+.54),
                         (u-edge*.63,y+1.63,a+.54),(u-edge*.63,y+1.63,a))

# A wall painting in broad solid bands is legible across the whole lane.
def mural_sun(x,y,z,r):
    for j in range(18):
        def p(f,radius):
            a=pi*(j+f)/18
            return x+r*radius*cos(a),y+r*radius*sin(a),z
        face(paint,'ffb52f' if j%2 else 'fff1ad',p(0,.67),p(.5,1.0),p(1,.67))
        face(paint,'f16436',p(0,0),p(0,.67),p(1,.67))
    for j in range(4):
        box(paint,'117e81' if j%2 else 'fff1ad',x-r,y-.22-j*.21,z-.012,r*2,.18,.025)

mural_sun(13.52,7.84,-38.68,3.15)
mural_sun(31,7.84,-38.68,3.15)
sign('VIVA A LAJE',22.25,9.1,-38.63,.211,'+z','097987')
sign('SOL',-15.6,4.76,-40.67,.31,'+z','b34748')
sign('CAFÉ',-7,3.58,-40.67,.195,'+z','168492')
