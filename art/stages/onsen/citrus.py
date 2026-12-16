"""Citrus paper lanterns, mineral vents and the suspension of the peel deck."""
from crown import *

wax='fff698'
scarlet='f14227'
coral='ff7048'


def paper(x,y,z,r,tone=coral,frame=plum,g=env):
    # Turns of cane between stretched panels. A small knot hangs from the base.
    profile=[(-1.04,.54),(-.88,.74),(-.56,.96),(.51,.98),(.87,.72),(1,.51)]
    for j,((h,a),(k,b)) in enumerate(zip(profile,profile[1:])):
        def p(i,t,s):
            phi=i*tau/7
            return (x+r*s*cos(phi),y+t*r,z+r*s*sin(phi))
        for i in range(7):
            c=[frame,ember,tone,tone,frame][j]
            face(g,c,p(i,h,a),p(i,k,b),p(i+1,k,b),p(i+1,h,a),shade=1 if i%2 else .85)
    disc(g,frame,x,y-r*1.22,z,.45*r,.23*r,n=5)
    disc(g,peel,x,y-1.64*r,z,.24*r,.44*r,.06*r,5)
    disc(g,frame,x,y+r,z,.47*r,.21*r,n=5)


def garland(a,b,n,d=.65,r=.42,g=env):
    ax,ay,az=a
    bx,by,bz=b
    last=a
    for i in range(1,n+2):
        t=i/(n+1)
        x,y,z=ax+t*(bx-ax),ay+t*(by-ay)-d*sin(pi*t),az+t*(bz-az)
        rod(g,plum,last,(x,y,z),r*.074,4)
        if i<=n:
            paper(x,y-r*1.14,z,r,(wax,coral,peel)[i%3],g=g)
        last=(x,y,z)


def folio(x,y,z,a,size):
    # Tapered two-sided leaf folded on its pale vein.
    def p(i,j,k):
        dx=size*(i*cos(a)-k*sin(a))
        dz=size*(i*sin(a)+k*cos(a))
        return x+dx,y+size*j,z+dz
    for s,c in [(-1,'89e76d'),(1,'2ab662')]:
        point=[p(0,0,0),p(.27,.09,s*.205),p(.68,.06,s*.18),p(1,.014,0)]
        spine=p(.52,.23,0)
        for v,w in zip(point,point[1:]):
            face(env,c,v,spine,w)
    rod(env,mint,p(0,0,0),p(.52,.23,0),.016*size,6)
    rod(env,mint,p(.52,.23,0),p(1,.014,0),.016*size,6,.003*size)


def fruit(x,y,z,r):
    oval(env,'ffab10',(x,y,z),(r,r*.91,r),10,6)
    rod(env,'543032',(x,y+.82*r,z),(x,y+1.16*r,z),r*.09,5,r*.065)
    folio(x,y+1.04*r,z,uniform(0,tau),r*1.2)


