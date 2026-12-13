"""Connected roof terraces above a colorful hillside."""
from kit import *

main('ecd7be','tile',cut=(-1.7,1.7,-3.5,3.5))
tags['col_floor']['pumpHills']=True
pickups([(-21,0,2.98),(10,0,2.5),(18,8),(-4,15,2)],(35,25))
bowl(8,-13,9,3.2,6)
streets(-2,3,-19)
palette=('ffb24f','e66346','70baac','fbdca5','69bfd7','df7881')
# Two flights of roofing divided by a genuine alley cut.
textures['corrugated']=('roof',3.1,3.1)
table('hill',[(-30,0),(-21,3),(-16,3),(-1.7,2.5)],0,7,'ffffff','metal','corrugated')
table('terrace',[(1.7,2.5),(12,2.5),(25,0)],0,7,'fad9a4',group=env)
gap(0,-1.8,1.87,0,6)
for x in (-1.75,1.72):
    mark(x-.08,-3.4,.17,6.8,accent,2.52)
stairs('alley',-25,-6,9,2.36,.333)
for i in range(9):
    box(env,pick(palette),-1.69,-.54-i*.43,-3.5+i*.69,3.38,.38,.68)
spawn('wires',-27,8)
for i,x in enumerate((-20,1),1):
    pts=[(x+2.2*j,.338+.15*((j-4)/4)**2,8) for j in range(9)]
    path('wire_'+str(i),pts,'272344','cable',.051)
    for a,y,z in (pts[0],pts[-1]): disc(iron,orange,a,0,z,.091,y-.06,n=6)
    g=pivot('npc_kite_'+str(i),x+9,1.3,8,[.94,1.24,1.2],travel=[0.,.28,3.25],period=238,phase=i*45)
    for j in (-1,1):
        face(g,pink if j==1 else accent,(x+9,2.08,8),(x+9.13,1.45,8+.63*j),(x+9,.72,8))
    for j in range(6):
        rod(g,chalk,(x+9+j*.36,.72+.16*sin(j),8),(x+9+(j+1)*.36,.72+.16*sin(j+1),8),.031,5)
gap(1,-19.4,-3,8,2)
table('pool',[(-20,0),(-11,2),(0,2)],15,6,'ffc3a2',group=env)
spawn('party',-10,15,2)
gap(5,-.25,3.2,15,5)
volume('gag_1',4,.75,15,[4,2.5,5])
disc(env,'064ba3',4,-.12,15,2.75,.15)
disc(env,water,4,.03,15,2.56,.024)
ring(env,'488ded',4,.065,15,2.64,.17)
for i in range(4):
    a=tau*(i+.5)/4
    capy(env,4+2.26*cos(a),-.53,15+2.26*sin(a),1,None,gold)
wall(15,28)
rail('roofs',-31,-23,13)
ledge('brick',-25,-12,11,'d26c4f')
# Wash lines between two water towers. Shelves, plants and balconies face the course.
def tank(x,y,z,s=1):
    disc(env,'155497',x,y,z,s,s*1.2,s*1.16,12)
    disc(env,'2e98e4',x,y+1.2*s,z,s*1.22,s*.26,s*.73,12)
    for j in range(2): disc(env,'2072c5',x,y+s*(.31+j*.52),z,s*(1.08+j*.07),.055,n=12)
for x in (-31,27):
    for z in (14,-15):
        block('tank_'+str(x)+'_'+str(z),pick(palette),x-2,z-2,4,1.4,4)
        tank(x,1.4,z,1.7)
        palm(x+1,z+1,4.5)
for z in (-32,32):
    for i,x in enumerate(range(-48,49,6)):
        h=uniform(3,10) if z<0 else uniform(.6,4)
        box(terrain,pick(palette),x,-18,z-2,5.7,h+18,5)
        box(terrain,'d98450',x-.16,h,z-2.3,6,.18,5.6)
        for y in range(0,int(h)-1,3):
            for dx in (.36,3.44):
                box(terrain,teal,x+dx,y+.33,z-2.08,1.84,1.47,5.16)
                box(terrain,ivory,x+dx-.12,y+.25,z-2.21,2.09,.16,5.42)
        if i%2: tank(x+1,h+.14,z,1.05)
        if i%3==1:
            rod(env,ink,(x,h+2,z),(x+6,h+2,z),.024,5)
            for j in range(6): box(env,pick(palette),x+j,h+1.1,z,.72,.93,.04)
skyline(-3,False,palette)
sea(-16)
mountain(53,33,9,18)
mountain(-47,44,12,15)
