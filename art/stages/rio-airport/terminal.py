"""Airport fittings, handmade pictograms and wayfinding. Local to Stage 07."""
from kit import *
from terraces import arrows,bar,run

def desk(key,x,z,y,c,people=2):
    # A single collidable kiosk encloses the counter and all staff feet.
    block(key,c,x-1.9,z-1.4,3.8,1.12,2.8,'metal',env,y)
    box(env,ink,x-1.94,y+1.10,z-1.44,3.88,.08,2.88)
    for i in range(people):
        capy(env,x-.8+1.6*i,y+1.17,z,.91,primary if i else orange,ink)
    for side in (-1,1):
        box(env,gold,x-1.91,y+.82,z+side*1.4-.03,3.82,.12,.06)
        box(env,ivory,x+side*1.9-.03,y+.82,z-1.4,.06,.12,2.8)

def dress(grade,H):
    # X-ray readout is over the north-facing aperture and visible on the way in.
    box(env,primary,-91.2,6.7,2.94,6.4,.56,1.5)
    box(env,ink,-91.1,7.26,3.8,6.2,2.9,.48)
    oval('reveal_scan','48c575',(-89.23,8.68,4.28),(1.33,1.20,.16))
    oval('reveal_scan',pink,(-89.23,8.68,4.36),(1.11,.99,.16))
    for i in range(6):
        a=i*tau/6
        oval('reveal_scan',ink,(-89.23+.68*cos(a),8.68+.58*sin(a),4.52),(.07,.11,.08))
    box('reveal_scan',gold,-87.6,8.52,4.27,2.02,.16,.28)
    for x in (-87.3,-85.92): oval('reveal_scan',chalk,(x,8.32,4.39),(.12,.12,.12))
    desk('customs',-75,3,0,teal,0)
    capy(pivot('npc_customs',-75,1.17,3),-75,1.17,3,1.21,primary,ink)
    for i,z in enumerate((-23,-11,1,13,25,37)):
        desk('staff_'+str(i),-103,z,0,primary if i%2 else teal)
    for i,(x,z,c) in enumerate(((45,-29,orange),(55,-43,primary),(66,-29,teal),(28,-46,orange))):
        # Full-height retail bays alternate between the two sides of the gallery.
        block('shop_'+str(i),c,x-3.8,z-2.35,7.6,5.1,4.7,'tile',env,H)
    block('lift','2787ae',24,-2.8,6,8.5,5.6,'metal',env,H)
    for i,x in enumerate((-36,-17)):
        z=-32
        seq=[(x-3,0),(x,.83),(x+4,.83),(x+7,0)]
        run('bag_'+str(i),seq,z,3.2,orange if i else teal,'metal')
        bar('bag_'+str(i),seq,z+1.47,accent,h=.26)
    # Original terminal quarter and a secondary check-in rail beside the apron.
    transition('apron',133,6,8,2.28,1,.83,True)
    rail('checkin',-93,-30,12,.47,primary)


    wayfinding(H)
    arcade(H)
    airside(grade,H)
    halls(grade,H)
    detail(grade,H)

