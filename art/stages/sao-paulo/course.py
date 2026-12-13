"""A concrete school campus with a gym crossing and a patrolled courtyard."""
from kit import *

main('fff1dd','tile')
pickups([(-24,0), (13,0,2), (14,8), (-13,24)],(36,-22))
bowl(-4,-13,11,2.6)
streets(-15,-17,17)
# Gym courts. Two separate slabs, open room to roll down the far side.
table('court', [(-23,0),(-14,2),(-2,2)],0,7,'f2efe5',group=env)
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
