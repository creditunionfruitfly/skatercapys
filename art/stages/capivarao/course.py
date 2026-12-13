"""A trophy halfpipe shares the pitch with an entire championship crowd."""
from kit import *

main('57bd72','concrete')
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
for i,x in enumerate((-30,22)):
    stairs('seat_'+str(i)+'_',x,-23,10,3.6,.24)
    block('stand_'+str(i),primary,x+4.7,-23,6,2.4,3.6)
    for j in range(5): capy(env,x+5+j*1.12,2.4,-21.64,.84,pick((red,blue,gold)))
g=pivot('gag_1',-25,0,-26,[2.5,2.3,2.5])
box(g,red,-25.72,0,-26.5,1.44,1.24,1)
for i in range(3): disc(g,gold,-25.42+i*.42,1.24,-26,.15)
# Concentric risers wrapping all four sides. Painted seats recede into the stands.
colors=(gold,'f4ca45','46b160','42a784','3d92ca')
for j in range(12):
    h=j*.83
    for d in (-1,1):
        z=d*(31+j*1.29)
        box(terrain,colors[j%5],-45-j*1.2,h-.8,z-.72,90+j*2.4,.96,1.44)
        x=d*(44+j*1.24)
        box(terrain,colors[j%5],x-.71,h-.8,-31-j*1.3,1.42,.96,62+j*2.6)
        for k in range(-42,42,2):
            box(terrain,pick((ivory,red,gold,blue,orange,ink)),k,h+.16,z,.92,.67,.66)
            box(terrain,pick((ivory,red,gold,blue,orange,ink)),x,h+.16,k*.69,.66,.67,.92)
for d in (-1,1):
    box(terrain,chalk,-63,16,d*39-11,126,1,22)
    box(terrain,chalk,d*54-10,16,-30,20,1,60)
    for x in range(-54,55,12): rod(terrain,ivory,(x,0,d*41),(x,16,d*43),.43)
    for x in (-36,35):
        box(terrain,ink,x-4,12,d*32,8,2,.46)
        for i in range(12): box(terrain,'fffde8',x-3.92+i*.65,12.14,d*32-.06,.58,1.76,.59)

# Giant gold trophy between the seating tiers. Display its silhouette on the LED wall.
mural(-5.56,13,10,3.55)
mural(17.56,13,10,3.55,1)
for x,y,z,s in ((45,0,0,3.6),(24,0,17,1.21)):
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
        z=d*30.35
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
