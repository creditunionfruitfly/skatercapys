"""Shared tour architecture. Coordinates in metres, ground Y=0, +X down each roll-in."""
from yard import *
from random import Random
from pathlib import Path
import json
import sys

number=int(sys.argv[1])
record=json.loads(Path('data/stages.json').read_text())['stages'][number]
rng=Random(259+number)
pick=rng.choice
uniform=rng.uniform
chalk,ink,water,leaf,teal,orange,pink='fff8dd','19203b','41cddd','64a04c','048586','ff752e','fe557f'
primary,accent=[
    ('196694','ffd045'),('02a2bc','ff712b'),('fc913e','3ac6bf'),('32617d','f9ca39'),
    ('067742','ffbd1e'),('1c568f','ff8f3c'),('a730af','35f9f4'),('138d9d','ff612f'),
    ('276654','c9e644'),('7babc0','eb852f'),('6d536a','ffd92c')][number-2]
env='architecture'
paint='markings'
terrain='sky_horizon'
plants='vegetation'
holes=set()
charts={}
ramp_count=0
textures[oak]=('ply',3.6,5)
texts={}


def pivot(g,x,y,z,size=None,**extras):
    origins[g]=(x,y,z)
    if size is not None:
        extras['size']=list(map(float,size))
    tags[g]=extras
    return g


def volume(g,x,y,z,size,**extras):
    marker(g,(x,y,z),size=list(map(float,size)),**extras)


def gap(i,x1,x2,z,w=4,y=5,h=10,end_width=.54):
    name=record['gaps'][i]['id']
    holes.add(name)
    for suffix,x,width in [('start',x1,.54),('end',x2,end_width)]:
        volume('gap_'+name+'_'+suffix,x,y,z,[width,h,w])


def spawn(name,x,z,y=0,yaw=0):
    marker('spawn_'+name,(x,y,z),yaw=float(yaw))


def main(tone,material='concrete',plate='concrete',cut=None,depth=.32):
    # A cut is a rectangular break in the walkable floor, spanning only the jump lane.
    tags['col_floor']=tags[deck]=dict(material=material)
    textures[deck]=(plate,6,6)
    spans=[(-42,-30,84,60)]
    if cut:
        a,b,u,v=cut
        spans=[(-42,-30,84,30+u),(-42,u,42+a,v-u),(b,u,42-b,v-u),(-42,v,84,30-v)]
    for x,z,w,d in spans:
        for g in ('col_floor',deck):
            box(g,tone,x,-depth,z,w,depth,d)
    volume('hazard_water',0,-2.1,0,[100,3.6,80])
    spawn('start',-34,0)
    chevrons(-31,0,accent,0,2)


def finish():
    if hull in groups:
        textures[hull]=('hull',4,4)
    # Keep props and moving actors independent of riding-surface identification.
    for group in groups:
        tags.setdefault(group,dict(material='metal' if group in (hull,iron) else 'wood'))


def pickups(coords,fruit):
    assert len(coords)==len(record['letters'])
    for i,(c,(x,z,*height)) in enumerate(zip(record['letters'],coords)):
        key='letter_'+c+'_'+str(record['letters'][:i+1].count(c))
        marker(key,(x,.95+(height[0] if height else 0),z))
    marker('yuzu_golden',(fruit[0],.82+(fruit[2] if len(fruit)>2 else 0),fruit[1]))


def chevrons(x,z,c,y=0,count=3):
    for j in range(count):
        a=x+j*.53
        for d in (-1,1):
            face(paint,c,(a,y+.018,z+d*.85),(a+.26,y+.018,z+d*.85),
                 (a+.69,y+.018,z),(a+.43,y+.018,z))


def launch(name,x,z,vx,vy,y=0,width=4):
    volume('launch_'+name,x,y+.35,z,[1.1,1.1,width],boost=[float(vx),float(vy),0.])
    mark(x-.8,z-width/2,1.5,width,primary,y+.018)
    chevrons(x-.75,z,accent,y+.01,2)