def lantern_crown():
    # The enormous segmented fruit is suspended well clear of the inner rim.
    y=TOP+7.55
    def p(i,j,extra=0):
        t=tau*i/48
        f=pi*(j/16-.5)
        r=(6.86+.121*cos(t*12))*cos(f)+extra
        return r*cos(t),y+6.12*sin(f),r*sin(t)
    for i in range(48):
        for j in range(16):
            v=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)]
            if j==0: v.pop()
            if j==15: v.pop(1)
            light=sin(pi*j/16)
            col=(ember,orange,'ffa214',peel,wax)[round(4*light)]
            face(env,col,*v,shade=(.87 if i%4 in (1,2) else 1))
        if not i%4:
            for j in range(16):
                rod(env,'b53629',p(i,j,.01),p(i,j+1,.01),.076,4)
            for j in (3,8,13):
                a,b,c=p(i+2,j,.09)
                oval(env,cream,(a,b,c),(.135,.24,.135),6,3)
    for j in (3,13):
        for i in range(48): rod(env,'fc7612',p(i,j,.13),p(i+1,j,.13),.077,4)
    disc(env,plum,0,y-6.51,0,2.75,.81,3,16)
    disc(env,peel,0,y-6.67,0,2.55,.22,n=16)
    disc(env,scarlet,0,y+5.54,0,2.57,.52,n=16)
    rod(env,cedar,(0,y+6,0),(0,y+8,0),.5,8,.32)
    for i in range(4):
        folio(0,y+7.18,0,i*pi/2+.31,[9.4,6,10,4][i])
    # Golden underslung ribs are visible from the pool. The central oculus
    # is completely open below Y=24. The high bowl is well outside the ribs.
    for i in range(16):
        t=tau*i/16
        def r(w,h): return (cos(t)*w,TOP+h,sin(t)*w)
        rod(env,peel,r(2.4,.94),r(8.04,-.78),.12,6)
        rod(env,cedar,r(8.04,-.78),r(22,-.53),.22,6)
        if i%2: paper(*r(8.63,-2.12),1.19,wax)
    for rad,c in [(8,ember),(14.4,peel),(21.6,cedar)]:
        v=arc(0,0,rad,0,tau,TOP-.76,TOP-.76,32)
        for a,b in zip(v,v[1:]): rod(env,c,a,b,.26,6)
    # Rings of breeze marks across each straight.
    for d in (-1,1):
        for z in (-9,-6,6,9):
            arrows(z,19.74*d,d,night,TOP,True)
        for x in (-12,12): arrows(x,18.32*d,-d,night,TOP)
        for z in (-15,15):
            rod(env,redwood,(24*d,TOP-.37,z),(26.1*d,TOP-.37,z),.22,6)
            rod(env,redwood,(26*d,TOP-.37,z),(26*d,TOP+5.7,z),.16,6)
            rod(env,peel,(26*d,TOP+5.7,z),(26*d,TOP+6.92,z),.21,6,.038)
        garland((26*d,TOP+5.7,-15),(26*d,TOP+5.7,15),7,2,.82)
    for z,s in ((24.62,1),(-24.62,-1)):
        for x in (-3.25,3.25):
            rod(env,plum,(x,TOP-.26,z),(x,TOP+5,z),.15,7)
            paper(x,TOP+4.1,z,.69,wax)
        box(env,redwood,-4,TOP+4.88,z-.26,8,.35,.52)
        sign('COROA',0,TOP+5,z+.35*s,.235,'+z' if s>0 else '-z',night,wax)
        sign('FONTE',0,TOP+5,z-.35*s,.224,'-z' if s>0 else '+z',jade,cream)


def bath_marks():
    # Match launch and landing almost down the entire first straight.
    for z in (-2.42,2.42):
        for x in (-27,9):
            mark(x,z,17,.11,peel,.049)
            for i in range(6):
                mark(x+i*2.8,z+.21,.79,.091,cream,.054)
    for x in (-23,-16,-11):
        arrows(x,0,1,cream)
    for x in (-24,13):
        halo(x,0,0,1.69,ember)
    for x in (-19,-1,17):
        # Mineral crust, concentric bubbling rings and pairs of angled jets.
        for k in (0,1,2):
            ring(paint,(cream,peel,wax)[k],x,.122+k*.012,12,.62+k*.41,.107)
        for d in (-1,1):
            for i in range(-2,3):
                a=i*.45
                c=pick((plum,cedar,blue,'6d4060'))
                oval(env,c,(x+a,.1,12+d*(2.15-.19*abs(a))),(.28,.177,.3),6,3)
                if abs(i)!=1: continue
                z=12+d*1.85
                y=uniform(.25,.38)
                rod(env,mist,(x+a,.16,z),(x+a*1.6,y,z+.22*d),.105,6,.024)
                oval(env,cream,(x+a*1.78,y+.16,z+.26*d),(.05,.105,.05),6,3)
    # Fruit illustrations are flat on the water, clear of the riding body.
    for i in range(20):
        a=i*tau/20
        if abs(sin(a))<.55: continue
        x,z=4.64*cos(a),4.64*sin(a)
        disc(env,peel,x,.034,z,.261,.084,n=9)
        ring(paint,cream,x,.062,z,.421,.054)
        face(paint,mint,(x,.13,z),(x+.23,.13,z-.29),(x+.42,.13,z-.32),(x+.32,.13,z-.11))
