"""Rio · two-level terminal, paired returns and an open runway. Metres, +Z south."""
from kit import *
from terraces import arrows, bar, run
from routes import halo
sys.path.insert(0,str(Path(__file__).parent))
from terminal import dress

# A continuous mesh under the whole terminal. No lower deck inside the upper
# deck. The side grade stops at Z 32, leaving an uninterrupted L0 service lane.
H=3.32
profile=[(-108,0),(-40,0),(0,0),(2,.18),(18,3.14),(20,H),(78,H),(88,2.10),(102,2.10),(118,0),(148,0)]
def grade(x,z=0):
    for (a,u),(b,v) in zip(profile,profile[1:]):
        if a<=x<=b:
            return (u+(v-u)*(x-a)/(b-a))*max(0,min(1,(32-z)/4))
    return 0.

tags['col_floor']=dict(material='tile',pumpHills=True)
textures[deck]=('concrete',6,6)
tile=surface('surface_terminal','concrete',4.25)
cuts=[-48,-28,-22,-14,14,22,28,32,42,52]
for (a,h),(b,k) in zip(profile,profile[1:]):
    for u,v in zip(cuts,cuts[1:]):
        mat=deck if a==-40 and u>=-28 and v<=28 else tile
        tint='f2f5ef' if b<=0 else 'd8f3f7'
        col='col_floor'
        if 0<=a<20 and u in (-22,14):
            col='col_escalator' if u<0 else 'col_escalator_2'
            tint,mat='759ab0',tile
        elif 78<=a<118 and u in (-22,-14): tint,mat='fafcff',tile
        elif u>=32 or a>=118: tint='9bb2be'
        elif u==28: tint='a2ccd9'
        tags.setdefault(col,dict(material='metal'))
        for g in (col,mat):
            face(g,tint,*[(x,grade(x,z),z) for x,z in ((a,u),(a,v),(b,v),(b,u))])
volume('hazard_water',0,-2.1,0,[325,3.6,164])
spawn('start',-88,34,0,-pi/2)
pickups([(-88,20),(-54,-22),(24,-18,H),(50,-18,H),(73,-8,H),(57,18,H),(-5,18),(-55,22)],(55,-36))
nodes['yuzu_golden']=((55,H+.82,-36),{})

# Treads follow exactly the height of the underlying apron. The handrails
# end on the incline, before the two clear 20 m square landing pads.
for n,z in enumerate((-18,18),1):
    spawn('e%d_up'%n,-16,z)
    spawn('e%d_down'%n,36,z,H,pi)
    for j in range(51):
        x=j*.4
        # Butt the treads against the gold edge stripes without painting over them.
        face(paint,'456178' if j%2 else ink,*[(t,grade(t)+.021,z+d) for t,d in ((x-.1,-3.84),(x-.1,3.84),(x,3.84),(x,-3.84))])
    for side in (-1,1):
        rail_z=z+side*4.56
        bar('escalator_%d_%d'%(n,side),[(x,grade(x)) for x in (.6,2,18,19.4)],rail_z,ink,h=.63)
        for a,b in ((0,2),(2,18),(18,20)):
            for dz,c in ((3.84,gold),(4.21,primary)):
                face(paint,c,*[(t,grade(t)+.019,z+d*side) for t,d in ((a,dz),(a,dz+.16),(b,dz+.16),(b,dz))])
        for x in (-14,-6,26,34):
            arrows(x,z+side*1.25,side,primary if side>0 else ink,grade(x))
spawn('vista',37,-18,H)
spawn('boarding',-20,-18)
spawn('shops',34,-35,H)
spawn('pier',73,-18,H)

# The full 23 m roller and its approach are rotated as a unit towards the north.
def across(n,x,a,b,zwidth,low=.01,high=6):
    holes.add(record['gaps'][n]['id'])
    for suffix,z in (('start',a),('end',b)):
        volume('gap_'+record['gaps'][n]['id']+'_'+suffix,x,(low+high)/2,z,[zwidth,high-low,.54])
spawn('customs',-88,22,0,-pi/2)
spawn('gate',-88,18.5,0,-pi/2)
line('rail_xray',(-88,.081,13),(-88,.081,-10))
block('lip',accent,-88.065,-10,.13,.081,23,'metal',iron)
block('belt',ink,-89.53,-10,1.48,.046,23,'metal')
for i in range(32):
    z=12.93-i*.72
    rod(iron,'75929f',(-89.42,.039,z),(-88.1,.039,z),.034,7)
for x in (-90.78,-85.54):
    block('scanner_'+str(x),chalk,x,3.0,.32,6.7,1.35)
    for y in (.5,1.15,4.85): box(env,primary,x-.02,y,2.96,.37,.33,1.43)
    for y in (2.1,2.56,3.02): box(env,accent,x-.04,y,2.96,.4,.23,1.43)
