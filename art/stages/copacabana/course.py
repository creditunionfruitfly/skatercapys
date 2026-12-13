"""Copacabana. Original wave paving with umbrella pivots around a tower."""
from kit import *

main(chalk,'stone mosaic')
pickups([(-25,0),(-5,9),(20,11),(-7,-25)],(-38,25))
# Offset the entire black and white pavement, including its joints, along a sine.
# Keep the collision plane flat, and taper the band at the edge of the beach.
groups[deck]=[f for f in groups[deck] if any(p[1]!=0 for p in f[0])]
for row in range(-12,12):
    def point(i,j):
        x=i*.375
        wave=sin(tau*x/9)*.94+sin(tau*x/4.5)*.13
        return (x,0,2.5*j+wave*min(1,12-abs(j)))
    for i in range(-112,112):
        c=('292943' if row%2 else 'fffbee') if row<7 else 'ffd390'
        face(deck,c,point(i,row),point(i,row+1),point(i+1,row+1),point(i+1,row))
bowl(10,23,9,2.4)
# The upper promenade is the return. Spin the technical line around the beach bowl.
streets(-5,-24,10,-15,-25)
spine(0,0,6.3)
gap(0,-.67,.67,0,6)
gate=pivot('gate_spine',-2.9,1,0,[.3,2,6.4])
for z in (-3.15,0,3.15):
    box(gate,red,-3.01,0,z,.18,2,.11)
for y in (.65,1.35):
    for i in range(16):
        box(gate,red if i%2 else chalk,-2.99,y,i*.4-3.2,.18,.22,.4)
# Five bright pivoting parasols. Their shadows are represented by soft-colored footplates.
spawn('sweep',-28,9)
for i,(x,z) in enumerate([(-21,9),(-11,9),(0,9),(11,9),(21,9)],1):
    g=pivot('task_'+str(i),x,0,z,[2.4,2.65,2.4])
    disc(g,chalk,x,0,z,.38)
    rod(g,'af6546',(x,0,z),(x,2.52,z),.047)
    for j in range(12):
        def p(k):
            return (x+1.5*cos(k*tau/12),2.02,z+1.5*sin(k*tau/12))
        face(g,chalk if j%2 else [red,teal,orange,pink,blue][i-1],p(j),p(j+1),(x,2.55,z))
    disc(g,accent,x,2.5,z,.11,.12)
    ring(paint,accent,x,.018,z,.91,.13)
gap(1,-16,-13,9,4)
# Tower on the sand, striped awning, lookout and flotation ring.
block('tower',chalk,-1.7,3.7,3.4,3,2.9)
for j in range(3): box(env,red,-1.72,.24+j*.86,3.68,3.44,.29,2.94)
box(env,teal,-1.51,3,3.86,3.02,1.78,2.61)
for x in (-1.52,1.42,0): box(env,chalk,x,3,3.78,.12,1.79,2.76)
box(env,red,-2,4.78,3.38,4,.24,3.48)
hoop(env,orange,(0,2.19,3.61),(1,0,0),(0,1,0),.51,.18)
capy(env,0,3,3.45,.95,red,chalk)
for i,x in enumerate((-29,-17,-5)):
    ledge('tide_'+str(i),x,20,9,'fff9ed',.45,'concrete',1.2)
    for j in range(10): box(env,ink,x+.91*j,.035,19.97,.45,.33,.04)
gap(5,-16.7,-8.2,20,2)
wall(17,-29)
rail('palm',18,-24,13)
g=pivot('gag_1',24,0,-7,[2.1,1.55,1.6])
box(g,ink,23.36,.03,-7.28,1.28,.67,.56)
for x in (23.63,24.37):
    rod(g,accent,(x,.37,-7.31),(x,.37,-6.68),.229,10)
    rod(g,ink,(x,.37,-7.33),(x,.37,-6.66),.154,10)