# Split-flap signs in an original 5 x 7 alphabet. A single batched mesh keeps
# the signs available on Low and contains no browser text or operator logo.
glyph={
' ':'00000000000000','0':'0e11131519110e','1':'040c040404040e','2':'0e11010204081f','7':'1f010204080808',
'A':'0e11111f111111','B':'1e11111e11111e','C':'0f10101010100f','D':'1e11111111111e','E':'1f10101e10101f',
'F':'1f10101e101010','G':'0f10101311110e','I':'0e04040404040e','J':'0702020212120c','L':'1010101010101f',
'M':'111b1515111111','N':'11191915131311','O':'0e11111111110e','P':'1e11111e101010','Q':'0e11111115120d',
'R':'1e11111e141211','S':'0f10100e01011e','T':'1f040404040404','U':'1111111111110e','V':'11111111110a04',
'X':'11110a040a1111','>':'0004021f020400','<':'0004081f080400'}
def panel(s,x,y,z,normal,width,c=ink,fg=ivory):
    # Positive face Z reads east, negative face X reads south.
    a,b=normal
    pitch=width/(6*len(s)+1)
    def point(u,v,k=0): return x+b*u+a*k,y+v,z-a*u+b*k
    def stamp(u,v,w,h,t,k=0):
        face(paint,t,point(u,v,k),point(u+w,v,k),point(u+w,v+h,k),point(u,v+h,k))
    stamp(-width*.5,-pitch*5,width,10*pitch,c)
    stamp(-width*.5,-pitch*5,width,.44*pitch,gold,.012)
    for i,ch in enumerate(s):
        for j,row in enumerate(bytes.fromhex(glyph[{'Ã':'A','É':'E','Í':'I'}.get(ch,ch)])):
            for col in range(5):
                if row & 1<<(4-col):
                    stamp((1+6*i+col)*pitch-width/2,(2.5-j)*pitch,pitch*.93,pitch*.94,fg,.021)
        if ch in 'ÉÍÃ':
            stamp((3+6*i)*pitch-width/2,3.98*pitch,1.6*pitch,.52*pitch,fg,.021)
            if ch=='Ã': stamp((2+6*i)*pitch-width/2,3.65*pitch,1.2*pitch,.53*pitch,fg,.021)

def wayfinding(H):
    route='1065bb'
    # A through-line on each floor, with short recovery turns after each trick.
    for x,z,d,y in [(-79,-22,1,0),(-39,-22,1,0),(-26,-18,1,0),(-24,18,-1,0),
                    (-48,22,-1,0),(-70,22,-1,0),(43,-18,1,H),(65,-18,1,H),
                    (67,18,-1,H),(54,18,-1,H),(43,18,-1,H)]:
        arrows(x,z,d,route,y)
    for z in (-9,-3,5,11): arrows(z,73,1,route,H,cross=True)
    for z in (-22,22):
        for x in range(-81,-41,4): mark(x,z-.13,2.32,.26,route)
    for z in (-26,26):
        for x in range(-78,-44,5): mark(x,z,2.3,.1,primary)
    for x in range(-82,131,7): arrows(x,37,-1,ivory)
    for z in (-15,-6,3,12,21,30): arrows(z,142,1,ivory,cross=True)
    for z in (32.1,41.74):
        mark(-80,z,214,.16,gold)
        mark(-80,z+.21,214,.06,ink)
    for x in (-73,-33,42,77,120):
        for j in range(9): mark(x,32.75+j,1.85,.40,ivory)
    # Each sign has two faces. The silhouette and destination change at the return.
    for z,n in ((-18,'E1'),(18,'E2')):
        box(terrain,ink,9.7,10.2,z-6,.6,2.9,12)
        panel(n+' EMBARQUE',9.66,11.72,z,(-1,0),11.8,ink,gold)
        panel(n+' BAGAGEM',10.34,11.72,z,(1,0),11.8,ink,gold)
        for side in (-1,1):
            rod(terrain,ink,(10,13.1,z+side*5.3),(10,16.6,z+side*5.3),.06)
        for x in (-17,21):
            for edge in (-4,4): mark(x,z+edge,16,.1,route,H+.01 if x>0 else .012)
    # The real routes stay clear under the signs and over the striped wing.
    for z,n in ((-12,'01'),(12,'02')):
        box(terrain,ink,-64,7.1,z-.23,10,2.1,.46)
        for side in (1,-1):
            panel('BAGAGEM '+n,-59,8.18,z+.26*side,(0,side),9.84,ink,gold)
            rod(terrain,ink,(-59+side*4,9.2,z),(-59+side*4,17,z),.072)
    box(terrain,ink,71.5,10.6,-24,.48,3.55,12)
    panel('PORTÃO 07',71.47,12.44,-18,(-1,0),11.77,ink,gold)
    panel('RETORNO',72.01,12.44,-18,(1,0),11.5)
    for x in (79,85):
        for z in (-20,-16,-14,-8):
            rod(iron,ivory,(x,3.32-(x-78)*.122+.02,z),(x+1.8,3.32-(x+1.8-78)*.122+.02,z),.06)
    for j in range(12):
        x=102+j*1.3
        h=2.10-(x-102)*2.10/16
        rod(iron,ivory,(x,h+.03,-20),(x,h+.03,-8),.037,5)
    for x in (121,124,127): arrows(x,-18,1,gold)
    for x in (121,124,127): arrows(x,-11,1,ivory)
    # Arrival screens are set clear of the full length of the scanner rim.
    for x in (-96,-80):
        box(terrain,ink,x-4,7.4,3.17,8,2.29,.65)
        panel('RAIOS X' if x==-96 else '01  >',x,8.54,3.84,(0,1),7.20)
    box(terrain,ink,-97,6.22,19,18,2.68,.47)
    panel('BAGAGEM 01  >',-88,7.62,19.52,(0,1),17,ink,gold)
    for x in (-96,-80):
        rod(terrain,ink,(x,8.9,19.23),(x,15.16,19.23),.07)

