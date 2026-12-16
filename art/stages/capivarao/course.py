"""A trophy halfpipe shares the pitch with an entire championship crowd."""
from kit import *
from terraces import run,bar,flight,arrows
sys.path.append(str(Path('art/stages/capivarao').resolve()))
from victory import score_end, sky_balls
from torcida import supporters

main('57bd72','concrete')
tags['col_floor']['pumpHills']=True
pickups([(-21,0),(22,0),(6,13),(-11,-24)],(-32,-22))
# Striped pitch and lacquer-white court graphics.
for z in (-21,21): mark(-37,z,74,.21)
for x in (-37,37,0): mark(x,-21,.21,42)
ring(paint,chalk,0,.014,0,6.3,.21)
for x in (-36,17):
    for z in (-9,9): mark(x,z,19,.17)
    mark(x if x>0 else x+19,-9,.17,18)
# The line is the exact lip, with striped uprights at both sides of the goal.
transition('goal',23,0,7.4,2,1,1.5)
gap(0,24.4,24.9,0,7.4)
for z in (-3.7,3.7):
    for i in range(8): box(env,red if i%2 else chalk,24.9,.25*i,z-.09,.2,.25,.18)
    rod(iron,chalk,(25,2,z),(26.5,2.02,z),.075)
for j in range(20):
    z=-3.61+.38*j
    rod(iron,chalk,(25,2.06,z),(26.61,2.06,z),.016,5)
for i in range(5):
    rod(iron,chalk,(25+i*.4,2.06,-3.7),(25+i*.4,2.06,3.7),.016,5)
# Gold wings, handles and champion's badge.
bowl(6,13,10,3.55,6,True)
for x in (-5.55,17.55):
    for z in (8,18):
        hoop(env,gold,(x,2.48,z),(1,0,0),(0,1,0),1.36,.22)
    box(env,gold,x-.25,3.53,8,.5,.12,10)
ring(paint,gold,6,.024,13,2.32,.29)
streets(0,-28,6,25,-16)
spawn('crossbar',13,0)
volume('task_1',0,2,-16,[4,5,7])
rail('touchline',-23,6,19)
gap(1,-22.53,-4.36,6,2)
ledge('bench',15,-16,12,'ffe27e')
gap(5,15.6,26.4,-16,2)
# Giant replay board with a protected strip behind the front bleachers.
wall(-9,-29,18,3)
volume('screen_replay',0,7,-28,[15,8,.12],yaw=0.)
box(env,ink,-7.97,2.61,-28.51,15.94,8.79,.32)
for x in (-7.9,7.72): box(env,accent,x,2.68,-28.14,.18,8.58,.14)
for y in (2.67,11.19): box(env,accent,-7.92,y,-28.14,15.84,.18,.14)
# Painted stair flights and banks share one profile on both sides of the
# replay board. Spectator benches back onto the open maintenance lane below.
promenade=[(-31,0),(-20,2.8),(-13,2.8),(-7,4.25),(7,4.25),(13,2.8),(20,2.8),(31,0)]
run('home_ramp',promenade[:2],-20.34,2.28,'9daaef')
run('visitor_ramp',promenade[-2:],-20.34,2.28,'9daaef')
flight('home_stairs',-31,-23.56,11,2.08,0,2.8)
flight('visitor_stairs',20,-23.56,11,2.08,2.8,0)
run('concourse',promenade[1:-1],-21.38,4.36,'fff7dc',bridge=True)
bar('home_hand',promenade[:3],-21.48,gold)
bar('visitor_hand',promenade[-3:],-21.48,gold)
bar('box_seats',promenade[2:-2],-23.41,chalk,h=.4)
for i,x in enumerate((-19.87,13.1)):
    block('stand_'+str(i),primary,x,-23.46,6.72,2.56,4.15)
    block('seat_'+str(i),accent,x,-24.49,6.72,2.84,.97)
    for j in range(6):
        box(env,chalk,x+.42+j*1.12,1.73,-24.5,.24,.48,.075)