for x in (-89.8,-86.2): mark(x,-12,.14,28,primary)
for z in (31,24,17,15,-12): arrows(z,-88,-1,accent,cross=True)
across(0,-88,12.55,-9.38,2)

# Keep the P8 radius, rail height, chord count and snap distance on both
# tangents. The sloped inner belt has actual support if a grind drops inside.
for side,key in ((1,'carousel'),(-1,'carousel_2')):
    cx,z=-59,-12*side
    def belt(i,r,y):
        a=i*tau/24
        return cx+side*r*sin(a),y,z-side*r*cos(a)
    spawn(key,cx-13*side,z-side*6,0,0 if side==1 else pi)
    path(key,[belt(i,6,.45) for i in range(25)],orange)
    col='col_belt_'+key
    tags[col]=dict(material='metal')
    for i in range(24):
        for g in (env,col):
            face(g,'657b91' if i%2 else 'a8c7d0',belt(i,6,.39),belt(i,4,.24),belt(i+1,4,.24),belt(i+1,6,.39))
            face(g,primary,belt(i,4,.24),(cx,.24,z),belt(i+1,4,.24))
        if i%3==1:
            x,_,v=belt(i,3.2,0)
            block('bag_%s_%d'%(key,i),pick((red,teal,orange)),x-.46,v-.32,.92,.65,.64,'metal',env,.24)
            box(env,chalk,x-.18,.87,v-.06,.36,.12,.12)
            for d in (-.26,.26):
                box(env,ink,x+d,.27,v-.323,.06,.635,.648)
                box(env,gold,x+d,.52,v-.332,.07,.08,.665)
        for t in (.12,.62):
            rod(iron,'b7c8d3',belt(i+t,5.86,.40),belt(i+t,4.12,.267),.023,5)
    ring(paint,ivory,cx,.253,z,3.87,.09)
gap(1,-61,-57,-18,1.7)
spawn('transfer',-35,-14,0,pi/2)
run('claim_bank',[(-4,0),(0,1.09),(4,0)],-35,6,orange,'wood',cross=True)
across(2,-35,-.77,.77,5.7,.76,6)
for z in (-14,-9,6,11): arrows(z,-35,1,orange,cross=True)
def inlay(name,a,b,y,z,c):
    # Low steel sill on a painted base. Both ends admit a straight roll-through.
    line('rail_'+name,(a,y+.081,z),(b,y+.081,z))
    x,w=min(a,b),abs(b-a)
    mark(x-1,z-.38,w+2,.76,ink,y+.016)
    block(name,c,x,z-.10,w,.081,.20,'metal',iron,y)
    for t in (-.32,.26): mark(x,z+t,w,.06,c,y+.025)
spawn('concourse',36,0,H)
inlay('concourse',46,62,H,0,orange)
for x in (41,64,70): arrows(x,0,1,orange,H)

# Moving walk and flight strips are independent of the escalator landings.
volume('walkway_1',53,H+.5,-18,[16,1.2,3.8],travel=[11.,0.,0.])
mark(45,-20,16,4,ink,H+.016)
for x in range(46,61,3): arrows(x,-18,1,gold,H+.01)
for z in (-20,-16): mark(45,z,16,.14,teal,H+.024)
spawn('wing_flight',88,-18,2.10)
spawn('apron',88,-11,2.10)
volume('launch_apron',100,2.40,-18,[1,1,4],boost=[12.,6.,0.])
mark(88,-20,12,4,'f9ad39',2.116)
mark(88,-14,12,6,teal,2.116)
for x in (89,93,97):
    arrows(x,-18,1,ink,2.11)
    arrows(x,-11,1,ivory,2.11)
for z in (-20,-16,-14,-8):
    for a,b in ((78,88),(88,102),(102,118)):
        face(paint,ink,*[(x,grade(x)+.02,z+d) for x,d in ((a,0),(a,.09),(b,.09),(b,0))])
gap(5,101.4,106.3,-18,3.96,y=3.17,h=1.68)
spawn('runway',132,37,0,pi)
spawn('street',-7,45,0,pi)
inlay('express',-15,-27,0,45,teal)
gap(3,-15.4,-26.6,45,1.8)
table('boxes',[(-64,0),(-61.35,.62),(-58.65,.62),(-56,0)],45,5)
line('ledge_boxes',(-58.65,.62,47.5),(-61.35,.62,47.5),'wood')
gap(4,-58.8,-61.2,45,5)
bowl(-52,-36,10,3,6)
mural(-63.01,-36,10,3)
wall(-30,-47,18)
ledge('glass',-30,-44,14,'80dbea',.49,'metal')
spawn('luggage',-88,-36)
dress(grade,H)
