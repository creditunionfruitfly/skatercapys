"""A walk-through retro terminal with a closed baggage circuit and apron."""
from kit import *

main('d6ecff','tile')
pickups([(-24,0),(17,0),(-1,10.2),(-19,19),(26,23),(31,-14),(0,-13),(-25,-22)],(36,-26))
bowl(1,-13,9,3,6)
streets(-18,-24,10,24,-25)
# Customs runs along the outer edge of a roller conveyor.
spawn('customs',-22,0)
rail('xray',-13,0,23,.49)
gap(0,-12.55,9.38,0,2)
for i in range(32):
    x=-13+i*.72
    rod(iron,'75929f',(x,.28,-1.42),(x,.28,-.1),.102,7)
block('belt','1a253e',-13,-1.53,23,.24,1.35,'metal')
for z in (-1.85,.9):
    block('scanner_'+str(z),chalk,-5,z,3.3,3,.32)
    box(env,primary,-4.94,.84,z-.02,3.18,.67,.37)
box(env,primary,-5,3,-1.85,3.3,.58,3.07)
for x in (-5.2,-1.75):
    for z in (-1.4,0,.95): disc(env,accent,x,3.21,z,.15,.21)
capy(pivot('npc_customs',4,0,-2.56),4,0,-2.56,1.14,primary,ink)
capy(env,1.6,0,-2.56,.98,primary,ink)
# Scanner results use pictograms of a watermelon and a skateboard.
box(env,ink,-1.67,1.5,-2.8,5.58,2.8,.13)
oval('reveal_scan','48c575',(-.06,2.98,-2.62),(1.3,1.14,.16))
oval('reveal_scan',pink,(-.06,2.98,-2.54),(1.11,.99,.16))
for i in range(6):
    a=i*tau/6
    oval('reveal_scan',ink,(-.06+.68*cos(a),2.98+.58*sin(a),-2.39),(.07,.11,.08))
box('reveal_scan',gold,1.45,2.96,-2.62,1.89,.16,.28)
for x in (1.79,3.04): oval('reveal_scan',chalk,(x,2.76,-2.4),(.12,.12,.12))
# Walkway, with a grippy belt and bright wayfinding bands.
volume('walkway_1',-18,.5,5,[27,1.2,3],travel=[11.,0.,0.])
mark(-31.5,3.5,27,3,ink)
for x in range(-30,-4,3): chevrons(x,5,accent)
for z in (3.5,6.43): mark(-31.5,z,27,.115,gold,.018)
# Carousel tangent is aligned with the approach, with no radial spokes to interrupt grinding.
spawn('carousel',-13,8)
pts=[(6*sin(i*tau/24),.45,14-6*cos(i*tau/24)) for i in range(25)]
path('carousel',pts,orange)
for i in range(24):
    a,b=i*tau/24,(i+1)*tau/24
    def p(t,r,h): return (r*sin(t),h,14-r*cos(t))
    face(env,'566679' if i%2 else '839198',p(a,5.9,.39),p(b,5.9,.39),p(b,4.3,.25),p(a,4.3,.25))
    if i%3==0:
        x,y,z=p(a,5,.3)
        box(env,pick((red,teal,orange)),x-.31,y,z-.25,.62,.59,.5)
        box(env,chalk,x-.12,y+.57,z-.06,.24,.11,.12)
