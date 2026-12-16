"""Itaipu. Cross the crest, the high inspection bridge and the spillway basin."""
from kit import *
sys.path.append(str(Path('art/stages/morro').resolve()))
from morro_kit import bank, bench, district, elevated, roof, sign

main('c1dce9',cut=(-2.5,5,-4,4))
district(-64,'c1dce9')
tags['col_floor']['pumpHills']=True
pickups([(-23,0,2.8),(9,0),(14,8),(-4,-21)],(-37,21))
bowl(-4,-20.8,11,3.4,7,True)
streets(21,-27,2,spine_z=-12)
# An elevated headrace feeds a short high-velocity descent and outfall jump.
table('headrace',[(-33,0),(-23,2.8),(-18,2.8),(-5,0)],0,8,'d1f2ef',group=surface('precast','concrete',3.4))
launch('mist',-3.5,0,10,10.2,width=7.5)
spawn('mist_run',-9,0,2.8*4/13)
gap(0,-2.48,5.35,0,8)
mark(5,-4,8,8,'6c959a')
for i in range(6): mark(5+i*1.4,-4,.15,8,accent)
for x in (-2.2,5.2):
    for z in (-3.8,3.8):
        for i in range(24):
            oval(env,pick((chalk,'aaeff4',water)),(x+uniform(-1,1),uniform(.2,5),z+uniform(-1,1)),(.13,.36,.15),5,3)
spawn('catwalk',-27,8)
for i,x in enumerate((-19,.6),1):
    mark(x,6.8,16,2.4,'6e888d')
    rail('catwalk_'+str(i),x,8,16)
    for j in range(17): mark(x+j,6.8,.055,2.4,chalk,.018)
gap(1,-18.35,16,8,2)
transition('overflow',25,0,9,3.6,1,2,True)
ledge('drain',-11,15,18,'789aad')
gap(5,-10.55,6.65,15,2)
# The main pipe crosses the return line overhead. Water appears behind it at the seam.
for z in (14,17):
    rod(env,'285768',(18,3.68,z),(42,3.68,z),1.22,14)
    for x in range(19,42,4): rod(env,'7fa3a7',(x,3.68,z),(x+.24,3.68,z),1.33,14)
for z in (14,17):
    rod(env,water,(18,3.68,z),(18,.05,z),1.06,12,1.49)
    disc(env,water,18,0,z,1.93,.027)
volume('gag_1',18,1,15.5,[5,3,7])
for i in range(4): capy(env,17.1,0,13.4+i*1.38,.94)
for i in range(3):
    z=13.67+1.65*i
    g=pivot('npc_fish_'+str(i+1),16.25,1.7,z,travel=[1.1,1.72,0.],period=115,phase=38*i)
    oval(g,orange,(16.25,1.7,z),(.17,.36,.135))
    rod(g,gold,(16.25,1.49,z),(16.25,1.17,z),.04,5,.17)
    oval(g,ink,(16.1,1.84,z),(.04,.04,.04))
# The spillway is a continuous route. At the first crest turn left, then
# choose between the overpass, the flood channel and the drainage halfpipe.
precast=surface('precast','concrete',3.4)
def terrace(name,x,z,w,d,h):
    roof(name,x,z,w,d,h,'9caeb5','e2e3d6',precast,'concrete')
    # The ribbed buttresses form deep shadow bands beneath each deck.
    for j in range(round(w/3.5)):
        a=x+.75+j*3.5
        for u in [z,z+d]:
            box(env,'c7c7bf',a,0,u-.17,.49,h-.31,.34)
            box(env,'688694',a+.52,.18,u-.03,1.72,h-1.35,.06)
            box(iron,gold,a,h-.82,u-.19,2.4,.17,.38)

