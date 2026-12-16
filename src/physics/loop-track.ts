import { MathUtils, Matrix4, Quaternion, Vector3 } from 'three';
import rig from '../../art/characters/rig/skeleton.json' with { type: 'json' };
import rules from '../../data/physics.json' with { type: 'json' };
import config from '../../data/loop-track.json' with { type: 'json' };
import { dt } from '../core/loop.ts';
import { action, type Frame } from '../input/actions.ts';

export interface LoopSpec {
  kind: 'loop' | 'corkscrew';
  origin: Vector3; // first curved contact, metres
  yaw: number; // radians, +X towards +Z
  radius: number;
  span: number; // signed lateral shift (loop) or axial travel (corkscrew)
  width: number;
}

const tau = 2*Math.PI;
const { gravity, friction, maxSpeed } = rules;
const { segments, straight } = config;
const step = tau/segments;
const truck = Math.max(...rig.board.probes.map(p=>p[0]!));
const head = rig.capsules.Biped.end[1]!+rig.capsules.Biped.radius;

function frame() {
  return {angle:0,center:new Vector3(), tangent:new Vector3(), up:new Vector3(), side:new Vector3()};
}

/** Dedicated, opt-in one-turn ribbon. No imports from the live ride or camera.
 * The same frame at each station defines the strip in the authoring tool. */
