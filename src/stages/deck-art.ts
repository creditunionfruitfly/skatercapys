// Original board prints. Draw once on selection or stage load. The title can
// show each print without loading the 3D renderer or reading back WebGL pixels.
type Pen = CanvasRenderingContext2D;
const cream = '#fff5c3', ink = '#161737';
function shape(c:Pen, color:string, path:string) {
  c.fillStyle = color;
  c.fill(new Path2D(path));
}
function dot(c:Pen, color:string, x:number, y:number, r:number) {
  c.beginPath();
  c.arc(x,y,r,0,Math.PI*2);
  c.fillStyle = color;
  c.fill();
}

function sunbird(c:Pen) {
  // Sunset rays, broad wing feathers and the black-tipped bill of a toucan.
  const red = '#e02a30', gold = '#ffcd29', coral = '#ff6630', jade = '#0aced0';
  c.fillStyle = coral;
  c.fillRect(0,0,320,92);
  shape(c,red,'M0 6L158 48L0 73ZM26 0H78L158 48ZM112 0H144L158 48ZM196 0H236L158 48ZM320 6V33L158 48ZM320 71V92H277L158 48ZM185 92H218L158 48Z');
  dot(c,gold,155,47,50);
  dot(c,cream,155,47,40);
  shape(c,ink,'M0 92V69L37 48L24 67L87 20L70 48L107 29L88 58L113 52Q138 -9 179 24L195 32L188 66L173 93Z');
  shape(c,'#006c86','M0 84L66 39L45 68L111 38L70 68L133 44L94 92H0Z');
  shape(c,jade,'M0 90L39 57L21 81L100 45L46 89L104 65L73 92Z');
  shape(c,cream,'M111 92Q137 78 141 54Q144 27 177 32L184 47Q207 71 182 92Z');
  shape(c,gold,'M139 92Q177 78 174 57L187 57Q211 73 187 92Z');
  shape(c,ink,'M173 22Q247 3 265 65L177 61Z');
  shape(c,gold,'M177 25Q220 14 246 40L180 54Z');
  shape(c,coral,'M179 43L247 40L237 55L181 54Z');
  shape(c,ink,'M232 22L248 32L264 64L230 56Q244 38 232 22Z');
  dot(c,jade,158,33,11);
  dot(c,ink,158,33,7);
  dot(c,cream,160,31,2.6);
  shape(c,ink,'M225 92L270 56L262 72L314 22L297 56L320 40V92Z');
  shape(c,jade,'M276 92L320 46V57L295 82L320 70V92Z');
  shape(c,cream,'M12 0H22L3 36H-7ZM31 0H37L12 45H6ZM54 92L110 64L77 92Z');
}

function moonRiver(c:Pen) {
  // A crescent reflected in a bend in the river, between banks of reeds.
  const violet = '#8241e8', lilac = '#e297ff', wave = '#22e5e4', foam = '#b6ffed';
  c.fillStyle = '#20185c';
  c.fillRect(0,0,320,92);
  shape(c,'#4134a9','M0 60Q36 13 126 26L190 26Q255 1 320 54V92H0Z');
  dot(c,violet,156,37,49);
  dot(c,lilac,156,37,39);
  dot(c,'#382084',156,37,36);
  shape(c,cream,'M160 6A31 31 0 1 0 187 43A26 26 0 0 1 160 6Z');
  shape(c,ink,'M0 21L41 41L72 9L98 31L106 21L135 58L192 54L234 24L257 38L286 16L320 37V92H0Z');
  shape(c,violet,'M35 48L72 9L62 33L78 29L47 58ZM191 55L234 24L222 46L245 38L258 49Z');
  shape(c,'#116abe','M0 38Q45 72 133 57Q216 41 320 88V92H0Z');
  shape(c,wave,'M0 48Q94 92 168 58Q100 70 75 53Q109 60 164 52Q234 42 320 77V92Q265 56 177 60Q132 85 88 92H0Z');
  shape(c,foam,'M31 68Q82 87 129 75Q84 97 31 68ZM142 55Q209 41 281 67Q220 54 142 55Z');
  shape(c,lilac,'M164 65L193 64L171 69L202 74L142 86L181 74L155 70Z');
  shape(c,ink,'M0 5Q18 15 22 54Q31 39 47 34L24 66L64 58L25 80L46 92H0ZM320 0Q293 19 291 54L268 30L278 57L243 46L272 72L231 68L260 92H320Z');
  shape(c,wave,'M0 29L16 63L0 52ZM295 75L320 27V53ZM320 60L303 82L320 76Z');
  for (const [x,y,r] of [[172,25,13],[110,14,7],[45,24,6],[207,22,8],[266,15,5],[218,81,6]] as const) {
    c.save();
    c.translate(x,y);
    c.scale(r,r);
    shape(c,cream,'M0 -1L.22 -.2L.8 0L.22 .2L0 1L-.22 .2L-.8 0L-.22 -.2Z');
    c.restore();
  }
  for (const [x,y] of [[32,35],[80,6],[95,19],[117,33],[164,14],[194,9],[221,28],[250,12],[276,24]] as const) {
    dot(c,foam,x,y,1.8);
  }
}

// Paint the full rectangle for the UVs, allowing a little bleed. The narrow
// white band beneath it samples neutral white for wheels, bolts and trucks.
export function deckPrint(id:'sunbird'|'moonriver') {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 208;
  const c = canvas.getContext('2d')!;
  c.scale(2,2);
  c.fillStyle = '#fff';
  c.fillRect(0,0,320,104);
  if (id === 'sunbird') sunbird(c);
  else moonRiver(c);
  return canvas;
}

export function deckPreview(id:string):HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 104;
  canvas.setAttribute('aria-hidden','true');
  const c = canvas.getContext('2d')!;
  const tray = id === 'tray', brief = id === 'briefcase';
  const edge = tray ? '#33bec3' : brief ? '#693321' :
    id === 'sunbird' ? '#ffbd26' : id === 'moonriver' ? '#2af0f1' : '#b88e66';
  const outline = new Path2D();
  outline.roundRect(4,4,312,89,tray || brief ? 11 : 36);
  c.fillStyle = edge;
  c.translate(0,6);
  c.fill(outline);
  c.translate(0,-6);
  c.clip(outline);
  c.translate(0,3);
  if (id==='sunbird') sunbird(c);
  else if (id==='moonriver') moonRiver(c);
  else {
    c.fillStyle = tray ? '#baf7ed' : brief ? '#281b18' : '#262527';
    c.fillRect(0,0,320,92);
    if (tray || brief) {
      c.strokeStyle = edge;
      c.lineWidth = 16;
      c.stroke(outline);
      c.fillStyle = tray ? edge : '#e9ae53';
      const offset = tray ? 59 : 88;
      for (const side of [-1,1]) c.fillRect(154+side*offset,0,12,92);
      if (brief) c.fillRect(138,79,44,13);
    }
  }
  if (!tray && !brief) {
    for (const x of [55,72,248,265]) for (const y of [35,57]) {
      dot(c,'#161522',x,y,3.4);
      dot(c,'#e6d8bc',x,y,1.6);
    }
  }
  c.translate(0,-3);
  c.strokeStyle = '#fffadc';
  c.lineWidth = 4;
  c.stroke(outline);
  return canvas;
}