def walk(name,x,z,w,d,y):
    # A raised gangway leaves a low-level shortcut beneath it.
    bank(name,x,z+d/2,x+w,d,y,y,g=hull,c='c0e9eb',bridge=True)
    for u in (z,z+d):
        box(iron,'477384',x,y-1.12,u-.05,w,.18,.1)
        for i in range(round(w/2)):
            a=x+i*w/round(w/2)
            rod(iron,'89aabd',(a,y-1,u),(a+1,y-.23,u),.09,5)
            rod(iron,'89aabd',(a+1,y-.23,u),(a+1.96,y-1,u),.09,5)
    for i in range(round(w*2)):
        a=x+i*w/round(w*2)
        rod(iron,'698994',(a,y+.008,z),(a,y+.008,z+d),.021,5)
    for u in (z+.36,z+d-.36):
        for j in range(int(w)):
            mark(x+j,u-.085,.83,.17,ink if j%2 else accent,y+.04)

terrace('crest',-26,-50,26,8,5.9)
terrace('outlet',-26,-42,16,12,5.9)
bank('tower',-20.5,-30,-4,5,5.9,2.8,True,'e2e6cf',hull)
bank('escape',-30,-30,-10,7,5.9,0,True,'bcdfe6',hull,railing=True)
bank('flume',-4,-42,-26.3,8,5.9,0,True,'bfd6d8',hull)
path('flume',[(-8,6.35,-42),(-8,.45,-26.3)],gold)
bench('cistern',-25.9,-30.65,3.4,5.9,'7d9095')
path('riser',[(-18.28,3.25,-5.5),(-18.28,6.18,-29),(-18.28,6.32,-34)],gold)
spawn('basin',-4,-19,0,-pi/2)
spawn('crest',-19,-45.65,5.9)
# The raised west tower joins the upper catwalk and the ground-level return.
terrace('pier',-40,-62,6,32,8.2)
bank('ascent',-34,-44.8,-26,8,8.2,5.9,c='b6d5db',g=hull,bridge=True)
terrace('tower_drop',-34,-40.8,8,10.8,5.9)
path('crossbar',[(-36,8.61,-47.5),(-34,8.61,-47.5),(-26,6.31,-47.5),(-19,6.31,-47.5)],orange)
walk('highwalk',-34,-62,50,10,8.2)
bank('inspection',16,-57,26,10,8.2,5.9,c='9acbd7',g=hull,bridge=True)
for x in (-31,-7,12):
    for z in (-60.5,-53.5):
        block('trestle_'+str(x)+'_'+str(abs(int(z))), '678490',x-.52,z-.42,1.04,7.89,.84)
        box(env,accent,x-.59,3.92,z-.48,1.18,.49,.96)
        box(env,ink,x-.59,3.52,z-.48,1.18,.38,.96)
spawn('highwalk',-33,-57,8.2)
spawn('upperrail',-33,-60.45,8.2)
path('sluice',[(-27,8.64,-60.45),(-13,8.64,-60.45),(-5,8.64,-60.45)],accent)
path('underpass',[(-21,.48,-54),(-9,.48,-54)],gold)
for i,x in enumerate((-24,-8,8)):
    bench('walk_'+str(i),x,-52.94,7,8.2,'638692')
elevated('catwalk',-36.4,-56.6,9.2,2.65,-1,8.2,.85,True)
# The flood deck has both a flat high-speed line and a spine to the plant.
walk('crestway',0,-49.5,9,7.5,5.9)
# A bank folds into the flume. Even a missed upper spine feeds the bowl.
a,b=(0,5.9,-42),(9,5.9,-42)
c,d=(9,5.9,-31),(0,5.9*4.7/15.7,-31)
e=(9,5.9,-36.5)
tags['col_apron']=dict(material='metal')
for g in ('col_apron',hull):
    face(g,'b7ccc7',a,e,b)
    face(g,'b7ccc7',a,d,e)
    face(g,'b7ccc7',d,c,e)
    face(g,primary,d,(0,0,-31),(9,0,-31),c)
