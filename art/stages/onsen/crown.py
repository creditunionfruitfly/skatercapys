"""Five playable storeys above a deep blue valley. All heights measured from the spring."""
from kit import *
from routes import raised,halo,arc
from terraces import arrows,bar
from morro_kit import sign

wood,cedar,redwood='efac6b','ac543f','753341'
ember,peel,cream,plum='ff5b2a','ffd045','ffedb6','521c43'
jade,mist,mint,night='058689','78dbfc','a9ffc8','151e40'
sky,petal,blue='53609a','ff7295','274577'
TOP,INN,PASS,BATH=26,14.3,13.5,6.75


def slab(x,z,w,d,y=0,c=wood):
    for g in (oak,'col_floor'): box(g,c,x,y-.31,z,w,.31,d)


def field(name,x,z,w,h,d,tone=wood,level=0,side=1):
    # The same bank is the recovery slope after a short tabletop transfer.
    # Even at the airport reward speed, the slope stays below 1 in 4.
    h=min(h,w*.079)
    profile=[(x-w/2,level),(x-w*.169,level+h),(x+w*.169,level+h),(x+w/2,level)]
    raised(name,[(u,v,z) for u,v in profile],d,tone,edge=mist)
    if side: bar(name,profile,z+side*(d*.5-.24),peel,h=.28)
    ring(paint,peel,x,level+h+.036,z,.93,.13)


def pool():
    spawn('sage',-33,24)
    spawn('basalt',-15,18)
    # Solid at the base, tapered around the carved guardian's head.
    tags['col_guardian']=dict(material='concrete')
    disc('col_guardian',night,.22,0,0,1.57,2.7,1.73,12)
    disc('col_guardian',night,-.42,2.7,0,1.62,1.69,.91,12)
    for x in (-9,9):
        # A manual between the two flights carries Hot Stones over the full spring.
        mark(x-1.67,10.4,3.34,.12,jade,.026)
        mark(x-1.67,13.52,3.34,.12,jade,.026)
        halo(x,0,12,1.42,peel)
        for i in (0,1):
            arrows(x+2+i*1.58,12,1,jade)
    for x in (-1,17,-19):
        mark(x-1.68,14.61,3.36,.09,peel,.019)
    halo(27,0,12,1.69,peel)


def junctions():
    # Lower landing room under the outer ascents, alongside the dry bypass.
    for x in (-60,42): slab(x,-30,18,60)
    slab(-60,-51,120,21)
    slab(-60,30,120,30)
    # Twin entrances for a dry secondary lap beside the baths.
    spawn('orchard',-34,44)
    for d in (-1,1):
        field('springboard_'+str(d),d*21,36,14,1.04,5,mint)
        for z in (-43,49):
            for x in (15,38,53): arrows(d*x,z,d,jade)
        for z in (31.7,55.5):
            mark(d*30-24,z,48,.18,jade,.027)
        for x in (32,44,52):
            for z in (22,30,48): arrows(z,d*x,1,jade,0,True)
    for z in (40.3,47.7): mark(-49,z,98,.21,night,.024)
    for x in (-29,-8,6,29):
        arrows(x,44,1,peel)
    # Both opposed launch pads roll through on a miss.
    for d in (-1,1):
        field('skip_'+str(d),d*4.78,44,9,.655,5.36,cream,side=0)
        bar('apron_'+str(d),[(-26,0),(-6,0),(6,0),(26,0)],d*2.83+51.8,mist)
        for x in (18,32,48):
            arrows(d*x,-35,-d,mist)
    field('azul',-22,-43,13,.87,5.2,mint)
    field('violet',17,-43,15,1.18,5.2,'dfa7d6')


def bank(name,x,z1,y1,z2,y2,w,c,e,side=0):
    raised(name,[(x,y1,z1),(x,y2,z2)],w,c,edge=e,stripe=True)
    if side:
        bar(name,sorted([(z1,y1),(z2,y2)]),x+side*(w*.5-.4),e,True,h=.36)
    for t in (.14,.36,.62,.86):
        z=z1+t*(z2-z1)
        y=y1+t*(y2-y1)+.036
        slope=(y2-y1)/(z2-z1)
        run=1 if slope>0 else -1
        for s in (-1,1):
            for base,k in ((0,run),(.68,run)):
                u=z+base*k
                v=y+base*k*slope
                face(paint,e,(x+s*.81,v,u),(x+s*.81,v+.28*slope*k,u+.28*k),
                     (x,v+.86*slope*k,u+.86*k),(x,v+.58*slope*k,u+.58*k))


