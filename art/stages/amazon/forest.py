"""Botanical silhouettes around the stilt station. Conserve facets in distant crowns."""
from station import *

greens=('166254','21815d','30914c','429d44','68ae43','89b73f')
barks=('614435','775131','755239','704923')
shade='144f47'


def branch(c,x,y,z,u,v,w,r,b=0):
    rod(plants,c,(x,y,z),(u,v,w),r,5,b)


def crown(x,y,z,r,near=False,c=None):
    """Asymmetric scalloped crowns from overlapping light and shade groups."""
    ink=c or pick(greens[1:4])
    oval(terrain,shade,(x,y-r*.19,z),(r*.96,r*.31,r*.88),7,3)
    oval(terrain,ink,(x,y,z),(r,r*.39,r*.97),8,4)
    for i in range(5 if near else 3):
        a=i*2.4
        u=x+r*.52*cos(a)
        v=z+r*.5*sin(a)
        oval(terrain,pick(greens[2:]),(u,y+r*uniform(.07,.22),v),(r*.57,r*.33,r*.55),6,3)


def tree(x,z,r,t,near=False):
    bark=pick(barks)
    branch(bark,x,-5,z,x,t,z,r,r*.43)
    for i in range(4 if near else 2):
        a=tau*(i*.236+z*.18)
        dx,dz=cos(a),sin(a)
        k=r*uniform(1.4,2.5)
        u,v=x+dx*k,z+dz*k
        branch(bark,x,.68*t,z,u,t+.25*k,v,r*.54,r*.26)
        if near:
            b=x+dx*r*2.33
            d=z+dz*r*2.33
            branch(bark,x,2.6,z,b,-1,d,r*.59,r*.3)
            face(plants,bark,(x,3.6,z),(b,-1,d),(x,-1,z))
    crown(x,t,z,r*4.9,near)


def fan(x,y,z,r,a,c,split=False):
    """A folded blade with contrasting midrib and a distinct falling tip."""
    u,v=cos(a),sin(a)
    def p(d,h,s=0): return (x+r*(u*d-v*s),y+r*h,z+r*(v*d+u*s))
    tip=uniform(-.38,-.08)
    for s in (-1,1):
        for t in (0,1):
            a,b=p(0,0),p(.53,.23)
            q=p(.53,.12,s*.132)
            e=p(1,tip)
            if t: a,b=b,e
            face(plants,c,a,b,q,shade=.81 if s<0 else 1)
        if split:
            for i in range(4):
                k=i*.132
                a=p(.22+k,.094+k*.26)
                b=p(.36+k,.132+k*.17)
                d=p(.44+k,-.15-.17*k,s*(.195-.138*k))
                face(plants,c,a,b,d,shade=.78+.06*(i%3))
    if split:
        face(plants,accent,p(0,0),p(.54,.241),p(.56,.221,.023))


def palm_tree(x,z,t,r=None,y=-1,near=True):
    dx=uniform(-.94,.94)
    r=r or t*.38
    branch('90643c',x,y-1,z,x+dx*.22,y+t*.56,z,t*.035,t*.023)
    branch('9c7941',x+dx*.22,y+t*.56,z,x+dx,y+t,z,t*.023,t*.018)
    for i in range(11):
        a=i*tau/11
        fan(x+dx,y+t,z,r*uniform(.72,1.22),a,pick(greens[1:]),near)
    if near:
        disc(plants,'dac865',x+dx,y+t-.46,z,.36,.53,.23,7)
        for j in range(4):
            a=tau*j/4
            oval(plants,'e2a248',(x+dx+.33*cos(a),y+t-.48,z+.33*sin(a)),(.19,.36,.19),5,3)


def rosette(x,y,z,r,flower=False):
    for j in range(8):
        a=j*2.4
        c=pick(greens[1:]) if j<5 or not flower else pick((rose,orange,gold))
        w=r*uniform(.82,1.15)
        u,v=cos(a)*w,sin(a)*w
        p=(x+u,y+w*(.29+j*.18),z+v)
        for d in (-1,1):
            face(plants,c,(x,y,z),(x+u*.45-v*.21*d,y+w*.67,z+v*.45+u*.21*d),p,
                 shade=.65 if d<0 else 1)


def backdrop():
    # Flooded perimeter. Keep roots clear of the live approaches and follow camera.
    for i in range(14):
        for z in (-51,137):
            x=-79+i*12
            tree(x,z+uniform(-7,7),uniform(1.85,2.6),uniform(13,29))
    for i in range(14):
        for x in (-75,81):
            tree(x+uniform(-6,6),-33+i*12,uniform(1.87,2.73),uniform(13,30))
    for i in range(12):
        x=-59+i*10
        for z in (-39,126):
            palm_tree(x,z,uniform(8,18))
            rosette(x+uniform(-3,3),-.94,z,3.2,True)
    for i in range(15):
        for x in (-55 if i<8 else -66,73):
            z=-30+i*10
            palm_tree(x,z,uniform(11,19))
    for x,z in [(-51,-18),(-52,5),(-53,29),(-67,72),(-68,105),(70,11),(72,80),
                (72,103),(-13,-41),(15,-42),(-6,126),(28,128)]:
        tree(x,z,1.64,uniform(9,17),True)
    for i in range(24):
        x=i*6-66
        for z in (-43,131):
            oval(terrain,pick(greens[:3]),(x,2.78,z),(6,5,5),5,3)
        z=i*6-24
        for u in (-68 if z>=42 else -52,76):
            oval(terrain,pick(greens[:3]),(u,2.3,z),(4,4,6),5,3)


def flooded():
    for d in (-1,1):
        for x,z in ((11,39),(7,49),(26,48),(43,37)):
            u=x*d
            palm_tree(u,z,uniform(13,20),4.36)
            for a in (0,1.5,3.7,5.5):
                rosette(u+1.78*cos(a),-.96,z+1.78*sin(a),1.52,True)
        for x,z in ((4,37),(15,50),(27,41),(6,46),(8,34),(16,44),(27,36)):
            u=x*d
            disc(plants,pick(greens[2:]),u,-.96,z,1.21,.13,n=9)
            for i in range(3):
                a=tau*i/3
                oval(plants,'f598ae',(u+.24*cos(a),-.74,z+.24*sin(a)),(.23,.17,.23),5,3)
    # Crowns rise high above the traversable branch crossing.
    for z in (54.8,65.2): crown(0,19.8,z,7.8,True)
    for x,z in ((-13,48),(13,47),(-44,5),(66,42)):
        tree(x,z,1.28,21,True)
    # A ribbon of flood debris and leaf rafts underneath the decking.
    for i in range(144):
        x=uniform(-62,68)
        z=uniform(29,125)
        mark(x,z,uniform(.43,4),uniform(.07,.18),pick(('3a907d','51ac99','55bed0')),-.868)
    for i in range(16):
        for d in (-1,1):
            x=-38+i*5
            z=-33.2 if d<0 else 121
            rosette(x,-1,z,uniform(1.23,2.68),i%2==0)
    for z in range(-14,35,6): palm_tree(-46.8,z,10.8,3.7)