rod(iron,accent,d,c,.07)
path('spill',[(-1.2,6.3,-48.6),(15.5,6.3,-48.6)],gold)
terrace('spill',9,-50,30,14,5.9)
terrace('slip',9,-36,19,5,5.9)
terrace('jetty',26,-62,13,12,5.9)
bank('spill_chute',13,-31,-15.2,7,5.9,0,True,'a6ceda',hull)
path('spill_chute',[(9.5,6.33,-31),(9.5,.43,-15.2)],accent)
for side in (-1,1):
    elevated('spill_'+('west' if side<0 else 'east'),20+1.75*side,-36.5,5.95,1.25,-side,5.9,.5,True)
spawn('uppertransfer',9.5,-36.5,5.9)
bank('mist_feed',33.8,-36,-26,8.8,5.9,2.95,True,'b8deda',hull,railing=True)
terrace('mist',29,-26,11,10,2.95)
elevated('mist',35.80,-21,8.5,2.72,1,2.95,1.4,True)
bank('mist_exit',32.5,-16,-5.5,7,2.95,0,True,'cef1ea',hull)
# Ease both turbine-side runouts into the adjacent ramps. These fans share
# their boundary heights with the chutes on the far side of the crossing.
def wing(name,a,b,c,d,e):
    col='col_'+name
    tags[col]=dict(material='metal')
    for g in (col,hull):
        for pt in ((a,e,b),(d,c,e),(d,e,a)):
            face(g,'b8d5d1',*pt)
        for i,j in ((a,b),(c,d)):
            if i[1] or j[1]:
                side=[i,j]
                if j[1]: side.append((j[0],0,j[2]))
                if i[1]: side.append((i[0],0,i[2]))
                face(g,primary,*side)
    for i,j in ((a,b),(c,d)): rod(iron,accent,i,j,.063)
wing('spray',(16.5,9.05*5.9/15.8,-24.25),(29,2.95,-24.25),(29,2.95,-16),
     (16.5,.8*5.9/15.8,-16),(29,2.95,-21))
wing('wash',(22.52,0,-16),(29,2.95,-16),(29,0,-5.5),(22.52,0,-5.5),(29,6.5*2.95/10.5,-12))
spawn('mistdeck',22.1,-21,2.95-(29-22.1)*(2.95-5.8*5.9/15.8)/12.5)
# Turbine ledges and the cross-current transfer point back into the basin.
for i,(x,z) in enumerate(((21,-27.5),(-27,-6.9))):
    block('rotor_'+str(i),'6494ab',x-2.75,z-2.75,5.5,.52,5.5)
    for j in range(16):
        a=tau*j/16
        def p(t,r): return (x+r*cos(a+t),.551,z+r*sin(a+t))
        face(iron,'d7e1cd' if j%2 else ink,p(0,1),p(.18,1),p(.34,2.36),p(.04,2.45))
    ring(iron,accent,x,.54,z,2.47,.155)
    disc(iron,ink,x,.53,z,.94,.08)
    disc(iron,gold,x,.61,z,.76,.16)
    line('ledge_turbine_'+str(i),(x-2.75,.52,z+2.75),(x+2.75,.52,z+2.75),'metal')
rail('dock',-15,-13.6,7.3)
transition('pump',-36.4,-22,10,2.95,-1,1.45,True)
transition('tailrace',36,8,10,2.8,1,2,True)
wall(25.7,-28.65,2.8,2.2)
sign('CRISTA',-13.9,4.15,-29.65,.181,'+z')
sign('TURBINA',21.4,3.92,-30.64,.211,'+z')
sign('PASSARELA',-33.76,6.65,-48.48,.17,'+x')
sign('CANAL',28.73,1.63,-25.1,.162,'-x')
sign('RETORNO',-26.26,3.49,-45,.169,'-x')
spawn('runoff',-18,15)
spawn('bend',-8,24)
# Double painted lines read through the spray and frame both banks of the cut.
for d in (-1,1):
    for j in range(10):
        mark(5.03+j*.81,d*3.64-.17,.66,.34,chalk if j%2 else ink,.04)
    rod(iron,accent,(-2.5,.036,4*d),(5,.036,4*d),.071,7)
    for j in range(11):
        q=j/11
        a=-18+q*13
        y=2.8*(1-q)
        rod(iron,chalk,(a,y+.046,d*3.48),(a+.82,y-.13,d*3.48),.07,5)
