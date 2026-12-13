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
