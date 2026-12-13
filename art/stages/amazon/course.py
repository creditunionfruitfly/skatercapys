"""Canopy field station, spring leaves and an eighteen metre river crossing."""
from kit import *

main('fed9bc','wood','deck',cut=(-9,9,-5,12))
pickups([(-21,0),(21,0),(-14,8),(16,8),(-8,16),(-2,24),(10,-14),(27,-21)],(35,-26))
bowl(9,-13,11,2.9,6)
streets(-8,-25,13)
sea(-.9,'236965')
# The actual void measures exactly 18 metres. The launch starts slightly inland.
launch('pit',-9.74,0,14,14,width=7)
gap(0,-8.97,9.05,0,9)
for x in (-9.16,9.04): mark(x,-5,.14,17,accent)
for i in range(14):
    x,z=uniform(-8.4,8.4),uniform(-4.5,3.35)
    oval(env,'d96345',(x,-.77,z),(.38,.16,.19))
    rod(env,orange,(x+.32,-.77,z),(x+.64,-.77,z),.043,5,.18)
    oval(env,ink,(x-.27,-.68,z+.11),(.055,.059,.05))
# Three nearly touching leaves on a quieter section of the same river.
spawn('lilies',-18,8)
block('pier',gold,-9,6.8,2.6,.24,2.4,'wood',env,-.24)
for i,x in enumerate((-6, -1, 4),1):
    for g in (env,'col_lily_'+str(i)): disc(g,'55a844',x,-.24,8,1.91,.24,n=16)
    volume('task_'+str(i),x,.43,8,[1.65,1,3.35],boost=[8.5 if i==3 else 7.,6.43,0.])
    ring(paint,'b7d95a',x,.037,8,1.81,.14)
    for j in range(6):
        a=tau*j/6
        rod(env,'91c440',(x,.028,8),(x+1.6*cos(a),.028,8+1.6*sin(a)),.032,5)
    oval(env,pink,(x,.11,9.42),(.31,.18,.19))
gap(1,-5.51,4.5,8,3.3)
# Branch bridge and vine grinds with a slight sag.
for z in (13,19):
    pts=[(x,.33+.22*(x/13)**2,z) for x in range(-13,14,2)]
    path('vine_'+str(z),pts,'9cc35c','wood')
    for x in range(-13,14,2): disc(iron,'87523c',x,0,z,.075,.4,n=5)
for x in range(-13,13):
    mark(x,13.25,.93,5.54,pick(('b77948','946945','da9854')))
gap(5,-5,2,16,5)
# A tunnel through the hollow trunk beside the treehouse.
for j in range(17):
    a,b=-.35+3.84*j/17,-.35+3.84*(j+1)/17
    def cross(x,t,r): return (x,.78+r*sin(t),-14+r*cos(t))
    for r,c in ((3.2,'76432d'),(2.8,'c68549')):
        face(env,c,cross(-29,a,r),cross(-29,b,r),cross(-17,b,r),cross(-17,a,r))
    for x in (-29,-17): face(env,'e2b575',cross(x,a,3.2),cross(x,b,3.2),cross(x,b,2.8),cross(x,a,2.8))
rail('log',-27,-14,9,.38)
ledge('research',12,-25,13,'6cae94',.51,'wood')
wall(-31,-29)
transition('treehouse',25,19,8,3.7,1)
# Open the cave mouth to reveal a giant rodent holding a stone-wheeled board.
g=pivot('gag_1',26,0,8,[1.65,4.8,6.5])
for i in range(8):
    oval(g,'465873',(26,1+i%2*2,5.75+1.5*(i//2)),(.81,1.59,1.22))
for z in (3.42,12.58): oval(env,'32485c',(29,1.75,z),(4.8,4.2,2.02))
oval(env,'53687b',(30,6.19,8),(6.16,2.04,6.71))
g='reveal_fossil'
oval(g,'ff9c29',(32,2.45,8),(1.69,3.26,3.42),12,7)
capy(g,29,0,8,2.86,'8f5736')
for i in range(14):
    a=tau*i/14
    rod(g,'9f6f41',(29+cos(a),2,8+sin(a)),(29+1.4*cos(a),1.12,8+1.4*sin(a)),.34,6,.05)
box(g,'7a5043',27.3,1,6,.69,.15,4)
for z in (6.36,9.64): rod(g,'939e9a',(27.16,.84,z),(28.12,.84,z),.32,9)
# Platforms, greenhouses and a multilayer canopy.
for side in (-1,1):
    for n in range(20):
        x,z=-54+n*5.6,side*uniform(34,53)
        h=uniform(9,24)
        rod(terrain,'65442e',(x,-10,z),(x,h,z),1.76,8,.63)
        for j in range(3):
            oval(terrain,pick(('377851','357441','55a354','60a945')),(x+uniform(-5,5),h+uniform(-2,2),z+uniform(-3,3)),(7,5,6),7,4)
        if n%5==1:
            disc(terrain,'bc764b',x,h/2,z,6,.66,n=12)
            disc(terrain,'539b83',x,h/2+.6,z,4.7,3,n=12)
            disc(terrain,accent,x,h/2+3.6,z,5.4,1.38,.33,12)
            for j in range(8):
                a=tau*j/8
                rod(terrain,chalk,(x+4.76*cos(a),h/2,z+4.76*sin(a)),(x+4.76*cos(a),h/2+3.7,z+4.76*sin(a)),.11)
    for z in range(-28,30,5):
        palm(44*side,z,uniform(7,15))

mural(-1.91,-13,11,2.9)
# Field station portal on both banks and windblown survey streamers.
for x in (-12,12):
    for z in (-4,4):
        rod(env,'704d3c',(x,0,z),(x,10,z),.45,7,.29)
        for j in range(7):
            disc(env,'c1a572',x,.28*j,z,.51,.1,n=7)
        for j in range(7):
            t=j*tau/7
            rod(plants,pick((leaf,'5ba443','218561')),(x,9,z),(x+2*cos(t),10.5+sin(j),z+2*sin(t)),.44,6,.04)
    for y in (8.3,9.24): rod(env,'8c5b37',(x,y,-4),(x,y,4),.14)
    for j in range(9):
        z=-4+j*.92
        face(env,pick((gold,leaf,orange)),(x,8.3,z),(x,8.3,z+.84),(x,7.36,z+.42))
for d in (-1,1):
    for x in range(-37,39,4):
        for j in range(4):
            a=tau*j/4
            rod(plants,pick((teal,leaf,'97c25f')),(x,-.2,30*d),(x+1.16*cos(a),1.4+.51*sin(j),30*d+1.16*sin(a)),.44,5,.033)
    for x in (-26,21):
        for j in range(6):
            a=1.5*j
            oval(terrain,'226e46',(x+4*cos(a),7+2*sin(j),34*d),(5,3,4))
for z in (-19,19):
    for i in range(5):
        oval(terrain,'1e634a',(44,8+i*2,z-6+3*i),(9,5,7))
