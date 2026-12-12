"""The open horizon, backwater skiffs, stands of palm and ipê, reeds and lily rafts."""
from yard import *
from details import timber,woven,tin,slat
from random import Random

rng = Random(3917)
pick,rand = rng.choice,rng.uniform
leaf = 'grove'
water = 'water_marsh'
greens = ('608638','406f34','7d9e39','537d2c','95b448','427a52')
buds = ('ff78a0','e35d84','e477bc','ff94ab')


def palm(x,z,h,sway):
    hx,hz = x+sway,z+rand(-1.2,1.2)
    rod(timber,'be9872',(x,-.65,z),(x+sway*.21,h*.51,z),.24,7,.188)
    rod(timber,'d1a87f',(x+sway*.21,h*.51,z),(hx,h,hz),.188,7,.136)
    for i in range(11):
        t = i*tau/11
        u = rand(2.2,3.6)
        drop = rand(-1.8,1.5)
        color = pick(greens)
        for j in range(4):
            def p(k,side):
                f=k*.25
                r = u*f
                l = sin((.04+.92*f)*pi)*side*.49
                return (hx+r*cos(t)-l*sin(t), h+2.9*f*(1-f)+drop*f-abs(l)*.9,hz+r*sin(t)+l*cos(t))
            for side in (-1,1):
                face(leaf,color,p(j,0),p(j+1,0),p(j+1,side),p(j,side),shade=1 if side>0 else .76)
                if j in (1,2):
                    a,b = p(j,side),p(j+1,side)
                    face(leaf,color,a,b,(a[0]+.86*cos(t),a[1]-.7,a[2]+.86*sin(t)),shade=.85)


def tree(x,z,h,flower=False):
    rod(leaf,'7b6449',(x,-1,z),(x+.18,h*.8,z),h*.061,6,h*.024)
    for i in range(6):
        a = tau*i/5
        u = h*.32 if i<5 else 0
        y = h*(rand(.6,.95) if i<5 else 1.12)
        p = (x+cos(a)*u,y,z+sin(a)*u)
        rod(leaf,'725342',(x,h*.28,z),p,h*.024,4,h*.017)
        oval(leaf,pick(buds if flower else greens),p,(h*.36,h*.24,h*.35),6,3)
        if flower:
            for j in range(3):
                pos = (p[0]+rand(-2,2),y+rand(-1.4,1.45),p[2]+rand(-2,2))
                oval(leaf,pick(buds),pos,(1.38,.9,1.31),4,2)


def reeds(x,z,h=1):
    for i in range(13):
        a,b = x+rand(-.51,.51),z+rand(-.51,.51)
        y = rand(.44,1.26)*h-.54
        t = rand(0,tau)
        p = a+.195*cos(t),y,b+.195*sin(t)
        face(leaf,pick(greens),(a-.06,-.62,b-.07),(a+.06,-.62,b+.07),p)
        if i%5==0:
            rod(leaf,'d09041',p,(p[0]+.035,y+.34,p[2]+.04),.039,4)


def lily(x,z,r,flower):
    def p(j):
        return (x+r*cos(j*.72),-.505,z+r*sin(j*.72))
    color=pick(('569a53','87bd4b','a0be4d'))
    for i in range(8):
        face(leaf,color,(x,-.482,z),p(i),p(i+1))
    if flower:
        for j in range(6):
            a = j*tau/6
            rod(leaf,'ffc8ca' if j%2 else 'fffce4',(x,-.49,z),(x+.14*cos(a),-.33,z+.14*sin(a)),.073,4,.005)
        oval(leaf,gold,(x,-.364,z),(.077,.06,.077),5,2)


def skiff(x,z,tone,sign=1):
    # Shallow plank-built canoe with raised ends, a thwart and a paddle.
    g='surface_boat_'+str(x)+'_'+str(z)
    origins[g]=(x,-.55,z)
    def rim(i,k,s):
        u = i*.25
        w = (.55-.19*k)*sin(pi*(u+1)/2)**.65
        return x+3.2*u,-.26+.36*u*u-.42*k,z+w*s+.54*u*sign
    for i in range(-4,4):
        for s in (-1,1):
            face(g,tone,rim(i,0,s),rim(i+1,0,s),rim(i+1,1,s),rim(i,1,s))
            rod(g,ivory,rim(i,0,s),rim(i+1,0,s),.043,5)
        face(g,'693f2c',rim(i,1,1),rim(i+1,1,1),rim(i+1,1,-1),rim(i,1,-1))
    for i in (-2,0,2):
        rod(g,'c88c52',rim(i,0,1),rim(i,0,-1),.12,4)
    rod(g,'613822',(x-.8,.04,z-.3),(x+1.4,-.33,z+.98),.038,6)
    rod(g,'d38748',(x+1.2,-.27,z+.85),(x+1.83,-.4,z+1.16),.12,4)


