"""Measured skyline outside the riding shoulders. Cedar timber, blue basalt and cloud."""
from citrus import *
from math import atan2

indigo='222253'
aubergine='542645'
azure='326cd8'
spruce='06626d'
wine='7f2853'


def peaks():
    mark(-184,-183,368,366,'405899',-32)
    # Nested faceted mountain profile receding behind the wet ridges.
    for k in range(2):
        base=[]
        for i in range(88):
            a=tau*i/88
            r=uniform(92,105)+22*k
            h=uniform(0,22)+(i%2)*7+21*k
            base.append((r*cos(a),h,(r+13)*sin(a)))
        for i,(x,y,z) in enumerate(base):
            u,v,w=base[(i+1)%len(base)]
            c=pick((blue,'524c88','434376','4b4274')) if k else pick((night,indigo,'16416e','352965'))
            face(terrain,c,(x,y,z),(x,-32,z),(u,-32,w),(u,v,w))
            # Sunset on only the west edge.
            if u>x:
                face(terrain,'ae647a',(x*.999,y,z*.999),(x*.999,y-2,z*.999),
                     (u*.999,v-.23,w*.999),(u*.999,v,w*.999))
    for i in range(37):
        a=tau*i/37
        r=uniform(73,85)
        x,z=r*cos(a),(r+21)*sin(a)
        h=uniform(-4,15)
        w=uniform(3.5,9.5)
        c=pick((night,indigo,blue,'1e4268'))
        disc(terrain,c,x,-32,z,w*1.51,h+32,w,7)
        disc(terrain,spruce,x,h,z,w*1.08,.98,w*.8,7)
        if i%2:
            pine(x,h+.74,z,w*1.28)
        if i%5==0: spill(x,h,z,w*.89,h+23)
    for j in range(52):
        a=tau*j/52
        r=uniform(50,87)
        x,z=r*cos(a),(r+11)*sin(a)
        y=uniform(-16,-10)
        oval(terrain,pick(('c3cff2','a5aed9','687ac6','fac0ae')),(x,y,z),(14,uniform(4,8),11),7,4)


def pine(x,y,z,h,g=terrain):
    disc(g,redwood,x,y,z,h*.045,h*.89,h*.019,6)
    for j,c in enumerate(('063857',spruce,'008976','41c483')):
        disc(g,c,x,y+h*(.26+.15*j),z,h*(.28-.04*j),h*.31,.09,7)


def spill(x,y,z,r,h):
    # A cool ribbon down one face, separated into strands on the way down.
    a=pi+atan2(z,x)
    for j in range(5):
        c=(mist,jade,cream,'23afd5','428ab0')[j]
        def p(offset,f,t):
            u=r*(offset+f)
            v=r*(1.32+1.08*t)
            return (x+v*cos(a)+u*sin(a),y-h*t,z+v*sin(a)-u*cos(a))
        u=.17*(j-2)
        face(terrain,c,p(u,0,0),p(u,.178,0),p(u*1.37,.193,1),p(u*1.37,0,1))


def eaves(x,y,z,w,d,c,trim=gold,fire=False):
    # Four creases at the tips lift each corner above the edge of the hip.
    def p(i,r,h):
        a,b=((-1,-1),(0,-1),(1,-1),(1,0),(1,1),(0,1),(-1,1),(-1,0))[i%8]
        return (x+a*w*r,y+h+(r**4)*abs(a*b)*.925,z+b*d*r)
    for i in range(8):
        for f,h,j,k,t in ((1,-.39,1,0,trim),(1,0,.88,.23,c),(.88,.23,.54,1.32,c),(.54,1.32,.34,2.49,c)):
            face(terrain,t,p(i,f,h),p(i,j,k),p(i+1,j,k),p(i+1,f,h),
                 shade=.82 if i%4<2 else 1)
        if fire and not i%2:
            a,b,u=p(i,1,0)
            disc(terrain,trim,a,b,u,.19,1.57,.084,6)
    box(terrain,night,x-w*.35,y+2.48,z-d*.35,w*.7,.46,d*.7)


