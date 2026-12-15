"""The final hot-spring arena above the clouds, guarded by carved capybaras."""
from kit import *
from routes import raised, arc, halo, high_quarter

main('cfbcc6','wood','deck')
tags['col_floor']['pumpHills']=True
pickups([(-19,0),(15,0),(-20,12),(2,12),(21,12),(-8,24),(-8,-15),(24,-24)],(-36,-25))
bowl(-10,-14,8.4,3.6,7)
streets(9,10,-18)
# Shallow tub surface flush with the lava deck. The clear flight goes above the sage.
disc(env,'208790',0,.004,0,9.7,.021,n=48)
disc(env,'34b5b5',0,.025,0,8.87,.008,n=48)
for j in range(3): ring(paint,'8ae4d4',0,.036+.004*j,0,8.1-j*.62,.072)
launch('cloud',-8.14,0,11,14,width=5)
# Raise the launch arrows above the shallow water paint.
chevrons(-8.83,0,gold,.045,2)
gap(0,-7.73,7.74,0,7,6,12,3.7)
volume('gag_1',0,2,0,[20,6,19])
capy(env,0,.035,0,3.38,stone=True)
oval(env,gold,(-.25,4.78,0),(.66,.58,.69),12,7)
oval('reveal_yuzu',gold,(0,0,0),(.127,.109,.127),10,6)
rod('reveal_yuzu',leaf,(0,.08,0),(.14,.15,.04),.052,6,.009)
# Working geyser vents, spaced beyond the previous landing.
spawn('springs',-27,12)
for i,x in enumerate((-19,-1,17),1):
    volume('task_'+str(i),x,.5,12,[2,1.2,3.8],boost=[9.,11.,0.])
    disc(env,'554656',x,0,12,2.23,.084,n=16)
    disc(env,water,x,.084,12,1.73,.02,n=16)
    ring(paint,gold,x,.112,12,1.96,.14)
    for j in range(12):
        a=tau*j/12
        rod(env,chalk,(x+1.3*cos(a),.11,12+1.3*sin(a)),(x+1.45*cos(a),uniform(.35,1.27),12+1.45*sin(a)),.055,5,.012)
gap(1,-19,17,12,3.72)
# Flanking lava transitions encircle the hot springs without blocking the central run.
for d,name in ((1,'east'),(-1,'west')):
    transition(name,30*d,11,11,3.9,d,2.2)
    transition('stone_'+name,27*d,-10,10,3.7,d,2.5)
rail('zen',-27,-24,16)
wall(16,-29)
ledge('basalt',-4,18,15,'665e6d',.48,'concrete')
gap(5,-3.5,10.7,18,2)
# Circle of carved guardians, floating citrus and banks of stratified cloud.
for i in range(14):
    a=tau*i/14
    x,z=47*cos(a),35*sin(a)
    disc(terrain,'625b69',x,-9,z,4.6,10,3.86,10)
    capy(terrain,x,.8,z,uniform(4.6,7.3),stone=True)
    for j in (-1,1):
        ox,oz=x+4.1*j*sin(a),z-4.1*j*cos(a)
        y=uniform(2,7)
        oval(terrain,gold,(ox,y,oz),(1.29,1.14,1.24),9,5)
        oval(terrain,leaf,(ox+.37,y+1.17,oz),(.7,.24,.41))
for j in range(80):
    a=tau*j/80
    r=uniform(38,86)
    oval(terrain,pick(('ece9fb','ffdccc','ffc6ae','dae5f3')),(r*cos(a),uniform(-12,-6),r*sin(a)),(14,uniform(4,10),14),8,5)
mark(-110,-110,220,220,'d2d1e7',-9)

mural(-22.61,-14,8.4,3.6)
# Timber lanterns, ceramic citrus floats and terraces of broken dark basalt.
for d in (-1,1):
    for j in range(16):
        x=-41+5.38*j
        z=30.1*d
        oval(terrain,pick(('766b79','60526b','4e445e')),(x,0,z),(3.1,uniform(1,3),2.35),7,4)
        rod(env,'642f2d',(x,.52,z),(x,4,z),.134)
        disc(env,orange,x,3.41,z,.68,1.46,n=10)
        disc(env,ink,x,4.87,z,.78,.12,n=10)
        disc(env,ink,x,3.36,z,.76,.13,n=10)
        for i in range(6):
            disc(env,'ffcf72',x,3.7+i*.186,z,.692,.044,n=10)
