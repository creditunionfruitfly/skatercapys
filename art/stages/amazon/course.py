"""Canopy field station, spring leaves and an eighteen metre river crossing."""
from kit import *
from routes import raised, halo, arc, high_quarter

main('fed9bc','wood','deck',cut=(-9,9,-5,12))
tags['col_floor']['pumpHills']=True
pickups([(-21,0),(21,0),(-14,8),(16,8),(-8,16),(-2,24),(6.4,-14),(27,-21)],(35,-26))
bowl(5.4,-13,11,2.9,6)
streets(-8,-25,13)
spawn('transfer',-16,-24)
sea(-.9,'236965')
# The actual void measures exactly 18 metres. The launch starts slightly inland.
launch('pit',-9.74,0,14,14,width=7)
gap(0,-8.97,9.05,0,9)
for x in (-9.16,9.04): mark(x,-5,.14,17,accent)
for i in range(14):
    x,z=uniform(-8.4,8.4),uniform(-4.5,3.35)
    oval(env,'d96345',(x,-.77,z),(.38,.16,.19))
    rod(env,orange,(x+.32,-.77,z),(x+.64,-.77,z),.043,5,.18)
    oval(env,ink,(x-.27,-.68,z+.11),(.055,.059,.05))
# Three nearly touching leaves on a quieter section of the same river.
spawn('lilies',-18,8)
block('pier',gold,-9,6.8,2.6,.24,2.4,'wood',env,-.24)
for i,x in enumerate((-6, -1, 4),1):
    for g in (env,'col_lily_'+str(i)): disc(g,'55a844',x,-.24,8,1.91,.24,n=16)
    volume('task_'+str(i),x,.43,8,[1.65,1,3.35],boost=[8.5 if i==3 else 7.,6.43,0.])
    ring(paint,'b7d95a',x,.037,8,1.81,.14)
    for j in range(6):
        a=tau*j/6
        rod(env,'91c440',(x,.028,8),(x+1.6*cos(a),.028,8+1.6*sin(a)),.032,5)
    oval(env,pink,(x,.11,9.42),(.31,.18,.19))
gap(1,-5.51,4.5,8,3.3)
# Branch bridge and vine grinds with a slight sag.
for z in (13,19):
    pts=[(x,.33+.22*(x/13)**2,z) for x in range(-13,14,2)]
    path('vine_'+str(z),pts,'9cc35c','wood')
    for x in range(-13,14,2): disc(iron,'87523c',x,0,z,.075,.4,n=5)
for x in range(-13,13):
    mark(x,13.25,.93,5.54,pick(('b77948','946945','da9854')))
gap(5,-5,2,16,5)
# A tunnel through the hollow trunk beside the treehouse.
for j in range(17):
    a,b=-.35+3.84*j/17,-.35+3.84*(j+1)/17
    def cross(x,t,r): return (x,.78+r*sin(t),-14+r*cos(t))
    for r,c in ((3.2,'76432d'),(2.8,'c68549')):
        face(env,c,cross(-29,a,r),cross(-29,b,r),cross(-17,b,r),cross(-17,a,r))
    for x in (-29,-17): face(env,'e2b575',cross(x,a,3.2),cross(x,b,3.2),cross(x,b,2.8),cross(x,a,2.8))
