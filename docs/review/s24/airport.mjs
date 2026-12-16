// Original route study. Coordinates are diagram points, never world geometry.
// Run with a NEW output directory. See airport.md for the native proof step.
import { mkdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import assert from 'node:assert/strict'

const W = 2400, H = 1610, layers = [], letters = [], gaps = []
const ink='#132E48', paper='#F8F6EB', white='#FFFFFF', slate='#446278', ice='#D7EDF3'
const sea='#00796C', mint='#ACEDCE', blue='#114CCB', orange='#C24B00', gold='#FFCC4D', plum='#733285'
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const layer = name => layers.push({ name, shapes: [] })
const add = shape => layers.at(-1).shapes.push(shape)
const paint = (fill, stroke, w) => 'fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"'
const rect = (x,y,w,h,r,fill,stroke='none',sw=0) => add('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" '+paint(fill,stroke,sw)+'/>')
const dot = (x,y,r,fill,stroke='none',sw=0) => add('<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+paint(fill,stroke,sw)+'/>')
const path = (d,fill,stroke='none',sw=0,dash='',tx='') => add('<path d="'+d+'" '+paint(fill,stroke,sw)+(dash?' stroke-dasharray="'+dash+'"':'')+(tx?' transform="'+tx+'"':'')+'/>')
const line = (d,c=ink,w=3,dash='') => path(d,'none',c,w,dash)
const txt = (x,y,s,size=24,c=ink,a='start',weight=700,font='Arial') =>
  add('<text krita:textVersion="3" transform="translate('+x+' '+y+')" text-anchor="'+a+'" fill="'+c+'" stroke="none" style="font-family:'+font+';font-weight:'+weight+';font-size:'+size+'px;white-space:pre-wrap;">'+esc(s)+'</text>')
const mid = (x,y,s,size,c=ink) => txt(x,y,s,size,c,'middle')
const badge = (x,y,w,h,s,fill=ink,c=white,size=21) => { rect(x-w/2,y-h/2,w,h,h*.25,fill); mid(x,y+size*.34,s,size,c) }
const arrow = (x,y,a,c,r=1) => path('M19 0L-13 -15L-7 0L-13 15Z',c,white,2.5,'','translate('+x+' '+y+') rotate('+a+') scale('+r+')')
const route = (d,c,arrows,dash='',w=11) => {
  line(d,white,w+7); line(d,c,w,dash)
  for (const [x,y,a,r] of arrows) arrow(x,y,a,c,r)
}
function gap(n,x,y,u,v) {
  gaps.push(n)
  line('M'+u+' '+v+'L'+x+' '+y,ink,3)
  pin(n,x,y)
}
function pin(n,x,y) {
  dot(x,y,22,ink,white,3); mid(x,y+8,n,24,gold)
}
function letter(s,x,y) {
  letters.push(s)
  path('M0 -24L24 0L0 24L-24 0Z',gold,ink,3,'','translate('+x+' '+y+')')
  mid(x,y+8,s,22)
}
function caseAt(x,y,c) {
  rect(x-8,y-17,16,10,3,ice,ink,3); rect(x-22,y-12,44,27,6,c,ink,3)
  for (const d of [-11,11]) rect(x+d-2,y-12,4,27,1,ink)
}
function yuzu(x,y) {
  dot(x,y,19,gold,ink,3); dot(x-6,y-6,4,white)
  path('M0 -17Q4 -36 25 -29Q19 -14 0 -17Z',mint,ink,3,'','translate('+x+' '+y+')')
}
function seats(x,y,n) {
  for(let i=0;i<n;i++) {
    rect(x+35*i,y,30,26,6,white,slate,2)
    rect(x+35*i,y,30,8,4,slate)
  }
}
layer('01  Paper and ticket')
rect(0,0,W,H,0,paper)
rect(0,0,W,150,0,ink)
rect(0,144,W,6,0,gold)
rect(55,26,112,93,20,gold)
mid(111,92,'07',59)
txt(201,85,'Rio International Airport',67,white,'start',700,'Trebuchet MS')
txt(207,121,'SK8R CAPYS    /    STAGE DESIGN    +    ROUTE STUDY',21,mint)
// A stamp for Spike's checked bag, echoing the customs gag.
for (const y of [55,76,97]) line('M'+(1092+Math.abs(76-y)*3)+' '+y+'h'+(124-Math.abs(76-y)*3),mint,4)
rect(1294,18,67,31,9,ink,gold,6)
rect(1233,35,187,86,16,'#E09E68',gold,4)
for (const x of [1254,1398]) rect(x,35,8,86,3,gold)
for (const x of [1284,1368]) dot(x,48,12,'#AE5C3F',ink,4)
path('M1278 95Q1265 47 1310 45L1326 32L1324 43L1343 34L1337 45Q1383 48 1374 95Q1326 116 1278 95Z','#D68953',ink,4)
rect(1300,73,52,35,16,'#FFE6B4',ink,3)
for (const x of [1297,1355]) { dot(x,68,8,ink); dot(x+2,66,2,white) }
for (const x of [1319,1333]) dot(x,86,4,ink)
path('M1410 48L1429 31L1464 44L1450 78L1418 65Z',mint,ink,4)
dot(1424,50,4,ink); line('M1436 47L1450 52M1433 55L1447 60',sea,3)
line('M1482 76 H1580 Q1630 76 1630 46 Q1630 25 1609 25 Q1589 25 1589 47 Q1589 77 1630 77 H1770',mint,4,'4 12')
path('M1762 68L1790 68L1767 29L1781 29L1822 67L1855 67Q1887 75 1855 83L1822 83L1781 121L1767 121L1790 83L1762 83L1748 98H1737L1743 75L1737 52H1748Z',gold)
line('M1933 14V136',ice,3,'5 11')
txt(1986,70,'S24   /   CONCEPT',33,white)
txt(1987,108,'FICTIONAL  •  NOT TO SCALE',23,mint)
for(const [x,w,id,s,h] of [[52,944,'L0','Desembarque  /  Baggage claim','0.00 m'],[1316,1032,'L1','Embarque  /  Departures','+3.32 m']]) {
  badge(x+36,205,72,50,id,ink,gold,30)
  txt(x+96,218,s,35)
  txt(x+w-8,217,h,29,slate,'end')
}

layer('02  Terminal floors and service aisle')
const arrivals='M136 254H912Q996 254 996 338V1070H1316V1188H136Q52 1188 52 1104V338Q52 254 136 254Z'
const departures='M1316 333Q1316 254 1395 254H2272Q2348 254 2348 331V1112Q2348 1188 2272 1188H1316Z'
path(arrivals,'#FBE9CA',ink,6); path(departures,ice,ink,6)
path('M960 1073H1398Q1450 1073 1505 1033L1660 921H2306V1171H960Z','#CBE9DF')
path('M1525 993Q1635 924 1714 924H2310V1135H1525Z','#A8C8CE')
line('M97 1169H2270Q2329 1169 2329 1110V942H1660L1506 1048Q1455 1086 1390 1086H988',white,4)
line('M1316 1069V1184','#CBE9DF',10); line('M1295 1188H1330',ink,6)
line('M81 1175H920M1390 266H2260',slate,7,'58 10')
for(let i=0;i<10;i++) line('M'+(1585+i*70)+' 1092h36',white,6)
for(let i=0;i<2;i++) for(let j=0;j<6;j++) rect(1580+i*183+j*13,964,8,56,1,white)
line('M1988 899H1835Q1754 899 1677 930L1536 988',slate,8,'48 7')
line('M1988 887H1835Q1754 887 1677 918L1536 976',white,5)

layer('03  Claim belts and grindable rims')
for(const [x,y] of [[297,373],[326,747]]) {
  rect(x,y,514,240,120,'#7B96A2',ink,10)
  rect(x+22,y+22,470,196,98,'none',white,31)
  rect(x+23,y+23,468,194,97,'none','#ABC3CB',28)
  rect(x+23,y+23,468,194,97,'none',slate,27)
  rect(x+43,y+43,428,154,77,'#FFF7E5',ink,4)
  for(const d of [0,1]) for(let i=0;i<7;i++) line('M'+(x+124+i*44)+' '+(y+12+d*194)+'v23','#A5BFC9',4)
  caseAt(x+51,y+63,'#FF965E'); caseAt(x+466,y+171,gold)
  caseAt(x+109,y+213,mint)
  arrow(x+23,y+118,-90,mint,.68); arrow(x+491,y+118,90,mint,.68)
}

layer('04  Scanner, lockers and halfpipe')
rect(111,559,79,252,9,'#DEECEF',ink,5)
for(let i=0;i<16;i++) line('M120 '+(576+14*i)+'h61',slate,4)
for(const y of [629,703]) {
  rect(96,y,109,29,6,ink); rect(110,y+8,80,13,4,mint)
}
for(const y of [492,854]) caseAt(256,y,y===492?gold:'#FF965E')
rect(283,272,373,60,20,'#EDAE85',ink,4)
for (const x of [308,630]) line('M'+x+' 276v52',white,7)
for (const x of [333,605]) line('M'+x+' 277v50',ink,3)
for(let i=0;i<5;i++) rect(704+41*i,280,34,44,5,'#EDAE85',ink,3)
seats(361,662,4); seats(552,662,4)

layer('05  Galleries, moving walk and gate props')
function shop(x,y,w,h,c,label) {
  rect(x,y+6,w,h,13,slate)
  rect(x,y,w,h,13,c,ink,4)
  for(let i=0;i<6;i++) rect(x+10+i*(w-20)/6,y+5,(w-20)/12,14,2,white)
  mid(x+w/2,y+h/2+15,label,22)
}
shop(1466,328,168,99,'#FFBF91','CAFÉ')
shop(1716,267,163,79,mint,'LIVROS')
shop(1935,356,157,107,'#FFBF91','FRUTAS')
rect(1500,500,487,88,24,'#9CD6CF',ink,5)
for(let i=0;i<11;i++) line('M'+(1523+i*42)+' 514l17 30l-17 30',white,5)
rect(1968,610,77,135,15,white,slate,4)
for(let i=0;i<3;i++) rect(1979,621+i*42,55,30,5,'#71A6BE',slate,2)
rect(2166,288,147,196,29,'#F2FCFC',ink,4)
seats(2190,308,3); seats(2190,441,3)
for(const x of [1344,1404]) rect(x,645,50,79,8,slate,ink,3)
line('M1355 680l14 -15l14 15 M1369 666v39 M1415 688l14 15l14 -15 M1429 701v-39',white,5)
seats(1558,752,5)
rect(1513,625,292,24,7,'#8AACB9',slate,3)
layer('06  Escalators and split elevations')
for(const y of [373,987]) {
  rect(958,y-61,398,122,23,'#B1D8E1',ink,5)
  for(let x=994;x<=1320;x+=18) line('M'+x+' '+(y-54)+'v108',white,5)
  for(const dy of [-55,55]) line('M978 '+(y+dy)+'h358',slate,6)
  line('M1255 '+(y-31)+'h-180',slate,4)
  arrow(y===373?1090:1240,y-31,y===373?180:0,slate,.7)
}
rect(1018,480,276,396,30,'#E1EAE7',ink,3)
badge(1156,523,229,47,'E1   /   E2',ink,gold,25)
mid(1156,580,'ESCADAS',23); mid(1156,610,'ROLANTES',23)
line('M1051 721H1094L1218 657H1263',slate,12)
line('M1054 732H1097L1221 668H1263',white,4)
line('M1104 689l61 -32M1217 694l-61 32',ink,4); arrow(1165,657,-27,ink,.85); arrow(1156,726,153,ink,.85)
mid(1069,756,'L0',20); mid(1243,639,'L1',20)
mid(1156,799,'Ride both ways',26)
mid(1156,835,'0.00 to +3.32 m',22,slate)
layer('07  Plane, wing and roll-down')
path('M2295 677Q2317 685 2317 731V825L2333 839V890L2317 882V965L2330 982V1010L2296 998L2262 1010V982L2278 965V882L2191 905V848L2278 819V731Q2278 685 2295 677Z',white,ink,4)
path('M2285 717Q2296 709 2309 717L2310 727H2284Z',slate)
for(let i=0;i<6;i++) dot(2296,748+i*12,3,blue)
rect(2278,911,38,21,2,'#FF9955')
path('M2110 745H2262V877L2234 1006H2110Z','#FCFAEC',ink,4)
line('M2114 789H2249 M2125 990H2216','#9BB3B5',4,'13 10')
path('M2174 811H2254L2228 890H2173Z',gold,ink,3)
for(let i=0;i<3;i++) line('M2177 '+(816+i*23)+'h60',ink,4)
line('M2155 789V989',slate,4,'12 10')
layer('08  Bank, concourse rail and trick pads')
path('M787 650L941 606V748Z','#FFCE83',ink,5)
line('M825 648l88 -24v80Z',white,5)
function rail(x,y,w) {
  line('M'+x+' '+(y+22)+'v-22h'+w+'v22',ink,11)
  line('M'+(x-12)+' '+y+'h'+(w+24),ink,26)
}
rail(1515,694,292)
path('M476 1060H743L809 1111L743 1162H476L410 1111Z','#FFEAB7',ink,4)
line('M484 1065V1157 M736 1065V1157',slate,4)
rail(954,1111,275)
layer('09  Blue • terminal lap')
const loop='M151 895V530Q151 373 314 373H1320C1439 373 1404 544 1535 544H2103Q2143 544 2143 584V641Q2143 752 2003 802Q1900 850 1837 850H1780C1620 850 1606 987 1419 987H264Q151 987 151 895Z'
route(loop,blue,[[151,864,-90],[155,488,-79],[551,373,0],[933,373,0],[1210,373,0],[1417,447,62],[1792,544,0],[2139,568,70],[2054,780,155],[1774,850,180],[1515,971,163],[1104,987,180],[656,987,180],[268,987,180]])
layer('10  Orange • claim bank shortcut')
route('M693 373C849 373 889 541 889 652Q889 987 705 987',orange,[[848,467,56],[889,680,90],[815,941,129]],'24 13')
layer('11  Orange • upper rail shortcut')
route('M1341 375C1460 424 1428 694 1530 694H1813Q1923 694 1923 770Q1923 850 1846 850',orange,[[1442,553,76],[1698,694,0],[1921,783,100]],'24 13')
layer('12  Purple • retail weave')
route('M1341 375C1400 375 1381 287 1478 287H1617C1717 287 1627 412 1741 412H1832C1918 412 1861 297 1956 297H2042Q2123 297 2123 371V551',plum,[[1549,287,0,.85],[1805,412,0,.85],[2008,297,0,.85],[2123,442,90,.85]],'2 16',9)
layer('13  Teal • wing and runway circuit')
route('M2143 638Q2209 681 2209 769V976Q2209 1111 2067 1111H322Q151 1111 151 1004',sea,[[2209,780,90],[2209,965,90],[2060,1111,180],[1521,1111,180],[1078,1111,180],[558,1111,180],[198,1087,-147]],'30 11 4 11')
layer('14  Rollable alternatives')
route('M2209 765Q2127 749 2127 845V953Q2127 1005 2209 1005',sea,[[2127,903,90,.9]],'',6)
route('M151 854Q235 822 235 743V607Q235 541 151 529',slate,[[235,669,-90,.75]],'',6)
route('M213 989Q290 963 290 861Q290 663 422 629H749Q924 629 952 472L964 373',slate,[[291,847,-87,.75],[539,629,0,.75],[942,504,-74,.75]],'',6)

layer('15  Baggage and concourse signs')
for(const [x,y,n] of [[554,493,'01'],[583,867,'02']]) {
  mid(x,y-3,'BAGAGEM  '+n,29)
  mid(x,y+32,'Full lap grind',23,slate)
}
badge(151,1004,148,60,'START',ink,gold,28)
mid(470,311,'HALFPIPE',23)
mid(156,316,'RAIOS X',25)
badge(560,717,242,36,'CLAIM CROSSING',ink,white,20)
line('M940 755V789',orange,3); badge(940,810,93,40,'BANK',white,orange,22)
badge(1156,290,93,39,'E1',blue,white,24)
badge(1156,906,93,39,'E2',blue,white,24)
mid(1746,486,'ESTEIRA ROLANTE',21)
mid(2240,380,'PORTÃO',22); mid(2240,422,'07',43)
mid(1399,755,'ELEVADOR',19)
badge(1660,638,253,37,'CONCOURSE RAIL',white,orange,20)
badge(1766,814,254,37,'UPPER RETURN',blue,white,20)
badge(1960,958,176,37,'PISTA  /  L0',ink,white,20)
badge(1441,1155,232,36,'SERVICE AISLE',sea,white,20)
badge(2251,547,160,42,'PÍER   +3.32',ink,white,21)
badge(2251,603,160,34,'WING   +2.10',white,ink,20)
badge(2009,1022,137,34,'ROLL',sea,white,20)
line('M2079 1022L2127 972',sea,3)
badge(608,1144,183,30,'BOX TABLE',ink,white,18)
badge(1090,1150,166,30,'LOW RAIL',ink,white,18)
layer('16  Gap callouts')
gap(1,93,590,142,609); gap(2,254,421,385,375)
gap(3,782,697,851,659); gap(4,917,1151,956,1111); gap(5,396,1074,454,1107); gap(6,2257,931,2210,876)
layer('17  CAPYBARA and Golden Yuzu')
letter('C',151,762); letter('A',424,373); letter('P',1519,543); letter('Y',1669,544)
letter('B',2143,601); letter('A',1964,819); letter('R',1378,987); letter('A',457,987)
yuzu(1900,323)

layer('18  Navigation key')
rect(52,1221,886,343,23,ink)
txt(83,1273,'Skate lines',34,white)
const keys = [[blue,'','Terminal lap','E1 up • E2 down'],[orange,'24 13','Two shortcuts','Claim bank or upper rail'],[plum,'2 16','Shop weave','Slip behind the café'],[sea,'30 11 4 11','Runway loop','Launch or roll down'],[slate,'','Floor lanes','No grind needed']]
for (const [i,[c,dash,s,t]] of keys.entries()) {
  const y=1322+i*50
  route('M90 '+y+'h121',c,[[190,y,0,.82]],dash,i===4?6:10)
  txt(247,y+8,s,24,white); txt(513,y+8,t,23,ice,'start',400)
}
layer('19  Trick index and rewards')
rect(963,1221,1385,343,23,white,ink,3)
txt(997,1273,'Gap guide',34)
const index = [['Customs Check','Grind the scanner'],['Cabin Crew','Catch belt 01'],['Gate Change','Transfer the bank'],['Air Pocket','Grind the low rail'],['Jet Stream','Clear the box table'],['Final Call','Launch off the wing']]
for (const [i,[s,t]] of index.entries()) {
  const x=1021+668*(i%2), y=1324+61*Math.floor(i/2)
  pin(i+1,x,y); txt(x+39,y+8,s,25); txt(x+273,y+8,t,23,slate,'start',400)
}
line('M995 1483H2314','#A9C2C7',2)
txt(998,1531,'CAPYBARA',23)
path('M1167 1502L1186 1521L1167 1540L1148 1521Z',gold,ink,3)
yuzu(1245,1522); txt(1279,1531,'Golden Yuzu',23)
txt(1510,1531,'3 full scans   /   +1 Career speed',23,sea)
txt(2309,1531,'1 full belt lap   /   task',22,slate,'end')

assert.equal(letters.join(''),'CAPYBARA')
assert.deepEqual(gaps,[1,2,3,4,5,6])
const svg = (body,units) => '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:krita="http://krita.org/namespaces/svg/krita" width="'+W+units+'" height="'+H+units+'" viewBox="0 0 '+W+' '+H+'">\n<defs/>\n'+body+'\n</svg>\n'
const out = resolve(process.argv[2])
mkdirSync(out)
const kra = join(out,'07-airport.kra'), tmp = mkdtempSync(join(tmpdir(),'airport-'))
const write = (file,s) => writeFileSync(join(tmp,file),s)
const zip = (...files) => execFileSync('zip',files,{cwd:tmp})
const stack = [], groups = []
try {
  for(const [i,{name,shapes}] of layers.entries()) {
    const id='layer'+(i+1), dir='s24/layers/'+id+'.shapelayer'
    mkdirSync(join(tmp,dir),{recursive:true})
    const body=shapes.map((s,j) => s.replace(' ',' id="'+id+'-'+j+'" ')).join('\n')
    write(dir+'/content.svg',svg(body,'pt'))
    groups.push('<g id="'+id+'"><title>'+esc(name)+'</title>\n'+body+'\n</g>')
    stack.unshift('<layer name="'+esc(name)+'" filename="'+id+'" uuid="{'+randomUUID()+'}" nodetype="shapelayer" x="0" y="0" compositeop="normal" opacity="255" visible="1" locked="0" antialiased="1"'+(i===8?' selected="true"':'')+'/>')
  }
  write('mimetype','application/x-krita')
  write('maindoc.xml','<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE DOC PUBLIC "-//KDE//DTD krita 2.0//EN" "http://www.calligra.org/DTD/krita-2.0.dtd">\n<DOC xmlns="http://www.calligra.org/DTD/krita" kritaVersion="5.3.5" editor="Krita" syntaxVersion="2.0"><IMAGE name="s24" width="'+W+'" height="'+H+'" x-res="72" y-res="72" mime="application/x-kra" colorspacename="RGBA" profile="sRGB-elle-V2-srgbtrc.icc"><layers>\n'+stack.join('\n')+'\n</layers></IMAGE></DOC>')
  zip('-q0',kra,'mimetype')
  zip('-qr',kra,'maindoc.xml','s24')
  writeFileSync(join(out,'07-airport.svg'),svg(groups.join('\n'),'px'))
} finally {
  rmSync(tmp,{recursive:true,force:true})
}
