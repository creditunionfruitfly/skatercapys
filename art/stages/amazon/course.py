"""Canopy field station, spring leaves and an eighteen metre river crossing."""
from kit import *
from routes import raised, halo, arc, high_quarter
sys.path.extend(str(Path('art/stages/'+d).resolve()) for d in ('amazon','morro'))
from station import crossing, wetlands, hub, observatory

main('fed9bc','wood','deck',cut=(-9,9,-5,12))
tags['col_floor']['pumpHills']=True
pickups([(-21,0),(21,0),(-14,8),(16,8),(-8,16),(-2,24),(6.4,-14),(27,-21)],(35,-26))
bowl(5.4,-13,11,2.9,6)
streets(-3.32,-25,13)
spawn('transfer',-13.32,-24)
spawn('mist',-19.44,16)
spawn('amber',-3,24)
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
# Each landing banks its own combo. Mark the final leaf to shore as a single hop.
gap(1,4.5,8.8,8,3.3)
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
    # A missing section of bark opens the exit from the log to the river.
    if a<.67: continue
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
# Offset the display into the left wall. A full-speed rider exits through
# the middle of the chamber and can turn beside it on the fruit return.
for z in (3.82,12.46):
    for g in (env,'col_cavern'):
        disc(g,'32485c',28.8,0,z,1.85,5.45,2.37,8)
    for y in (.38,1.72,2.71,4.12):
        disc(env,'465873',28.8,y,z,1.93+.095*y,.21,2+.095*y,8)
tags['col_cavern']=dict(material='concrete')
oval(env,'53687b',(28.5,6.19,8),(4.61,2.04,6.71))
g='reveal_fossil'
oval(g,'ff9c29',(29,2.15,5.24),(2.53,2.63,1.24),12,7)
capy(g,27.4,.36,5.42,2.27,'8f5736')
for i in range(14):
    a=tau*i/14
    rod(g,'9f6f41',(27.4+cos(a),1.85,5.42+sin(a)),(27.4+1.15*cos(a),1.15,5.42+1.15*sin(a)),.23,6,.05)
box(g,'7a5043',26.18,1,4.01,.56,.15,2.82)
for z in (4.29,6.55): rod(g,'939e9a',(26.06,.82,z),(26.9,.82,z),.25,9)
mural(-5.51,-13,11,2.9)
# Field station portal on both banks and windblown survey streamers.
for x in (-12,12):
    for z in (-4,4):
        foot=x*.71
        for grp in (env,'col_cavern'):
            rod(grp,'704d3c',(foot,-1,z),(foot,4.8,z),.39,7,.27)
            rod(grp,'704d3c',(foot,4.8,z),(x,7.31,z),.27,7,.38)
        rod(env,'704d3c',(x,7.31,z),(x,10,z),.38,7,.29)
        for j in range(7):
            disc(env,'c1a572',foot,.28*j,z,.41,.1,n=7)
        for j in range(7):
            t=j*tau/7
            rod(plants,pick((leaf,'5ba443','218561')),(x,9,z),(x+2*cos(t),10.5+sin(j),z+2*sin(t)),.44,6,.04)
    for y in (8.3,9.24): rod(env,'8c5b37',(x,y,-4),(x,y,4),.14)
    for j in range(9):
        z=-4+j*.92
        face(env,pick((gold,leaf,orange)),(x,8.3,z),(x,8.3,z+.84),(x,7.36,z+.42))
# A full climbing helix wraps the hollow trunk. The high exit crosses the
# ground-level approach once, well above the rider and the chase camera.
turn=arc(-22,-14,8.5,-pi/2,3*pi/2,0,8.4,48)
turn=[(x,min(i*.278,2.78+(i-10)*5.62/38),z) for i,(x,y,z) in enumerate(turn)]
raised('spiral',turn,4.8,'f6bd77',edge='9bcd30',stripe=True,rail_side=-1)
spawn('roots',-32,-22.5)
spawn('crown',-22,-22.5,8.4)
chevrons(-29,-22.5,accent)
for i in range(10,47,5):
    x,h,z=turn[i]
    # Split bamboo struts leave the log tunnel and the north shortcut open.
    if abs(z+14)<4 or z<-17: continue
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
        rod(env,'623e2b',(x,4.24,z),(x,8.13,z),.23,7,.15)
        for j in range(4,7):
            disc(iron,'c3984d',x,1.16*j,z,.28,.09,n=7)
        rod(env,'945a35',(x,5,z),(x-2.75,8.11,z),.123)
raised('treetop',[(15,8.4,-17.2),(34,8.4,-17.2)],5.8,'deb384',edge=leaf)
for x,d,n in [(21,-1,'left'),(28,1,'right')]:
    high_quarter('half_canopy_'+n,x,8.4,-17.2,5.8,2.75,d)
spawn('nest',24,-17.2,8.4)
# The eastern bank is also a non-grind way back to the canopy.
raised('east',[(36.1,8.4,-25),(36.1,8.4,-16),(36.1,5.4,-6),
               (36.1,5.4,0),(36.1,0,18)],4.2,'efc287',edge=leaf,stripe=True)
path('east',[(38.2,8.83,-16),(38.2,5.83,-6),(38.2,5.83,0),(38.2,.43,18)],leaf,'wood')
for z,y in ((-16,8.4),(-6,5.4),(0,5.4),(18,0)):
    rod(iron,primary,(38.2,y,z),(38.2,y+.4,z),.042,6)
for x in (34.7,37.5):
    rod(env,'724a30',(x,0,-6),(x,5.14,-6),.19)
halo(36,0,20,1.7)
# Two long vines hang above a dry shortcut and meet at a second tier
# over the lily pads. Either direction leads to a broad landing ramp.
raised('lagoon',[(-33,0,16),(-24,2.89,16),(-18,4.4,16),(18,4.4,16),(31.8,0,16)],4.3,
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
for j in range(4):
    x=18+2*j
    disc(env,'456472',x,0,4.8,.18,.66,n=6)
    disc(env,'79fcbb',x,.66,4.8,.15,.26,n=6)
halo(14,0,0,2.9)
halo(-20,0,8,1.45)
chevrons(17,8,accent)

# The two spurs cross here at different heights. Both return to the pier.
volume('hazard_water',8,-2.1,44,[158,3.6,184])
crossing()
wetlands()
hub()
observatory()
from forest import backdrop, flooded
backdrop()
flooded()
from research import pavilions, riverbank
pavilions()
riverbank()
from botany import bridges, markers
bridges()
markers()
