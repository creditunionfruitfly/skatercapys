import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { animateSkater } from '../../src/skater/player.ts';
import { Quaternion, BoxGeometry, DoubleSide, Mesh, PerspectiveCamera, Ray, Vector3, type Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';
import { afterAll, expect, it } from 'vitest';
import flags from '../../data/flags.json' with { type: 'json' };
import rules from '../../data/physics.json' with { type: 'json' };
import rig from '../../art/characters/rig/skeleton.json' with { type: 'json' };
import { action, Actions } from '../../src/input/actions.ts';
import { settings } from '../../src/input/layouts.ts';
import { dt } from '../../src/core/loop.ts';
import { createRide } from '../../src/physics/ride.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { chaseCamera, chaseViews } from '../../src/stages/chase.ts';
import { createSession } from '../../src/stages/session.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';

// Include the exported artwork. The side of the green crossing, for
// instance, sits just above the reverse fern camera's lower sightline.
function scenery(scene:Object3D) {
  const parts=[];
  for (const mesh of scene.children) {
    if (!(mesh instanceof Mesh) || !mesh.visible) continue;
    const geo=mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    for (const k in geo.attributes) if (k!=='position') geo.deleteAttribute(k);
    parts.push(geo.applyMatrix4(mesh.matrixWorld));
  }
  const bvh=new MeshBVH(mergeGeometries(parts));
  for (const g of parts) g.dispose();
  return bvh;
}

const inputs = [
  // Name, start, reverse launch X, tick on, tick off, reverse on and off.
  ['stone','loop',70,256,403,380,520],
  ['sky','corkscrew',-12,256,408,175,324],
  ['pollinator','loop',38,256,403,275,422],
  ['fern','corkscrew',-38,256,408,260,412],
] as const;
const path=(id:string)=>'public/assets/art/stages/'+id+'/park.glb';

for (const stage of ['sugarloaf','amazon'] as const) {
  const scene=await loadLevel(path(stage));
  const current=collisionWorld(scene);
  const off=collisionWorld(scene,false);
  it(stage+' follows project flags and keeps ordinary ground playable when disabled',()=>{
    expect(!!current.loops).toBe(flags.flags.some(f=>f.id==='loops' && f.enabled));
    expect(off.loops).toBeUndefined();
    const ride=createRide(off);
    ride.step({held:action.push,pressed:action.push,released:0});
    expect(ride.state.grounded).toBe(true);
    expect(ride.state.splash).toBe(false);
    expect(ride.state.loop).toBeUndefined();
  });
  const hidden=scene.children.filter(n=>n.name.startsWith('ribbon_') && !n.visible);
  const world=collisionWorld(scene,true);
  const art=scenery(scene);
  afterAll(()=>{
    current.bvh.geometry.dispose();
    off.bvh.geometry.dispose();
    world.bvh.geometry.dispose();
    art.geometry.dispose();
  });
  it(stage+' keeps the inverted guards separate from the two visible strips',()=>{
    expect(hidden).toHaveLength(2);
    expect(hidden.every(n=>n.visible)).toBe(true);
    expect(world.loops?.gates).toHaveLength(4);
    expect(world.loops?.gates.every(g=>g.clear)).toBe(true);
  });

  for (const [name,start,x,on,offAt,reverseOn,reverseOff] of inputs) {
    if ((name==='sky'||name==='stone')!==(stage==='sugarloaf')) continue;
    for (const reverse of [false,true]) {
      it(name+(reverse?' return':' outward')+' rides from rest with six clear sights and exact replay',()=>{
        const gate=world.loops!.gates.find(g=>g.name===name && g.reverse===reverse)!;
        const {track}=gate;
        const marker=scene.getObjectByName('spawn_'+start)!;
        world.spawn.copy(marker.position);
        world.yaw=marker.userData.yaw;
        if (reverse) {
          // On the opposite deck, aligned on the exit stripe. Use the
          // actual height there, including the sloping summit shoulder.
          world.spawn.set(x,world.area.max.y+1,track.entry.z);
          world.spawn.y=world.surfaceHeight(world.spawn);
          world.yaw+=Math.PI;
        }
        function replay(classic:boolean) {
          const options=settings(new URLSearchParams(classic?'layout=classic&assist=1':''));
          const session=createSession(world,stage,options,'loops');
          const s=session.state;
          expect(s.speed).toBe(0);
          expect(s.upright).toBe(false);
          const keys=new Actions();
          keys.layout=options.keys;
          if (classic) keys.gamepad(action.push);
          else keys.key('ArrowUp',true);
          const views=classic ? [] : chaseViews.flatMap(v=>[true,false].map(reduced=>({
            chase:chaseCamera(world,s,v),reduced,camera:new PerspectiveCamera(75,16/9,.05,110),
            locked:new Vector3(),
          })));
          let entry=0,exit=0,crop=0,occluded=0,delta=0,tilt=1,roll=0,probeGap=0;
          const point=new Vector3(),prior=new Vector3(),ray=new Ray();
          const trace:number[]=[];
          for(let tick=1;tick<600;tick++) {
            const events=session.step(keys.read(tick));
            if (s.mode!=='grounded'||events.splash||s.respawned) throw Error('Lost contact at '+tick);
            trace.push(s.position.x,s.position.y,s.position.z,s.speed,s.yaw);
            const t=s.loop?.state;
            if (s.loop && t) {
              if (!entry) {
                entry=events.tick;
                expect(s.loop.reverse).toBe(reverse);
                expect(s.loop.name).toBe(name);
                expect(s.loop.completes).toBe(true);
              }
              tilt=Math.min(tilt,t.up.y);
              if (s.speed>rules.maxSpeed || t.reaction<=0) throw Error('Unsupported turn at '+tick);
              if (t.s>=0 && t.s<=track.length) for (const xyz of rig.board.probes) {
                point.fromArray(xyz).applyQuaternion(t.rotation).add(t.model);
                probeGap=Math.max(probeGap,Math.min(world.loops!.bvh.closestPointToPoint(point)!.distance,
                  world.bvh.closestPointToPoint(point)!.distance));
              }
            }
            for (const {chase,camera,reduced,locked} of views) {
              chase.step(false,reduced);
              if (!entry) continue;
              chase.render(camera,0);
              prior.copy(camera.position);
              chase.render(camera,1);
              delta=Math.max(delta,prior.distanceTo(camera.position));
              if (!t) continue;
              camera.updateMatrixWorld();
              roll=Math.max(roll,Math.abs(camera.matrixWorld.elements[1]));
              if (reduced && t.s>0 && t.s<track.length) {
                if (!locked.lengthSq()) locked.copy(camera.position);
                if (locked.distanceTo(camera.position)>1e-8) throw Error('Reduced camera moved at '+tick);
              }
              for (const y of [.15,.55,1]) {
                point.set(0,y,0).applyQuaternion(t.rotation).add(t.model);
                ray.origin.copy(point);
                ray.direction.subVectors(camera.position,point).normalize();
                if (art.raycastFirst(ray,DoubleSide,0,point.distanceTo(camera.position))) occluded++;
                point.project(camera);
                crop=Math.max(crop,Math.abs(point.x),Math.abs(point.y));
              }
            }
            if (entry && !s.loop) { exit=events.tick; break; }
          }
          expect([entry,exit]).toEqual(reverse ? [reverseOn,reverseOff] : [on,offAt]);
          expect(s.position.distanceTo(track.exit)).toBeLessThan(rules.maxSpeed*dt);
          expect(s.velocity.dot(track.forward)).toBeCloseTo(s.speed);
          expect(tilt).toBeLessThan(-.99);
          expect(s.upright && !s.backwards).toBe(true);
          expect(probeGap).toBeLessThan(rig.board.wheelRadius/2);
          if (!classic) {
            expect(occluded).toBe(0);
            expect(crop).toBeLessThan(1);
            expect(delta).toBeLessThan(.8);
            expect(roll).toBeLessThan(1e-10);
          }
          keys.clear();
          keys.touch(action.ollie);
          session.step(keys.read(exit+1));
          keys.clear();
          session.step(keys.read(exit+2));
          expect(s.mode).toBe('air');
          return trace;
        }
        expect(replay(true)).toEqual(replay(false));
      });
    }
  }
}

const forest=await loadLevel(path('amazon'));
const park=collisionWorld(forest,true);
const pollinator=park.loops!.gates.find(g=>g.name==='pollinator' && !g.reverse)!.track;
afterAll(()=>park.bvh.geometry.dispose());

function approach(x:number,z:number,yaw=0,speed=11) {
  park.spawn.set(x,pollinator.entry.y,z);
  park.yaw=yaw;
  const ride=createRide(park);
  ride.state.upright=true;
  ride.state.speed=speed;
  return ride;
}
const mask=(held=0,pressed=0,released=0)=>({held,pressed,released});
it('accepts a small lateral correction, rejects a missed stripe, and never teleports sideways',()=>{
  const ride=approach(-8.07,87.45,-.15);
  const s=ride.state;
  let gap=0;
  for(let tick=0;tick<180;tick++) {
    const before=s.position.clone();
    ride.step(mask(action.push));
    if (!tick) {
      expect(s.loop?.name).toBe('pollinator');
      expect(s.position.distanceTo(s.loop!.state.center)).toBeLessThan(1e-6);
    }
    gap=Math.max(gap,before.distanceTo(s.position));
  }
  expect(gap).toBeLessThan(rules.maxSpeed*dt);
  expect(s.position.z).toBeCloseTo(90);
  expect(s.position.x).toBeGreaterThan(8);
  for (const [z,yaw,speed,held] of [
    [87.68,0,11,1], [87,.43,11,1], [87.4,.29,11,1], [87,0,11,action.brake],
    [87,0,2,0], [87,0,11,action.ollie],
  ] as const) {
    const pass=approach(-8.02,z,yaw,speed);
    pass.step(mask(held));
    expect(pass.state.position.x).toBeGreaterThan(-8);
    expect(pass.state.loop).toBeUndefined();
    expect(pass.state.mode).toBe('grounded');
  }
});

it('braking, steering or jumping on the flat cancels the guide without keeping extra work',()=>{
  for (const press of [action.brake,action.left,action.ollie]) {
    const ride=approach(-8.05,87);
    const s=ride.state;
    for (let tick=0;tick<20;tick++) ride.step(mask(action.push));
    expect(s.loop?.completes).toBe(true);
    expect(s.speed).toBeGreaterThan(11);
    ride.step(mask(press,press));
    expect(s.loop).toBeUndefined();
    expect(s.speed).toBeLessThan(11);
    if (press===action.left) expect(s.yaw).toBeLessThan(0);
    if (press===action.ollie) {
      ride.step(mask(0,0,action.ollie));
      expect(s.mode).toBe('air');
    }
  }
});

it('coasting below the threshold turns back facing fakie, and restart and rescue drop the constraint',()=>{
  for (const start of ['loop','corkscrew']) {
    const entry=forest.getObjectByName('spawn_'+start)!;
    park.spawn.copy(entry.position);
    park.yaw=entry.userData.yaw;
    const ride=createRide(park);
    let returning=false;
    for (let tick=1;tick<=445;tick++) {
      ride.step(mask(tick<250?action.push:0,tick===1?action.push:0,tick===250?action.push:0));
      const t=ride.state.loop?.state;
      if (tick===256) expect(ride.state.loop?.completes).toBe(false);
      if (t) {
        if (t.up.y<=0) throw Error('Rolled beyond vertical');
        returning ||= t.returning;
      }
    }
    const s=ride.state;
    expect(returning && s.upright && s.backwards).toBe(true);
    expect(s.mode).toBe('grounded');
    expect(s.loop).toBeUndefined();
    expect(s.speed).toBeLessThan(8);
    expect(s.velocity.x*Math.cos(park.yaw)).toBeLessThan(0);
  }
  for (const reset of ['crash','launch','hazard']) {
    const ride=approach(-8.05,87);
    const s=ride.state;
    ride.step(mask(action.push));
    expect(s.loop).toBeDefined();
    expect(createRide(park).state.loop).toBeUndefined();
    if (reset==='crash') s.crash();
    if (reset==='launch') s.launch(2,3,0);
    if (reset==='hazard') {
      park.hazards[0]!.getCenter(s.position);
      ride.step(mask());
      expect(s.splash).toBe(true);
    }
    expect(s.loop).toBeUndefined();
    expect(s.mode).toBe(reset==='launch'?'air':'bail');
  }
});

it('a low edge stops a mistimed ollie, remounts, then allows steering away',()=>{
  const ride=approach(-6,87,0,8);
  const s=ride.state;
  let hit=false;
  for (let tick=1;tick<=180;tick++) {
    ride.step(mask(0,0,tick===1?action.ollie:0));
    hit ||= s.mode==='bail';
    if (s.respawned || s.loop || s.position.x>1) throw Error('Escaped through the approaching wall');
  }
  expect(hit).toBe(true);
  expect(s.mode).toBe('grounded');
  expect(s.upright).toBe(false);
  const p=s.position.clone();
  for(let tick=0;tick<120;tick++) ride.step(mask(tick<30 ? action.left : action.push));
  expect(s.position.distanceTo(p)).toBeGreaterThan(2);
  expect(s.position.z).toBeLessThan(p.z);
});

it('a ground line can pass below the crown and a low ceiling blocks a rising capsule',()=>{
  const ride=approach(-7,88.5,0,8);
  for(let tick=0;tick<100;tick++) {
    ride.step(mask(action.push));
    if (ride.state.mode!=='grounded'||ride.state.loop) throw Error('Unexpected capture at '+tick);
  }
  expect(ride.state.position.x).toBeGreaterThan(6);
  const crown=pollinator.sample(pollinator.length/2).center;
  const p=crown.clone();
  p.y=pollinator.entry.y;
  expect(park.ground(p,0).height).toBeCloseTo(p.y);
  expect(park.buried(p)).toBe(false);
  const impact=park.sweep(p,new Vector3(0,14,0),.3,0,true);
  expect(impact).toBeGreaterThan(10);
  expect(crown.y-p.y).toBeGreaterThan(1);
  expect(p.y-pollinator.entry.y).toBeGreaterThan(2);
});

it('refuses the route if the rotated rider or a shoulder would lose clearance',async()=>{
  const scene=await loadLevel(path('amazon'));
  const beam=new Mesh(new BoxGeometry(1,.2,1));
  beam.name='col_test_ceiling';
  beam.userData.material='wood';
  beam.position.copy(pollinator.sample(pollinator.length/2).center).y-=.75;
  scene.add(beam);
  scene.getObjectByName('track_fern')!.userData.width+=.5;
  const w=collisionWorld(scene,true);
  expect(w.loops!.gates.every(g=>!g.clear)).toBe(true);
  w.bvh.geometry.dispose();
  beam.geometry.dispose();
  for (const material of [beam.material].flat()) material.dispose();
});

it.each([0,1])('keeps LOD %i upright relative to both boards and continuous across the return',async lod=>{
  const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  function mesh(id:string) {
    const data=readFileSync('public/assets/art/characters/'+id+'.glb');
    return loader.parseAsync(Uint8Array.from(data).buffer,'');
  }
  const [{scene},{animations}]=await Promise.all([mesh('spike_lod'+lod),mesh('motion')]);
  const player=animateSkater(scene,animations,'loop',!!lod);
  const board=scene.getObjectByName('Board')!, head=scene.getObjectByName('Head')!;
  const point=new Vector3(), rotation=new Quaternion(), prior=new Quaternion();
  for (const start of ['loop','corkscrew']) for (const rollback of [true,false]) {
    const marker=forest.getObjectByName('spawn_'+start)!;
    park.spawn.copy(marker.position);
    park.yaw=marker.userData.yaw;
    player.restart();
    const ride=createRide(park), s=ride.state;
    let delta=0,heading=1,crown=Infinity;
    for (let tick=1;tick<450;tick++) {
      const held=rollback && tick>=250 ? 0 : action.push;
      ride.step(mask(held));
      prior.copy(scene.quaternion);
      const clip=player.step(s,held);
      if (tick>250) delta=Math.max(delta,prior.angleTo(scene.quaternion));
      if (!s.loop) continue;
      const t=s.loop.state;
      if (clip!=='spike.riding.stance-idle') throw Error('Unexpected stance '+clip);
      board.getWorldQuaternion(rotation);
      heading=Math.min(heading,point.set(0,1,0).applyQuaternion(rotation).dot(t.up));
      crown=Math.min(crown,head.getWorldPosition(point).y-t.model.y);
    }
    expect(delta).toBeLessThan(.2);
    expect(heading).toBeGreaterThan(.99);
    if (!rollback) expect(crown).toBeLessThan(-.8);
    expect(s.backwards).toBe(rollback);
  }
  player.dispose();
});
