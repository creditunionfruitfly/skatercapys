import {
  BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, Object3D, PerspectiveCamera, Ray, Vector3,
} from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { expect, it } from 'vitest';
import rig from '../../art/characters/rig/skeleton.json' with { type: 'json' };
import cfg from '../../data/loop-track.json' with { type: 'json' };
import rules from '../../data/physics.json' with { type: 'json' };
import { dt } from '../../src/core/loop.ts';
import { action } from '../../src/input/actions.ts';
import { loopTrack, type LoopSpec } from '../../src/physics/loop-track.ts';
import { createRide } from '../../src/physics/ride.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { chaseViews } from '../../src/stages/chase.ts';

const width=1.4;
type Track=ReturnType<typeof loopTrack>;
function track(kind:LoopSpec['kind'],radius:number,sign=1,yaw=0) {
  return loopTrack({kind,radius,origin:new Vector3(),yaw,width,span:sign*(kind==='loop' ? 3 : 6)});
}

// Fifteen metres of pushing before the bank, then a metre of level run-in
// between the bank and the gate. No injected speed or stance changes.
function approach(drop:number) {
  const foot=-cfg.straight-1, top=foot-(drop*5 || 4);
  const floor:number[]=[];
  function surface(x:number,y:number,u:number,v:number) {
    floor.push(x,y,-3,x,y,3,u,v,3, u,v,3,u,v,-3,x,y,-3);
  }
  surface(-60,drop,top,drop);
  surface(top,drop,foot,0);
  surface(foot,0,30,0);
  const spawn=new Object3D(), scene=new Group();
  const geometry=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(floor,3));
  const deck=new Mesh(geometry,new MeshBasicMaterial());
  deck.name='col_floor';
  deck.userData.material='wood';
  spawn.name='spawn_start';
  spawn.position.set(top-15,drop,0);
  spawn.userData.yaw=0;
  scene.add(deck,spawn);
  const world=collisionWorld(scene);
  const ride=createRide(world);
  let ticks=0;
  while (ride.state.position.x < -cfg.straight && ticks<400) {
    ride.step({held:action.push,pressed:ticks++ ? 0 : action.push,released:0});
  }
  const {speed,position,upright,mode}=ride.state;
  expect(mode).toBe('grounded');
  expect(upright).toBe(true);
  expect(position.y).toBeCloseTo(0);
  geometry.dispose();
  deck.material.dispose();
  world.bvh.geometry.dispose();
  return {ticks,speed,over:position.x+cfg.straight};
}

// A two-sided, opaque mesh built from the authoring contract. Include the
// approach and run-out for the wheel probes at both seams.
function ribbon(t:Track) {
  const xyz:number[]=[], idx:number[]=[];
  const stations=[-cfg.straight-1,...Array.from({length:cfg.segments+1},(_,i)=>i*t.length/cfg.segments),
    t.length+cfg.straight+1];
  for (const [i,s] of stations.entries()) {
    const f=t.sample(s);
    for (const side of [-1,1]) xyz.push(...f.center.clone().addScaledVector(f.side,side*width/2).toArray());
    const k=2*i;
    if (k) idx.push(k-2,k-1,k,k-1,k+1,k);
  }
  const geometry=new BufferGeometry().setAttribute('position',new Float32BufferAttribute(xyz,3));
  geometry.setIndex(idx);
  return new MeshBVH(geometry);
}

// Golden inputs count the ordinary controller's pushes, then the gate input.
// Values are x, y, z and speed rounded to ten micrometres at 60 ticks and exit.
const replays = [
  ['loop',1.42,0,1,227,159,[1.4048,1.62719,.34756,9.54795],[8.02197,0,3,7.3676]],
  ['loop',1.85,2,1,256,147,[1.34272,3.12263,.76567,8.89687],[8.06036,0,3,10.96528]],
  ['loop',2,4,0,302,149,[1.34177,3.48312,.82855,8.1083],[8.16847,0,3,13.61098]],
  ['corkscrew',1.42,0,1,227,166,[1.96457,1.29661,.38636,10.15098],[11.42354,0,4.97889,7.33872]],
  ['corkscrew',1.85,2,1,256,152,[2.30589,2.89989,1.14631,9.33462],[10.88127,0,5.33162,10.94933]],
  ['corkscrew',2,4,0,302,153,[2.30915,3.29968,1.30821,8.50323],[10.6611,0,5.41448,13.60106]],
] as const;