def transition(name,x,z,width,h,direction,depth=1.65,metal=False):
    global ramp_count
    g=hull if metal else oak
    start=len(groups[g])
    quarter(name,x,z,width,h,direction,depth,metal)
    for i,(coords,c,shade,uv) in enumerate(groups[g][start:],start):
        color={red:accent,blue:primary,dark:primary}.get(c,c)
        groups[g][i]=(coords,color,shade,uv)
        if uv:
            charts[id(uv)]=ramp_count
    ramp_count+=1
    assert ramp_count<=12 and width<=15


def bowl(x,z,w=10,h=3,reach=6,metal=False):
    spawn('halfpipe',x,z)
    for d,n in [(-1,'left'),(1,'right')]:
        transition('half_'+n,x+d*reach,z,w,h,d,2,metal)
    hoop(paint,accent,(x,.016,z),(1,0,0),(0,0,1),min(w/2-1,3),.16,28)


def spine(x,z,w=6,h=1,name='spine'):
    transition(name+'_left',x-h-.5,z,w,h,1,.5)
    transition(name+'_right',x+h+.5,z,w,h,-1,.5)


def block(name,color,x,z,w,h,d,material='concrete',group=env,y=0):
    tags['col_'+name]=dict(material=material)
    for g in (group,'col_'+name):
        box(g,color,x,y,z,w,h,d)


def table(name,points,z,w,color=ivory,material='concrete',group=oak):
    """Profile of a solid bank, rooftop or manual pad with optional vertical ends."""
    col='col_'+name
    tags[col]=dict(material=material)
    u,v=z-w/2,z+w/2
    if points[0][1]>0:
        points=[(points[0][0],0)]+points
    if points[-1][1]>0:
        points=points+[(points[-1][0],0)]
    for (x,y),(a,b) in zip(points,points[1:]):
        for g in (col,group):
            face(g,color,(x,y,u),(x,y,v),(a,b,v),(a,b,u))
            for edge in (u,v):
                if y==0 and b==0 or a==x:
                    continue
                q=[(x,y,edge),(a,b,edge),(a,0,edge),(x,0,edge)]
                if b==0: q.pop(2)
                if y==0: q.pop()
                face(g,primary,*q)
        if x!=a:
            for edge in (u,v):
                rod(iron,accent,(x,y+.02,edge),(a,b+.02,edge),.049,5)


def rail(name,x,z,length,h=.44,c=None):
    start=len(groups[iron])
    street(name,x,z,length,h)
    for i,(coords,color,s,uv) in enumerate(groups[iron][start:],start):
        if color==red:
            groups[iron][i]=(coords,c or accent,s,uv)


def path(name,points,c,material='metal',r=.068):
    marker('rail_'+name,(0,0,0),points=[float(v) for p in points for v in p],material=material)
    col='col_rail_'+name
    tags[col]=dict(material=material,diameter=r*2)
    for a,b in zip(points,points[1:]):
        for g in (iron,col):
            rod(g,c,(a[0],a[1]-r,a[2]),(b[0],b[1]-r,b[2]),r,6)


def ledge(name,x,z,length,c=ivory,h=.4,material='concrete',d=1.1):
    block('ledge_'+name,c,x,z,length,h,d,material)
    line('ledge_'+name,(x,h,z),(x+length,h,z),material)
    box(iron,accent,x,h-.093,z-.015,length,.095,.07)


def wall(x,z,w=12,h=3):
    block('wall',primary,x,z,w,h,.35)
    for n in range(3):
        box(env,accent if n==1 else chalk,x,n*.14+h*.54,z-.02,w,.08,.39)


def streets(a,b,mid,z=24,spine_z=-24):
    """Perimeter return links a transfer, a long grind and an optional banking line."""
    spawn('transfer',a-10,spine_z)
    spawn('street',b-7,z)
    spine(a,spine_z,name='spine_upper' if number==3 else 'spine')
    gap(2,a-.68,a+.68,spine_z,5)
    rail('express',b,z,12)
    gap(3,b+.4,b+11.6,z,1.8)
    table('boxes',[(mid-4,0),(mid-1.35,.62),(mid+1.35,.62),(mid+4,0)],z,5)
    gap(4,mid-1.2,mid+1.2,z,5)
    line('ledge_boxes',(mid-1.35,.62,z-2.5),(mid+1.35,.62,z-2.5),'wood')


