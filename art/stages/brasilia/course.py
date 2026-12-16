"""White concrete, twin spires, a dome-to-saucer drop and reflecting pools."""
from kit import *
from routes import raised, arc, stair_run, halo

main('fffef4','marble')
tags['col_floor']['pumpHills']=True
pickups([(-22,0,1.5),(-1,0,3),(7,0),(12,8),(-17,14),(-2,24),(10,-14),(27,-24)],(36,21))
bowl(10,-13,10,2.48,5.5)
streets(-9,-26,8)
spawn('boxes',-8,24)
# A flattened apex and an open mouth in the inverted shell.
profile=[(-29,0),(-22,1.5),(-16,2.55),(-11,3),(0,3)]
table('dome',profile,0,8,'fffef5','marble',surface('precast','concrete',3.4))

transition('saucer',9,0,8,2.5,1)
gap(0,-.14,4,0,7.7,end_width=4)
ring(paint,'9adbd5',4,.022,0,3.14,.23)
spawn('manual',-31,8)
volume('task_1',-18,.66,8,[22,1.5,4])
for z in (6.14,9.86): mark(-29,z,24,.118,accent)
for x in range(-27,-4,5): chevrons(x,8,primary,count=2)
ledge('marble',-3,8,27,'d2e7f4',.43,'marble',1.62)
gap(1,-22,17,8,3)
# Bank a low line back onto the dry plaza after the marble grind.
table('white_exit',[(-6.8,0),(-3,.43),(24,.43),(27.8,0)],10.76,2.28,'d2e7f4','marble',surface('polished','concrete',3.6))
# Four sequential grindable edges. The water is a shallow basin beyond the rail.
spawn('pools',-37,14)
for i,x in enumerate((-28,-12.5,3,18.5),1):
    rail('pool_'+str(i),x,14,12,.41,'e6a53d')
    mark(x,14.5,12,4,'53b8c9')
    for j in range(16):
        mark(x+uniform(0,10.2),uniform(14.6,18.2),uniform(.4,1.8),.074,'abe4e4',.019)
    for z in (14.43,18.42): mark(x,z,12,.09,primary,.021)
gap(5,-27.6,30.14,14,2)
wall(-26,-29)
rail('gallery',11,-24,15)
mural(-.01,-13,10,2.48)
slope(-29,-22,1.5,0,8)
# Additional pool-side curb loop. Open corners give a clear channel for
# turning, while the short polished rails cross between the long edges.
for i,x in enumerate((-28,-12.5,3,18.5)):
    ledge('pool_'+str(i),x,18.48,9.9,'e5edee',.34,'marble',.58)
    for j in (0,1):
        u=x+(.18 if j==0 else 9.75)
        path('rim_'+str(i)+'_'+str(j),[(u,.28,16.39),(u,.47,17.36),(u,.41,18.46)],teal)
# The aiming keys taper to the lip and pick up again in the saucer.
for z in (-2.9,2.9):
    for x in range(-10,0,2): mark(x,z,1.47,.24,accent,3.032)
    for x in (1.4,3.1,4.8): mark(x,z,1.15,.21,teal,.033)
chevrons(-4,0,teal,3.04,5)
halo(4,0,0,2.53)

sys.path.insert(0,str(Path(__file__).parent))
from civic import passage
passage()
from pavilion import build
build()
from inlays import detailing, pictograms, clean_joints
detailing()
pictograms()
clean_joints()
