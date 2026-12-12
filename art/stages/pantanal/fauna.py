"""Original yacare, cattle egret, jabirus and pickup sculptures. Rigid, flat-shaded pieces."""
from yard import *
from details import glyphs

olive,scale,pale,ink = '5e8540','324d33','fce283','152326'
body,tail,head = 'animal_caiman','animal_tail','animal_head'


def profile(g,sections):
    def ring(z,x,y,w,h):
        return [(x+w*cos(a*pi/6),y+h*sin(a*pi/6),z) for a in range(12)]
    loops = [ring(*p) for p in sections]
    for j in range(1,len(loops)):
        front,back = loops[j],loops[j-1]
        for i in range(12):
            shade = (1.,.96,.76,.86,.92,.83,.71,.65,.54,.55,.59,.66)[i]
            tone = pale if i in (7,8,9,10) else scale if j%4==1 and g==tail else olive
            face(g,tone,back[i-1],back[i],front[i],front[i-1],shade=shade)
    face(g,olive,*loops[-1])
    face(g,olive,*loops[0][::-1])


def caiman():
    origins[body]=(-16,0,0)
    origins[head]=(0,.16,.51)
    origins[tail]=(0,.17,-.44)
    profile(body,[(-.57,0,.16,.15,.10),(-.43,0,.17,.245,.132),(-.21,0,.17,.32,.153),
                  (.14,0,.17,.34,.166),(.38,0,.17,.294,.138),(.62,0,.16,.212,.13)])
    profile(tail,[(-1.75,.29,.036,.018,.028),(-1.53,.21,.071,.061,.064),(-1.39,.13,.082,.073,.068),
                  (-1.24,.08,.094,.081,.073),(-1.16,.051,.104,.095,.081),(-1.01,.04,.127,.131,.089),
                  (-.95,.02,.14,.145,.11),(-.79,0,.155,.161,.117),(-.68,0,.155,.173,.12),(-.43,0,.17,.219,.132)])
    profile(head,[(.45,0,.17,.185,.115),(.59,0,.185,.233,.129),(.83,0,.181,.259,.126),
                  (.98,0,.156,.195,.098),(1.26,0,.142,.16,.087),(1.42,0,.145,.182,.095),
                  (1.54,0,.141,.126,.083),(1.578,0,.14,.061,.063)])
    for s in (-1,1):
        for i in range(12):
            z=-1.23+.141*i
            y=.24+.128*sin((i+1)*pi/14)
            x=s*(.085+.045*i/12)+.085*(1-i/12)**2
            g=tail if z<-.44 else body
            rod(g,scale,(x,y-.097,z),(x,y+.032,z-.046),.082,4,.012)
        for j in range(6):
            oval(body,scale,(s*.301,.189,.33-j*.112),(.032,.029,.055),5,2)
        for j in (-1,1):
            z=j*.29
            knee=(s*.404,.091,z-j*.15)
            foot=(s*.47,.056,z+.073)
            rod(body,olive,(s*.229,.17,z),knee,.084,7,.097)
            rod(body,olive,knee,foot,.073,6,.064)
            oval(body,olive,foot,(.114,.056,.122),7,3)
            for k in (-1,0,1):
                rod(body,pale,(s*.47+.054*k,.043,z+.132),(s*.49+.09*k,.014,z+.241),.03,4,.005)
        oval(head,olive,(s*.171,.277,.782),(.102,.116,.15),9,5)
        oval(head,ink,(s*.238,.31,.809),(.042,.069,.085),9,4)
        oval(head,'ffc52d',(s*.251,.312,.811),(.043,.054,.066),9,4)
        oval(head,ink,(s*.286,.316,.819),(.013,.044,.023),7,4)
        oval(head,'fff9d6',(s*.298,.336,.837),(.006,.013,.012),5,3)
        oval(head,'91b651',(s*.108,.212,1.414),(.062,.049,.056),7,4)
        oval(head,ink,(s*.114,.243,1.438),(.035,.018,.031),6,3)
        lip=[(s*x,y,z) for x,y,z in [(.257,.202,.81),(.222,.14,.94),(.167,.126,1.26),(.184,.14,1.422),(.129,.148,1.54),(0,.146,1.58)]]
        for a,b in zip(lip,lip[1:]):
            rod(head,ink,a,b,.012,5)
        for i in range(4):
            x=s*(.219-.016*i if i<3 else .179)
            z=.963+i*.132
            rod(head,ivory,(x,.149,z),(x+s*.013,.08+.022*(i%2),z+.017),.028,4,.003)
    for j in range(3):
        oval(head,'96aa47',(0,.306-.003*j,.57+.099*j),(.073,.022,.048),6,2)


def egret():
    g='animal_egret'
    origins[g]=(-16,.37,.68)
    for s in (-1,1):
        rod(g,'df9319',(s*.037,.015,.01),(s*.037,.129,0),.009,5)
        rod(g,'df9319',(s*.037,.01,-.032),(s*.05,.01,.071),.013,5)
    oval(g,'fff9db',(0,.164,.01),(.096,.108,.15),9,5)
    for s in (-1,1):
        rod(g,'fafaf6',(s*.06,.185,.039),(s*.09,.12,-.188),.063,6,.006)
    rod(g,ivory,(0,.193,.071),(0,.318,.109),.047,7)
    oval(g,'fffbdf',(0,.321,.113),(.071,.074,.083),9,5)
    for s in (-1,1):
        oval(g,ink,(s*.064,.338,.138),(.017,.018,.02),6,3)
    rod(g,'ffc12a',(0,.319,.178),(0,.297,.325),.031,6,.001)
    rod(g,gold,(0,.374,.12),(0,.42,.03),.024,5,.001)


def jabiru(x,y,z,g):
    origins[g]=(x,y,z)
    for s in (-1,1):
        rod(g,ink,(s*.078,.0,.08),(s*.089,.64,0),.024,5)
        rod(g,ink,(s*.078,.015,-.01),(s*.11,.015,.23),.021,5,.01)
    oval(g,ivory,(0,.71,0),(.22,.229,.362),8,4)
    for s in (-1,1):
        rod(g,'fbffdf',(s*.106,.83,.086),(s*.13,.628,-.52),.137,7,.005)
    rod(g,'bb3125',(0,.786,.227),(0,1.048,.257),.11,8,.088)
    rod(g,ink,(0,1.046,.257),(0,1.336,.268),.085,7,.074)
    oval(g,ink,(0,1.355,.295),(.088,.093,.128),8,4)
    rod(g,'303432',(0,1.343,.369),(0,1.39,.748),.071,6,.009)


def tokens():
    for letter in 'CAPY':
        g='token_letter_'+letter+'_1'
        for poly in glyphs[letter].split(','):
            verts=[(0,(3-int(j))*.112,(int(i)-2)*.113) for i,j in poly.split()]
            for a,b in zip(verts,verts[1:]):
                rod(g,'ffcc1e',a,b,.08,7)
        hoop(g,ivory,(0,0,0),(0,1,0),(0,0,1),.548,.024,20)
    g='token_yuzu_golden'
    oval(g,'ffd42b',(0,0,0),(.33,.278,.33),12,7)
    for i in range(3):
        a=i*tau/3
        rod(g,'97bc27',(0,.282,0),(.307*cos(a),.425,.314*sin(a)),.076,5,.005)


def animals():
    caiman()
    egret()
    for i,(x,y,z) in enumerate([(-20,-.48,11.4),(13,-.57,14.38),(14,.53,10),(-4,-.637,13.5),(-35,-.5,36)]):
        jabiru(x,y,z,'animal_jabiru_'+str(i))
    tokens()
