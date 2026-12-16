"""South wing of Colégio Ipê. Low east-west arcade and overhead exchange."""
from kit import *
from terraces import run,flight,bar,arrows

clay='c45032'
pool='13787c'
night='123359'
shell='f7e8be'
sky='78c9df'
tile=surface('school_tile','concrete',3.52)
floorboards=surface('school_floor','ply',4.3)

def school():
    # Push the old far skyline beyond the new interior, leaving the other
    # city edge, original court and all challenge markers in place.
    for i,(points,c,shade,uv) in enumerate(groups[terrain]):
        if min(z for x,y,z in points)>33:
            groups[terrain][i]=([(x,y,z+32) for x,y,z in points],c,shade,uv)
    box('col_floor',ivory,-42,-.32,30,84,.32,32)
    box(floorboards,'ebb878',-42,-.32,30,28,.32,32)
    box(tile,'f8e5c9',-14,-.32,30,28,.32,32)
    box(tile,'b0ddd1',14,-.32,30,28,.32,32)
    # Four entrances frame the two old trick lanes on either side of the hatch.
    for i,(a,b) in enumerate([(-42,-39),(-27,-14),(-6,6),(16,25),(35,42)]):
        block('entry_'+str(i),shell,a,30,b-a,10,.46,group=tile)
        for x in range(a,b-2,3):
            for y in (1.2,4.3,7.4):
                box(env,night,x+.12,y,29.91,2.54,1.73,.66)
                for j in range(2):
                    box(env,sky,x+.21+j*1.19,y+.1,29.87,1.1,1.49,.74)
                box(env,teal,x,y-.12,29.69,2.82,.15,1.04)
    for a,b,c in [(-39,-27,primary),(-14,-6,teal),(6,16,teal),(25,35,clay)]:
        box(env,c,a,7,30,b-a,3,.47)
        box(env,accent,a-.24,6.7,29.53,b-a+.48,.31,1.12)
        for x in (a,b-.23):
            box(env,c,x,0,29.91,.23,7,.65)
        arrows(26,(a+b)/2,1,c,cross=True)
    # Arcade galleries are tall enough to keep all normal jumps under the light fixtures.
    for i,c in enumerate((primary,teal,clay)):
        a=i*28-42
        block('back_'+str(i),shell,a,61.52,28,10,.48,group=tile)
        box(env,c,a,0,61.44,28,2,.1)
        for j in range(7):
            x=a+j*4
            box(env,night,x+.06,4.88,61.36,3.91,4.23,.14)
            for k in range(3):
                box(env,sky if (j+k)%2 else '5a94ac',x+.17+k*1.28,5,61.27,1.18,3.95,.13)
            box(env,c,x+.04,4.69,61.06,3.99,.19,.51)
        for z in (30.3,37.5,46,54.5,61.45):
            box(env,c,a,9.45,z,28,.63,.3)
            for x in (a+.3,a+27.4):
                rod(iron,c,(x,6.8,z+.14),(x+(3 if x<a+14 else -3),9.5,z+.14),.118,6)
            if i!=1:
                for x in (a+4,a+16):
                    box(env,ink,x,9.18,z-.18,8,.29,.66)
                    box(env,'fffcda',x+.11,9.08,z-.09,7.78,.12,.48)
        for j in range(14):
            x=a+2*j
            if i!=1 or j<2 or j>11:
                box(env,'c8deca' if j%2 else 'dde0c4',x,10,30,2,.31,32)
            box(iron,night,x,9.84,30,.116,.33,32)
        for x in (a,a+27.7):
            for z in (30,61): box(env,c,x,0,z,.32,10,.4)
    for x in (-42,41.6):
        block('shell_'+str(x),shell,x,30,.4,10,32,group=tile)
    # Interior dividing walls have open ground and upper crossings.
    for j,x in enumerate((-14,14)):
        for i,(lo,hi) in enumerate([(30,38),(57.8,61.5)]):
            block('wing_%d_%d'%(j,i),night,x-.19,lo,.38,10,hi-lo)
        box(env,night,x-.19,7.7,38,.38,2.3,19.8)
        for z in (38,57.8):box(env,accent,x-.27,.05,z-.16,.54,7.72,.32)
    # Upper circuit. Both banks meet the edge of the gallery without a seam.
    for name,x in [('gym_bank',-21),('canteen_bank',30)]:
        profile=[(33,0),(41,2.1),(51,3.6)]
        run(name,profile[:2],x,6,'f6bb66',cross=True)
        run(name+'_span',profile[1:],x,6,'f6bb66',cross=True,bridge=True)
        bar(name,profile,x-2.79,cross=True)
        arrows(31,x,1,primary,cross=True)
    bridge=[(-24,3.6),(33,3.6)]
    run('gallery',bridge,54,6,'ffdc93',bridge=True)
    bar('gallery',bridge,56.7,clay)
    for x in (-22,-16,0,23):
        arrows(x,54,1,primary,3.6)
    arrows(31,54,-1,primary,3.6)
    for z in (24,16,10): arrows(z,27.9,-1,pool,cross=True)
    # A suspended crossing from the second goal roof leads above lunch,
    # through the east atrium opening and out onto the viewing balcony.
    spur=[(3.5,2),(11,4.1),(30,4.1),(51,3.6)]
    run('crossing',spur,11,5.7,'b7ead4',cross=True,bridge=True)
    bar('crossing',spur,8.32,clay,cross=True)
    for z in (12,24,28):arrows(z,11,1,primary,4.1,True)
    for d in (-1,1):
        for x in range(-36,35,6):
            mark(x,46+d*2.34,3,.12,chalk)
    for x in (-35,-19,-10,4,20,32):
        arrows(x,46,1,pool)
    path('school_relay',[(-31,.39,44.12),(-25,.39,44.12)],accent)
    path('library_track',[(-6,.39,44.12),(9,.39,44.12)],teal)
    path('tray_track',[(15,.39,44.12),(24,.39,44.12)],clay)
    for x in [-31,-28,-25,*range(-6,10,3),15,18,21,24]:
        box(iron,ink,x,0,44.07,.1,.34,.1)
    gym()
    atrium()
    canteen()
    spawn('gym',-34,25,0,pi/2)
    spawn('relay',-37,46)
    spawn('locker',-21,32.4,0,pi/2)
    spawn('gallery',-21,54,3.6)
    spawn('skywalk',11,0,2,pi/2)
    spawn('cafeteria',30,30.8,0,pi/2)
    spawn('atrium',-10,25,0,pi/2)
    spawn('books',-11.8,44.12)
    staff()

