"""White concrete, twin spires, a dome-to-saucer drop and reflecting pools."""
from kit import *

main('fffef4','marble')
tags['col_floor']['pumpHills']=True
pickups([(-22,0,1.5),(-1,0,3),(7,0),(12,8),(-17,14),(-2,24),(10,-14),(27,-24)],(36,21))
bowl(10,-13,10,2.48,5.5)
streets(-9,-26,8)
# A flattened apex and an open mouth in the inverted shell.
profile=[(-29,0),(-22,1.5),(-16,2.55),(-11,3),(0,3)]
table('dome',profile,0,8,'fffef5','marble',surface('precast','concrete',3.4))
for z in (-4,4):
    oval(env,chalk,(-10,-1.72,z),(10.25,4.76,2),14,8)
transition('saucer',9,0,8,2.5,1)
for d in (-1,1):
    for i in range(10):
        a,b=i*pi/20,(i+1)*pi/20
        def p(angle,k):
            return (10+6*cos(angle)*k,2.56*k-1.1*(1-k),d*4.2*sin(angle)*k)
        face(env,chalk,p(a,.36),p(a,1),p(b,1),p(b,.36))
gap(0,-.14,4,0,7.7,end_width=4)
ring(paint,'9adbd5',4,.022,0,3.14,.23)
spawn('manual',-31,8)
volume('task_1',-18,.66,8,[22,1.5,4])
for z in (6.14,9.86): mark(-29,z,24,.118,accent)
for x in range(-27,-4,5): chevrons(x,8,primary,count=2)
ledge('marble',-3,8,27,'d2e7f4',.43,'marble',1.62)
gap(1,-22,17,8,3)
# Four sequential grindable edges. The water is a shallow basin beyond the rail.
spawn('pools',-37,14)
for i,x in enumerate((-28,-12.5,3,18.5),1):
    rail('pool_'+str(i),x,14,12,.41,teal)
    mark(x,14.5,12,4,'53b8c9')
    for j in range(16):
        mark(x+uniform(0,10.2),uniform(14.6,18.2),uniform(.4,1.8),.074,'abe4e4',.019)
    for z in (14.43,18.42): mark(x,z,12,.09,primary,.021)
gap(5,-27.6,30.14,14,2)
wall(-26,-29)
rail('gallery',11,-24,15)
# A folding podium conceals the sleepy clerk and their bright rubber stamp.
block('podium',teal,27,16.2,2,1.05,2)
g='reveal_clerk'
capy(g,28,.73,17.2,1.32,chalk)
rod(g,red,(27.37,1.21,17.2),(27.56,1.82,17.2),.14,5,.081)
box(g,ink,26.79,1.41,16.6,.56,.14,.45)
disc(g,red,27.07,1.55,16.84,.12,.32)
# Horizon composition. Two unequal white shells share the long civic plinth.
for x in (-5,1):
    box(terrain,'cbdfdf',x,-1,-45,4.38,30,4.84)
    for j in range(14):
        box(terrain,'5095ac',x+.28,j*2+.79,-40.14,3.82,1.14,.09)
    for d in (0,4.13): box(terrain,chalk,x+d,0,-40.06,.25,29,.31)
box(terrain,chalk,-44,0,-38,88,4,4)
oval(terrain,chalk,(-19,4,-36),(12,7.7,9),24,12)
disc(terrain,chalk,21,4,-38,5,6,14,32)
disc(terrain,'bcd0d2',21,10,-38,13.55,.13,n=32)
# Repeating arches on the opposite colonnade.
for x in range(-42,42,6):
    box(terrain,'5a94aa',x,0,39,6,7,2)
    for d in (-1,1):
        rod(terrain,chalk,(x+3,0,34),(x+3+d,4,34),.14,7,.48)
        rod(terrain,chalk,(x+3+d,4,34),(x+3+d*3,7,34),.48,7,.91)
    box(terrain,chalk,x,7,33,6,.76,8)
for x in (-43,44):
    for z in range(-27,28,6): palm(x,z,uniform(5,9))

mural(-.01,-13,10,2.48)
slope(-29,-22,1.5,0,8)
# Use a colonnade to interrupt the long marble sightline, with the two towers
# reflected in a thin band of blue glazing. The eastern side stays open.
for z in range(-33,34,6):
    box(terrain,'5796ac',47,0,z,5,14,6)
    for j in range(5):
        box(terrain,'abcdd8',46.92,0,z+1.22*j,.12,14,.096)
    for h in (4,8,12):
        box(terrain,ivory,46.5,h,z,.54,.23,6)
    rod(terrain,chalk,(43,0,z),(43,14,z),.26,9,.59)
box(terrain,chalk,42,14,-35,10,.72,74)
for x in range(-38,38,6):
    for z in (-30,30):
        box(terrain,'bbcabf',x,0,z,4,.42,1.2)
        for dx in (.5,1.5,2.5,3.5):
            oval(plants,leaf,(x+dx,.65,z+.61),(.66,.51,.56),7,4)
# Pavement seams and inset marble arrowheads converging on the bowl.
for i in range(-8,9):
    mark(i*5,-29,.031,58,'aebdc0')
    if abs(i)<6: mark(-41,i*5,82,.031,'b9c3c3')
for i in range(15):
    x=-39+i*.51
    for z in (-2.63,2.63):
        face(paint,accent,(x,.021,z-.34),(x,.021,z+.34),(x+.39,.021,z))