def slopes():
    # At each gate a rider can continue around the original horseshoe.
    slab(-37,62,74,18,INN,cream)
    slab(-60,-82,120,18,PASS,'ffe494')
    for d,n in ((-1,'west'),(1,'east')):
        bank('terrace_'+n,d*24,27.5,7.4,62,INN,8,wood,peel,d)
        bank('crown_'+n,d*10,24,TOP,62,INN,10,'fbb15c',jade,d)
        bank('peel_'+n,d*10,-64,PASS,-24,TOP,10,'ffce5c',ember,d)
        bank('pines_'+n,d*49,-64,PASS,-45,BATH,14,wood,mint,d)
        bank('bath_'+n,d*49,-33,BATH,-10,0,14,wood,mint,d)
        slab(d*49-7,-45,14,12,BATH,cream)
        for x in (10,24):
            halo(x*d,INN,69,1.79,ember)
            arrows(63,x*d,-1,jade,INN,True)
        for x in (10,49):
            halo(x*d,PASS,-71,1.79,ember)
            arrows(-66,x*d,1,jade,PASS,True)
        for x in (14,25,36):
            arrows(x*d,-78,d,jade,PASS)
            arrows(x*d,-71,d,ember,PASS)
        field('gazebo_'+n,d*33,-74.5,14,1.13,4.86,cream,PASS,d)
        bar('crescent_'+n,[(-25,INN),(0,INN),(25,INN)],75.8+d*2.11,peel)
    # Two wide lips over a shallow catch. The south edge is completely flat.
    slab(-42,-45,84,12,BATH,'e6a992')
    for d in (-1,1):
        field('drop_'+str(d),d*6,-39,11,.86,6,cream,BATH,0)
        for x in (13,22,34): arrows(x*d,-39,-d,jade,BATH)
    mark(-42,-44.03,84,.24,jade,BATH+.025)
    mark(-42,-34.03,84,.24,jade,BATH+.025)
    spawn('lantern',-24,25,7.4,pi/2)
    spawn('peel',10,-18,TOP,-pi/2)
    spawn('cascade',-49,-68,PASS,pi/2)
    spawn('switchback',-49,-39,BATH)


def sunwheel():
    """Faceted citrus sections share one continuous annular top and underside."""
    rim=[(24,-15),(24,15),(15,24),(-15,24),(-24,15),(-24,-15),(-15,-24),(15,-24)]
    border=[]
    for i,(x,z) in enumerate(rim):
        a,b=rim[(i+1)%8]
        cuts=10 if i%2==0 else 6
        border.extend((x+(a-x)*j/cuts,z+(b-z)*j/cuts) for j in range(cuts))
    def p(i,r,y=0):
        x,z=border[i%len(border)]
        d=sqrt(x*x+z*z)
        t=r+(1-r)*8/d
        return (x*t,TOP+y,z*t)
    for i in range(len(border)):
        j=i+1
        tone=pick(('ffdb77','ffbe53','ffc64c')) if i%2==0 else 'ffca56'
        for g in ('col_floor',oak):
            face(g,tone,p(i,0),p(j,0),p(j,1),p(i,1))
            face(g,plum,p(i,1,-.43),p(j,1,-.43),p(j,0,-.43),p(i,0,-.43))
            for r in (0,1):
                q=[p(i,r),p(i,r,-.43),p(j,r,-.43),p(j,r)]
                face(g,ember,*(q if r==1 else q[::-1]))
        face(paint,cream,p(i,.011,.029),p(j,.011,.029),p(j,.044,.029),p(i,.044,.029))
        face(paint,ember,p(i,.957,.028),p(j,.957,.028),p(j,.984,.028),p(i,.984,.028))
        if not i%4:
            u,v,w=p(i,.91,.025)
            x,y,z=p(i,.08,.025)
            face(paint,cream,(x,y,z),(u,v,w),(u-w*.021,v,w+u*.021))
    for r,c in ((8.36,night),(8.77,peel),(12.13,cream),(20.12,ember)):
        ring(paint,c,0,TOP+.046,0,r,.21)
    path('zest',[(8.54*sin(tau*i/48),TOP+.38,8.54*cos(tau*i/48)) for i in range(49)],jade)
    for x in (-16,16):
        for z in (-16,16): halo(x,TOP,z,1.64,jade)
        for z in (-9,9): arrows(z,x,1,jade,TOP,True)
    spawn('crown',-16,16,TOP)