def gym():
    # A maple futsal court under hanging backboards. The flat aisle is
    # continuous beneath the access ramp and under the upper bleachers.
    for x in (-38,-26):
        mark(x,32,.11,27,chalk)
    for z in (32,45.5,59):
        mark(-38,z,12,.1,chalk)
    ring(paint,chalk,-32,.022,45.5,2.8)
    for side,z in ((1,32),(-1,59)):
        for x in (-34.2,-29.8):
            mark(x,min(z,z+side*4),.11,4,chalk)
        ring(paint,chalk,-32,.018,z+side*4,1.65,.09)
        box(env,night,-33.69,3.38,z-.115,3.38,2.08,.23)
        box(env,chalk,-33.5,3.54,z-.14,3,1.74,.28)
        box(env,clay,-32.56,3.73,z-.16,1.12,.89,.32)
        box(env,ivory,-32.44,3.84,z-.17,.88,.68,.34)
        for d in (-1,1):
            rod(iron,night,(-32+d,5.14,z),(-32+d,9.82,z),.07)
        ring(iron,orange,-32,3.71,z+side*.68,.62,.085)
        for j in range(10):
            u=tau*j/10
            rod(trim,chalk,(-32+cos(u)*.6,3.68,z+side*.68+sin(u)*.6),
                (-32+cos(u+.37)*.39,3.11,z+side*.68+sin(u+.37)*.39),.018,4)
    transition('team',-37.4,55.6,7.1,2.35,-1,1.5)
    for j in range(4):
        x=-41.6+j*.86
        h=1.6-j*.4
        block('bleacher_row'+str(j),primary,x,32,.86,h,9)
        box(env,accent if j%2 else chalk,x,h,32,.86,.043,9)
        line('ledge_steps'+str(j),(x+.84,h,32),(x+.84,h,41),'wood')
    for i in range(8):
        x=-40.4+i*3.1
        box(env,primary if i%2 else clay,x,6.33,61,1.95,2.97,.1)
        for d in (-1,1):
            face(trim,accent,(x,6.35,60.92),(x+1.95,6.35,60.92),(x+.975,5.61,60.92))
        box(env,chalk,x+.42,7.9,60.91,1.11,.16,.07)
    badge(-41.43,5,46,3.14,1)
    for j in range(10):
        box(env,primary,-41.54,.01,31+j*3,.14,2.57,2.8)
        box(env,accent,-41.53,2.61,31+j*3,.16,.15,2.8)

