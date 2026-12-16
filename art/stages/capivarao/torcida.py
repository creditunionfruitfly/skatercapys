"""Batches of original capy supporters for the Capivarão stands."""
from math import atan2
from kit import *

kits=[
    ('ea9d54','fff04a','138481'), # yellow shirt, green visor
    ('b87540','46e5c1','fff271'), # mint shirt, scarf overhead
    ('ffbf74','ff6036','fff0bb'), # vermilion, waving a flag
    ('cd8448','3d98ed','fff7e2'), # blue, striped band
]
nose,ear,sole='321d22','724332','2c2837'

def patch(g,c,x,y,z,w,h,n=7):
    """A flat, camera-facing badge on the front of a tuft or face."""
    face(g,c,*[(x+w*cos(a*tau/n),y+h*sin(a*tau/n),z) for a in range(n)])

def barrel(g,c,rings,n):
    """Variable section of a faceted body, open inside the adjoining parts."""
    def point(i,r):
        y,w,d,z=r
        a=(i+.5)*tau/n
        return (w*sin(a),y,z+d*cos(a))
    for bottom,top in zip(rings,rings[1:]):
        for i in range(n):
            face(g,c,point(i,bottom),point(i,top),point(i+1,top),point(i+1,bottom),
                 shade=.8+.14*cos((i+1)*tau/n)+.12*sin((i+1)*tau/n))
    face(g,c,*(point(i,rings[-1]) for i in range(n)))

def supporter(g,kind,close):
    coat,jersey,trim=kits[kind]
    n=8 if close else 5
    barrel(g,jersey,[(.07,.34,.25,-.04),(.56,.37,.29,-.04),(.71,.24,.18,0)] if close else
           [(.06,.4,.29,0),(.67,.32,.25,0)],n)
    barrel(g,coat,[(.59,.25,.29,.03),(.73,.367,.39,.06),(1.13,.355,.338,.03),(1.245,.26,.235,0)]
           if close else [(.56,.365,.38,.035),(1.16,.376,.34,0)],n)
    if close:
        for d in (-1,1):
            oval(g,sole,(d*.158,.092,.071),(.155,.104,.213),5,3)
            patch(g,trim,d*.158,.096,.285,.08,.022,4)
        barrel(g,trim,[(.437,.373,.29,-.04),(.521,.376,.3,-.04)],n)
        patch(g,trim,-.128,.317,.236,.071,.072,5)
        patch(g,jersey,-.128,.319,.237,.03,.039,4)
    # Projecting dark muzzle. The flat front facet carries the nostrils.
    rod(g,'925737',(0,.841,.24),(0,.84,.544),.245,8 if close else 5,.179)
    if close:
        patch(g,ear,0,.869,.545,.164,.092,8)
        for d in (-1,1):
            face(g,nose,(0,.773,.548),(d*.108,.798,.548),
                 (d*.078,.765,.548),(0,.757,.548))
    for d in (-1,1):
        patch(g,nose,d*.09,.887,.55,.039,.022,5 if close else 3)
        patch(g,sole,d*(.177 if close else .193),1.035,.366 if close else .311,.041,.065,7 if close else 4)
        if close:
            patch(g,chalk,d*.177-.01,1.054,.368,.014,.016,5)
            patch(g,'fd935d',d*.228,.934,.383,.059,.026,5)
            oval(g,coat,(d*.248,1.192,-.052),(.108,.144,.089),5,3)
        patch(g,ear,d*.248,1.21,.076,.075 if close else .095,.083 if close else .112,6 if close else 5)
        lift = (.71,.97,1.37,1.1)[kind] if d<0 else (.88,1.5,.76,1.1)[kind]
        if kind==1: lift=1.5
        shoulder,hand=(d*.25,.535,0),(d*.48,lift,.035)
        rod(g,coat,shoulder,hand,.115,5 if close else 3,.086)
        if close:
            oval(g,ear,hand,(.107,.11,.112),5,3)
            rod(g,trim,shoulder,(d*.36,.48+.35*(lift-.48),.012),.148,5,.109)
    if kind==0:
        # Low brim, crown and pom.
        rod(g,trim,(0,1.165,0),(0,1.35,0),.324,n,.159)
        face(g,jersey,(-.299,1.2,.1),(.299,1.2,.1),(.235,1.19,.54),(-.235,1.19,.54))
        if close: oval(g,jersey,(0,1.37,0),(.075,.051,.073),5,2)
    elif kind==1:
        for i in range(7):
            x=i*.165-.58
            face(g,trim if i%2==0 else jersey,(x,1.47,.121),(x+.165,1.47,.121),
                 (x+.165,1.67,.121),(x,1.67,.121))
        for d in (-1,1):
            face(g,trim,(d*.45,1.49,.12),(d*.576,1.49,.12),(d*.641,1.272,.12))
    elif kind==2:
        rod(g,ivory,(-.428,1.17,.012),(-.57,2.121,.012),.025,4)
        face(g,trim,(-.57,2.121,.012),(-.517,1.724,.012),(.214,1.836,.073))
        face(g,jersey,(-.546,2.091,.018),(-.503,1.756,.018),(.115,1.844,.081))
    else:
        barrel(g,trim,[(1.118,.37,.35,.031),(1.194,.338,.323,.031)],n)
        if close: patch(g,jersey,0,1.155,.382,.055,.045,4)

def supporters():
    # Six packed scalars per seat. Store the seat map in the park, so a retry
    # does not roll new faces or consume the run's simulation random stream.
    rng=Random(906)
    seats=[[] for i in range(8)]
    def seat(x,y,z,near,bench=None):
        aim=atan2(-x,8-z) if bench is None else 0
        yaw=aim+rng.uniform(-.28,.28)
        size=rng.uniform(.95,1.24) if bench is None else rng.uniform(.91,.99)
        wave=((aim/tau+.5)*4+rng.uniform(-.09,.09))%1
        # No two adjacent bench supporters share the same prop.
        batch=(bench if bench is not None else rng.randrange(4))+(0 if near else 4)
        seats[batch].extend(round(v,4) for v in (x,y,z,yaw,size,32*wave))
    for x in (-19.87,13.1):
        for i in range(6):
            seat(x+.57+1.12*i,2.84,-23.959,True,(1+i*3)%4)
    for row,step in ((1,3.61),(3,2.81),(6,2.84),(10,2.65)):
        y=row*.83+.16
        for d in (-1,1):
            z=d*(31+row*1.29)+(29 if d>0 else 0)
            for i in range(int((88+2.4*row)/step)):
                x=-43-row*1.2+(i+rng.uniform(.06,.45))*step
                if d==1 and abs(x-25)<4 and row<=4: continue
                seat(x,y,z,row==1)
            x=d*(44+row*1.24)
            for i in range(int((88+2.6*row)/step)):
                z=-29-row*1.3+(i+rng.uniform(0,.34))*step
                if d==1 and abs(z)<8 and row<=7: continue
                seat(x,y,z,row==1)
    for i,locations in enumerate(seats):
        g=pivot('torcida_'+str(i),0,0,0,seats=locations)
        supporter(g,i%4,i<4)
