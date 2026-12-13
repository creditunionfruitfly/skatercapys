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

mural(-3.21,-13,9,3.2)
slope(-30,-21,3,0,7)
# Brick piers and colored shirts on lines from terrace to terrace frame the ascent.
for x in (-20,-11):
    for d in (-1,1):
        z=d*4.54
        rod(env,'79442f',(x,0,z),(x,7.54,z),.11)
        for j in range(4):
            box(env,pick(palette),x-.47,1+j*.5,z-.45,.94,.48,.9)
    for j in range(15):
        def cord(k): return (x,7.48-.65*sin(pi*k/15),-4.54+9.08*k/15)
        rod(env,ink,cord(j),cord(j+1),.029,5)
        if j%2:
            u,y,z=cord(j)
            c=pick((pink,orange,teal,'ffc526','f7fff4'))
            box(env,c,x-.04,y-1.1,z-.43,.08,1.09,.86)
            box(env,c,x-.04,y-.98,z-.64,.08,.39,1.28)
            for side in (-.33,.33): box(env,ivory,x-.075,y-.13,z+side,.15,.24,.065)
# A water service terrace next to the stair landing. Every balcony is lived in.
for i,(x,z,h) in enumerate(((-21,-8.6,3.8),(-12,-10,5.48))):
    block('house_'+str(i),palette[i],x-2,z-2,4,h,4.2)
    box(env,'e6c7a0',x-2.2,h,z-2.3,4.4,.2,4.8)
    tank(x,h+.2,z,1.38)
    for dz in (-1.04,.98):
        box(env,'482d44',x-2.04,h-2.1,z+dz-.74,.087,1.6,1.48)
        box(env,'82ccc1',x-2.11,h-2.14,z+dz-.87,.17,.2,1.74)
        for j in (-.52,0,.52):
            box(env,ivory,x-2.1,h-2.1,z+dz+j,.06,1.61,.063)
        planter(x-2.22,h-1.97,z+dz,.61)
for x in (-13,14):
    for z in (-3.49,3.45):
        for j in range(4):
            box(env,pick(palette),x+.7*j,1,z-.074,.58,1.05,.148)
        rod(env,'ffe3b4',(x,2.23,z),(x+3,2.23,z),.087)
for x in range(-44,45,6):
    for d in (-1,1):
        z=d*29.59
        box(env,pick(palette),x,0,z-.15,1.34,2.13,.3)
        box(env,ivory,x+.13,1.06,z-.19,.26,.088,.38)
        planter(x+1.89,0,z,1.16)
        if x%4==0: palm(x+4,z,uniform(4,8))
for k in range(7):
    x=45+k*3
    for j in range(5):
        z=-21+k*1.5+j*6
        h=3+k*2.17+uniform(-1.4,1.4)
        box(terrain,pick(palette),x,-3,z,4,h+3,5.74)
        box(terrain,'b65c44',x-.21,h,z-.12,4.4,.22,6)
        for a in (1,3.5): box(terrain,teal,x-.052,h-2.1,z+a,.18,1.43,1.63)
        if j%2: tank(x+2,h+.21,z+1)
