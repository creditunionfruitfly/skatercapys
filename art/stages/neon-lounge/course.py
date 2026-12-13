"""A theatrical atrium, performance stage, velvet line and enormous green baize pad."""
from kit import *

main('785486','marble')
pickups([(-24,0),(18,0),(9,6),(25,14,.12),(16,24),(-9,15,.12),(-19,-15),(-9,-23)],(34,-23))
bowl(-4,-13,10,2.7,7)
streets(6,9,-13)
# Behind the deep gold jackpot rim are three novelty citrus reels.
rail('jackpot',-13,0,26,.48,gold)
gap(0,-12.7,12.71,0,1.8)
block('machine','612858',-7,-6,14,6,4)
box(env,ink,-6.55,1,-2.08,13.09,4.78,.28)
for x in (-4.2,0,4.2):
    box(env,chalk,x-1.89,1.24,-1.8,3.78,4.24,.12)
    oval(env,gold,(x,3.1,-1.6),(1.53,1.36,.32),12,6)
    oval(env,leaf,(x+.51,4.55,-1.54),(.68,.28,.28))
for x in (-6.94,6.94):
    rod(env,gold,(x,0,-1.76),(x,6,-1.76),.24)
    for j in range(10): oval(env,chalk,(x,.3+j*.57,-1.53),(.107,.107,.107),6,3)
for y in (.76,6.12): rod(env,gold,(-7,y,-1.87),(7,y,-1.87),.22)
for j in range(52):
    disc(env,gold,-12.74+j*.5,0,-.64,.24,uniform(.06,.31),n=8)
# Continuous hand-grind along two sagging lengths of cotton velvet.
spawn('velvet',-29,6)
for i,x in enumerate((-21,-.5),1):
    pts=[(x+2.125*j,.37+.16*((j-4)/4)**2,6) for j in range(9)]
    path('rope_'+str(i),pts,'fb3060')
    for a,y,z in (pts[0],pts[-1]):
        disc(iron,gold,a,0,z,.073,.48)
        disc(iron,gold,a,0,z,.21,.089)
        oval(iron,gold,(a,.48,z),(.094,.094,.094))
gap(1,-20.5,16,6,2)
# Pad is just under the board's step-up tolerance, and the rectangle is long enough
# to take an entire ten-second manual straight down the middle without touching an end.
spawn('baize',-39,14)
block('felt','02735c',-37,10,74,.12,8,'wood')
volume('gag_1',0,.56,14,[74,1.22,8])
for z in (10,17.86): mark(-37,z,74,.14,gold,.13)
for x in range(-30,31,6): ring(paint,'77b79b',x,.137,14,2.89,.082)
gap(5,-16,14,14,8)
g=pivot('npc_marlowe',21,0,9.1)
capy(g,21,0,9.1,1.22,ink,ink)
for side in (-1,1):
    oval(g,pink,(20.57,.91,9.1+.113*side),(.04,.088,.125))
for i in range(4):
    oval('reveal_stack',gold,(20.1,.36+i*.24,9.21),(.17,.151,.177))
# Practice round, stylized roulette crown and roof baths.
ledge('bar',-32,-24,14,'5bc7e1',.48,'marble')
wall(13,-29)
for x in (-25,23):
    disc(env,gold,x,0,-13,5,.24,n=24)
    disc(env,ink,x,.24,-13,4.64,.28,n=24)
    disc('col_round_'+str(x),ink,x,0,-13,5,.52,n=24)
    for j in range(24):
        def p(k,r): return (x+r*cos(k*tau/24),.542,-13+r*sin(k*tau/24))
        face(env,red if j%2 else ink,p(j,2),p(j,4.51),p(j+1,4.51),p(j+1,2))
    ring(paint,gold,x,.554,-13,2,.14)
    line('ledge_wheel_'+str(x),(x-2,.54,-17.1),(x+2,.54,-17.1),'metal')
    disc(env,water,x,0,-32,5.2,.12)
    ring(paint,gold,x,.131,-32,5.2,.32)
# Glowing art-deco pilasters and suspended chandelier.
for side in (-1,1):
    for x in range(-42,43,7):
        z=34*side
        box(terrain,'291e53',x,-1,z,7,17,2)
        for i,c in enumerate((primary,accent,pink)):
            box(terrain,c,x+i*.31,0,z-.12,.12,14-i*1.34,2.24)
        for j in range(3):
            box(terrain,gold,x,4.1*j+2,z-.26,7,.17,2.52)
    for x in (-43,43):
        for z in range(-27,30,7):
            disc(terrain,'291e53',x,0,z,1.4,16,n=10)
            for j in range(4): disc(terrain,accent,x,j*4,z,1.48,.22,n=10)
for j in range(4):
    y=11+j*1.5
    r=4+j*2
    for i in range(36):
        def p(k,h): return (r*cos(k*tau/36),h,r*sin(k*tau/36))
        rod(terrain,gold,p(i,y),p(i+1,y),.119,6)
        rod(terrain,pink if j%2 else accent,p(i,y),p(i,y-1),.124,5,.024)

mural(-15.71,-13,10,2.7)
# Floating citrus chandelier and luminous bands at the atrium entrance.
for z in (-3,3):
    for j,c in enumerate((pink,gold,accent)):
        mark(-41,z+.163*j,82,.074,c)
    for x in range(-40,42,4): ring(paint,gold,x,.024,z,.46,.082)
for x in (-32,32):
    for z in (-9,21):
        disc(terrain,'37224a',x,0,z,.61,13,n=12)
        for j in range(9): disc(terrain,accent if j%2 else pink,x,1+j*1.5,z,.65,.082,n=12)
for i in range(16):
    t=tau*i/16
    x,z=8*cos(t),8*sin(t)
    y=7.5+sin(t*4)
    rod(terrain,gold,(x,y,z),(x,14,z),.035,5)
    oval(terrain,gold,(x,y,z),(.79,.72,.79),9,5)
    oval(terrain,leaf,(x+.34,y+.75,z),(.46,.15,.19))
for z in range(-30,31,6):
    box(terrain,'2d194b',44,-1,z,3,18,6)
    for y in range(2,15,4):
        box(terrain,ink,43.9,y,z+.4,.26,3,5.2)
        box(terrain,pink,43.72,y-.1,z+.36,.31,.21,5.28)
        for i in range(5): box(terrain,accent,43.63,y,z+.51+i,.19,1.19,.16)

# The end panels face the roll-in. Inlaid citrus emblems sit inside rounded neon trim.
for side in (-1,1):
    x=7.04*side
    for z in (-5.81,-2.19):
        rod(env,gold,(x,.22,z),(x,5.92,z),.089)
    for y in (.21,1.1,5.23,5.98):
        rod(env,accent if y in (.21,5.98) else pink,(x,y,-5.81),(x,y,-2.19),.082)
    for i in range(7):
        z=-5.39+i*.46
        for y in (.62,5.56):
            oval(env,chalk,(x,y,z),(.11,.11,.11),6,3)
    oval(env,orange,(x,2.92,-4),(.16,1.29,1.49),12,6)
    oval(env,gold,(x+.07*side,2.92,-4),(.17,1.17,1.34),12,6)
    oval(env,accent,(x,4.43,-4.54),(.19,.23,.56))
    oval(env,leaf,(x,4.48,-3.72),(.18,.24,.47))
    for y in (1.54,4.88):
        rod(env,primary,(x,y,-5.64),(x,y,-2.36),.04)