def arcade(H):
    # Arched roof trusses, slatted sunshades and strips of visible sky.
    for x0,x1,z0,z1,y in ((-108,-21,-48,30,14),(41,78,-48,28,16.5)):
        for j in range(9):
            a=z0+j*(z1-z0)/9
            b=a+(z1-z0)/9
            h1=y+3.4*sin(j*pi/9)
            h2=y+3.4*sin((j+1)*pi/9)
            if j not in (1,4,7):
                face(terrain,'bedde6',(x0,h1,a),(x1,h1,a),(x1,h2,b),(x0,h2,b))
            box(terrain,chalk,x0,h1-.32,a,x1-x0,.36,.34)
            for i in range(x0,x1,8):
                rod(terrain,primary,(i,h1-.34,a),(i,h2-.34,b),.21,6)
                rod(terrain,ivory,(i,h1-1,a),(i,h2-1,b),.08,6)
                rod(terrain,teal,(i,h1-1,a),(i,h2-.34,b),.06,5)
                if j%2==1: box(terrain,'fffbd2',i+.5,h1-.68,a,5.9,.09,.48)
    for x in (-21,40):
        box(terrain,teal,x,16,-28,1,.86,56)
    for z in (-24,-12,0,12,24):
        box(terrain,ivory,-20,16.55,z,61,.35,1.04)
    # Apron-facing window wall. Open views between tinted lower panels.
    for x in range(-108,77,8):
        box(terrain,'a5d7e2',x,0,-49,8,5.1,.28)
        box(terrain,ink,x,5,-48.9,8,.22,.35)
        box(terrain,chalk,x,-.3,-49,.44,16.75,.98)
        box(terrain,teal,x,12.2,-49,8,2,.57)
    for z in range(-48,48,8):
        box(terrain,'7fbece',-109,-.4,z,.6,12,8)
        box(terrain,ivory,-108.8,-.2,z,.72,14,.32)
        for y in (3.7,8.3,11.5): box(terrain,primary,-108.8,y,z,.74,.27,8)
    # Lift core, open shop aisles and four individual display windows.
    for side in (-1,1):
        for j in range(3):
            box(env,'b8ede9',24+j*2.02,H+.5,side*2.82-.03,1.90,5,.06)
            box(env,chalk,24+j*2.02,H+.4,side*2.82-.08,.09,5.3,.15)
        panel('< >',27,H+6.91,side*2.86,(0,side),2.73)
    for i,(x,z,c,label) in enumerate(((45,-29,orange,'CAFÉ'),(55,-43,primary,'LIVROS'),
                                     (66,-29,teal,'FRUTAS'),(28,-46,orange,'LOJAS'))):
        for d in (-1,1):
            box(env,ink,x-3.38,H+.62,z+d*2.35-.024,6.76,2.42,.048)
            for u in range(11):
                box(env,c if u%2 else ivory,x-3.85+u*.7,H+3.05,z+d*2.77-.49,.7,.45,.98)
            panel(label,x,H+4.22,z+d*2.41,(0,d),4.6,c if i in (1,2) else ink)
            for k in range(8):
                w=x-2.91+k*.81
                tone=(gold,ivory,orange,pink,teal)[(k+i)%5]
                if i==2:
                    oval(env,tone,(w,H+1.38,z+d*2.43),(.33,.39,.08),7,4)
                    oval(env,leaf,(w+.14,H+1.82,z+d*2.43),(.21,.12,.08))
                elif i==0:
                    box(env,ivory,w-.22,H+1.03,z+d*2.42-.04,.46,.59,.08)
                    box(env,orange,w-.24,H+1.3,z+d*2.5-.02,.5,.16,.04)
                else:
                    box(env,tone,w-.32,H+.76,z+d*2.39-.03,.6,1+((k+2)%3)*.27,.06)
                box(env,ivory,w-.32,H+.72,z+d*2.44-.02,.6,.07,.05)
        box(env,ivory,x-3.96,H+5.1,z-2.45,7.92,.22,4.9)
    for j,(x,z) in enumerate(((49,-7),(61,8),(48,25),(66,25),(-26,-8),(-28,10),(-98,-38),(-74,-38))):
        y=0 if x<0 else H
        block('bench_'+str(j),primary,x-2.85,z-.60,5.7,.55,1.20,'metal',env,y)
        for k in range(5):
            box(env,orange if k==0 else teal,x-2.71+1.1*k,y+.54,z-.55,1.02,.098,1.08)
        for side in (-1,1):
            capy(env,x+1.12*side,y+.63,z,.97,pick((primary,teal,ivory)),pick((pink,orange,ink)))
    for x,z,y in ((-25,-19,0),(-25,19,0),(52,-22,H),(56,14,H)):
        for i in range(7):
            m=x-3.5+i
            box(terrain,primary,m,y+7.2,z,.84,1.7,.18)
            for j in range(3):
                box(terrain,gold if j==0 else ivory,m+.11,y+7.54+j*.45,z-.03,.56,.13,.24)
    for j,x in enumerate((-100,-80,-42)):
        desk('checkin_'+str(j),x,-44,0,teal if j else primary,1)
    # A raised north glass passage across the shops, with room to ride underneath.
    span=[(-18,0,-40),(5,7.5,-40),(18,9.7,-40),(22,9.7,-40),(42,3.32,-40)]
    from routes import raised
    raised('gallery',span,4.3,'8ad1e8',edge=ivory,rail_side=-1,stripe=True)
    spawn('gallery',-30,-40)
    # Seal the low ends. The middle opening leaves 6+ m above the plaza.
    for i,(a,b) in enumerate(((0,1),(3,4))):
        wall='col_skirt_'+str(i)
        tags[wall]=dict(material='metal')
        x,y,z=span[a]
        u,v,w=span[b]
        for g in (env,wall):
            for side in (-2.15,2.15):
                face(g,primary,(x,y-.28,z+side),(u,v-.28,z+side),(u,-.36,z+side),(x,-.36,z+side))
            t,h,z=span[1 if i==0 else 3]
            face(g,teal,(t,0,z-2.15),(t,0,z+2.15),(t,h-.28,z+2.15),(t,h-.28,z-2.15))
    for x,y,z in span[1:4]:
        for d in (-1,1): rod(env,teal,(x,y,z+d*2.08),(x,y+6.5,z+d*2.08),.085)
        rod(env,primary,(x,y+6.5,z-2.08),(x,y+6.5,z+2.08),.083)

