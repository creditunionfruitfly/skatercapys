"""Raised timber station decks. Local X points from upriver to downriver."""
from kit import *
from routes import raised, halo
from terraces import bar, arrows
from loop_ribbon import ribbon
from morro_kit import sign

h=4.8
warm,amber,lagoon,mint,sky='ffc88b','eb5622','096066','62dbbe','38d4fa'
night,gum,cream,peach,rose='173645','854e37','fff3ca','ffe2a5','f94476'
station='col_floor'


def slab(x,z,w,d,y=h,c=peach):
    for g in (oak,station):
        box(g,c,x,y-.29,z,w,.29,d)


def stripe(x,y,z,dx,dz,col,y2=None,breadth=.15):
    n=sqrt(dx*dx+dz*dz)
    u,v=dz*breadth/n/2,-dx*breadth/n/2
    t=y if y2 is None else y2
    face(paint,col,(x+u,y,z+v),(x-u,y,z-v),(x+dx-u,t,z+dz-v),(x+dx+u,t,z+dz+v))


def crossing():
    """Level tree lane and a separate stripe for uninterrupted through traffic."""
    for z,d,c in [(54,11,warm),(65,11,mint)]: slab(-42,z,84,d,h,c)
    for direction,sp in ((1,''),(-1,'_reverse')):
        spawn('grove'+sp,-31*direction,60,h,0 if direction>0 else pi)
        spawn('detour'+sp,-31*direction,70,h,0 if direction>0 else pi)
        for i in (14,22,29):
            arrows(-i*direction,70,direction,lagoon,h)
            arrows(-i*direction,60,direction,amber,h)
    for z,c in ((60,amber),(70,lagoon)):
        for side in (-1,1):
            e=z+3.34*side
            mark(-27,e-.15,54,.3,c,h+.018)
            mark(-27,e+.19*side-.038,54,.076,cream,h+.022)
            for x in range(-24,25,3):
                if z==60:
                    face(paint,cream,(x-.32,h+.039,e),(x,h+.039,e+.16),
                         (x+.32,h+.039,e),(x,h+.039,e-.16))
                    for d in (-1,1):
                        face(paint,c,(x+d*.075,h+.02,e-side*.19),(x+d*.72,h+.02,e-side*.19),
                             (x+d*.35,h+.02,e-side*.73))
                else: mark(x-.86,e-.46*side-.095,1.72,.19,cream,h+.031)
    for z in (54.8,65.2):
        for g in (env,station):
            disc(g,gum,0,h,z,.92,15,tip=.85,n=12)
        disc(env,gum,0,-4,z,1.36,h+4,.92,12)
        for y,r,c in ((0,1.04,night),(.14,1.02,amber),(.28,1,cream)):
            disc(iron,c,0,h+y,z,r,.13,n=12)
        halo(0,h,z,1.38)
    # Pairs of direction boards hang from the trunk collar without a gate.
    for x,normal in ((1.05,'+x'),(-1.05,'-x')):
        sign('TRILHA',x,8.59,54.8,.131,normal,night,warm)
        sign('DESVIO',x,8.59,65.2,.131,normal,lagoon,cream)


def wetlands():
    """Level lab traffic under the observation deck and two open climbing banks."""
    for d in (-1,1):
        x=34*d
        n='west' if d<0 else 'east'
        raised('grove_'+n,[(x,0,30),(x,h,54)],12,peach,edge=mint,stripe=True)
        bar('balsa_'+n,[(27,0),(30,0),(54,h),(57,h)],x+d*5.63,mint,True)
        for s in (-1,1):
            u=x+s*1.12
            for z in (27.8,35,40,47,53,55):
                if 30<z<54:
                    for direction in (-1,1):
                        k=.88*s
                        a=h*(z-30)/24+.03
                        stripe(u+direction*.7,a,z,-direction*.7,k,lagoon,a+k*.2,.24)
                else: arrows(z,u,s,lagoon,h if z>30 else 0,True)
        slab(20*d-4.5,30,9,36,0,'e0ac84')
        for u in (-4.23,4.23): mark(20*d+u,30,.16,36,sky,.017)
        for z in (32,41,54): arrows(z,20*d,1,sky,0,True)
        bar('roots_'+n,[(33,0),(48,0),(62,0)],23.8*d,sky,True)
    slab(-24.5,66,49,12,0,'d7b075')
    for x in (-11,0,11): arrows(x,72,1,lagoon)
    spawn('rootsway',-20,32,0,pi/2)


