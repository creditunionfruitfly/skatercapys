"""An original night salon. X runs down the jackpot rail, Y is up and Z points to the wheel."""
from kit import *
from terraces import run,bar,arrows
from morro_kit import sign

cream,brass,coral='fff0bf','ffc04c','ff6574'
mint,aqua,teal='9cffe4','2decf2','076575'
plum,velvet,night='551444','96275e','151533'


def jackpot():
    """Flare a low gold moulding into the floor at both ends and both sides."""
    xs=[(-13.42,0),(-11.62,.48),(11.62,.48),(13.42,0)]
    zs=[(-1.68,0),(-.4,1),(.4,1),(1.68,0)]
    tags['col_inlay']=dict(material='metal')
    for (a,h),(b,k) in zip(xs,xs[1:]):
        for (u,i),(v,j) in zip(zs,zs[1:]):
            pts=[(a,h*i,u),(a,h*j,v),(b,k*j,v),(b,k*i,u)]
            for g in (iron,'col_inlay'):
                face(g,brass if i==j else 'ad6533',*pts[:3])
                face(g,brass if i==j else 'ad6533',pts[0],*pts[2:])
    # Continuous polished inlay. The surface is its own ride and grind collider.
    line('rail_jackpot',(-13,.48,0),(13,.48,0))
    for (a,h),(b,k) in zip(xs,xs[1:]):
        for z,w,c in ((0,.19,cream),(-.32,.067,plum),(.32,.067,plum)):
            face(iron,c,(a,h+.014,z-w/2),(a,h+.014,z+w/2),(b,k+.014,z+w/2),(b,k+.014,z-w/2))


def markers():
    for s in (-1,1):
        for x in (22,18): arrows(s*x,0,-s,brass,.034)
        for z in (-1.54,1.54):
            ring(paint,cream,s*14,.05,z,.54,.15)
            ring(paint,brass,s*14,.05,z,.71,.059)
            mark(-13,z-.045,26,.09,aqua,.042)
    for x in (-20,-8,5):
        arrows(x,3.17,1,aqua,.04)
        arrows(-x,8.11,-1,cream,.036)


def dais(x):
    """The paired practice wheels are flush at the approach, with no posts."""
    z=-13
    def p(i,r,y):
        t=tau*i/32
        return (x+r*sin(t),y,z-r*cos(t))
    key='col_round_'+str(x)
    tags[key]=dict(material='metal')
    for i in range(32):
        j=i+1
        for g in (iron,key):
            face(g,teal,p(i,5.64,0),p(i,4.12,.27),p(j,4.12,.27),p(j,5.64,0))
            face(g,night,p(i,4.12,.27),(x,.27,z),p(j,4.12,.27))
        face(paint,velvet if i%2 else plum,p(i,1.5,.281),p(j,1.5,.281),
             p(j,3.87,.281),p(i,3.87,.281))
        face(paint,cream,p(i,1.5,.284),p(i+.065,1.5,.284),p(i+.065,3.87,.284),p(i,3.87,.284))
        if i%4==0: face(paint,mint,p(i-.53,5.57,.024),p(i+.53,5.57,.024),p(i,4.33,.262))
    for r,c,w in ((1.37,brass,.18),(4.13,brass,.25),(5.57,aqua,.09)):
        ring(paint,c,x,.298 if r<5 else .038,z,r,w)
    marker('ledge_wheel_'+str(x),(0,0,0),
           points=[a for i in range(33) for a in p(i,4.12,.27)],material='metal')
    arrows(x-1,z,1,cream,.29)