rail('log',-27,-14,9,.38)
ledge('research',12,-25,13,'6cae94',.51,'wood')
wall(-31,-29)
transition('treehouse',25,19,8,3.7,1)
# Open the cave mouth to reveal a giant rodent holding a stone-wheeled board.
g=pivot('gag_1',26,0,8,[1.65,4.8,6.5])
for i in range(8):
    oval(g,'465873',(26,1+i%2*2,5.75+1.5*(i//2)),(.81,1.59,1.22))
for z in (3.42,12.58): oval(env,'32485c',(29,1.75,z),(4.8,4.2,2.02))
oval(env,'53687b',(30,6.19,8),(6.16,2.04,6.71))
g='reveal_fossil'
oval(g,'ff9c29',(32,2.45,8),(1.69,3.26,3.42),12,7)
capy(g,29,0,8,2.86,'8f5736')
for i in range(14):
    a=tau*i/14
    rod(g,'9f6f41',(29+cos(a),2,8+sin(a)),(29+1.4*cos(a),1.12,8+1.4*sin(a)),.34,6,.05)
box(g,'7a5043',27.3,1,6,.69,.15,4)
for z in (6.36,9.64): rod(g,'939e9a',(27.16,.84,z),(28.12,.84,z),.32,9)
# Platforms, greenhouses and a multilayer canopy.
for side in (-1,1):
    for n in range(20):
        x,z=-54+n*5.6,side*uniform(34,53)
        h=uniform(9,24)
        rod(terrain,'65442e',(x,-10,z),(x,h,z),1.76,8,.63)
        for j in range(3):
            oval(terrain,pick(('377851','357441','55a354','60a945')),(x+uniform(-5,5),h+uniform(-2,2),z+uniform(-3,3)),(7,5,6),7,4)
        if n%5==1:
            disc(terrain,'bc764b',x,h/2,z,6,.66,n=12)
            disc(terrain,'539b83',x,h/2+.6,z,4.7,3,n=12)
            disc(terrain,accent,x,h/2+3.6,z,5.4,1.38,.33,12)
            for j in range(8):
                a=tau*j/8
                rod(terrain,chalk,(x+4.76*cos(a),h/2,z+4.76*sin(a)),(x+4.76*cos(a),h/2+3.7,z+4.76*sin(a)),.11)
    for z in range(-28,30,5):
        palm(44*side,z,uniform(7,15))

mural(-5.51,-13,11,2.9)
# Field station portal on both banks and windblown survey streamers.
for x in (-12,12):
    for z in (-4,4):
        rod(env,'704d3c',(x,0,z),(x,10,z),.45,7,.29)
        for j in range(7):
            disc(env,'c1a572',x,.28*j,z,.51,.1,n=7)
        for j in range(7):
            t=j*tau/7
            rod(plants,pick((leaf,'5ba443','218561')),(x,9,z),(x+2*cos(t),10.5+sin(j),z+2*sin(t)),.44,6,.04)
    for y in (8.3,9.24): rod(env,'8c5b37',(x,y,-4),(x,y,4),.14)
    for j in range(9):
        z=-4+j*.92
        face(env,pick((gold,leaf,orange)),(x,8.3,z),(x,8.3,z+.84),(x,7.36,z+.42))
for d in (-1,1):
    for x in range(-37,39,4):
        for j in range(4):
            a=tau*j/4
            rod(plants,pick((teal,leaf,'97c25f')),(x,-.2,30*d),(x+1.16*cos(a),1.4+.51*sin(j),30*d+1.16*sin(a)),.44,5,.033)
    for x in (-26,21):
        for j in range(6):
            a=1.5*j
            oval(terrain,'226e46',(x+4*cos(a),7+2*sin(j),34*d),(5,3,4))
for z in (-19,19):
    for i in range(5):
        oval(terrain,'1e634a',(44,8+i*2,z-6+3*i),(9,5,7))

# A full climbing helix wraps the hollow trunk. The high exit crosses the
# ground-level approach once, well above the rider and the chase camera.
turn=arc(-22,-14,8.5,-pi/2,3*pi/2,0,8.4,48)
turn=[(x,min(i*.278,2.78+(i-10)*5.62/38),z) for i,(x,y,z) in enumerate(turn)]
raised('spiral',turn,4.8,'f6bd77',edge='9bcd30',stripe=True,rail_side=-1)
spawn('roots',-32,-22.5)
spawn('crown',-22,-22.5,8.4,.15)
chevrons(-29,-22.5,accent)
for i in range(10,47,5):
    x,h,z=turn[i]
    # Split bamboo struts leave the log tunnel and the north shortcut open.
    if abs(z+14)<4 or z<-19: continue
    for dx in (-.29,.29):
        rod(env,'905b39',(x+dx*1.8,0,z),(x+dx,h-.28,z),.142,6)
        disc(env,'c69a4c',x+dx,h-.93,z,.19,.19,n=6)
for x in (-24,-21,-18):
    rod(env,'734428',(x,3.23,-14),(x,11,-14),.76,8,.49)
    for j in range(5):
        a=j*1.26
        p=(x+2.72*cos(a),12+sin(6*a),-14+2.52*sin(a))
        rod(env,'60422b',(x,7,-14),p,.34,7,.21)
        oval(plants,pick(('2e754d','4fa24d','8cc34c')),p,(3.4,2.2,3),8,4)

# A shaded research viaduct and a halfpipe high in the treetops. One
# wide path bypasses the vert wall, the other goes up its curved face.
ridge=[(-22,8.4,-22.5),(-14,8.4,-22.5),(-4,9.7,-23.4),
       (6,9.7,-23.4),(16,8.4,-22.5),(35,8.4,-22.5)]
raised('lab',ridge,4.8,'f9d89a',edge=leaf,rail_side=-1,stripe=True)
for x in (-14,16):
    halo(x,8.4,-22.5,1.6)
for x in (-13.6,16,32):
    for z in (-24.3,-20.7):
        rod(env,'623e2b',(x,-.01,z),(x,8.13,z),.23,7,.15)
        for j in range(6):
            disc(iron,'c3984d',x,1.16*j,z,.28,.09,n=7)
        rod(env,'945a35',(x,5,z),(x-2.75,8.11,z),.123)
raised('treetop',[(15,8.4,-17.2),(34,8.4,-17.2)],5.8,'deb384',edge=leaf)
for x,d,n in [(21,-1,'left'),(28,1,'right')]:
    high_quarter('half_canopy_'+n,x,8.4,-17.2,5.8,2.75,d)
spawn('nest',24,-17.2,8.4)
# The eastern bank is also a non-grind way back to the canopy.
raised('east',[(36.1,8.4,-25),(36.1,8.4,-16),(36.1,5.4,-6),
               (36.1,5.4,0),(36.1,0,18)],4.2,'efc287',edge=leaf,rail_side=-1,stripe=True)
for x in (34.7,37.5):
    rod(env,'724a30',(x,0,-6),(x,5.14,-6),.19)
halo(36,0,20,1.7)
# Two long vines hang above a dry shortcut and meet at a second tier
# over the lily pads. Either direction leads to a broad landing ramp.
raised('lagoon',[(-31,0,16),(-18,4.4,16),(18,4.4,16),(31,0,16)],4.3,
       'efa85e',edge=accent,rail_side=1,stripe=True)
for sign in (-1,1):
    halo(sign*7,4.4,16,1.65)
    for z in (14.25,17.75):
        rod(env,'6d442f',(sign*9,0,z),(sign*9,4.13,z),.145,7)
start=turn[28]
spawn('vine',-27.16,-7.7,5.64,.865)
for j,(a,b) in enumerate([(start,(-7,4.4,16)),((7,4.4,16),(34.22,5.4,-3))]):
    pts=[]
    for i in range(19):
        t=i/18
        u,v,w=[p+(q-p)*t for p,q in zip(a,b)]
        pts.append((u,v+.52-.69*sin(pi*t),w))
    path('swing_'+str(j),pts,'96be35','wood',.095)
    for i in range(1,18,2):
        u,v,w=pts[i]
        oval(plants,'669637',(u,v-.18,w),(.23,.084,.31),6,3)
        rod(plants,'2a8247',(u,v-.19,w),(u-.13,v-.81,w),.044,5,.018)
# The amber grotto has a way around the fossil at the waterline.
for j in range(6):
    x=18+2*j
    disc(env,'456472',x,0,4.8,.18,.66,n=6)
    disc(env,'79fcbb',x,.66,4.8,.15,.26,n=6)
halo(14,0,0,2.9)
halo(-20,0,8,1.45)
chevrons(17,8,accent)
