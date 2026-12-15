"""A walk-through retro terminal with a closed baggage circuit and apron."""
from kit import *
from terraces import run,flight,bar,arrows

main('d6ecff','tile')
tags['col_floor']['pumpHills']=True
pickups([(-24,0),(17,0),(-1,10.2),(-19,19),(26,23),(31,-14),(0,-13),(-25,-22)],(36,-26))
bowl(1,-13,9,3,6)
streets(-18,-24,10,24,-25)
# Customs runs along the outer edge of a roller conveyor.
spawn('customs',-22,0)
# The rim is flush enough to coast across. W / grind still catches its full run.
line('rail_xray',(-13,.081,0),(10,.081,0))
block('lip',accent,-13,-.065,23,.081,.13,'metal',iron)
for x in (-16,-13.5,11.8): arrows(x,0,1,accent)
arrows(14,0,-1,primary)
for side in (-1,1):
    for x in (-15,10): mark(x,side*1.78,3,.16,primary)
    mark(-12,side*1.78,22,.16,primary)
spawn('gate',-18.5,0)
gap(0,-12.55,9.38,0,2)
for i in range(32):
    x=-13+i*.72
    rod(iron,'75929f',(x,.039,-1.42),(x,.039,-.1),.034,7)
block('belt','1a253e',-13,-1.53,23,.046,1.48,'metal')
# Instead of a closed tunnel, an open scanner arch gives the chase camera
# and off-centre entries an unobstructed view of the marked exit.
for z in (-2.78,2.46):
    block('scanner_'+str(z),chalk,-4.32,z,1.35,5.5,.32)
    for y in (.5,1.15,4):
        box(env,primary,-4.36,y,z-.02,1.43,.33,.37)
    for y in (2.1,2.56,3.02):
        box(env,accent,-4.38,y,z-.04,1.47,.23,.43)
box(env,primary,-4.32,5.5,-2.78,1.35,.58,5.56)
for x in (-4.32,-3.02):
    for z in (-2,0,2): disc(env,accent,x,5.69,z,.15,.21)
capy(pivot('npc_customs',4,0,-2.4),4,0,-2.4,1.14,primary,ink)
capy(env,1.6,0,-2.4,.98,primary,ink)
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
# The north express escalator meets the transverse bridge above the apron.
flight('escalator',10.7,-20.96,9,4.635,0,2.1)
run('service_belt',[(10.7,0),(19.7,2.1)],-14.925,2.8,'acc4ce','metal')
for j,z in enumerate((-18.61,-16.22)):
    bar('escalator_'+str(j),[(10.7,0),(19.7,2.1),(22,2.1)],z,primary)
spawn('apron',4.7,-18.91)
spawn('wing_flight',20.4,-16,2.1)
run('wing',[(19.7,2.1),(27.2,2.1),(35,0)],-17.21,7.5,'f9fcff','metal')
# Forward strip gives a wing launch, leaving the inner edge rollable both ways.
volume('launch_apron',25.6,2.45,-16,[1,1.15,3.2],boost=[9.1,5.05,0.])
mark(24.52,-17.55,1.5,3.1,primary,2.115)
arrows(24.6,-16,1,accent,2.117)
arrows(35.6,-16.1,1,primary)
for x in (21,23.15,26.3): mark(x,-20.88,.075,7.36,'98b5cc',2.11)
# The long glass skybridge is also an overhead crossing. A low service path
# stays open between the glass counter line and the bank to the wing.
run('boarding', [(-13.9,0),(-3,3.32)],-22.93,3.45,'c4eeff','metal')
run('skybridge',[(-3,3.32),(10,3.32),(18,2.1),(24,2.1)],-22.93,3.45,'c4eeff','metal',bridge=True)
run('gate_neck',[(-21.205,2.1),(-20.96,2.1)],21.85,4.30,'c4eeff','metal',cross=True,bridge=True)
for z in (-24.43,-21.36):
    bar('sill_'+str(int(-z)),[(-13.9,0),(-3,3.32),(10,3.32),(18,2.1)],z,primary,h=.42)
    for i in range(13):
        x=i-3
        box(env,'75d2ed',x,3.33,z,.91,.32,.064)
        box(env,chalk,x+.91,3.33,z,.087,.4,.064)
for x in (-1,5,11,16):
    y=3.07-max(0,x-10)*.1525
    box(env,'1b4775',x,0,-23.97,.44,y,.44)
    box(env,primary,x-.34,y-.42,-24.22,1.24,.42,2.1)
for x in (-17,-1,5): arrows(x,-22.93,1,primary,0 if x< -10 else 3.32)
spawn('boarding',-15.5,-22.93)
spawn('vista',2,-22.93,3.32,.18)
gap(5,25.62,30.88,-16,3.2)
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
jet(-18,-35,2.7)
# The boarding ramp meets the inboard tip of this aircraft's right wing.
jet(18,-33.75,1.1)
run('wing_root',[(-24.65,2.1),(-20.96,2.1)],25.61,3.22,'f9fcff','metal',cross=True,bridge=True)
mark(-80,-76,160,45,'72747f',-.56)
for x in range(-42,42,6):
    box(terrain,'81c7d9',x,0,32,6,11,.4)
    box(terrain,chalk,x,0,31.7,.32,12,.86)
    box(terrain,teal,x,5,31.7,6,.28,.86)
    box(terrain,ivory,x,11,24,6,1.15,13)
for x in (-28,20):
    box(terrain,water,x,9,-31,5,2.5,63)
    for y in (8.92,11.44): box(terrain,chalk,x-.13,y,-31.04,5.26,.34,63.08)
    for z in range(-29,30,4): box(terrain,primary,x-.07,9,z,5.14,2.5,.19)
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

# Three oversized cases alternate between the walkway, baggage claim and the
# apron. Flat woven handles sit below the grindable rim on each side.
for i,(x,z,c) in enumerate(((-23,13,orange),(11,13,teal),(12,5,primary))):
    name='bag_'+str(i)
    profile=[(x-3,0),(x,.83),(x+4,.83),(x+7,0)]
    run(name,profile,z,3.2,c,'metal')
    bar(name,profile,z+1.47,accent,h=.26)
    for u in (.53,3.28):
        box(env,ink,x+u,.81,z-1.61,.17,.046,3.22)
        for side in (-1,1): box(env,ink,x+u,.04,z+side*1.61,.17,.78,.10)
    for side in (-1,1):
        v=z+side*1.62
        box(env,chalk,x+1.37,.54,v,1.16,.13,.083)
        for u in (1.37,2.41):
            box(env,chalk,x+u,.31,v,.12,.24,.083)
    arrows(x-5,z,1,primary)
for i,x in enumerate((-20,11)):
    ledge('boarding_seat_'+str(i),x,17.8,6,'2995b2',.4,'metal',.52)
    for j in range(5):
        box(env,accent,x+.18+1.15*j,.398,17.82,.73,.044,.46)
for x in (-21,-15): arrows(x,8,1,primary)
for z in (-9,10): arrows(z,32.5,-1,primary,cross=True)
transition('apron',31.5,12,6,2.28,1,.83,True)
rail('checkin',-29,-9.13,7,.47,primary)
run('suitcase',[(-28,0),(-25,.63),(-19,.63),(-16,0)],-16,3.62,'fa9237')
spawn('luggage',-30,13)