def jet(x,z,y,parked=False):
    # The service jet has its own hull collider and a walkable wing root.
    for g in (terrain,'col_fuselage') if parked else (terrain,):
        oval(g,chalk,(x,y,z),(14,2.3,2.4),20,10)
    for i in range(-9,10):
        for d in (-1,1):
            w=2.42*(1-(i/14)**2)**.5
            oval(terrain,primary,(x+i,y+.39,z+d*w),(.24,.32,.12),5,3)
    for d in (-1,1):
        if not parked:
            face(terrain,'d6edf1',(x-4,y,z),(x+2,y,z),(x+9,y+1,z+d*12),(x+6,y+1,z+d*12))
            face(terrain,accent,(x+6,y+1,z+d*12),(x+9,y+1,z+d*12),(x+9,y+1.7,z+d*12.75))
            rod(terrain,primary,(x-2,y-.61,z+d*5),(x+2,y-.61,z+d*5),1.14,12,.88)
            rod(terrain,ink,(x-2.07,y-.61,z+d*5),(x-2,y-.61,z+d*5),.87,12)
        else:
            rod(terrain,teal,(x-5,y-.5,z+d*3.4),(x-1,y-.5,z+d*3.4),.94,12,.82)
            rod(terrain,ink,(x-5.08,y-.5,z+d*3.4),(x-5,y-.5,z+d*3.4),.72,12)
        rod(terrain,orange,(x-9,y-.28,z+d*1.65),(x+9,y-.28,z+d*1.65),.18)
    face(terrain,primary,(x+6,y,z),(x+11,y+7,z),(x+13,y+7,z),(x+13,y,z))
    face(terrain,orange,(x+7.3,y+1,z+.03),(x+11,y+6,z+.03),(x+12.4,y+6,z+.03))
    face(terrain,orange,(x+7.3,y+1,z-.03),(x+11,y+6,z-.03),(x+12.4,y+6,z-.03))
    for dx in (-9,4): rod(terrain,ink,(x+dx,0,z),(x+dx,y,z),.36)