def atrium():
    # The gym and cafeteria flank a bright open lantern. Floating paper
    # blossoms and warm brass rings repeat the floor rosette overhead.
    for j in range(7):
        ring(paint,teal if j%2 else accent,-1,.02,46,j*.81+.7,.08)
    for radius,y,c in ((5.9,9.4,teal),(4.6,8.7,accent),(3.36,7.98,clay)):
        ring(iron,c,-1,y,46,radius,.15)
    for i in range(12):
        u=i*tau/12
        x,z=-1+cos(u)*4.6,46+sin(u)*4.6
        y=7.8+(i%3)*.62
        rod(iron,night,(x,10,z),(x,y,z),.021,4)
        for j in range(5):
            a=j*tau/5
            oval(env,'ffbf32' if i%2 else 'ffe685',(x+.51*cos(a),y,z+.51*sin(a)),(.44,.33,.45),6,3)
        oval(env,orange,(x,y-.23,z),(.34,.36,.34))
    # Book display islands double as linked grinding ledges.
    for j,x in enumerate((-4,2)):
        ledge('library_'+str(j),x,39.36,4.35,teal,.69,'wood',1.68)
        box(trim,'e4ab6e',x-.06,.68,39.27,4.47,.06,1.83)
        for n in range(28):
            box(env,(clay,chalk,accent,primary)[n%4],x+.14+n*.146,.06,41.05,.12,.44+.045*(n%4),.032)
    for j in range(13):
        x=-12+j*1.87
        box(env,'533c40',x,.1,60.58,1.84,3.31,.86)
        for shelf in range(4):
            y=.26+.78*shelf
            box(env,'da9262',x-.04,y-.1,60.48,1.92,.13,.99)
            for i in range(8):
                box(env,pick((pool,clay,ivory,primary,gold)),x+.11+i*.201,y,60.49,.18,uniform(.38,.68),.53)
    tags['col_stacks']=dict(material='wood')
    box('col_stacks','905138',-12,0,60.47,24.3,3.5,.96)
    for j,x in enumerate((-10,7)):
        arrows(35,x,1,teal,cross=True)
    for x in (-13.3,-6.8,6.7):
        block('garden_'+str(x),teal,x-.79,33.3,1.58,.51,1.58)
        planter(x,.51,34.1,1.6)