export function loopTrack(spec: LoopSpec) {
  const {radius:r,span,width,yaw} = spec;
  const origin = spec.origin.clone();
  const helix = spec.kind==='corkscrew';
  if ((spec.kind!=='loop' && !helix) || ![r,span,width,yaw,...origin.toArray()].every(Number.isFinite)
    || r+Number.EPSILON<head+rig.capsules.Biped.radius || width<=2*rig.capsules.Biped.radius || Math.abs(span)<=width) {
    throw new RangeError('Invalid track dimensions');
  }
  const forward = new Vector3(Math.cos(yaw),0,Math.sin(yaw));
  const across = new Vector3(-forward.z,0,forward.x);
  const pitch = Math.abs(span)/tau, handed = Math.sign(span);
  // Rotate a helix's local axis so its entry and exit both match the yaw.
  const axis = helix ? forward.clone().multiplyScalar(pitch).addScaledVector(across,-handed*r).normalize()
    : across.clone().multiplyScalar(handed);
  const radial = helix ? forward.clone().multiplyScalar(r).addScaledVector(across,handed*pitch).normalize()
    : forward;
  const angle = MathUtils.degToRad(helix ? config.helixAngle : config.loopAngle);
  const bearing = axis.clone().multiplyScalar(Math.cos(angle)).addScaledVector(radial,Math.sin(angle));
  const rate = (a:number)=>pitch*(helix ? 1 : 1-Math.cos(a));
  const metric = (a:number)=>Math.hypot(r,rate(a));
  const height = (a:number)=>r*(1-Math.cos(a));
  const curvature = (a:number)=>r/(r*r+rate(a)**2);

  // Sample arc length once. Positive normal force is required *everywhere*,
  // including just past the crown while rolling resistance is still acting.
  const distance = new Float64Array(segments+1);
  let minimum = 0;
  for (let i=1; i<=segments; i++) {
    const a=i*step;
    const s=distance[i-1]!+step*(metric(a-step)+4*metric(a-step/2)+metric(a))/6;
    distance[i]=s;
    const contact=Math.max(0,config.contactReserve-gravity*Math.cos(a))/curvature(a);
    minimum=Math.max(minimum,gravity*height(a)+friction*s+contact/2);
  }
  const length = distance[segments]!;
  if (minimum+friction*straight>maxSpeed**2/2) throw new RangeError('Crown exceeds the rolling speed cap');

  // Accept signed distances on both flats. Out is caller-owned scratch space.
  function sample(s:number,out=frame()) {
    let lo=0,hi=segments;
    while (hi-lo>1) {
      const mid=(lo+hi)>>1;
      if (distance[mid]!<=s) lo=mid;
      else hi=mid;
    }
    const a=s<=0 ? 0 : s>=length ? tau :
      (lo+(s-distance[lo]!)/(distance[hi]!-distance[lo]!))*step;
    const sin=Math.sin(a), cos=Math.cos(a);
    out.center.copy(origin).addScaledVector(radial,r*sin)
      .addScaledVector(axis,pitch*(helix ? a : a-sin))
      .addScaledVector(forward,Math.min(0,s)+Math.max(0,s-length));
    out.center.y+=height(a);
    out.tangent.copy(radial).multiplyScalar(r*cos).addScaledVector(axis,rate(a));
    out.tangent.y=r*sin;
    out.tangent.normalize();
    out.up.copy(radial).multiplyScalar(-sin);
    out.up.y=cos;
    out.side.crossVectors(out.tangent,out.up);
    out.angle=a;
    return out;
  }

  // Ease the incoming line onto the ribbon in the horizontal plane. Use
  // true travel for the gate so off-centre lines cannot gain speed by
  // covering extra lateral distance in the same tick.
  function guide(run:number,offset:number,steer:number) {
    const slopes=run*Math.tan(steer);
    const lateral=(t:number)=>(offset*(1+2*t)+slopes*t)*(1-t)**2;
    const grad=(t:number)=>(slopes*(1-3*t)-6*offset*t)*(1-t);
    const extreme=slopes/(3*slopes+6*offset);
    if (extreme>0 && extreme<1 && Math.abs(lateral(extreme))>width/2-rig.board.width/2) return;
    const n=config.alignSamples;
    const arc=new Float64Array(n+1);
    for (let i=1;i<=n;i++) arc[i]=arc[i-1]!+Math.hypot(run,grad((i-.5)/n))/n;
    const span=arc[n]!;
    function aligned(s:number,out:ReturnType<typeof frame>) {
      if (s>=0) return sample(s,out);
      let lo=0, hi=n;
      while (hi-lo>1) {
        const mid=(hi+lo)>>1;
        if (arc[mid]!<=s+span) lo=mid;
        else hi=mid;
      }
      const t=Math.max(0,(lo+(s+span-arc[lo]!)/(arc[hi]!-arc[lo]!))/n);
      out.tangent.copy(forward).multiplyScalar(run).addScaledVector(across,grad(t)).normalize();
      out.center.copy(origin).addScaledVector(forward,run*(t-1))
        .addScaledVector(across,lateral(t)).addScaledVector(out.tangent,Math.min(0,s+span));
      out.angle=0;
      out.up.set(0,1,0);
      out.side.crossVectors(out.tangent,out.up);
      return out;
    }
    return {span,aligned};
  }

  const entry = frame(), end = frame();
  sample(-straight,entry);
  sample(length+straight,end);
  const focus=entry.center.clone().lerp(end.center,.5);
  focus.y+=r;

  /** Call once on the centred, upright gate crossing. A refused entry stays
   * in ordinary ground control. The caller still owns steering on the bypass. */
  function start(speed:number,input:Pick<Frame,'held'>,overshoot=0,
    offset=0,steer=0,limit=maxSpeed) {
    if (!(overshoot>=0 && overshoot<=limit*dt+1e-7)) return;
    if (!Number.isFinite(offset+steer+limit) || Math.abs(steer)>MathUtils.degToRad(config.gateAngle) ||
        Math.abs(offset)>width/2-rig.board.width/2) return;
    const guideIn=offset || steer ? guide(straight-overshoot,offset,steer) : undefined;
    if ((offset || steer) && !guideIn) return;
    const follow=guideIn?.aligned ?? sample;
    const lead=guideIn?.span ?? straight-overshoot;
    const reverseFlat=lead+overshoot;
    if (!Number.isFinite(speed) || speed<rules.halfpipePumpStart || speed>limit+1e-7 || input.held & action.brake) return;
    const incoming=speed**2/2;
    const coast=incoming-friction*lead;
    const pushing=!!(input.held & action.push);
    const pump=pushing ? Math.min(Math.max(0,limit**2/2-incoming),rules.halfpipePumpWork*
      MathUtils.smoothstep(speed,rules.halfpipePumpStart,rules.halfpipePumpFull)) : 0;
    const completes=coast+pump>=minimum;
    const path: {s:number; v:number; t:number}[]=[{s:-lead,v:speed,t:0}];
    // Constant force between knots. Energy follows the actual elevation
    // change. 2 ds / (v0 + v1) remains finite at the turnaround.
    function add(s:number,energy:number) {
      const last=path.at(-1)!;
      const v=Math.sqrt(2*Math.max(0,energy));
      path.push({s,v,t:last.t+2*Math.abs(s-last.s)/(last.v+v)});
    }
    const cost=(i:number)=>gravity*height(i*step)+friction*distance[i]!;
    if (completes) {
      for (let i=0; i<=segments; i++) add(distance[i]!,coast+pump-cost(i));
      // Absorb all the entry work over the rollout. No speed farming.
      add(length+straight,incoming-friction*(length+straight+lead));
    } else {
      // A weak entry must not carry Spike upside down without support.
      // Scrub excess energy over the approach, stopping below vertical.
      let turn=Math.floor(segments*config.turnFraction);
      while (turn>0 && cost(turn)>coast) turn--;
      const summit=gravity*height(turn*step);
      const travel=lead+distance[turn]!;
      const brake=(coast-cost(turn))/travel;
      if (!turn || summit<=friction*(reverseFlat+distance[turn]!) || brake>rules.brake) return;
      for (let i=0; i<turn; i++) {
        add(distance[i]!,coast-cost(i)-brake*(lead+distance[i]!));
      }
      add(distance[turn]!,0);
      for (let i=turn-1; i>=0; i--) {
        add(distance[i]!,summit-gravity*height(i*step)-friction*(distance[turn]!-distance[i]!));
      }
      add(-reverseFlat,summit-friction*(reverseFlat+distance[turn]!));
    }

    const basis=new Matrix4(), front=frame(), rear=frame(), board=frame();
    const state={...frame(), velocity:new Vector3(), model:new Vector3(), rotation:new Quaternion(),
      speed, s:-lead, reaction:gravity, returning:false, done:false, substeps:1};
    let index=1, elapsed=0;
    function pose() {
      follow(state.s,state);
      const direction=state.returning ? -1 : 1;
      state.velocity.copy(state.tangent).multiplyScalar(direction*state.speed);
      state.reaction=gravity*state.up.y;
      if (state.s>0 && state.s<length) state.reaction+=state.speed**2*curvature(state.angle);
      // Aim from rear axle to front axle. A centre tangent alone buries
      // both trucks in a tight curve, especially at the flat seams.
      follow(state.s+truck,front);
      follow(state.s-truck,rear);
      state.model.copy(front.center).lerp(rear.center,.5);
      board.tangent.subVectors(front.center,rear.center).normalize();
      board.side.crossVectors(board.tangent,state.up).normalize();
      board.up.crossVectors(board.side,board.tangent);
      state.rotation.setFromRotationMatrix(basis.makeBasis(board.tangent,board.up,board.side));
    }
    pose();
    function advance() {
      if (state.done) return;
      state.substeps=state.speed>10 ? 2 : 1;
      for (let i=0; i<state.substeps; i++) {
        elapsed+=dt/state.substeps;
        while (index<path.length-1 && elapsed>=path[index]!.t) index++;
        const a=path[index-1]!, b=path[index]!;
        const time=Math.min(elapsed,b.t)-a.t;
        const direction=Math.sign(b.s-a.s);
        state.returning=direction<0;
        state.speed=a.v+(b.v-a.v)*time/(b.t-a.t);
        state.s=a.s+direction*time*(a.v+state.speed)/2;
        state.done=elapsed>=b.t;
        if (state.done) {
          const remainder=Math.min(elapsed-b.t,b.v/friction);
          state.speed=b.v-friction*remainder;
          state.s=b.s+direction*remainder*(b.v+state.speed)/2;
        }
        pose();
      }
    }

    const eye=new Vector3(), target=new Vector3(), observer=new Vector3(), aim=new Vector3();
    const view={eye,target};
    // Never derive camera up from the board. Keep both sightlines on the
    // same side of the rider, with a fixed wide shot through an inversion.
    function chase(reduced:boolean,d=rules.chaseDistance,h=rules.chaseHeight) {
      const t=MathUtils.smoothstep(Math.min(state.s+straight,length+straight-state.s),0,straight);
      const dir=state.returning ? -1 : 1;
      const scale=d/rules.chaseDistance;
      const chaseWeight=reduced ? 0 : config.cameraFollow;
      aim.copy(state.model).addScaledVector(state.up,head*.5).lerp(focus,1-chaseWeight);
      const boom=Math.abs(span)/2+config.cameraRadius*r+d*.5;
      const side=MathUtils.lerp(config.cameraScale,helix ? config.helixScale : config.loopScale,helix ? t*t : t);
      observer.copy(aim).addScaledVector(bearing,-side*boom);
      // Pass the entry wall on its inside before swinging behind the exit.
      if (!helix && state.s>length) observer.addScaledVector(forward,-config.cameraScale*straight*(1-t));
      observer.y+=config.cameraLift*r;
      const facing=state.s<0 ? state.tangent : forward;
      eye.copy(state.center).addScaledVector(facing,-dir*d);
      eye.y+=h;
      target.copy(state.center).addScaledVector(facing,dir*scale*2);
      target.y+=.6-.3*scale;
      eye.lerp(observer,t);
      target.lerp(aim,t);
      return view;
    }
    // The curved section is a committed turn. A new direction, jump or
    // brake can cancel on either flat. Return any unspent pump work first.
    function release(input:Frame) {
      if (state.s>-config.flatRelease && state.s<length+config.flatRelease) return;
      const steer=state.returning || state.s>length ? input.held : input.pressed;
      if (!(input.held & (action.brake|action.ollie)) && !(steer & (action.left|action.right)) &&
          !(input.pressed & action.ollie)) return;
      const fraction=state.s<0 ? 1+state.s/lead : 1-(state.s-length)/straight;
      const work=completes ? pump*MathUtils.clamp(fraction,0,1) : 0;
      return Math.sqrt(Math.max(0,state.speed**2-2*work));
    }
    return {state,advance,chase,release,completes,length,pump:completes ? pump : 0};
  }
  return {start,sample,entry:entry.center,exit:end.center,forward,across,width,length,minimumAtCurve:Math.sqrt(2*minimum)};
}
