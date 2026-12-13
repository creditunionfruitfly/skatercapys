"""A concrete school campus with a gym crossing and a patrolled courtyard."""
from kit import *

main('fff1dd','tile')
pickups([(-24,0), (13,0,2), (14,8), (-13,24)],(36,-22))
bowl(-4,-13,11,2.6)
streets(-15,-17,17)
# Gym courts. Two separate slabs, open room to roll down the far side.
table('court', [(-23,0),(-14,2),(-2,2)],0,7,'f2efe5',group=surface('precast','concrete',3.4))
table('gym',[(2,2),(15,2),(24,0)],0,7,'d0dad2',group=env)
launch('gym',-2.88,0,9,6.1,2)
gap(0,-2,2.6,0,7)
ring(paint,accent,8,2.017,0,2)
mark(7.94,-3.5,.12,7,chalk,2.016)
for z in (-3.53,3.53):
    for x in (-14,2):
        fence(x,z,12,2)
for x in (-12,14):
    for z in (-1.52,1.52):
        rod(env,chalk,(x,2,z),(x,3.74,z),.06)
    rod(env,chalk,(x,3.74,-1.52),(x,3.74,1.52),.06)
stairs('bleacher',-17,-4.78,6,1.25,.333)
# Court patrol runs across the paint, perpendicular to the safe return route.
spawn('courtyard',-27,8)
for i,x in enumerate((-21,21),1):
    volume('task_'+str(i),x,1.75,8,[1.4,4,6])
    for j in range(12): mark(x,5+j*.5,.5,.5,ink if j%2 else chalk)
for x in range(-19,20,4):
    mark(x,5,2,.11,gold)
    mark(x,11,2,.11,gold)
ring(paint,chalk,0,.017,8,3)
gap(1,-2,2,8,5)
g=pivot('npc_toucan',0,.01,8,[1.2,1.45,1.9],travel=[0.,0.,3.1],period=221)
box(g,accent,-.59,.19,7.1,1.18,.38,1.8)
box(g,primary,-.55,.53,7.24,1.10,.68,.3)
box(g,ink,-.64,1.94,7,1.28,.11,2)
for x in (-.56,.56):
    for z in (7.37,8.62):
        rod(g,ink,(x-.11,.238,z),(x+.11,.238,z),.225)
        rod(g,chalk,(x,.55,z),(x,1.94,z),.043)
oval(g,ink,(0,.94,7.94),(.32,.46,.3))
oval(g,ink,(0,1.44,7.9),(.31,.32,.32))
oval(g,chalk,(0,1.2,8.13),(.26,.34,.16))
oval(g,orange,(0,1.43,8.49),(.225,.19,.537))
oval(g,ink,(0,1.39,8.93),(.133,.164,.126))
for side in (-1,1):
    oval(g,water,(.29*side,1.51,7.99),(.05,.112,.106))
    oval(g,ink,(.33*side,1.51,7.99),(.036,.061,.061))
# Granite lunch tables and a frosted serving hatch centered on a rideable wall.
for i,x in enumerate((-23,-12,-1,10)):
    ledge('granite_'+str(i),x,15,7,'899294',.54,'marble',1.7)
    box(env,'c7d5da',x,.45,14.98,7,.095,1.74)
gap(5,-22.85,-16.22,15,2)
rail('bus',11,-24,13)
spawn('canteen',-16,27.6)
wall(-6,28,12,3.4)
g=pivot('gag_1',0,1.6,27.84,[5.6,3.2,1.6])
box(g,'b0e9da',-2.5,.86,27.87,5,2,.14)
for x in (-2.5,-.05,2.4): box(g,chalk,x,.8,27.82,.1,2.12,.1)
box(g,accent,-2.6,.81,27.68,5.2,.1,.39)
capy('reveal_cook',0,.89,27.38,1.27,teal,chalk)
for i in range(4):
    box('reveal_cook',ink,-1.95+i,.85,26.65,.82,.11,.54)
    oval('reveal_cook','8eff35',(-1.55+i,.99,26.9),(.29,.24,.21))