def ring(g,c,x,y,z,r,thick=.15):
    hoop(g,c,(x,y,z),(1,0,0),(0,0,1),r,thick,32)


def disc(g,c,x,y,z,r,h=.13,tip=None,n=20):
    rod(g,c,(x,y,z),(x,y+h,z),r,n,tip)


def capy(g,x,y,z,s=1,coat=None,hat=None,stone=False):
    """Seated capybara family. Noses face the approach."""
    fur='979493' if stone else 'c48148'
    snout='807a78' if stone else '8c4b2f'
    def ell(c,dx,dy,dz,a,b,d):
        oval(g,c,(x+dx*s,y+dy*s,z+dz*s),(a*s,b*s,d*s),8,5)
    ell(coat or fur,.12,.44,0,.49,.51,.39)
    ell(fur,-.1,.99,0,.405,.33,.33)
    ell(snout,-.36,.885,0,.24,.215,.285)
    for side in (-1,1):
        ell(ink,-.592,.95,.097*side,.028,.037,.032)
        ell(ink,-.33,1.075,.239*side,.049,.055,.049)
        ell(snout,.02,1.259,.195*side,.077,.117,.065)
        ell(snout,-.136,.11,.25*side,.233,.118,.108)
    if hat:
        disc(g,hat,x-.13*s,y+1.27*s,z,.32*s,.08*s,n=10)
        disc(g,hat,x-.09*s,y+1.33*s,z,.205*s,.16*s,.15*s,10)


def skyline(base=0,front=True,colors=('ffc276','65bbbe','ecdac3','e59479','a8bcbc')):
    for side in ((-1,1) if front else (-1,)):
        for i in range(17):
            x=-63+i*7.5
            z=side*uniform(38,55)
            height=uniform(7,23)+base
            box(terrain,pick(colors),x,-10,z,7,height+10,6)
            for j in range(0,int(height),3):
                for dz in (-.02,5.99):
                    box(terrain,pick(('3f5c74','407e89','597489')),x+.55,j+.68,z+dz,5.9,1.29,.05)
                box(terrain,'f5d5a6',x-.12,j,z-.16,7.24,.29,6.32)
            box(terrain,pick(colors),x+1.5,height,z+1,3.5,1.4,3.5)


def mountain(x,z,h,w,c='5b7774',base=-15):
    oval(terrain,c,(x,base,z),(w,h-base,w*.84),12,8)
    oval(terrain,'639054',(x,h-w*.15,z),(w*.46,w*.17,w*.41),8,5)


def sea(level=-.95,c='159aaf',span=120):
    mark(-span,-span,2*span,2*span,c,level)
    for _ in range(230):
        x,z=uniform(-82,82),uniform(-65,65)
        mark(x,z,uniform(.3,4),uniform(.047,.19),pick(('63dad2',water,'99dad4')),level+.01)


def palm(x,z,h,base=0):
    dx=uniform(-1,1)
    rod(plants,'945c42',(x,base,z),(x+dx,base+h,z),h*.048,7,h*.027)
    for i in range(9):
        a=i*tau/9
        c=pick(('6bb847','3b9256','87bd43','479f4d'))
        def v(r,t,side=0):
            return (x+dx+h*(r*cos(a)-side*sin(a)),base+h*(1+t),z+h*(r*sin(a)+side*cos(a)))
        p=v(0,0)
        q=v(.27,.13)
        t=v(.51,uniform(-.15,.065))
        for j in (-.082,.082):
            face(plants,c,p,q,v(.27,.064,j))
            face(plants,c,t,q,v(.27,.064,j),shade=.81)