def hut(x,z,scale):
    w=scale
    for i in (-1,1):
        for j in (-1,1):
            rod(timber,'aa8263',(x+i*w,-1,z+j*w*.75),(x+i*w,4.35,z+j*w*.75),.172,6)
        face(tin,'f6d3ae',(x-w-.5,4.3,z+i*w),(x+w+.5,4.3,z+i*w),
             (x+w+.5,6.33,z),(x-w-.5,6.33,z),uv=[(0,0),(2*w,0),(2*w,w),(0,w)])
        face(woven,ivory,(x+i*w,4.3,z-w),(x+i*w,4.3,z+w),(x+i*w,6.3,z))
        for j in (-1,1):
            box(trim,dark,x-w*.5*j-.65,2.5,z+i*w*.75-.05,1.3,1.09,.1)
            box(trim,dark,x-w*i-.05,2.5,z-w*.42*j-.6,.1,1.09,1.2)
    box(slat,ivory,x-w,1.13,z-w*.75,w*2,3.17,w*1.5)
    box(timber,ivory,x-w-.8,1,z-w*.75-.75,w*2+1.6,.27,w*1.5+1.5)


def marsh():
    face(water,'398985',(-130,-.55,-130),(-130,-.55,130),(130,-.55,130),(130,-.55,-130))
    # A continuous low, broken tree line with gaps onto the reed beds.
    for i in range(105):
        a = i*tau/105
        x,z = rand(68,80)*cos(a),rand(55,66)*sin(a)
        oval(leaf,pick(('476953','347868','647d57','35594d')),(x,.5,z),(9,rand(4,12),9),6,3)
    for i in range(31):
        t=i*tau/31
        x,z = 57*cos(t),49*sin(t)
        h=rand(4.5,10.7)
        tree(x,z,h,i%5==0)
        oval(leaf,pick(greens),(x,-.7,z),(11,1.97,10),8,3)
        for j in range(2):
            oval(leaf,pick(greens),(x+rand(-4,4),.16,z+rand(-4,4)),(4.61,2.64,3.85),6,3)
    for x,z in ((44,-12),(47,17),(-47,-12),(-44,21),(30,-33),(22,38),(-25,38),(5,41)):
        tree(x,z,rand(6.8,9.6),True)
    for x,z in [(51,4),(-53,8),(24,47),(-13,-43),(-28,47),(39,-38)]:
        hut(x,z,rand(3.6,5.5))
    for i in range(26):
        a = i*tau/26
        x,z = 45*max(-1,min(1,cos(a)*1.38)), 37*max(-1,min(1,sin(a)*1.33))
        palm(x,z,rand(5,13),rand(-2.9,2.9))
        if i%3==1:
            palm(x+2.47,z+1.85,rand(4.5,7.5),-1.42)
    for x,z in ((-37,-32),(-22,-32),(37,35),(13,-33),(-3,36)):
        palm(x,z,rand(8,13),1.89)
    for x,z in [(-7,13),(11,13),(-34,36),(25,-33),(-17,38),(10,38)]:
        skiff(x,z,pick((gold,red,blue)),(-1)**x)
    for x,z in [(-22,11),(16,12),(4,14),(-12,15),(-2,11),(0,29.43),(0,22.65),(-20,15),
                (44,-12),(45,11),(-43,19),(-44,0),(-18,36),(23,36),(7,-32)]:
        for j in range(5):
            reeds(x+rand(-.64,.64),z+rand(-.6,.6))
        for j in range(10):
            lily(x+rand(-2.4,2.4),z+rand(-2.2,2.2),rand(.18,.45),j%7==0)
    for i in range(38):
        a=i*tau/38
        x,z=48*max(-1,min(1,cos(a)*1.4)),41*max(-1,min(1,sin(a)*1.4))
        for j in range(3):
            reeds(x+rand(-2,2),z+rand(-2,2),1.9)
        oval(leaf,pick(greens),(x,-.6,z),(2.66,.95,2.81),6,3)
    # Vertex-painted hemisphere fallback, replaced with the procedural sky at runtime.
    for i in range(24):
        colors = ('ffeac5','d4eddc','a6e1e2','86d9e9','65c3e5','47accf','3093c5','267cb3')
        for j,c in enumerate(colors):
            def p(a,k):
                t = a*tau/24
                v = (k-1)*pi/14
                return (106*cos(v)*cos(t),106*sin(v),106*cos(v)*sin(t))
            face('sky_cerrado',c,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1))
