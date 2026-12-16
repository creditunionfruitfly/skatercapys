"""Gondola braid. Lower observation terraces and timed harbor crossing."""
from kit import *
from routes import raised, halo, arc

main('fff9db','wood','deck',cut=(-6,6,-7,12))
tags['col_floor']['pumpHills']=True
pickups([(-21,0),(14,0,2.7),(23,8),(-9,8),(-6,25),(12,19,5.4),(26,-20),(-5,-13)],(-35,21))
bowl(-6,-14,10,3.4,7)
streets(12,-21,5)
sea(-11,span=245)
# These domes are scenery. Leave six metres beyond the expanded terrace
# for the chase boom and its spring lag, even at the widest rock section.
for x,z,h,w in ((-67,20,12,19),(-26,-181,25,23),(113,-21,13,15),(34,53,9,16),(-37,58,23,23)):
    assert x+w <= -48 or x-w >= 88 or z-.84*w >= 36 or z+.84*w <= -156
    mountain(x,z,h,w,'6e797c',-17)
for x in (-22,22): mountain(x,0,-1.7,20,'676472',-23)
# Two granite peaks with a 3.2 m raised moving roof between them.
table('kicker',[(-21,0),(-8,4.08),(-6,4.08)],0,6.8,'ebdabb',group=oak)
table('catch',[ (6,3.2),(12,3.2),(26,0)],0,7,'dbcba3',group=oak)
launch('tower',-6.84,0,9.2,6.4,4.08)
slope(-21,-8,4.08,0,6.8)
halo(9,3.2,0,2.45)
for d in (-1,1):
    path('praia_'+str(d),[(-21,.39,3*d),(-8,4.47,3*d),(-6,4.47,3*d)],orange)
    path('alto_'+str(d),[(6,3.62,3.15*d),(12,3.62,3.15*d),(26,.42,3.15*d)],teal)
    for j in range(9):
        x=-18+j*1.2
        rod(env,ink,(x,0,3*d),(x,.33+4.08*(x+21)/13,3*d),.053)
    for j in range(6):
        x=6+3*j
        rod(env,ink,(x,0,3.15*d),(x,3.48-max(0,x-12)*3.2/14,3.15*d),.05)
    # Basalt ribs just below the lips silhouette both crests.
    for x in (-8,8):
        for k in range(5):
            oval(env,('8a8887','646973','797f83')[k%3],(x+.6*k-1.1,.23,(3.13+.11*k)*d),(.94,1.46+.23*k,.61),7,4)
spawn('lookout',10,0,3.2,pi)
gap(0,-6,.01,0,13,end_width=5)
g=pivot('moving_gondola',0,0,0,[5,.25,3],travel=[0.,0.,6.],period=800,phase=-330,material='metal')
box(g,'ef5422',-2.5,-.25,-1.5,5,.25,3)
box(g,'134466',-2.34,-2.32,-1.4,4.68,2.07,2.8)
box(g,orange,-2.37,-3.1,-1.44,4.74,1.2,2.88)
for x in (-2.36,-.87,.87,2.25): box(g,chalk,x,-2,-1.46,.11,1.83,2.92)
for z in (-1.36,1.26):
    box(g,accent,-2.46,.01,z,4.92,.034,.1)
    for x in (-2.32,2.32): disc(g,chalk,x,-.18,z,.115,.3)
# Offset the moving node after making its mesh in cabin-local coordinates.
nodes_gondola = groups[g]
groups[g]=[([(x,h+3.2,z) for x,h,z in points],color,shade,uv) for points,color,shade,uv in nodes_gondola]
origins[g]=(0,3.2,0)
for j in range(4):
    mark(7.24+j*.7,-.37,.36,.74,accent,3.233)
# At the south edge a low approach cable connects both observation towers.
spawn('cable',-30,8)
pts=[(x,.37+.19*(x/20)**2,8) for x in range(-20,21,2)]
path('cable',pts,'242d41','cable',.07)
gap(1,-19.6,19.6,8,2)
for x in (-20,20):
    for z in (5.1,13.55):
        rod(env,primary,(x,0,z),(x,5,z),.137)
        box(env,accent,x-.24,4.44,z-.24,.48,.56,.48)
    box(env,primary,x-.22,4.3,5.03,.44,.35,8.59)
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
spawn('glass',2,16)
spawn('cloud',-4,24)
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
    for x in (-47,88): palm(x,z,uniform(4.7,8.2),-1)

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
    box(terrain,'7aabb1',x,-1,30.3,8.86,2.1,.13)
    rod(terrain,ivory,(x,1.11,30.3),(x+9,1.11,30.3),.074)
    for j in range(3): rod(terrain,'367789',(x+3*j,-.3,30.3),(x+3*j,1.18,30.3),.065)