for x in (-6.55,6.55):
    box(env,ink,x,0,-23.41,.37,4.03,.37)
    box(env,gold,x-.23,3.47,-23.5,.86,.58,4.16)
for x in range(-6,7,2):
    box(env,gold,x-.96,3.71,-19.26,1.91,.34,.14)
    box(env,ink,x-.96,3.79,-19.24,.23,.19,.14)
line('ledge_team_box',(-7,4.25,-19.21),(7,4.25,-19.21),'metal')
arrows(-34,-20.34,1,chalk)
arrows(-4.6,-20.34,1,primary,4.25)
arrows(33,-20.34,-1,chalk)
spawn('vista',-5,-20.18,4.25,.69)
spawn('terrace',-35,-20.26)
spawn('stands',-35,-22.49)
g=pivot('gag_1',-25,0,-26,[2.5,2.3,2.5])
box(g,red,-25.72,0,-26.5,1.44,1.24,1)
for i in range(3): disc(g,gold,-25.42+i*.42,1.24,-26,.15)
# Concentric risers wrapping all four sides. Painted seats recede into the stands.
colors=(gold,'f4ca45','46b160','42a784','3d92ca')
for j in range(12):
    h=j*.83
    for d in (-1,1):
        z=d*(31+j*1.29)+(29 if d>0 else 0)
        box(terrain,colors[j%5],-45-j*1.2,h-.8,z-.72,90+j*2.4,.96,1.44)
        x=d*(44+j*1.24)
        box(terrain,colors[j%5],x-.71,h-.8,-31-j*1.3,1.42,.96,91+j*2.6)
supporters()
for d in (-1,1):
    edge=29 if d>0 else 0
    box(terrain,chalk,-63,16,d*39-11+edge,126,1,22)
    box(terrain,chalk,d*54-10,16,-30,20,1,89)
    for x in range(-54,55,12): rod(terrain,ivory,(x,0,d*41+edge),(x,16,d*43+edge),.43)
    for x in (-36,35):
        box(terrain,ink,x-4,12,d*32+edge,8,2,.46)
        for i in range(12): box(terrain,'fffde8',x-3.92+i*.65,12.14,d*32+edge-.06,.58,1.76,.59)

# Giant gold trophy between the seating tiers. Display its silhouette on the LED wall.
mural(-5.56,13,10,3.55)
mural(17.56,13,10,3.55,1)
for x,y,z,s in ((45,0,0,3.6),(25,0,61.8,1.71)):
    for h,r,c in ((0,1.15,ink),(.23,1.06,gold),(.41,.92,'ef9e14')):
        disc(terrain,c,x,y+h*s,z,r*s,.23*s,n=16)
    disc(terrain,gold,x,y+.64*s,z,.65*s,.94*s,.3*s,14)
    disc(terrain,'ffb100',x,y+1.57*s,z,.47*s,1.14*s,1.19*s,16)
    disc(terrain,gold,x,y+2.68*s,z,1.19*s,.74*s,1.29*s,16)
    disc(terrain,'ffe291',x,y+3.42*s,z,1.33*s,.17*s,n=16)
    disc(terrain,'b26b09',x,y+3.6*s,z,1.17*s,.024*s,n=16)
    for d in (-1,1):
        for j in range(3):
            hoop(terrain,gold,(x+j*.05,y+2.75*s,z+d*1.19*s),(0,1,0),(0,0,1),.71*s,.19*s,20)
for j in range(3):
    for d in (-1,1): box(env,accent,-7.36+.47*j,3.14,-28.11,.23,7.6,.045)
for j in range(5):
    y=5+j*.85
    box(env,gold,-1.16-j*.33,y,-28.106,2.32+j*.66,.86,.046)
box(env,chalk,-2.56,9.31,-28.11,5.12,.27,.05)
box(env,accent,-.3,4.31,-28.11,.6,.86,.05)
box(env,gold,-1.98,4.08,-28.11,3.96,.39,.05)
for d in (-1,1):
    hoop(env,gold,(d*2.25,7.94,-28.09),(1,0,0),(0,1,0),1.12,.24)
    for j in range(3): box(env,accent,d*(5+j*.69),3.36,-28.11,.26,6.68,.045)