rod('reveal_cook',chalk,(-.8,1.9,27),(-1.3,1.21,26.93),.043)
# Recessed glazing and cantilevered academic wings.
skyline(-4)
for z in (-36,32):
    box(env,'cbc5ac',-42,0,z,84,10,4)
    for j in range(3):
        box(env,'367085',-42,1+j*3,z-.035,84,2,4.07)
        box(env,'f4dfaf',-42,j*3,z-.72,84,.44,5.44)
    for x in range(-42,43,4):
        box(env,'d7ccae',x,0,z-.66,.43,10,5.32)
for x in (-43,44):
    for z in range(-24,26,7):
        palm(x,z,uniform(5,8))
for z in (-29,29):
    mark(-41,z,82,.25,accent)
for x in (-40,40):
    mark(x,-29,.25,58,accent)

# A clock over the gym entrance anchors the long courtyard axis.
slope(-23,-14,2,0,7)
mural(-14.61,-13,11,2.6)
mural(6.61,-13,11,2.6,1)
for z in (-3.6,3.6):
    rod(env,primary,(-22.77,.12,z),(-14,2,z),.079)
    for x in (-13.5,-2.5,2.5,13.5):
        rod(env,'506567',(x,2,z),(x,8,z),.079)
        box(env,ink,x-.26,7.4,z-.69,.55,.8,1.38)
        for h in (7.63,7.99):
            for j in (-.42,0,.42):
                rod(env,'fffdd4',(x-.31,h,z+j),(x+.31,h,z+j),.154,6)
for d in (-1,1):
    z=31.02*d
    for x in range(-39,41,8):
        box(env,primary,x-.29,0,z-.19,3.6,2.52,.38)
        for j in (0,1.48):
            box(env,teal,x+j,.18,z-.25,1.31,2.17,.5)
            box(env,'8cc5cf',x+j+.07,1.16,z-.28,1.15,1.06,.56)
            box(env,gold,x+j+.63,.89,z-.31,.44,.076,.62)
        box(env,accent,x-.52,2.52,z-.75,4.08,.29,1.5)
        for j in (-1,4.1): planter(x+j,0,z-d*.66,1.35)
        for j in range(4):
            rod(env,'2a4350',(x+j*2,3,z+.88*d),(x+j*2,9,z+.88*d),.044,4)
box(terrain,'ccc4ae',44,-1,-22,4,9,44)
box(terrain,'0c536c',43,0,-6,4,17,12)
box(terrain,accent,42.61,16,-6.53,5.1,.54,13.06)
rod(terrain,chalk,(42.75,11,0),(43,11,0),3.57,24)
for i in range(12):
    a=tau*i/12
    rod(env,ink,(42.69,11+2.94*sin(a),2.94*cos(a)),(42.69,11+3.37*sin(a),3.37*cos(a)),.08,5)
for y,z in ((2.45,.75),(-.84,1.28)): rod(env,ink,(42.65,11,0),(42.65,11+y,z),.128,6)
for z in range(-21,20,3):
    box(env,'2d596e',42.95,.08,z,1,3,2.5)
    box(env,'70b9c2',42.86,4.4,z,1,2.4,2.5)
box(env,accent,40,3.26,-21,5,.37,42)
for z in (-16,16):
    # Yellow school shuttles in the bay.
    block("shuttle_"+str(z),"264059",35,z-4,3.5,3.32,8)
    box(env,accent,34.9,.57,z-4.08,3.7,1.33,8.16)
    box(env,accent,34.9,3.29,z-4.08,3.7,.25,8.16)
    for j in range(7): box(env,accent,34.96,1.83,z-3.95+j*1.29,3.58,1.53,.16)
    for j in (-2.89,2.89):
        rod(env,ink,(34.86,.52,z+j),(38.74,.52,z+j),.53,10)
        rod(env,chalk,(34.79,.52,z+j),(34.87,.52,z+j),.239,10)
for x in (-30,-28,-26):
    for z in (-5.6,4.4): mark(x,z,.64,1.22,chalk)
for z in (-4.77,4.77): mark(-39,z,17,.137,accent)
