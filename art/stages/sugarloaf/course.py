"""Two lookout decks, a timed gondola and a cable across open water."""
from kit import *

main('fff9db','wood','deck',cut=(-6,6,-7,12))
pickups([(-21,0),(14,0),(23,8),(-9,8),(-6,25),(12,19),(26,-20),(-5,-13)],(-35,21))
bowl(-6,-14,10,3.4,7)
streets(12,-21,5)
sea(-11)
for x,z,h,w in ((-49,20,12,19),(-26,-52,25,23),(47,-21,13,15),(34,53,9,16),(-37,58,23,23)):
    mountain(x,z,h,w,'6e797c',-17)
for x in (-22,22): mountain(x,0,-1.7,20,'676472',-23)
# Small natural launch lip on the west edge and a moving orange roof.
table('kicker',[(-14,0),(-8,.88),(-6,.88)],0,6,'d3ba8c',group=env)
launch('tower',-6.84,0,9.2,6.4,.88)
gap(0,-6,.01,0,13,end_width=5)
g=pivot('moving_gondola',0,0,0,[5,.25,3],travel=[0.,0.,6.],period=800,phase=-330,material='metal')
box(g,'ef5422',-2.5,-.25,-1.5,5,.25,3)
box(g,'134466',-2.34,-2.32,-1.4,4.68,2.07,2.8)
box(g,orange,-2.37,-3.1,-1.44,4.74,1.2,2.88)
for x in (-2.36,-.87,.87,2.25): box(g,chalk,x,-2,-1.46,.11,1.83,2.92)
for z in (-1.36,1.26):
    box(g,accent,-2.46,.01,z,4.92,.034,.1)
    for x in (-2.32,2.32): disc(g,chalk,x,-.18,z,.115,.3)
# At the south edge a low approach cable connects both observation towers.
spawn('cable',-26,8)
pts=[(x,.37+.19*(x/20)**2,8) for x in range(-20,21,2)]
path('cable',pts,'242d41','cable',.07)
gap(1,-19.6,19.6,8,2)
for x in (-20,20):
    for z in (6.45,9.55):
        rod(env,primary,(x,0,z),(x,5,z),.137)
        box(env,accent,x-.24,4.44,z-.24,.48,.56,.48)
    box(env,primary,x-.22,4.3,6.4,.44,.35,3.2)
    for z in (6.85,9.15): rod(env,ink,(-20,4.3,z),(20,4.3,z),.046)
    disc(iron,ink,x,0,8,.078,.48)
    chevrons(x-2.23,8,orange)
# Glazed lookout balustrades and a wallride on the station frontage.
wall(-24,-29)
ledge('station',-24,-24,15,'9cdbd0',.53,'metal')
for r,x in enumerate((-24,11)):
    rail('glass_'+str(r),x,16,15,.58)
    for i in range(5):
        box(env,'89cbd6',x+.08+3*i,0,16,2.84,.47,.047)
        disc(env,teal,x+3*i,0,16,.061,.54)
gap(5,11.2,25.72,16,2)
transition('east',30,-12,9,2.65,1)
g=pivot('gag_1',27,.87,25,[2.75,2.2,2.75])
disc(g,primary,27,0,25,.16,1.14)
disc(g,ink,27,0,25,.37,.11)
for x in (26.72,27.28):
    rod(g,accent,(x,1.22,24.64),(x,1.43,25.5),.215,9,.36)
    rod(g,ink,(x,1.43,25.5),(x,1.46,25.58),.25)
capy(env,25,0,26.7,1.14,teal,ivory)
# Original giant sculpture and crane on an isolated outcrop.
g='reveal_statue'
capy(g,34,9.07,53,5,stone=True)
rod(g,'979493',(34,13.1,47.83),(34,13.1,58.17),.52,8)
for z in (47.83,58.17): oval(g,'807a78',(34,13.1,z),(.64,.62,.73))
box(terrain,gold,40,4,51,.6,15,.6)
box(terrain,gold,32,18.54,51,10,.47,.63)
rod(terrain,ink,(34,18.5,51),(34,16.86,51),.041)
for z in range(-27,28,7):
    for x in (-43,43): palm(x,z,uniform(4.7,8.2),-1)

mural(-18.41,-14,10,3.4)
# Station roof over the cliff, with an open truss that frames the moving cabin.
for x in (-13,13):
    for z in (-4.5,4.5):
        rod(env,ink,(x,0,z),(x,9,z),.18,7)
        disc(env,orange,x,0,z,.31,1.38,n=10)
        for j in range(3):
            rod(env,ivory,(x,5.4+j*.68,z),(x,8.74,z*.48),.082,6)
    box(env,teal,x-2.5,8.92,-5.4,5,.54,10.8)
    for j in range(9):
        box(env,ivory,x-2.4+j*.55,9.45,-5.4,.29,.05,10.8)
for x in (-17,18):
    for z in (-3,3):
        for k in range(5): mark(x-k*.45,z-.59,.105,1.18,orange)
for x in range(-36,36,9):
    planter(x,0,-29,1.31)
    for side in (-1,1):
        box(terrain,'7aabb1',x,-1,side*30.3,8.86,2.1,.13)
        rod(terrain,ivory,(x,1.11,side*30.3),(x+9,1.11,side*30.3),.074)
        for j in range(3): rod(terrain,'367789',(x+3*j,-.3,side*30.3),(x+3*j,1.18,side*30.3),.065)
for i in range(15):
    z=uniform(31,47)
    x=uniform(-60,60)
    oval(terrain,chalk,(x,-10.99,z),(2.4,.96,.83))
    rod(terrain,teal,(x,-11,z),(x,-5,z),.049)
    face(terrain,ivory,(x,-10,z),(x,-5,z),(x+2.19,-10,z))
