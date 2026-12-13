"""Spillway, two service walkways, outfall and the upstream migration."""
from kit import *

main('c1dce9',cut=(-2.5,5,-4,4))
tags['col_floor']['pumpHills']=True
pickups([(-23,0,2.8),(9,0),(14,8),(-14,-15)],(-37,21))
bowl(-14,-14,11,3.4,7,True)
streets(9,-27,2)
# An elevated headrace feeds a short high-velocity descent and outfall jump.
table('headrace',[(-33,0),(-23,2.8),(-18,2.8),(-5,0)],0,8,'d1f2ef',group=surface('precast','concrete',3.4))
launch('mist',-3.5,0,10,10.2,width=7.5)
gap(0,-2.48,5.35,0,8)
mark(5,-4,8,8,'6c959a')
for i in range(6): mark(5+i*1.4,-4,.15,8,accent)
for x in (-2.2,5.2):
    for z in (-3.8,3.8):
        for i in range(24):
            oval(env,pick((chalk,'aaeff4',water)),(x+uniform(-1,1),uniform(.2,5),z+uniform(-1,1)),(.13,.36,.15),5,3)
spawn('catwalk',-27,8)
for i,x in enumerate((-19,.6),1):
    mark(x,6.8,16,2.4,'6e888d')
    rail('catwalk_'+str(i),x,8,16)
    for j in range(17): mark(x+j,6.8,.055,2.4,chalk,.018)
gap(1,-18.35,16,8,2)
transition('overflow',25,0,9,3.6,1,2,True)
rail('dock',19,-16,12)
wall(-28,-29)
ledge('drain',-11,15,18,'789aad')
gap(5,-10.55,6.65,15,2)
# The main pipe crosses the return line overhead. Water appears behind it at the seam.
for z in (14,17):
    rod(env,'285768',(18,3.68,z),(42,3.68,z),1.22,14)
    for x in range(19,42,4): rod(env,'7fa3a7',(x,3.68,z),(x+.24,3.68,z),1.33,14)
for z in (14,17):
    rod(env,water,(18,3.68,z),(18,.05,z),1.06,12,1.49)
    disc(env,water,18,0,z,1.93,.027)
volume('gag_1',18,1,15.5,[5,3,7])
for i in range(4): capy(env,17.1,0,13.4+i*1.38,.94)
for i in range(3):
    z=13.67+1.65*i
    g=pivot('npc_fish_'+str(i+1),16.25,1.7,z,travel=[1.1,1.72,0.],period=115,phase=38*i)
    oval(g,orange,(16.25,1.7,z),(.17,.36,.135))
    rod(g,gold,(16.25,1.49,z),(16.25,1.17,z),.04,5,.17)
    oval(g,ink,(16.1,1.84,z),(.04,.04,.04))
for x in range(-56,57,8):
    box(terrain,'adbac1',x,-5,-40,8,33,5)
    box(terrain,'d5d0b8',x,-5,-36,2.1,34,4)
    box(terrain,'478698',x+2.1,-1,-35,5.9,23,1.3)
    for j in range(7):
        face(terrain,pick(('52c5d3','4cadce','4bc0c3')),(x+2+j*.84,21,-33.6),(x+2.85+j*.84,21,-33.6),
             (x+2.85+j*.84,-1,-30.3),(x+2+j*.84,-1,-30.3))
    box(terrain,accent,x,28,-36,8,1,1)
sea()
for x in range(-54,55,24): mountain(x,53,uniform(3,9),14)

mural(-26.41,-14,11,3.4)
slope(-33,-23,2.8,0,8)
# Inspection bridge, pipes and stripe-painted lifting gantries frame the speed chute.
for z in (-4.26,4.26):
    for y in (.72,1.28):
        rod(iron,gold,(-33,y,z),(-23,2.8+y,z),.061)
        rod(iron,gold,(-23,2.8+y,z),(-18,2.8+y,z),.061)
    for j in range(8):
        x=-33+j*2
        y=min(2.8,j*.56)
        rod(iron,ink,(x,0,z),(x,y+1.44,z),.085)
    for x in (-18,24):
        box(env,'527f90',x-.35,0,z-.44,.7,12,.88)
        for j in range(13): box(env,accent if j%2 else ink,x-.39,j*.28,z-.48,.78,.28,.96)
for x in (-18,24):
    for y in (9.7,11.23):
        box(env,accent,x-.57,y,-6.1,1.14,.44,12.2)
    for j in range(11):
        rod(env,orange,(x-.46,10,-6+j*1.06),(x-.46,11.32,-4.99+j*1.06),.083,5)
    box(env,ink,x-.6,9.18,-1.37,1.2,.69,2.74)
    for j in range(5):
        rod(env,'fffbd7',(x-.76,9.48,j*.52-1.05),(x-.55,9.48,j*.52-1.05),.16)
# Arched outlet portals surround recessed turbines on the far powerhouse facade.
box(terrain,'78919a',45,-8,-30,5,27,60)
for z in range(-24,25,12):
    rod(terrain,ink,(44.8,8,z),(45.3,8,z),5.1,18)
    hoop(terrain,'d0dadd',(44.66,8,z),(0,1,0),(0,0,1),5.56,.59,22)
    for j in range(14):
        def p(t,r): return (44.51,8+r*cos(t*tau/14),z+r*sin(t*tau/14))
        face(terrain,'779796',p(j,1.2),p(j+.6,1.2),p(j+1.3,4.6),p(j+.7,4.93))
    rod(terrain,gold,(44,8,z),(44.88,8,z),1.35,12)
    for i in range(2):
        box(terrain,ivory,44.5,14.7+i*1.72,z-5.8,.9,.31,11.6)
        box(terrain,ink,44.7,15+i*1.72,z-5.6,.6,1.2,11.2)
for x in range(-48,49,8):
    for y in (12,18,24):
        box(terrain,'4e6471',x,y,-32.16,8,.37,1.07)
        box(terrain,accent,x,y+1,-31.53,8,.12,.14)
        for dx in (0,2,4,6):
            rod(terrain,'c4d9e8',(x+dx,y,-31.41),(x+dx,y+1,-31.41),.056)
    for j in range(5):
        oval(terrain,'aeefee',(x+uniform(0,8),uniform(-.1,.9),-30.7),(1.31,uniform(.4,1.16),1.17))
for z in range(-29,28,8):
    for j in range(2): rod(env,'445867',(-41,0,z),(-41,5+j,z+.36*j),.15)