def wheel():
    """A shallow annular bank, flush radial inlays and a continuous brass grind."""
    n=48
    def p(i,r,y):
        t=tau*i/n
        return (r*sin(t),y,55-r*cos(t))
    tags['col_roda']=dict(material='wood')
    for i in range(n):
        j=i+1
        for g in (iron,'col_roda'):
            face(g,teal,p(i,10,0),p(i,8,.32),p(j,8,.32),p(j,10,0))
            face(g,plum,p(i,8,.32),(0,.32,55),p(j,8,.32))
        for a,b,u,v,c in [(8.1,8.38,.316,.273,cream),(9.69,9.92,.064,.029,aqua),
                          (3,7.55,.34,.34,velvet if i%2 else night)]:
            face(paint,c,p(i,a,u),p(j,a,u),p(j,b,v),p(i,b,v))
        face(paint,brass,p(i,3,.352),p(i+.092,3,.352),p(i+.092,7.55,.352),p(i,7.55,.352))
        if i%2:
            face(paint,cream,p(i+.5,4.6,.357),p(i+.82,5.7,.357),p(i+.5,6.8,.357),p(i+.18,5.7,.357))
    for r,c,w in ((2.92,brass,.15),(2.55,mint,.16),(7.6,brass,.11)):
        hoop(paint,c,(0,.363,55),(1,0,0),(0,0,1),r,w,n)
    # Inset brass, like the spring deck. The bank forms its own collision.
    marker('rail_roda',(0,0,0),points=[a for i in range(n+1) for a in p(i,8,.32)],material='metal')
    hoop(paint,brass,(0,.354,55),(1,0,0),(0,0,1),8,.39,n)
    for s in (-1,1):
        for x in (15,11,7): arrows(x*s,47,-s,brass)
        for z in (46.4,47.6): ring(paint,brass,s*4.2,.042,z,.38,.105)
        # A charged pop travels from the outer stripe to the wheel. Misses
        # ride down a continuous taper before reaching the near-side bank.
        profile=[(x*s,h) for x,h in ((10.35,0),(14,1.12),(17.5,1.12),(23,0))]
        if s<0: profile.reverse()
        run('flick_'+str(s),profile,55,6,'39a9ab','wood')
        arrows(16.7*s,55,-s,cream,1.12)
        mark(14.18*s-.09,52.13,.18,5.74,brass,1.15)
    spawn('roda',-18,47)
    spawn('opposite',18,47,0,pi)
    spawn('flick',-23,55)
    spawn('practice_wheel',-20.88,-1.4,0,-pi/2)
    spawn('practice_east',27.12,-24.6,0,pi/2)


def balcony():
    stone=surface('salon','concrete',5)
    for g in (stone,'col_floor'):
        box(g,'91507d',-42,-.32,30,84,.32,54)
    volume('hazard_water',0,-2.1,27,[104,3.6,134])
    for x,s in ((-32,-1),(30,1)):
        suffix=str(abs(x))
        ramp=[(46,0),(66,3.6)]
        run('sky_'+suffix,ramp,x,10,'d6e7cf','marble',cross=True)
        bar('sky_'+suffix,[(43,0),*ramp,(70,3.6)],x+4.45*s,brass,True)
        for z,h,d in ((24,0,1),(40,0,1),(71,3.6,-1)):
            arrows(z,x,d,aqua,h,True)
        for u in (x-3.84,x+3.84):
            mark(u,30,.12,16,cream)
            rod(iron,mint,(u,.043,46),(u,3.64,66),.057,5)
    run('promenade',[(-40,3.6),(40,3.6)],74,16,'d5c5cf','marble',bridge=True)
    bar('penthouse',[(-24,3.6),(-4,3.6),(19,3.6)],69,brass)
    bar('moon',[(-16,3.6),(-9,3.6),(4,3.6),(15,3.6)],79.3,coral)
    for x in (-24,-12,0,12,22):
        for z in (66.9,80.7):
            block('atlas',teal,x-.47,z-.47,.94,3.36,.94)
            for y,c in ((0,brass),(.21,night),(2.91,night),(3.13,brass)):
                box(iron,c,x-.55,y,z-.55,1.1,.22,1.1)
    for z,y in ((38,0),(74,3.6)):
        for x in (-28,-16,-4,8,20):
            arrows(x,z-1.34,1,brass,y+.012)
            arrows(x+1.53,z+1.34,-1,aqua,y+.012)
    spawn('salao',-32,26.4,0,pi/2)
    spawn('mirante',-33,74,3.6)
    spawn('patio',30,38,0,pi)


def resort():
    balcony()
    wheel()