# Flag chains, field lights, masked coaching bays and rotating colors along the stands.
for d in (-1,1):
    for x in range(-42,43,7):
        z=d*30.35+(29 if d>0 else 0)
        box(env,pick((primary,teal,ink)),x,0,z,7,1.23,.24)
        for j in range(4):
            box(env,chalk,x+j*1.61+.23,.42,z-.015,1.24,.33,.27)
        for i in range(3):
            a=x+2.31*i
            face(terrain,pick((gold,teal,chalk,primary,red)),(a,14.46,z),(a+2.31,14.46,z),(a+1.17,12.33,z))
        rod(terrain,ink,(x,14.48,z),(x+7.1,14.48,z),.043)
        rod(terrain,ivory,(x,9,z+d*13),(x,16,z),.118)
    for j in range(16):
        z=d*22.7
        x=-34+j*.64
        box(env,accent if j%2 else primary,x,.054,z,.41,.049,.39)
for x in (-30,32):
    for z in (-18,17):
        rod(env,ivory,(x,0,z),(x,3,z),.051)
        face(env,accent,(x,3,z),(x,2.34,z),(x+1.3,2.68,z))

# Ride in from the lower sideline or slip down either wing onto the flat.
# The top of the podium meets each trophy rim at its actual coping height.
west=[(-30,0),(-22,1.47),(-18,1.47),(-9,3.55),(-5.55,3.55)]
east=[(17.55,3.55),(20.5,3.55),(27,1.64),(30,1.64),(36,0)]
run('podium',west,12.85,5.6,'f4b948','metal')
run('tunnel',east,12.85,5.6,'f4b948','metal')
bar('home_run',west[:-1],10.35,primary)
bar('finish',east[1:],15.41,primary)
flight('trophy_steps',-18,15.65,9,1.9,1.47,3.55)
run('trophy_approach',west[:3],16.6,1.9,'fcebc4')
run('trophy_landing',west[-2:],16.6,1.9,'fcebc4')
bar('champions',west,16.31,red)
for x,y in ((-21,1.47),(-8.6,3.55)):
    arrows(x,12.9,1,primary,y)
arrows(20.1,12.9,-1,primary,3.55)
spawn('trophy',-33,12.85)
spawn('tunnel',38,12.85,0,pi)
# Short pitch-side lines enter and return from the goal, jumbotron and tunnel.
for x,d in ((-12,1),(9,-1)): arrows(x,-16,d,chalk)
for x in (11,16,21): arrows(x,0,1,chalk)
for z in (-3.18,3.03): mark(11,z,12,.15,gold)
for z in (-6,6):
    arrows(29,z,-1,chalk)
    arrows(-19,z,1,chalk)
rail('reserves',13,-6.52,9,.44,red)
run('coach',[(-25,0),(-21,.71),(-13,.71),(-9,0)],-4.51,2.71,'fcf1d3')
bar('sideline',[(-25,0),(-21,.71),(-13,.71),(-9,0)],-5.66,gold,h=.32)
transition('corner',32,-9.18,6,2.26,1,.89)
spawn('coach',-30,-4.52)

# The centre remains wide enough for the original dual-direction goal line.
# Two side banks parallel the centre stripe, outside the penalty run.
for name,z,start,end,side in [('gold',-4.39,-7.3,6.8,-1),('green',4.32,-2.5,3.25,1)]:
    profile=[(start,0),(start+2.07,.41),(end-2.07,.41),(end,0)]
    run('wing_'+name,profile,z,2.15,'f6c34e' if side<0 else '73e2cf')
    bar('wing_'+name,profile,z+.94*side,ink,h=.31)
    arrows(start-2,z,1,chalk)
spawn('wing',-8.15,-4.4)
score_end()
sky_balls()