def airside(grade,H):
    mark(-170,-130,370,270,'6e8994',-.35)
    for x,z in ((-82,-68),(-20,-71),(49,-68),(111,-73),(-37,73),(45,76),(113,70)):
        jet(x,z,3.4)
    for x,z in ((-127,5),(-64,-95),(39,87),(161,-33)):
        disc(terrain,'bcc8ca',x,-1,z,2,20,3.1)
        disc(terrain,primary,x,19,z,4.7,3.7,5.5)
        disc(terrain,chalk,x,22.7,z,5.7,1)
        for i in range(14):
            a=i*tau/14
            rod(terrain,ivory,(x+4.7*cos(a),19,z+4.7*sin(a)),(x+5.58*cos(a),22.8,z+5.58*sin(a)),.105,6)
        disc(terrain,ink,x,23.34,z,.11,4)
        disc(terrain,accent,x,27.34,z,.22,.38)
    block('bay','819bb1',84,-2,32,4.82,13,'metal')
    for z in (-2.06,11):
        box(env,gold,84,4.47,z,32,.19,.06)
        for j in range(11): box(env,ink,84+j*3,4.64,z,1.47,.18,.06)
    jet(100,4.5,6.49,True)
    # A hangar rim and a short checked luggage court give the apron an inside line.
    for j,x in enumerate((83,93,103)):
        s=x+4
        h=grade(x,19)
        bar('hold_'+str(j),[(x,h),(s,grade(s,19))],19,primary,h=.38)
    for j,x in enumerate((9,32,59,81,104,128)):
        block('pallet_'+str(j),teal,x,46,5,.62,2.5,'metal')
        for i in range(4):
            box(env,(primary,ink,orange,accent)[i],x+.18+i*1.21,.62,46.4,1.01,.77,1.68)
            box(env,ivory,x+.34+i*1.21,1.39,47,.53,.1,.35)
        line('ledge_pallet_'+str(j),(x,.62,46),(x+5,.62,46))
    # Pale runway numbers and a safe-width landing box before the bend.
    for i in range(12):
        mark(123+i*1.28,-31,1.04,6,ivory)
        mark(123+i*1.28,23,1.04,6,ivory)
    for z in range(-45,42,6): mark(137,z,.26,3.7,ivory)
    for x in range(2,118,5):
        mark(x,28,4,.14,gold,grade(x,28)+.015)
    for z in (-43,15):
        for x in (117,131):
            run('service_'+str(x)+'_'+str(z),[(x+2,0),(x+5,1.27),(x+8,1.27),(x+11,0)],z,4,
                'f39a46','metal')