g=pivot('npc_busker',24,.02,-8.7)
capy(g,24,0,-8.7,1.1,accent,teal)
oval(g,orange,(23.5,.59,-8.56),(.16,.26,.34))
rod(g,'834638',(23.5,.6,-8.5),(23.5,1.1,-7.9),.065)
crew(19,-10.2)
for x in (-32,31):
    block('kiosk_'+str(abs(x)),teal,x-2,14,4,2,3)
    for i in range(12):
        box(env,chalk if i%2 else red,x-2.4+i*.4,2.4,13.7,.41,.26,3.6)
    for a in (-1.94,1.94): box(env,ivory,x+a,0,14,.13,2.44,3)
    for z in (13,17.8): palm(x+2.7,z,7)
skyline(front=False)
for x in range(-43,46,8): palm(x,-31.2,uniform(6,10))
sea(-.66)
for i in range(33):
    mark(-48+i*3,31+sin(i),3.1,1.2,'adf9ee',-.54)
mountain(54,45,21,14)
mountain(-65,29,16,17)

mural(-.41,23,9,2.4)
# Lifeguard stairs, wraparound balcony and rescue boards overlooking the break.
for y in (2.62,3.24):
    for z in (3.57,6.72): rod(env,ivory,(-2.2,y,z),(2.18,y,z),.062)
    for x in (-2.19,2.19): rod(env,ivory,(x,y,3.57),(x,y,6.72),.062)
for x in (-2.18,-1.1,0,1.1,2.18):
    for z in (3.57,6.72): rod(env,ivory,(x,2.61,z),(x,3.27,z),.044)
for i in range(8): rod(env,accent,(-2.13,i*.34,4.92),(-2.13,i*.34,5.7),.062)
for z in (4.92,5.7): rod(env,ink,(-2.13,0,z),(-2.13,2.79,z),.047)
rod(env,ink,(0,4.79,5),(0,7,5),.052)
face(env,red,(0,7,5),(0,6,5),(0,6.3,7.4),(0,6.9,7.4))
for j,c in enumerate((orange,water,ivory)):
    oval(env,c,(1.88,1.33,4+j*.94),(.16,1.47,.39),8,6)
for x in (-32,31):
    for n in range(5): oval(env,'73953e',(x-1.3+n*.61,2.02,14),(.26,.31,.26))
    for z in (13.7,17.05):
        box(env,ivory,x-2,1,z,4,.08,.25)
        for i in range(8): box(env,'1e7872',x-1.94+i*.5,1.19,z,.23,.57,.09)
# A long row of sea-facing planters, decorative light poles and coconut palms.
for x in range(-39,42,9):
    box(terrain,'ae8064',x,-1,-31.5,5,1.56,1.22)
    for j in range(6): planter(x+j*.79,.56,-30.86,.79)
    for z in (-30.27,30.61):
        rod(terrain,teal,(x,0,z),(x,6,z),.089)
        for d in (-1,1):
            rod(terrain,teal,(x,5.1,z),(x+d*.89,5.6,z),.057)
            oval(terrain,'fff5c8',(x+d*.89,5.9,z),(.29,.43,.29))
    palm(x,31.3,uniform(4,7.5),-.5)
for i in range(20):
    z=uniform(38,62)
    x=uniform(-63,65)
    oval(terrain,pick((ivory,orange,teal)),(x,-.5,z),(2.26,.76,.85),7,4)
    rod(terrain,ivory,(x,-.5,z),(x,5.4,z),.054)
    face(terrain,pick((chalk,water,orange)),(x,5.4,z),(x,.22,z),(x+2.14,.22,z))
for x,z in ((55,4),(54,-15),(62,20)):
    mountain(x,z,uniform(8,18),14,'697c83')
for i in range(9):
    x=43.5+i*.96
    z=-31+i*3.37
    h=uniform(4,12)
    box(terrain,pick((ivory,'d89d84','e5bf83')),x,-1,z,5,h,3.3)
    for j in range(1,int(h)-1,2): box(terrain,primary,x-.04,j,z+.3,.13,1.1,2.68)