for i in range(15):
    z=uniform(31,47)
    x=uniform(-60,60)
    oval(terrain,chalk,(x,-10.99,z),(2.4,.96,.83))
    rod(terrain,teal,(x,-11,z),(x,-5,z),.049)
    face(terrain,ivory,(x,-10,z),(x,-5,z),(x+2.19,-10,z))

# The low pedestrian causeway is separate from the challenge cable.
block('causeway','b2dece',-6,10,12,.26,2,'wood',oak,-.26)
for j in range(24):
    mark(-6+j*.5,10,.022,2,ink)
for x in (-9,9): halo(x,0,11,.98)
path('causeway', [(-9,.29,11.91),(-4,.42,11.91),(4,.42,11.91),(9,.29,11.91)],orange)
for x in range(-8,9,2):
    disc(iron,teal,x,-.11,11.91,.051,.47,n=6)
for x in (-6,6):
    for z in (-6.68,9.87):
        rod(env,teal,(x,-10.9,z),(x,.14,z),.27,8)
        disc(env,accent,x,.13,z,.37,.16,n=8)

# A third crossing above the lower promenades. Follow the suspended orange
# line out, the high catwalk back, or make the jump down to the glass rail.
ridge=[(-32,0,18.6),(-19,5.4,18.6),(-13,5.4,18.6),(-6,6.6,18.6),
       (5,6.6,18.6),(12,5.4,18.6),(19,5.4,18.6),(32,0,18.6)]
raised('skywalk',ridge,4.2,'f9e2ab',edge=teal,rail_side=1,stripe=True)
for x in (-18,-13,12,18):
    # Cantilever from the far side, clear of low glass-rail chase views.
    rod(env,primary,(x,0,20.3),(x,5.17,20.3),.14,7)
    disc(env,orange,x,4.53,20.3,.21,.41,n=7)
    rod(env,primary,(x,3.99,20.3),(x,5.03,17.66),.095,6)
for side in (-1,1):
    x=side*16
    halo(x,5.4,18.6,1.72)
    raised('platform_'+str(side),[(x-3*side,5.4,14.3),(x+5*side,5.4,14.3)],4.4,
           'e6f2e0',edge=orange)
    rod(env,ink,(x,0,13.25),(x,5.13,13.25),.13)
    for z in (12.52,16):
        rod(env,teal,(x,5.4,z),(x,9.6,z),.113)
        disc(env,accent,x,9.6,z,.21,.41)
    rod(env,primary,(x,9.4,12.4),(x,9.4,16.12),.11)
for z in (12.52,15.94):
    path('suspension_'+str(z).replace('.','_'),[(i,5.15+.66*(i/15)**2,z) for i in range(-15,16,2)],orange,'cable',.074)
    rod(iron,'304059',(-16,9.45,z),(16,9.45,z),.03)
    for x in (-15,15):
        rod(iron,ink,(x,5.41,z),(x,5.71,z),.06)
spawn('vista',-18,18.6,5.4,-.18)
# Pair a short switchback and an open return at the north lookout.
raised('mirante',[(9,0,-13),(15,2.15,-13),(25,2.15,-13),(30,0,-13)],4,
       'ebc793',base=-.04,rail_side=1,edge=orange)
raised('arco',arc(20,-15,4,pi,2*pi,2.15,2.15,16),2.8,'a2d2d9',edge=chalk,rail_side=-1)
spawn('arc',20,-13,2.15,pi)
for x in (-30,-26):
    ledge('picnic_'+str(abs(x)),x,-12,2.95,teal,.35,'wood',.82)
    for d in (-1,1): disc(env,ivory,x+1.4+d,0,-11.6,.16,.6)
transition('granite',-31,-14,6,2.34,-1)

sys.path.insert(0,str(Path(__file__).parent))
from peaks import build_peaks
build_peaks()
from cableworks import build_cableworks
build_cableworks()