for x in (-15,16):
    for z in (-4,4):
        for i in range(5):
            s=1-.12*i
            oval(env,pick(('786671','7c6875','645464')),(x,.36+.63*i,z),(s,.44,s),7,4)
        oval(env,gold,(x,3.33,z),(.5,.39,.49),9,5)
        rod(env,leaf,(x,3.64,z),(x+.46,3.83,z),.15,5,.01)
for j in range(26):
    a=tau*j/26
    if abs(sin(a))<.4: continue
    x,z=5.3*cos(a),5.3*sin(a)
    oval(env,gold,(x,.093,z),(.28,.24,.28))
    ring(paint,'dbf8c0',x,.061,z,.5,.062)

# Two tapered lips leave gates on the cloud launch axis. The inside is
# concave. The outside rolls smoothly down to meet the steam line.
for side,name in [(1,'spring'),(-1,'ash')]:
    col='col_citrus_'+name
    tags[col]=dict(material='concrete')
    rings=[]
    for r,h in [(5.6,0),(6.45,.09),(7.35,.38),(8.25,.83),(8.64,.93),(9.9,0)]:
        strip=arc(0,0,r,.37,.5*tau-.37,0,0,30)
        rings.append([(side*x,min(i/5,1,(30-i)/5)*h,side*z)
                      for i,(x,_,z) in enumerate(strip)])
    for a,b,c in zip(rings,rings[1:],['48b8b5','7ccdb9','4abac1','ffc339','73607c']):
        for i in range(len(a)-1):
            for group in (env,col):
                face(group,c,a[i],a[i+1],b[i+1],b[i])
    lip=rings[-2]
    path('citrus_'+name,[(x,y+.28,z) for x,y,z in lip[3:-3]],gold)
    for i in range(3,28,4):
        x,h,z=lip[i]
        rod(iron,primary,(x,h,z),(x,h+.23,z),.045,5)
    for i in (5,10,15,20,25):
        x,h,z=rings[1][i]
        disc(paint,chalk,x,h+.045,z,.13,.026,n=8)
# Outer lantern horseshoe reaches 9 m over the low street line. Ride it
# either way, break off at a rail, or turn into the raised cloud halfpipe.
for d,name in [(-1,'west'),(1,'east')]:
    road=[(38*d,0,-21),(38*d,2,-15),(38*d,2,-11),(38*d,7.4,7),
          (38*d,7.4,16)]
    road+=arc(29*d,16,9,0 if d==1 else pi,pi/2,7.4,7.4,16)[1:]
    raised('lantern_'+name,road,5,'e8ab69',rail_side=d*-1,edge=gold,stripe=True)
    for z,h in [(-11,2),(7,7.4),(15,7.4)]:
        for x in (36*d,40*d):
            rod(env,'773347',(x,0,z),(x,h-.24,z),.28,8)
            disc(env,gold,x,h-.85,z,.32,.2,n=8)
    halo(d*38,0,-23,1.67)
    halo(d*29,7.4,25,1.8)
    spawn(name,38*d,-24,0,pi/2)
raised('moon',[(-29,7.4,25),(-19,7.4,25),(-11,9,25),(11,9,25),
               (19,7.4,25),(29,7.4,25)],5,'eab16d',edge=gold,rail_side=1,stripe=True)
raised('cedar',[(-11,9,19.9),(11,9,19.9)],5.2,'f7c782',edge=accent)
for x,d,name in [(-5,-1,'west'),(5,1,'east')]:
    high_quarter('half_sky_'+name,x,9,19.9,5.2,3.1,d)
    halo(d*2.5,9,19.9,1.53)
for x in (-26,-19,-11,11,19,26):
    h=9 if abs(x)<15 else 7.4
    for z in (22.8,27.3):
        rod(env,'6e3745',(x,0,z),(x,h-.16,z),.26,8)
        for dh in (1,2): disc(env,gold,x,h-dh,z,.35,.15,n=8)
    rod(env,ink,(x,h,27.7),(x,h+2.25,27.7),.075,7)
    disc(env,orange,x,h+1.1,27.7,.46,.95,n=10)
    for dh in (1.09,2): disc(env,ink,x,h+dh,27.7,.5,.09,n=10)
spawn('vista',-20,25,7.4,-.53)
spawn('sky',0,19.9,9)
# Gold rails descend from the lantern turns to the two open gates.
for d,name in [(-1,'west'),(1,'east')]:
    path('steam_'+name,[(d*34.5,7.88,20),(d*27,5.7,16),(d*18,2.94,8),
                        (d*11,.43,3.3)],accent)
    halo(12*d,0,0,2.26)
    halo(23*d,0,12,1.8)
    chevrons(19*d,12,chalk,.03,2)
    spawn('drop_'+name,d*36.25,21,7.4,-.52 if d<0 else -pi+.52)