it.each(replays)('%s radius %s stays planted and visible, including both flat seams',
  (kind,r,drop,push,entryTicks,exitTicks,sixty,finish)=>{
    const t=track(kind,r,kind==='loop'?1:-1), mesh=ribbon(t);
    const {speed,ticks,over}=approach(drop);
    expect(ticks).toBe(entryTicks);
    const held=push ? action.push : 0;
    const ride=t.start(speed,{held},over)!;
    const repeat=t.start(speed,{held},over)!;
    const s=ride.state;
    expect(ride.completes).toBe(true);
    expect(ride.pump).toBeLessThanOrEqual(rules.halfpipePumpWork);
    if (!push) expect(ride.pump).toBe(0);
    const capture=()=>[...s.center.toArray(),s.speed].map(v=>+v.toFixed(5));
    const point=new Vector3(),ray=new Ray(),camera=new PerspectiveCamera(75,16/9,.05,160);
    const frozen=new Vector3();
    let pressure=Infinity,error=0,clearance=Infinity,tilt=1,roll=0,crop=0,occlusions=0;
    for (let tick=1;tick<=exitTicks;tick++) {
      const prior=s.speed;
      ride.advance();
      repeat.advance();
      expect(s.substeps).toBe(prior>10 ? 2 : 1);
      expect(s.center.equals(repeat.state.center)).toBe(true);
      expect(s.speed).toBeLessThanOrEqual(rules.maxSpeed);
      if (tick===60) expect(capture()).toEqual(sixty);
      pressure=Math.min(pressure,s.reaction);
      tilt=Math.min(tilt,s.up.y);
      for (const probe of rig.board.probes) {
        point.fromArray(probe).applyQuaternion(s.rotation).add(s.model);
        error=Math.max(error,mesh.closestPointToPoint(point)!.distance);
      }
      for (const reduced of [false,true]) for (const v of chaseViews) {
        const {eye,target}=ride.chase(reduced,v.distance,v.height);
        camera.position.copy(eye);
        camera.lookAt(target);
        camera.updateMatrixWorld();
        roll=Math.max(roll,Math.abs(camera.matrixWorld.elements[1]));
        clearance=Math.min(clearance,mesh.closestPointToPoint(eye)!.distance);
        if (reduced && v===chaseViews[0] && s.s>0 && s.s<t.length) {
          if (!frozen.lengthSq()) frozen.copy(eye);
          expect(frozen.distanceTo(eye)).toBeLessThan(1e-10);
        }
        for (const y of [.15,.55,1]) {
          point.set(0,y,0).applyQuaternion(s.rotation).add(s.model);
          ray.origin.copy(point);
          ray.direction.subVectors(eye,point).normalize();
          if (mesh.raycastFirst(ray,DoubleSide,0,eye.distanceTo(point))) occlusions++;
          point.project(camera);
          crop=Math.max(crop,Math.abs(point.x),Math.abs(point.y));
        }
      }
    }
    expect(occlusions).toBe(0);
    expect(roll).toBeLessThan(1e-12);
    expect(crop).toBeLessThan(1);
    expect(clearance).toBeGreaterThan(.1);
    expect(pressure).toBeGreaterThan(0);
    expect(tilt).toBeLessThan(-.99);
    expect(error).toBeLessThan(rig.board.wheelRadius/2);
    expect(capture()).toEqual(finish);
    expect(s.done && !s.returning).toBe(true);
    expect(s.up.y).toBeCloseTo(1);
    expect(s.velocity.x).toBeCloseTo(s.speed);
    expect(s.speed).toBeLessThan(speed);
    mesh.geometry.dispose();
  });

it.each(['loop','corkscrew'] as const)('%s handles a mirrored gate, slow rollback and invalid entries',kind=>{
  const t=track(kind,1.85,-1,Math.PI/2);
  for (const speed of [rules.halfpipePumpStart,rules.maxPush,13]) {
    const ride=t.start(speed,{held:0})!;
    let ticks=0;
    while (!ride.state.done && ticks++<300) {
      ride.advance();
      expect(ride.state.up.y).toBeGreaterThan(0);
      expect(ride.state.reaction).toBeGreaterThan(0);
    }
    const s=ride.state;
    expect(s.done && s.returning).toBe(true);
    expect(s.velocity.z).toBeCloseTo(-s.speed);
    expect(s.center.distanceTo(t.entry)).toBeLessThan(speed*dt);
    expect(s.speed).toBeLessThan(speed);
    expect(s.up.y).toBeCloseTo(1);
  }
  expect(t.start(8,{held:action.brake})).toBeUndefined();
  expect(t.start(2,{held:action.push})).toBeUndefined();
  expect(t.start(16,{held:action.push})).toBeUndefined();
  expect(()=>track(kind,1.1)).toThrow(RangeError);
  expect(()=>track(kind,2.2)).toThrow(RangeError);
});
