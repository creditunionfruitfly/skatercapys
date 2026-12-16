"""A concrete school campus with a gym crossing and a patrolled courtyard."""
from kit import *
from terraces import run,flight,bar,arrows

main('fff1dd','tile')
pickups([(-24,0), (13,0,2), (14,8), (-13,24)],(36,-22))
bowl(-4,-13,11,2.6)
streets(-15,-17,17)
# Gym courts. Two separate slabs, open room to roll down the far side.
table('court', [(-23,0),(-14,2),(-2,2)],0,7,'f2efe5',group=surface('precast','concrete',3.4))
# Catch early ollies on a bank instead of the blind face of the second court.
table('gym',[(-1.6,0),(2,2),(15,2),(24,0)],0,7,'d0dad2',group=env)
launch('gym',-2.88,0,9,6.1,2,7.04)
for side in (-1,1):
    mark(-10,side*2.74,7.1,.16,accent,2.02)
    mark(2,side*2.74,11,.16,primary,2.02)
    arrows(-8,side*1.75,1,primary,2)
    arrows(3.4,side*1.75,1,primary,2)
gap(0,-2,2.6,0,7)
ring(paint,accent,8,2.017,0,2)
mark(7.94,-3.5,.12,7,chalk,2.016)
for z in (-3.53,3.53):
    if z<0:
        for x,n in ((-14,2),(-8,6),(2,6)): fence(x,z,n,2)
    else:
        for x in (-14,2): fence(x,z,12 if x<0 else 6,2)
for x in (-12,14):
    for z in (-1.52,1.52):
        rod(env,chalk,(x,2,z),(x,3.74,z),.06)
    rod(env,chalk,(x,3.74,-1.52),(x,3.74,1.52),.06)
# Stair flight and crosscourt rail reach the near roof by its open north gate.
flight('bleacher',-23,-5.04,9,1.54,0,2)
run('terrace',[(-14,2),(-8,2),(-2,0)],-4.27,1.54)
bar('school_rail',[(-23,0),(-14,2),(-8,2)],-4.92)
# The top of the second goal court opens onto another full-height sideline.
run('gym_walk',[(-10,2),(-3.5,2)],11,6,'6db8ba',cross=True)
run('gym_west',[(1,0),(8,2)],-4.27,1.54,'6db8ba')
run('gym_east',[(14,2),(21,0)],-4.27,1.54,'6db8ba')
bar('balcony',[(-10,2),(-5.42,2)],8.14,cross=True)
run('annex',[(8,2),(14,2),(20,3.05),(22,3.05),(31,0)],-12.55,5.1,'fff7cc')
bar('press_box',[(8,2),(14,2),(20,3.05),(22,3.05),(31,0)],-14.87)
flight('annex_stairs',13.97,-10,9.07,1.52,0,3.05)
bar('short_return',[(14,0),(23,3.05)],-8.59)
for xx in (14.84,17.4,20):
    mark(xx,-14.5,.16,4.2,chalk,2+(min(xx,20)-14)*1.05/6+.04)
arrows(9,-12,1,primary,2)
arrows(30.2,-16.2,-1,primary)
arrows(-29,-4.31,1,primary)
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
for z in (-36,):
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
for d in (-1,):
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

# Street furniture splits the lunch line. The two pairs of benches lead to
# skateable end tables. Players can also slalom through the aisle.
for j,x in enumerate((-23,-12,-1,10)):
    for k,z in enumerate((13.77,17.51)):
        a=x+(.9 if k else .38)
        key='bench_'+str(j)+'_'+str(k)
        block(key,'684535',a,z,5.25,.285,.45,'wood')
        box(env,'c88b45',a-.05,.267,z-.05,5.35,.067,.55)
        line('ledge_'+key,(a,.334,z),(a+5.25,.334,z),'wood')
        for dx in (.34,4.75): box(iron,primary,a+dx,.022,z-.07,.15,.24,.59)
    for dx in (.54,5.9):
        box(iron,primary,x+dx,.04,14.97,.23,.39,1.78)
run('lunch_entry',[(-26,0),(-23,.54)],15.84,1.68)
run('lunch_exit',[(17,.54),(20,0)],15.84,1.68)
transition('library',-31,-12,7,2.2,-1)
transition('assembly',30.14,15.3,5.65,2.05,1,.55)
spawn('annex',21,-12.4,3.05,pi*.92)
spawn('press',10,-12.2,2)
spawn('lunch',-30,15.84)
spawn('gym_gate',-11,0,2)
spawn('bus_loop',-27,-24)
spawn('bleachers',-31,-4.31)
for x,z,d in ((-25,-12,-1),(22,15,1),(8,-24,1),(-2,-24,1)):
    arrows(x,z,d,primary)
# A marked low loop connects the bus bays to the north set of handrails.
for x in range(-36,34,4):
    mark(x,-21,2,.12,accent)
    mark(x,-26,2,.12,accent)
    mark(x,-20.9,.17,.65,chalk)
for x in (32,39):
    mark(x,-19,.17,39,accent)
for z in (7,-6):
    for i in range(7): mark(32+i,z,.56,1.4,chalk)
run('bus_island',[(-5,0),(-1,.78),(4,.78),(7,0)],-24,3.8,'ceada5')
bar('yellow_curb',[(-5,0),(-1,.78),(4,.78),(7,0)],-25.72,h=.31)
for x in (-4,.5,5):
    arrows(x,-19.42,-1,primary)

from campus import school
school()
