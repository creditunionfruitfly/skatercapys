import { Box3, Line3, Mesh, Vector3, type Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';
import cfg from '../../data/loop-track.json' with { type: 'json' };
import rig from '../../art/characters/rig/skeleton.json' with { type: 'json' };
import type { Frame } from '../input/actions.ts';
import { loopTrack } from './loop-track.ts';

type Track = ReturnType<typeof loopTrack>;
export type LoopRide = NonNullable<ReturnType<Track['start']>> & {name:string; reverse:boolean};
const body=rig.capsules.Biped;
const threshold=body.radius-cfg.guardSkin;

/** Keep inverted surfaces out of the vertical wheel and buried-board rays.
 * Their separate authored strips still stop travellers at sides and low
 * ceilings, while a clear passage below a crown stays ordinary ground. */
export function loopWorld(scene:Object3D,world:MeshBVH,enabled:boolean) {
  const guards:Mesh[]=[], markers:Object3D[]=[];
  scene.traverse(node=>{
    if (node.name.startsWith('ribbon_')) node.visible=enabled;
    if (!enabled) return;
    if (node instanceof Mesh && node.name.startsWith('col_ribbon_')) guards.push(node);
    if (node.name.startsWith('track_') && node.userData.kind) markers.push(node);
  });
  if (!guards.length) return;
  const parts=guards.map(g=>{
    const geo=g.geometry.index ? g.geometry.toNonIndexed() : g.geometry.clone();
    for (const k in geo.attributes) if (k!=='position') geo.deleteAttribute(k);
    return geo.applyMatrix4(g.matrixWorld);
  });
  const bvh=new MeshBVH(mergeGeometries(parts));
  for (const part of parts) part.dispose();
  world.geometry.addEventListener('dispose',()=>bvh.geometry.dispose());

  const box=new Box3(), segment=new Line3(), previous=new Line3();
  const up=new Vector3(0,1,0);
  function capsule(line:Line3,p:Vector3,n:Vector3) {
    line.start.copy(p).addScaledVector(n,body.start[1]!);
    line.end.copy(p).addScaledVector(n,body.end[1]!);
  }
  const axis=new Vector3(), surface=new Vector3(), normal=new Vector3();
  function bounds() {
    box.makeEmpty().expandByPoint(segment.start).expandByPoint(segment.end).expandByScalar(threshold);
  }
  function resolve(from:Vector3,to:Vector3,velocity:Vector3,floor:(p:Vector3)=>number) {
    capsule(segment,to,up);
    capsule(previous,from,up);
    bounds();
    let distance=threshold;
    bvh.shapecast({
      intersectsBounds:b=>box.intersectsBox(b),
      intersectsTriangle:tri=>{
        const d=tri.closestPointToSegment(segment,surface,axis);
        if (d>0 && d<distance && d+1e-7<tri.closestPointToSegment(previous)) {
          distance=d;
          normal.subVectors(axis,surface).divideScalar(d);
        }
      },
    });
    if (distance===threshold) return 0;
    // The shallow lips belong to the guided ride. An ordinary traveller
    // already on the deck must not be lifted by the same contact.
    if (normal.y>0 && velocity.y<=0 && from.y<=floor(from)+cfg.guardSkin) {
      const impact=Math.hypot(velocity.x,velocity.z);
      velocity.set(0,velocity.y,0);
      to.set(from.x,to.y,from.z);
      return impact;
    }
    // Retain tangential travel, particularly on a missed jump. Stopping
    // all three components can strand the falling rider on a curved edge.
    const impact=Math.max(0,-velocity.dot(normal));
    to.addScaledVector(normal,threshold-distance);
    velocity.addScaledVector(normal,impact);
    return impact;
  }

  // Do not commit a rider to a curve passing through unrelated scenery.
  // Check the actual rotated capsule against the static level at load.
  function clearBody(point:Vector3,n:Vector3) {
    capsule(segment,point,n);
    bounds();
    return !world.shapecast({
      intersectsBounds:b=>box.intersectsBox(b),
      intersectsTriangle:tri=>tri.closestPointToSegment(segment)<threshold,
    });
  }
  function hasClearance(track:Track) {
    const f=track.sample(0);
    const n=cfg.segments;
    const edge=new Vector3();
    for (let i=0; i<=n; i++) {
      track.sample(track.length*i/n,f);
      if (!clearBody(f.center,f.up)) return false;
      for (const side of [-1,0,1]) {
        edge.copy(f.center).addScaledVector(f.side,side*track.width/2);
        if (!bvh.closestPointToPoint(edge,undefined,0,cfg.guardSkin)) return false;
      }
    }
    // The flat guide runs on the real deck. Check both margins of the
    // steering corridor before admitting a rider from either end.
    for (let i=1;i<=cfg.alignSamples;i++) {
      const offset=cfg.straight*i/cfg.alignSamples;
      for (const s of [-offset,track.length+offset]) {
        track.sample(s,f);
        for (const side of [-1,0,1]) {
          edge.copy(f.center).addScaledVector(f.side,side*(track.width-rig.board.width)/2);
          if (!clearBody(edge,up) || !world.closestPointToPoint(edge,undefined,0,cfg.guardSkin)) return false;
        }
      }
    }
    return true;
  }
  const gates=markers.flatMap(m=>{
    const {kind,yaw,radius,span,width}=m.userData;
    const spec={kind,yaw,radius,span,width,origin:m.getWorldPosition(new Vector3())};
    const outbound=loopTrack(spec);
    const inbound=loopTrack({...spec,yaw:yaw+Math.PI,origin:outbound.sample(outbound.length).center});
    const name=m.name.slice('track_'.length);
    const clear=hasClearance(outbound);
    return [{name,track:outbound,reverse:false,clear},{name,track:inbound,reverse:true,clear}];
  });
  const delta=new Vector3();
  function enter(from:Vector3,to:Vector3,yaw:number,speed:number,input:Frame,limit:number) {
    for (const {name,track,reverse,clear} of gates) {
      if (!clear || Math.abs(track.entry.y-to.y)>cfg.gateHeight) continue;
      const over=delta.subVectors(to,track.entry).dot(track.forward);
      const offset=delta.dot(track.across);
      if (over<0 || delta.subVectors(from,track.entry).dot(track.forward)>0) continue;
      const angle=yaw-Math.atan2(track.forward.z,track.forward.x);
      const turn=Math.atan2(Math.sin(angle),Math.cos(angle));
      const ride=track.start(speed,input,over,offset,turn,limit);
      if (ride) return {...ride,name,reverse};
    }
  }
  return {bvh,gates,resolve,enter};
}