def fence(x,z,length,y=0,h=2.5):
    for i in range(int(length*2)+1):
        rod(iron,teal,(x+i*.5,y,z),(x+i*.5,y+h,z),.027 if i%6 else .064,5)
    for j in range(1,6):
        rod(iron,teal,(x,y+j*h/5,z),(x+length,y+j*h/5,z),.027,5)


def stairs(name,x,z,n=7,width=4,rise=.24):
    for j in range(n):
        block(name+str(j),'dce2d6',x+.47*j,z,.47,rise*(j+1),width)
        box(env,accent,x+.47*j,rise*(j+1)-.05,z,.12,.052,width)


def crew(x,z,count=3):
    for i in range(count):
        capy(env,x+i*1.5,.05,z,.91,pick((primary,chalk,accent)),pick((pink,gold,teal)))

def badge(x,y,z,r,normal=-1):
    """A painted capy face. Place colors in separate planes for oblique viewing."""
    def dot(c,u,v,w,h,i):
        p=(x+normal*.008*i,y+v*r,z+u*r)
        oval(paint,c,p,(.004,h*r,w*r),14,4)
    dot(ink,0,0,1,1,0)
    dot(accent,0,0,.94,.94,1)
    for d in (-1,1):
        dot(ink,.44*d,.48,.18,.21,2)
        dot('bb5e36',.44*d,.48,.102,.14,3)
    dot(ink,0,-.04,.73,.68,3)
    dot('d8803a',0,-.04,.68,.62,4)
    for d in (-1,1):
        dot(ink,.28*d,.135,.11,.1,5)
        dot(chalk,.25*d,.146,.038,.044,6)
    dot('893e28',0,-.31,.49,.26,5)
    for d in (-1,1):
        dot(ink,.18*d,-.29,.079,.065,6)


def mural(x,z,w,h,d=-1):
    """Steel battens frame hand-painted sunbursts on the ends of the vert kit."""
    for i in range(7):
        u=z-w/2+i*w/6
        box(iron,ink,x-.032,0,u-.04,.065,h,.08)
        for y in (.16,h-.16):
            rod(iron,chalk,(x-.05,y,u),(x+.05,y,u),.047,6)
    for y in (.08,h-.12):
        rod(iron,accent,(x,y,z-w/2),(x,y,z+w/2),.072,6)
    for i in range(10):
        a,b=z-w/2+w*i/10,z-w/2+w*(i+1)/10
        for side in (1,-1):
            v=h if side>0 else 0
            face(paint,primary if i%2 else ink,(x+d*.041,h/2,z),(x+d*.041,v,a),(x+d*.041,v,b))
    badge(x+d*.075,h*.5,z,h*.42,d)


def surface(name,plate,span):
    textures[name]=(plate,span,span)
    return name


def slope(x0,x1,h,z,w):
    # Expansion joints, bright safety edge, contrasting metal skid strips and rivets.
    def p(x,t,u=.015): return (x,u+h*(x-x0)/(x1-x0),z+t)
    for j in range(10):
        x=x0+(x1-x0)*j/10
        rod(iron,'657285',p(x,-w/2),p(x,w/2),.018,5)
        for t in (-1,1):
            for k in range(3):
                disc(iron,'eff7ed',x,h*j/10+.045,z+t*(w/2-.15-.14*k),.035,.012,n=6)
    for t in (-1,1):
        edge=t*w/2
        a,b=edge-t*.64,edge-t*.06
        for j in range(24):
            x=x0+(x1-x0)*j/24
            u=x+(x1-x0)/24
            face(iron,ink if j%2 else accent,p(x,a,.034),p(u,a,.034),p(u,b,.034),p(x,b,.034))


def planter(x,y,z,s=1):
    disc(env,'a6432b',x,y,z,.28*s,.67*s,.43*s,7)
    for j in range(6):
        a=j*tau/6
        rod(plants,pick((teal,leaf,'95c75b')),(x,y+.53*s,z),(x+s*.47*cos(a),y+uniform(.91,1.5)*s,z+s*.47*sin(a)),s*.169,5,.017)
