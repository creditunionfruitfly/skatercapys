"""A theatrical atrium, performance stage, velvet line and enormous green baize pad."""
from kit import *
from terraces import run,flight,bar,arrows
sys.path.extend(str(Path('art/stages/'+d).resolve()) for d in ('neon-lounge','morro'))
import lounge

main('975075','marble')
tags['col_floor']['pumpHills']=True
pickups([(-24,0),(18,0),(9,6),(25,14,.12),(16,24),(-9,15,.12),(-19,-15),(-9,-23)],(34,-23))
bowl(-4,-13,10,2.7,7)
streets(6,9,-13)
# Behind the deep gold jackpot rim are three novelty citrus reels.
lounge.jackpot()
gap(0,-12.7,12.71,0,1.8)
import parlor
parlor.machine()
for j in range(52):
    disc(env,gold,-12.74+j*.5,.07,-1.12,.24,uniform(.06,.31),n=8)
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
for g in ('col_felt',env):
    for a,b in ((10,9.44),(18,18.56)):
        pts=[(-37,.12,a),(-37,0,b),(37,0,b),(37,.12,a)]
        face(g,'04584b',*(pts if b>a else pts[::-1]))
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
for x in (-25,23): lounge.dais(x)

mural(-15.71,-13,10,2.7)
lounge.resort()

parlor.cast()
parlor.decor()

# Gold inlay brackets the whole jackpot rail. Leave a broad apron for the
# landing and keep both bypasses free of switches, pickups and new rails.
lounge.markers()
# Velvet ropes around two separate felt islands. Each line doubles back
# toward a different aisle, with open ends to roll into or out of a grind.
def cord(name,points):
    pts=[]
    for a,b in zip(points,points[1:]):
        for j in range(4):
            t=j/4
            pts.append((a[0]*(1-t)+b[0]*t,.55-.51*t*(1-t),a[1]*(1-t)+b[1]*t))
    pts.append((points[-1][0],.55,points[-1][1]))
    path(name,pts,'f43788')
    for x,z in points:
        disc(iron,gold,x,0,z,.066,.55)
        disc(iron,gold,x,0,z,.19,.086)
        oval(iron,gold,(x,.55,z),(.089,.089,.089),6,4)
for k,x in enumerate((-13,13)):
    line_points=[(-5,18.87),(0,18.87),(4,18.87),(5.3,19.32),(5.96,20.26),(5.75,21.4),
                 (4.5,22.16),(.23,22.16),(-3.71,22.16)]
    cord('queue_'+str(k),[(x+u*(1 if k else -1),z) for u,z in line_points])
    run('felt_island_'+str(k),[(x-4.15,0),(x-2,.58),(x+2,.58),(x+4.15,0)],20.47,2.07,'046556','wood')
    line('ledge_felt_'+str(k),(x-2,.58,19.44),(x+2,.58,19.44),'wood')
    ring(paint,gold,x,.609,20.47,.78,.14)
# The eastern stage is aligned with the spa descent so a fast roll-out
# can use its full length without meeting the broad side of a box.
for i,(x,z) in enumerate(((-21,27.43),(35.32,5.53))):
    s,t=(z,x) if i else (x,z)
    pts=[(s-4.36,0),(s-1.54,.82),(s+1.54,.82),(s+4.36,0)]
    run('stage_'+str(i),pts,t,3.21,'0cb98e','wood',cross=bool(i))
    bar('encore_'+str(i),pts,t-1.39,pink,bool(i),h=.28)
    for dt in (-1.29,1.25):
        if i: mark(x+dt,z-1.54,.12,3.08,gold,.83)
        else: mark(x-1.54,z+dt,3.08,.12,gold,.83)
    ring(paint,accent,x,.839,z,1,.17)
spawn('encore',35.32,.11,0,pi/2)
spawn('queue',-1,18.87)
spawn('dance',-27,24)
# Ascend by either velvet-lined stairs or the long bank on the right.
# The through route under the balcony still leads to the hidden yuzu.
h=3.82
west,east=14.21,35.32
for i,x in enumerate((west,east)):
    if i==0:
        flight('spa_steps',x-1.95,-19.51,16.7,3.9,h,0,cross=True)
    else:
        run('spa_bank',[(-19.51,h),(-2.81,0)],x,5.8,'eda8db','marble',cross=True)
    bar('baluster_'+str(i),[(-23,h),(-19.51,h),(-2.81,0)],x+(-1.8 if not i else 2.72),gold,cross=True)
    arrows(-.88,x,-1,accent,cross=True)
    arrows(-20.89,x,1,pink,h,cross=True)
run('spa',[(12.26,h),(38.22,h)],-23.65,8.28,'ead3fd','marble',bridge=True)
for x in (12.45,19.9,29.5,37.64):
    for z in (-27.04,-19.84):
        if z>-20 and (x<15 or x>33): continue
        block('spa_columns',ink,x, z,.43,h-.24,.43)
        for y in (.21,1.67,3.18):
            disc(env,gold,x+.215,y,z+.215,.4,.13)
for z in (-27.77,-19.64):
    box(env,'862574',12.31,h-.59,z,25.9,.35,.18)
    box(env,pink,12.31,h-.37,z-.05,25.9,.132,.28)
    for j in range(18):
        box(env,gold,12.31+j*1.43,h-.56,z-.1,.68,.11,.32)
bar('balcony',[(13.1,h),(37.29,h)],-27.54,pink,h=.36)
line('ledge_spa',(17,h,-19.52),(31.33,h,-19.52),'marble')
# Mineral pool extends flush across the tiled upper deck. Grind around the
# polished brass lip or manual straight through the pool between planters.
sx,sz=24.88,-23.7
disc(env,'28b6b5',sx,h+.008,sz,3.13,.018,n=32)
for r,c in ((1.92,'6bdfdb'),(2.16,'a1fff3'),(3.17,ivory)):
    ring(paint,c,sx,h+.041,sz,r,.087 if r<3 else .24)
path('bath',[(sx+3.18*sin(tau*i/32),h+.135,sz-3.18*cos(tau*i/32)) for i in range(33)],gold)
for i in range(10):
    a=i*tau/10
    ring(paint,ivory,sx+1.54*cos(a),h+.055,sz+1.54*sin(a),.18+.08*sin(3*a),.052)
for x in (18.16,31.62):
    for z in (-26.81,-20.47):
        planter(x,h,z,1.02)
        oval(env,gold,(x,h+1.36,z),(.35,.32,.36))
arrows(16,-23.7,1,pink,h)
arrows(31,-23.7,1,pink,h)
spawn('stair_lobby',west,1.15,0,-pi/2)
spawn('bank_lobby',east,1.15,0,-pi/2)
spawn('vista',15.7,-24.9,h,.145)
spawn('balcony',east,-24.1,h,pi/2)
spawn('spring',15.4,-25.7,h)
arrows(19.31,-25.7,1,gold,h)
arrows(26.55,-25.42,1,ivory,h)
