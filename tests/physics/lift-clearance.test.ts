import {DoubleSide,type Mesh,PerspectiveCamera,Ray,Sphere,Vector3} from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {action} from '../../src/input/actions.ts';
import {chaseCamera,chaseViews} from '../../src/stages/chase.ts';
import {scenery} from './clearance.ts';
import {expect,it} from 'vitest';
import {venue} from './venue-replay.ts';

it('keeps the balcony rim solid from all sides until board or head clearance is available',async()=>{
  const {world}=await venue('brasilia',false);
  const platform=world.platforms.find(p=>p.node.name==='moving_gondola_balcony')!;
  expect(platform.thickness).toBeCloseTo(.35);
  const {center:c,half:h}=platform;
  for(const upright of [false,true]) for(const axis of ['x','z'] as const) for(const sign of [-1,1]){
    const p=c.clone(), v=new Vector3();
    p[axis]+=sign*(h[axis]+.6);
    p.y-=.45;
    const start=p.clone();
    v[axis]=-sign*18;
    world.sweep(p,v,1/15,0,upright);
    expect(Math.abs(p[axis]-c[axis])-h[axis]).toBeGreaterThanOrEqual(.299);
    expect(v[axis]).toBe(0);
    // The rider can turn back without waiting for the next cycle.
    v[axis]=sign*6;
    world.sweep(p,v,1/10,0,upright);
    expect(Math.abs(p[axis]-c[axis])).toBeGreaterThan(h[axis]+.6);
    for(const gap of [.16,1.53]){
      p.copy(start);
      p.y=c.y-gap;
      v[axis]=-sign*18;
      world.sweep(p,v,1/15,0,upright);
      expect(Math.abs(p[axis]-c[axis])).toBeLessThan(h[axis]);
    }
  }
  world.bvh.geometry.dispose();
});

it('frames a missed boarding, the dry pass underneath and a ride off the far edge',async()=>{
  const {start,world}=await venue('brasilia',false);
  const platform=world.lifts[0]!;
  const moving=new MeshBVH((platform.node as Mesh).geometry.clone());
  const scene=scenery(world);
  const ray=new Ray(),body=new Sphere(new Vector3(),.15),eye=new Sphere(new Vector3(),.09);
  // Sample both reversals, intermediate heights and each edge of the boarding
  // window. LIFT_SWEEP=1 runs the full 720-tick cycle against the moving mesh.
  const phases=process.env.LIFT_SWEEP
    ? Array.from({length:platform.node.userData.period},(_,n)=>n)
    : [0,42,43,44,45,46,48,70,94,110,130,150,180,360,540,555,565,580,585,590,600,630,680];
  const problems=new Set<string>();
  const camera=new PerspectiveCamera(75,16/9,.05,240);
  for(const delay of phases){
    const d=start('lift','free');
    const view=scene.follow(d.state);
    const chases=chaseViews.map(v=>chaseCamera(world,d.state,v));
    d.hold(delay);
    for(let tick=1;tick<=419;tick++){
      d.hold(1,action.push);
      if(phases.length<100 || delay%30===0)view.sample(tick);
      body.center.copy(d.state.position).sub(platform.center);
      body.center.y+=.6;
      if(moving.intersectsSphere(body))problems.add('body '+delay+' '+tick);
      for(const chase of chases){
        chase.step(d.state.respawned);
        chase.render(camera,1);
        eye.center.copy(camera.position).sub(platform.center);
        if(moving.intersectsSphere(eye))problems.add('eye '+delay+' '+tick);
        ray.origin.copy(eye.center);
        ray.direction.subVectors(body.center,eye.center).normalize();
        if(moving.raycastFirst(ray,DoubleSide,0,body.center.distanceTo(eye.center)))problems.add('sight '+delay+' '+tick);
      }
    }
    expect([...view.hits],String(delay)).toEqual([]);
  }
  expect([...problems].slice(0,8)).toEqual([]);
  moving.geometry.dispose();
  scene.dispose();
  world.bvh.geometry.dispose();
},30000);
