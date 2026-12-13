"""Spillway, two service walkways, outfall and the upstream migration."""
from kit import *

main('c1dce9',cut=(-2.5,5,-4,4))
tags['col_floor']['pumpHills']=True
pickups([(-23,0,2.8),(9,0),(14,8),(-14,-15)],(-37,21))
bowl(-14,-14,11,3.4,7,True)
streets(9,-27,2)
# An elevated headrace feeds a short high-velocity descent and outfall jump.
table('headrace',[(-33,0),(-23,2.8),(-18,2.8),(-5,0)],0,8,'d1f2ef',group=env)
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