chevrons(6.81,0,ink,.05,3)
chevrons(14,0,chalk,.01,2)

for x in range(-56,57,8):
    box(terrain,'adbac1',x,-5,-76,8,33,5)
    box(terrain,'d5d0b8',x,-5,-72,2.1,34,4)
    box(terrain,'478698',x+2.1,-1,-71,5.9,23,1.3)
    for j in range(7):
        face(terrain,pick(('52c5d3','4cadce','4bc0c3')),(x+2+j*.84,21,-69.6),(x+2.85+j*.84,21,-69.6),
             (x+2.85+j*.84,-1,-66.3),(x+2+j*.84,-1,-66.3))
    box(terrain,accent,x,28,-72,8,1,1)
sea()
for x in range(-54,55,24): mountain(x,77,uniform(3,9),14)

mural(-16.41,-20.8,11,3.4)
slope(-33,-23,2.8,0,8)
# Inspection bridge, pipes and stripe-painted lifting gantries frame the speed chute.
for z in (-4.26,4.26):
    for y in (.72,1.28):
        rod(iron,gold,(-33,y,z),(-23,2.8+y,z),.061)
        if z>0: rod(iron,gold,(-23,2.8+y,z),(-18,2.8+y,z),.061)
    for j in range(8):
        x=-33+j*2
        if z<0 and x>-23: continue
        y=min(2.8,j*.56)
        rod(iron,ink,(x,0,z),(x,y+1.44,z),.085)
    for x in (-18,24):
        box(env,'527f90',x-.35,0,z-.44,.7,12,.88)
        for j in range(13): box(env,accent if j%2 else ink,x-.39,j*.28,z-.48,.78,.28,.96)
for x in (-18,24):
    for y in (9.7,11.23):
        box(env,accent,x-.57,y,-6.1,1.14,.44,12.2)
    for j in range(11):
        rod(env,orange,(x-.46,10,-6+j*1.06),(x-.46,11.32,-4.99+j*1.06),.083,5)
    box(env,ink,x-.6,9.18,-1.37,1.2,.69,2.74)
    for j in range(5):
        rod(env,'fffbd7',(x-.76,9.48,j*.52-1.05),(x-.55,9.48,j*.52-1.05),.16)
# Arched outlet portals surround recessed turbines on the far powerhouse facade.
box(terrain,'78919a',45,-8,-66,5,27,127)
for z in range(-60,49,12):
    rod(terrain,ink,(44.8,8,z),(45.3,8,z),5.1,18)
    hoop(terrain,'d0dadd',(44.66,8,z),(0,1,0),(0,0,1),5.56,.59,22)
    for j in range(14):
        def p(t,r): return (44.51,8+r*cos(t*tau/14),z+r*sin(t*tau/14))
        face(terrain,'779796',p(j,1.2),p(j+.6,1.2),p(j+1.3,4.6),p(j+.7,4.93))
    rod(terrain,gold,(44,8,z),(44.88,8,z),1.35,12)
    for i in range(2):
        box(terrain,ivory,44.5,14.7+i*1.72,z-5.8,.9,.31,11.6)
        box(terrain,ink,44.7,15+i*1.72,z-5.6,.6,1.2,11.2)
for x in range(-48,49,8):
    for y in (12,18,24):
        box(terrain,'4e6471',x,y,-68.16,8,.37,1.07)
        box(terrain,accent,x,y+1,-67.53,8,.12,.14)
        for dx in (0,2,4,6):
            rod(terrain,'c4d9e8',(x+dx,y,-67.41),(x+dx,y+1,-67.41),.056)
    for j in range(5):
        oval(terrain,'aeefee',(x+uniform(0,8),uniform(-.1,.9),-66.7),(1.31,uniform(.4,1.16),1.17))

# Additional service galleries share the pier, street and fan-house apron.
sys.path.append(str(Path('art/stages/itaipu').resolve()))
from works import galleries
galleries(terrace,walk)
