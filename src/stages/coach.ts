import type { Object3D } from 'three';
import { lessons } from '../modes/index.ts';

const ink = '#211915', paper = '#fff2d4', red = '#e9402b', yellow = '#ffcb48';
const tau = Math.PI * 2;
const clamp = (v: number) => Math.min(1,Math.max(0,v));
const jump = (v: number) => 4 * clamp(v) * (1 - clamp(v));

/** The coach's flipbook advances with the replay clock, never behind pause screens. */
export function createCoach(park: Object3D) {
  const canvas = document.createElement('canvas');
  canvas.id = 'skate-coach';
  canvas.width = 432;
  canvas.height = 300;
  canvas.ariaHidden = 'true';
  canvas.style.cssText = 'position:fixed;pointer-events:none;right:max(var(--inset),env(safe-area-inset-right));' +
    'top:max(66px,calc(var(--inset) + 8vmin));width:min(26vmin,216px);height:auto;';
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2,2);
  ctx.lineJoin = ctx.lineCap = 'round';
  document.body.append(canvas);

  function shape(path: string, fill: string, width = 3, color = ink) {
    const p = new Path2D(path);
    if (fill) { ctx.fillStyle = fill; ctx.fill(p); }
    if (width) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(p); }
  }
  function oval(x: number,y: number,w: number,h: number,fill: string,width = 0) {
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,0,0,tau);
    ctx.fillStyle = fill;
    ctx.fill();
    if (width) { ctx.strokeStyle = ink; ctx.lineWidth = width; ctx.stroke(); }
  }
  function limb(x: number,y: number,knee: number,bend: number,foot: number,tip: number) {
    const path = 'M'+x+' '+y+' L'+knee+' '+bend+' L'+foot+' '+tip;
    shape(path,'',13);
    shape(path,'',7,'#ae7241');
    oval(foot+3,tip,10,5,paper,2.5);
  }
  function rider(push: number,tuck: number,lean: number) {
    // Articulated rear foot pushes against the ground and folds on the way back.
    limb(7,-28,19,-19-tuck*8,14,-7-tuck*13);
    limb(-10,-28,-17-push*8,-19-tuck*8,-18-push*21,-7+push*12-tuck*11);
    ctx.save();
    ctx.translate(-lean*8,tuck*4);
    ctx.rotate(lean*.18);
    shape('M-21 -24 Q-24 -49 -10 -53 L11 -50 Q20 -42 20 -26 Q7 -18 -21 -24Z','#148391');
    shape('M-19 -31 Q0 -27 18 -32','',3,paper);
    // Training whistle, warm fur, broad muzzle and a red visor.
    shape('M-3 -47 L9 -34 L14 -45','',2,paper);
    oval(9,-34,4,4,yellow,1.5);
    shape('M-15 -50 Q-25 -76 3 -75 Q23 -76 29 -66 L35 -57 Q38 -44 21 -43 L-2 -43 Q-12 -44 -15 -50Z','#c8935f');
    shape('M14 -51 Q13 -62 28 -62 Q36 -61 35 -51 Q33 -42 22 -44 Q15 -44 14 -51Z','#875235',2);
    oval(31,-58,5,3.5,ink);
    oval(8,-58,3.2,4.5,ink);
    oval(9,-60,1.1,1.5,paper);
    shape('M25 -49 Q21 -47 19 -51','',1.75);
    shape('M-18 -64 Q-22 -84 0 -84 Q14 -85 20 -71 L35 -70 L32 -66 Q4 -68 -18 -64Z',red);
    shape('M-13 -68 L8 -71','',2.5,paper);
    oval(-12,-64,6.5,7,'#97633d',3);
    oval(-12,-64,3,3,ink);
    const hand = -31 - tuck*8;
    shape('M-12 -41 Q-19 -34 '+hand+' '+(-29-tuck*15),'',12);
    shape('M-12 -41 Q-19 -34 '+hand+' '+(-29-tuck*15),'',6,'#c8935f');
    ctx.restore();
  }
  function board(spin: number) {
    ctx.save();
    const roll = Math.cos(spin*tau);
    for (const x of [-21,21]) {
      oval(x,7*roll,4.5,4.5,ink,2);
      oval(x,7*roll,1.9,1.9,paper);
    }
    ctx.scale(1,roll);
    shape('M-36 -6 Q-32 0 -21 0 H21 Q31 0 36 -6 Q37 3 22 4 H-22 Q-36 3 -36 -6Z',red);
    ctx.restore();
    if (spin > 0 && spin < 1) {
      const wide = Math.sin(Math.PI*spin);
      oval(0,0,34,wide*8,roll > 0 ? ink : red,2);
      if (roll < 0) shape('M-7 -5 L5 -6 L-1 0 L8 1 L-7 6 L-2 1 L-11 1Z',paper,0);
    }
  }

  let lastLesson = -1, start = 0, lastFrame = -1;
  function draw(index: number,tick: number,reduced: boolean) {
    const lesson = lessons[index];
    canvas.hidden = !lesson;
    if (!lesson) return;
    if (lastLesson !== index || tick < start) {
      lastLesson = index;
      lastFrame = -1;
      start = tick;
      canvas.dataset.lesson = lesson;
    }
    const frame = reduced ? 60 : Math.floor((tick-start)/2)%60;
    if (frame === lastFrame) return;
    lastFrame = frame;
    const t = reduced ? lesson === 'push' || lesson === 'combo' ? .26 : .5 : frame/60;
    const onRail = lesson === 'grind' || lesson === 'combo';
    const flight = clamp((t-.12)/.68);
    const ollie = jump(flight);
    const push = lesson === 'push' ? jump((t-.05)/.48) : 0;
    const manual = lesson === 'manual' ? jump((t-.1)/.8) : 0;
    let lift = 0, tuck = 0, tilt = 0, spin = 0, x = 102, y = 119;
    ctx.clearRect(0,0,216,150);
    ctx.save();
    shape('M12 5 L212 2 L204 144 L4 148Z',ink,0);
    const card = new Path2D('M16 10 L207 7 L199 138 L9 142Z');
    ctx.clip(card);
    ctx.fillStyle = yellow;
    ctx.fillRect(0,0,216,150);
    shape('M-5 21 L188 77 L-5 45Z M-5 64 L165 88 L-5 90Z M-5 100 L140 100 L-5 117Z','#ffe492',0);
    for (let i=0;i<10;i++) {
      ctx.fillStyle = ink;
      ctx.fillRect(159+i%5*10,8+10*Math.floor(i/5),10,10);
      if (i%2) { ctx.fillStyle=paper; ctx.fillRect(159+i%5*10,8+10*Math.floor(i/5),10,10); }
    }
    ctx.fillStyle = ink;
    ctx.fillRect(0,129,216,20);
    ctx.fillStyle = paper;
    const offset = (t*(onRail ? 300 : 96)) % 48;
    for (let i=0;i<6;i++) ctx.fillRect(i*48-offset,133,24,3);
    if (lesson === 'vert') {
      shape('M84 129 A81 81 0 0 0 165 48 L216 48 V150 H84Z',red,4);
      shape('M162 47 H216','',6,ink);
      const a = jump(t)*1.52;
      x = 84 + Math.sin(a)*71;
      y = 48 + Math.cos(a)*71;
      tilt = -a;
    } else if (onRail) {
      const entry = clamp((t-.09)/.32), exit = clamp((t-.68)/.26);
      lift = 24*(entry - exit*exit) + 20*jump(entry);
      tuck = jump(entry)*.8;
      if (lesson === 'combo') spin = entry;
      const rail = 195 - t*300;
      ctx.save();
      ctx.translate(rail,0);
      shape('M0 124 V98 H108 V124','',10);
      shape('M0 124 V98 H108 V124','',4,red);
      ctx.restore();
      if (t >= .41 && t <= .68) shape('M77 92 L43 84 L54 91 L33 94 L62 97 L52 104Z',paper,2);
    } else if (lesson === 'ollie' || lesson === 'trick') {
      tuck = ollie;
      lift = 29*ollie;
      tilt = -.35*Math.sin(flight*tau);
      if (lesson === 'trick') spin = flight;
    } else if (manual) {
      tilt = -.39*manual;
      lift = 7.2*manual;
    }
    ctx.translate(x,y-lift);
    ctx.rotate(tilt);
    ctx.scale(.87,.87);
    board(spin);
    rider(push,tuck,manual-push*.7);
    ctx.restore();
  }
  function dispose() {
    park.removeEventListener('removed',dispose);
    canvas.remove();
  }
  park.addEventListener('removed',dispose);
  draw(0,0,false);
  return Object.assign(draw,{dispose});
}