def hub():
    """Two neighbouring challenge lines, with a continuous high return between them."""
    for x in (-42,24): slab(x,76,18,40)
    slab(-24,94,48,7,h,mint)
    for z in (94.22,100.78):
        mark(-24,z-.12,48,.24,lagoon,h+.018)
    for x in range(-21,22,7):
        arrows(x,96.3,1,lagoon,h)
        arrows(x,98.7,-1,lagoon,h)
    spawn('sprint',-34,97.5,h)
    # Start the drop after 15 m of level travel. The camera has an open
    # view between the opposing decks and the green lane above the water.
    for kind,name,z,d,span,col in [('loop','pollinator',87,1,3,amber),('corkscrew','fern',109,-1,-6,lagoon)]:
        yaw=0 if d==1 else pi
        spawn(kind,-34*d,z,h,yaw)
        end=ribbon(name,kind,(0,h-2,z),yaw,radius=1.85,span=span,color='ffc933' if d>0 else mint,trim=col)
        center=88 if d>0 else 106.5
        width=10 if d>0 else 11
        profile=[(-24,h),(-19,h),(-9,h-2),(14,h-2),(24,h)]
        pts=[(x*d,y,center) for x,y in profile]
        raised('loopline_'+name,pts,width,'eabd89',edge=col)
        for (x,y,_),(u,t,_) in zip(pts,pts[1:]):
            for side in (-1,1):
                if y==h-2 and t==y: continue
                q=z if x*d<0 else end[2]
                stripe(x,y+.034,q+side*.67,u-x,0,col,t+.034,.145)
        for side in (-1,1):
            mark(-38 if d>0 else 19,z+side*.67-.078,19,.156,col,h+.03)
            mark(24 if d>0 else -38,end[2]+side*.67-.078,14,.156,col,h+.03)
        for x in (32,26,21): arrows(-x*d,z,d,col,h)
        for x in (26,32): arrows(x*d,end[2],d,col,h)
        for x in (-34,34):
            arrows(80,x,1,night,h,True)
            arrows(113,x,-1,night,h,True)


def observatory():
    """A long return from the treetop halfpipe to the new hub."""
    slab(38.2,-25,23.8,9,8.4)
    slab(42,-16,20,32,8.4,'f6ce91')
    raised('fieldlab',[(52,8.4,16),(52,h,42)],14,warm,edge=lagoon,stripe=True)
    slab(42,42,20,74)
    for z in (-20.5,60,70,87,97.5,109): halo(52,8.4 if z<0 else h,z,2,lagoon)
    spawn('fieldlab',52,-16,8.4,pi/2)
    for x,d in ((49.5,-1),(54.5,1)):
        for z in (-9,1,10,49,79,92,104):
            arrows(z,x,d,lagoon,8.4 if z<11 else h,True)
    bar('skyvine',[(-8,8.4),(16,8.4),(42,h),(55,h)],58.44,accent,True)
    slab(-56,54,14,62)
    # Long exits have a bank to each side and clear middle passage.
    for x,z,c in [(-49,76,amber),(46,81,accent),(58,96,lagoon),(-49,102,sky)]:
        label='sample_'+str(z)
        profile=[(z-4,h),(z-1,h+.72),(z+1,h+.72),(z+4,h)]
        raised(label,[(x,y,t) for t,y in profile],3.4,cream,edge=c)
        bar(label,profile,x+1.47,c,True,.32)
    for x in (-51,48):
        for z in (60,70,97.5): arrows(x,z,1 if x<0 else -1,lagoon,h)