def halls(grade,H):
    # The flight boards stand on fluted vitrines. Vista openings at both
    # ends keep all four twenty-metre landing squares completely unobstructed.
    for z in (-18,18):
        for d in (-1,1):
            p=z+8.14*d
            # The two end posts own the exposed faces at X 2 and 18.
            # Recess the glazing and sill inside each post. Keep the full
            # collision envelope, including the end posts, exactly as before.
            wall='col_window_'+str(p)
            tags[wall]=dict(material='metal')
            box(wall,'7cb5c4',2,0,p-.59,16,8.55,1.18)
            box(env,'7cb5c4',2.32,0,p-.59,15.36,8.55,1.18)
            box(env,ivory,2.32,8.55,p-.65,15.36,.33,1.3)
            for i in range(8):
                x=2+i*2
                if i: box(env,ink,x,0,p-.62,.069,8.56,1.24)
                # Alternating reflective panes and horizontal accent rails.
                for side in (-1,1):
                    for k in range(2):
                        y=3.4+k*2.43
                        box(env,'97d4e6' if i%3 else '528eaf',x+.09,y,p+.62*side-.014,1.86,2.33,.028)
                    box(env,gold,x+1.2,5.16,p+side*.64-.01,.63,.32,.02)
            for x in (2,9.5,17.5):
                box(env,chalk,x,0,p-.69,.5,10.6,1.38)
                for i,c in enumerate((primary,gold,teal)):
                    box(env,c,x-.02,8.86+.33*i,p-.70,.54,.24,1.40)
            box(env,primary,1.73,10.5,p-.89,16.58,.49,1.78)
            box(env,ivory,9.63,10.36,min(p,z),.68,.64,abs(p-z))
            for x in (2,18):
                panel('L0' if x==2 else 'L1',x+(-.04 if x==2 else .04),5.1,p,
                      (-1,0) if x==2 else (1,0),1.21,ink,gold)
            for x in range(1,20):
                y=grade(x)
                rod(iron,'7b9aaa',(x,y,z+d*4.56),(x,y+.56,z+d*4.56),.053,6)
            for a,b in ((.62,2),(2,18),(18,19.38)):
                for h,c,r in ((.19,'206474',.117),(.36,'79c2d2',.13),(.48,gold,.044)):
                    rod(iron,c,(a,grade(a)+h,z+d*4.56),(b,grade(b)+h,z+d*4.56),r,6)
        for x in (4,9,14):
            for side in (-1,1):
                for d in (-1,1):
                    a=x+side
                    b=x+.5*side
                    face(paint,gold,*[(t,grade(t)+.035,z+1.7*side+v*d) for t,v in
                          ((x,1),(a,0),(b,0),(x-.5*side,1))])
    # Two-sided lift car, with a guide map and a lit crown.
    for d in (-1,1):
        for i in range(2):
            box(env,'b0d5dc',27+d*3.038-.035,H+.21,-2.04+2.04*i,.07,5.02,1.92)
            box(env,ink,27+d*3.08-.04,H+4,-1.11+2*i,.08,.47,.47)
        panel('L0 L1',27+d*3.14,H+6.82,0,(d,0),4.89,ink,gold)
    for x in (24,29.82):
        for z in (-2.86,2.72): box(env,chalk,x,H,z,.19,8.57,.19)
    box(env,ink,23.8,H+8.5,-3,6.4,.24,6)
    for x in range(8):
        box(env,gold,24+x*.75,H+8.74,-3,.38,.17,6)
    # Check-in, queue edges and the customs display. The screen keeps the
    # little board visible beneath the watermelon after scan three.
    for x in (-95.5,-80.5):
        for z in range(-8,17,4):
            mark(x,z,.14,2.4,teal)
    for z in (28,19,12,-12): mark(-94,z,12,.071,ink)
    for z in (27,30,33):
        for d in (-1,1):
            mark(-88+d*3.2-.72,z,1.44,.17,primary)
            mark(-88+d*3.2-.72,z+.3,1.44,.08,gold)
    ring(paint,teal,-88,.012,34,3.65,.12)
    for i in range(5):
        box(env,teal,-91.27+i*1.42,6.53,3,.92,.19,1.32)
        box(env,gold,-91.16+i*1.42,6.54,4.31,.72,.14,.042)
    box(env,ink,-91.5,5.67,3.24,7,.92,.89)
    for i in range(7):
        box(env,gold if i%2 else chalk,-91.18+i*.92,5.94,4.15,.53,.35,.07)
    # Retro gate houses face the landing, with a second set of signs
    # looking along the narrow shopping boulevard.
    for i,(x,z,c,name) in enumerate(((45,-29,orange,'CAFÉ'),(55,-43,primary,'LIVROS'),
                                    (66,-29,teal,'FRUTAS'),(28,-43,orange,'LOJAS'))):
        for d in (-1,1):
            side=x+d*3.8
            box(env,ink,side-.035,H+.22,z-1.68,.07,3.12,3.36)
            for offset in (-1.11,0,1.11):
                box(env,'509db3',side+d*.077-.033,H+.34,z+offset-.48,.066,2.84,.96)
            panel(name,side+d*.12,H+4.15,z,(d,0),4.2,ink,gold)
            for j in (-1,1):
                box(env,chalk,side-.12,H,z+j*2.23-.12,.24,5.27,.24)
        box(env,primary,x-3.9,H+5.24,z-2.41,7.8,.5,4.82)
        for j in range(6):
            box(env,c,x-3.77+j*1.26,H+5.74,z-2.45,.63,.12,4.90)
        for p in (x-3,x+3): rod(terrain,ivory,(p,H+5.85,z),(p,17.75,z),.14)
    # Circulation surfaces keep their own rhythm through the broad spaces.
    for x in range(-80,80,8):
        if 0<=x<=20: continue
        y=grade(x)
        for a,b in ((-46,-28),(-25,-23),(-14,-4),(6,14),(25,27)):
            mark(x,a,.045,b-a,'799aa6',y+.008)
    for z in (-39,-32,-26,-8,8,26):
        for a,b,y in ((-100,-1,0),(21,77,H)):
            mark(a,z,b-a,.046,'729aa9',y+.008)
    for x,z,y in ((-35,0,0),(73,-18,H),(73,18,H),(27,0,H)):
        ring(paint,'438ba5',x,y+.015,z,5.5,.12)
        ring(paint,ivory,x,y+.015,z,5.8,.07)
    for side in (-1,1):
        # Directional ribs on the walk and a gate identification pylon.
        for j in range(21):
            mark(45+j*.76,-18+side*1.54,.056,.28,ivory,H+.023)
        box(terrain,primary,71.39,10.61,-18+side*5.89-.13,.72,8.15,.26)
    for x in (44,54,64,74):
        box(terrain,primary,x,14.38,-46,.48,.78,72)
        for z in range(-44,26,8):
            rod(terrain,ivory,(x,14.44,z),(x,18,z),.085)
    # Pier entry and downhill signage above the split.
    for z,name,c in ((-18,'SALTO',ink),(-11,'PISTA',teal)):
        box(terrain,c,89,9.5,z-3,.28,2.4,6)
        panel(name,88.94,10.75,z,(-1,0),5.7,c,gold if c==ink else ivory)
    for x in (85,89):
        box(terrain,ivory,x,12.16,-30,.53,.37,35)
        block('pylon_'+str(x),teal,x,-30,.58,12.19,.55,'metal')
        box(terrain,primary,x,4.82,4,.56,7.44,.49)
    # A broad apron has an unbroken landing lane. Maintenance buildings and
    # a glazed control gallery wrap its outer edge beyond the turning zone.
    for z in range(-48,48,8):
        box(terrain,'5a91a8',151,0,z,6,11,7.9)
        box(terrain,ivory,150.5,0,z,.56,12,.44)
        for h in (1.5,4,8.25): box(terrain,ink,150.82,h,z,.17,.22,8)
        for k in (0,2,4,6): box(terrain,'a2d6df',150.81,4.25,z+k,.22,3.77,1.93)
        box(terrain,primary,150,10.4,z,7,1.64,8)
    for x in range(-104,146,12):
        box(terrain,ivory,x,.1,54,.63,5.94,.36)
        box(terrain,teal,x,3.7,54,12,.2,.24)
        for k in range(6): box(terrain,'7ba5be',x+k*2,.2,54,1.96,1.63,.12)
    for x in (-90,-46,5,56,100,134):
        for k in range(3):
            box(terrain,primary,x+k*1.5,.08,56,1.38,2.8,6)
            box(terrain,gold,x+k*1.5,2.22,55.92,1.38,.31,6.08)
        rod(terrain,ink,(x,0,56),(x,16,56),.23,7)
        for k in range(4): box(terrain,ivory,x-2.6+k*1.28,15,55,1.1,.8,.89)