ring(paint,primary,0,.03,14,4.25,.45)
gap(1,-2,2,8,1.65)
stairs('escalator',15,-18,10,4,.21)
table('wing',[(19.7,2.1),(28,2.1),(35,0)],-16,4,'f9fcff','metal',env)
gap(5,19.45,22.67,-16,4)
wall(5,-29)
ledge('glass',4,-25,15,'80dbea',.49,'metal')
# Original unbranded livery, fuselage, raised tail, paired engines and approach bridge.
def jet(x,z,y):
    oval(terrain,chalk,(x,y,z),(14,2.3,2.4),18,10)
    for i in range(-8,9):
        for d in (-1,1):
            w=2.42*(1-(i/14)**2)**.5
            oval(terrain,primary,(x+i,y+.39,z+d*w),(.24,.32,.12),5,3)
    for d in (-1,1):
        face(terrain,'d6edf1',(x-4,y,z),(x+2,y,z),(x+9,y+1,z+d*12),(x+6,y+1,z+d*12))
        face(terrain,accent,(x+6,y+1,z+d*12),(x+9,y+1,z+d*12),(x+9,y+1.7,z+d*12.75))
        rod(terrain,primary,(x-2,y-.61,z+d*5),(x+2,y-.61,z+d*5),1.14,12,.88)
        rod(terrain,ink,(x-2.07,y-.61,z+d*5),(x-2,y-.61,z+d*5),.87,12)
        rod(terrain,orange,(x-9,y-.29,z+d*1.65),(x+9,y-.29,z+d*1.65),.18)
    face(terrain,primary,(x+6,y,z),(x+11,y+7,z),(x+13,y+7,z),(x+13,y,z))
    face(terrain,orange,(x+7.3,y+1,z+.03),(x+11,y+6,z+.03),(x+12.4,y+6,z+.03))
    for dx in (-9,4): rod(terrain,ink,(x+dx,-.7,z),(x+dx,y,z),.36)
for x in (-18,22): jet(x,-35,2.7)
mark(-80,-76,160,45,'72747f',-.56)
for x in range(-42,42,6):
    box(terrain,'81c7d9',x,0,32,6,11,.4)
    box(terrain,chalk,x,0,31.7,.32,12,.86)
    box(terrain,teal,x,5,31.7,6,.28,.86)
    box(terrain,ivory,x,11,24,6,1.15,13)
for x in (-28,20):
    box(terrain,water,x,6,-31,5,3,63)
    for y in (5.92,8.94): box(terrain,chalk,x-.13,y,-31.04,5.26,.34,63.08)
    for z in range(-29,30,4): box(terrain,primary,x-.07,6,z,5.14,3,.19)
for x in (-45,46):
    disc(terrain,'bcc8ca',x,-1,-23,2,17,2.9)
    disc(terrain,primary,x,16,-23,4.5,3.7,5.3)
    disc(terrain,chalk,x,19.7,-23,5.7,1)

mural(-10.01,-13,9,3)
# A nose-on boarding bay, apron stripes and inset departure boards mark the roll-in.
jet(46,14,3.8)
for z in (-3,2):
    for x in range(-39,41,3): mark(x,z,2.22,.099,accent)
for x in (-18,7,29):
    for z in (-3,3):
        box(terrain,'496070',x,5.2,z,.094,7,.09)
    box(terrain,ink,x-.37,4.89,-3.7,.68,1.59,7.4)
    for k in range(7):
        box(terrain,accent if k%3 else teal,x-.44,5.02,-3.34+k,.12,1.17,.87)
        for j in range(3):
            box(terrain,chalk,x-.48,5.21+j*.286,-3.2+k,.14,.125,.54 if j!=2 else .28)
    box(terrain,'576e77',x-.19,12.14,-32,.38,.52,64)
for z in (12,23,-9):
    for i in range(8):
        x=38+uniform(-.25,.2)
        box(env,pick((teal,orange,red,primary)),x,.15,z+i*.71,.49,.96,.62)
        box(env,ink,x+.18,1.04,z+.09+i*.71,.16,.16,.42)
        for d in (.11,.5): oval(env,ink,(x+.17,.13,z+d+i*.71),(.093,.13,.092),6,3)
for j in range(4):
    z=-32+j*8
    box(terrain,'529cbb',44,0,z,5,9,8)
    for k in range(5): box(terrain,chalk,43.9,0,z+k*1.6,.21,9,.097)