def inn(x,y,z,w,d,floors,painted=redwood,trim=peel):
    # Lantern windows set into staggered terraces, with deep overhangs.
    disc(terrain,indigo,x,-30,z,.88*max(w,d),30+y,.62*max(w,d),9)
    for i in range(floors):
        h=y+i*5.25
        a,b=w*.5,d*.5
        box(terrain,painted,x-a,h,z-b,w,5.15,d)
        for s in (-1,1):
            for cross,length,fixed in [(False,w,z+s*(b+.018)),(True,d,x+s*(a+.018))]:
                if (cross and x*s>40) or (not cross and z*s>40): continue
                n=round(length/3.13)
                def q(u,v,depth):
                    return (fixed+s*depth,h+v,z+u) if cross else (x+u,h+v,fixed+s*depth)
                def window(c,u,v,l,k,depth):
                    face(terrain,c,q(u,v,depth),q(u+l,v,depth),q(u+l,v+k,depth),q(u,v+k,depth))
                sw=length/n
                for j in range(n):
                    u=j*sw-length*.5
                    window(pick((peel,wax,wax,coral,plum)),u+.14,1.19,sw-.28,2.64,.025)
                    window(cedar,u+sw/2-.04,1.15,.08,2.69,.092)
                window(redwood,-length*.5,3.19,length,.132,.17)
                window(plum,-length*.5,1.8,length,.12,.18)
                rod(terrain,plum,q(-length*.5,.55,.65),q(length*.5,.55,.65),.15,5)
                rod(terrain,trim,q(-length*.5,1.69,.73),q(length*.5,1.69,.73),.081,5)
                for j in range(0,n+1,2):
                    u=j*sw-length*.5
                    rod(terrain,plum,q(u,.5,.72),q(u,1.71,.72),.107,4)
        box(terrain,night,x-a-1.64,h-.41,z-b-1.64,w+3.28,.55,d+3.28)
        eaves(x,h+4.76,z,a+2.07,b+2.07,indigo,trim,i==floors-1)
        w-=1.3
        d-=1.1


def district():
    peaks()
    for s in (-1,1):
        inn(76*s,-1.94,1,18,29,5,cedar)
        inn(79*s,3,-34,18,21,3,plum,coral)
        inn(51*s,8,77,17,18,3,redwood)
        inn(27*s,9,-99,31,18,3,redwood,coral)
        inn(24*s,5,99,24,20,3,plum)
        for z in (-58,-48,32,42):
            x=s*68
            disc(terrain,blue,x,-18,z,7,24,5,9)
            pine(x,5,z,uniform(7,17))
            pine(x+2,5,z+3,uniform(4,10))
    inn(0,10,96,22,17,6,cedar)
    sign('POUSADA',0,26.95,84.46,.36,'-z',night,wax)
    for d in (-1,1):
        # The double-height main facade rises into the pool's skyline.
        sign('YUZU',d*63.25,13,1,.56,'-x' if d>0 else '+x',scarlet,wax)
        for z in (-7,9):
            paper(d*63,13,z,1.53,wax,g=terrain)
            rod(terrain,plum,(d*63,14.68,z),(d*66.83,16,z),.128,6)
    # Steaming mineral pools beside the two elevated spurs.
    for x,z,y in ((0,-95,11),(-71,-75,9),(72,-74,13)):
        disc(terrain,night,x,-27,z,8.72,y+27,10,10)
        disc(terrain,'2493b1',x,y,z,9.3,.23,n=12)
        for k in range(10):
            t=k*tau/10
            oval(terrain,blue,(x+cos(t)*9.12,y+.26,z+sin(t)*9.12),(2.87,uniform(.6,2.4),2.62),6,3)
        for d in (-1,1): pine(x+6*d,y,z-6,7.34)
        for j in range(3):
            ring(terrain,mist,x,y+.31,z,7-j*1.73,.15)
        capy(terrain,x,y-1.51,z,6.56,stone=True)
        fruit(x-.7,y+7.12,z,1.44)