def canteen():
    # Tiled buffet and fruit bowls. Two bench islands flank the level lane.
    block('kitchen',teal,39.35,31,2.22,1.06,29)
    for i in range(14):
        z=31+i*2
        for h in range(3):
            box(env,chalk if (i+h)%2 else '55bdbc',39.31,h*.33,z,.1,.315,1.99)
        box(trim,'ecbb84',39.18,1.04,z,2.46,.09,2.02)
        box(iron,night,39.54,1.11,z+.16,1.61,.09,1.56)
        for j in range(6):
            oval(env,(leaf,orange,'f4d057','b1d973')[i%4],
                (39.94+.68*(j%2),1.29,z+.4+.48*(j//2)),(.27,.19,.218))
        box(env,clay if i%2 else chalk,39.09,3.6,z,2.6,.34,2)
        box(env,clay if i%2 else chalk,39.09,3.17,z,.135,.44,2)
    for i,x in enumerate((16.3,34.4)):
        for j,z in enumerate((37.5,49.8)):
            name='lunch_island_%d_%d'%(i,j)
            ledge(name,x,z,4.4,'ffb75d',.72,'wood',1.62)
            for side in (-1,1):
                a=z+.67+side*1.74
                block(name+'_seat'+str(side),clay,x+.31,a,3.76,.33,.43,'wood')
                box(env,'ffd977',x+.25,.31,a-.04,3.88,.064,.52)
            for dx in range(4):
                box(env,ivory,x+.25+dx,.718,z+.23,.89,.046,.56)
    for z in (33.7,42.5,46.3,55):
        rod(iron,ink,(37,10,z),(37,4.1,z),.055)
        disc(iron,accent,37,3.84,z,.73,.51,.31,12)
        disc(env,'ffffcc',37,3.78,z,.65,.075,n=12)

def staff():
    # Separate limbs let feet push off as a staff member clears the lane.
    for i,(x,y,z,coat,sidestep) in enumerate([(-28,0,46,primary,3.25),(-4,0,45.7,teal,3.85),
            (22,0,46,clay,3.15),(2,3.6,54,'8841a1',1.98)]):
        name='staff_'+str(i)
        g=pivot(name,x,y,z,refuge=sidestep)
        def ell(color,a,b,c,r,h,d):
            oval(g,color,(x+a,y+b,z+c),(r,h,d),9,5)
        ell(coat,0,.76,0,.36,.46,.39)
        ell('c88547',-.04,1.35,0,.43,.37,.378)
        ell('80402d',-.38,1.22,0,.268,.216,.31)
        for side in (-1,1):
            ell(ink,-.59,1.31,.115*side,.04,.05,.05)
            ell('754237',.072,1.665,.245*side,.074,.137,.089)
            ell('d98c62',.026,1.686,.261*side,.05,.086,.051)
            ell(ink,-.34,1.464,.231*side,.057,.067,.053)
            ell(chalk,-.384,1.49,.234*side,.018,.016,.023)
            if i in (1,3):
                hoop(g,ink,(-.409+x,y+1.465,z+.228*side),(0,0,1),(0,1,0),.113,.021,10)
            rod(g,accent,(x-.23,y+1.05,z+.2*side),(x-.38,y+.74,z),.023)
            for label,h,r in [('arm',.91,.11),('leg',.434,.132)]:
                dz=side*(.375 if label=='arm' else .17)
                limb=pivot(name+'_'+label+str(side),x,y+h,z+dz)
                rod(limb,coat if label=='arm' else night,(x,y+h,z+dz),(x-.058,y+h-.295,z+dz),r)
                oval(limb,'80402d' if label=='arm' else ink,(x-.101,y+h-.328,z+dz),(.17,.113,.112))
        box(g,chalk,x-.386,y+.61,z-.102,.032,.18,.204)
        box(g,night,x-.397,y+.656,z-.064,.021,.054,.128)
        if i==0:
            disc(g,clay,x,y+1.61,z,.364,.11,.295,10)
            box(g,clay,x-.55,y+1.616,z-.308,.48,.048,.616)
        if i==2:
            disc(g,chalk,x,y+1.6,z,.32,.25,.39,10)
            box(g,chalk,x-.32,y+.44,z-.27,.11,.38,.54)