def detail(grade,H):
    # The runway-facing edge of the jet's wing is a swept panel shared by
    # the jump and rolling lanes. Paint follows the slope, including the catch.
    for a,b in ((80,88),(88,102),(102,118)):
        def loc(x,z): return (x,grade(x)+.01,z)
        face(paint,'e2eef3',loc(a,-22.5),loc(a,-2.2),loc(b,-2.2),loc(b,-22.5))
        for z in (-21.8,-6.3):
            rod(iron,primary,loc(a,z),loc(b,z),.052,6)
        for j in range(4):
            t=a+(b-a)*j/4
            for z in (-21.3,-6.1):
                disc(iron,ink,t,grade(t)+.02,z,.087,.018,n=7)
    for z in (-20,-8):
        for x in (98,102,106,110,114):
            disc(iron,gold,x,grade(x)+.02,z,.15,.03,n=8)
    for x in range(85,116,5):
        box(env,'496a89',x,2.1,-2.055,4,1.95,.07)
        box(env,'85c2d4',x+.15,2.24,-2.10,3.7,1.68,.06)
        for z in (0,1.95,3.9): box(env,ivory,x+z,2.12,-2.17,.115,1.91,.14)
    for x in (87,112):
        box(env,ink,x,4.86,.7,1.8,1.55,7.6)
        for z in (.64,8.27): box(env,teal,x,5.2,z,1.8,.53,.12)
    # Check-in islands, clean queue strips and cuffs on the baggage ramps.
    for i,x in enumerate((-36,-17)):
        for a in (x+.52,x+3.24):
            box(env,ink,a,.815,-33.61,.16,.05,3.22)
            for z in (-33.63,-30.4): box(env,ink,a,.015,z,.16,.813,.064)
    for i,(x,z) in enumerate(((-99,-19),(-99,6),(-99,31),(-76,-41))):
        box(terrain,ink,x,4,z,.25,3.5,6.4)
        for j in range(5):
            for k in range(6):
                box(terrain,(gold,ivory,ivory,teal,ivory,orange)[k],x+.26,4.31+j*.61,z+.18+k,.06,.31,.75)
        for p in (z+.3,z+6.1): rod(terrain,primary,(x,7.5,p),(x,16,p),.092)
    for x,z,y in ((-59,-12,0),(-59,12,0)):
        for r in (6.94,7.15):
            ring(paint,ink if r<7 else ivory,x,y+.022,z,r,.091)
        for i in range(12):
            angle=i*tau/12
            disc(iron,gold,x+6.95*sin(angle),.015,z+6.95*cos(angle),.135,.018,n=7)
    # Low counters and landing rings distinguish the two ways back from the pier.
    for x,z,c in ((45,7,orange),(60,-7,teal)):
        desk('pier_'+str(x),x,z,H,c,1)
    for x in (85,89):
        for z in (-28,-26,-24): rod(terrain,ivory,(x,12.3,z),(x,9.36,-24),.084)
    for x in (-24,43):
        for z in (-18,18): ring(paint,'80bdd0',x,grade(x)+.013,z,2.36,.076)
