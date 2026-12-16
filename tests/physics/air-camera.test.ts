import { DoubleSide, PerspectiveCamera, Ray, Vector3 } from 'three';
import { expect, it } from 'vitest';
import stages from '../../data/stages.json' with { type: 'json' };
import { action } from '../../src/input/actions.ts';
import { createRide, type RideState } from '../../src/physics/ride.ts';
import type { World } from '../../src/physics/world.ts';
import { chaseCamera, chaseViews } from '../../src/stages/chase.ts';
import { venue } from './venue-replay.ts';

// Sample the same tilt used by the player rig over a wall and across a spine.
function track(world: World, s: RideState, view: typeof chaseViews[number]) {
  const chase = chaseCamera(world, s, view);
  const camera = new PerspectiveCamera(75, 16/9, .05, 170);
  const forward = new Vector3(1,0,0), side = new Vector3(0,0,1), up = new Vector3(0,1,0), point = new Vector3(), ray = new Ray();
  const stats = { near: Infinity, clipped: 0, blocked: 0 };
  let crossing = false;
  function sample() {
    if (s.transfer) crossing = true;
    if (s.mode !== 'vert') crossing = false;
    chase.step(s.respawned);
    chase.render(camera,1);
    camera.updateMatrixWorld();
    stats.near = Math.min(stats.near, camera.position.distanceTo(s.position));
    ray.origin.copy(s.position).y += .07;
    ray.direction.subVectors(camera.position,ray.origin).normalize();
    if (world.bvh.raycastFirst(ray,DoubleSide,0,ray.origin.distanceTo(camera.position))) stats.blocked++;
    for (const y of [0,1.12]) {
      point.set(0,y,0).applyAxisAngle(forward,s.roll);
      point.applyAxisAngle(side,s.mode === 'vert' && !crossing ? Math.abs(s.pitch) : s.pitch);
      point.applyAxisAngle(up,-s.yaw).add(s.position).project(camera);
      if (!(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z)) < 1)) stats.clipped++;
    }
  }
  return { camera, sample, stats };
}

it.each(stages.stages.filter(stage => stage.number > 0))('frames a charged launch and return at every $id halfpipe', async ({id}) => {
  const {world} = await venue(id,false);
  const walls = world.ramps.filter(r => r.halfpipe);
  expect(walls.length).toBeGreaterThanOrEqual(2);
  for (const r of walls) for (const side of [-1,0,1]) {
    const rim = new Vector3(r.x + r.dir*r.height, (r.y ?? 0) + r.height, r.z);
    const {state:s, step} = createRide(world);
    s.position.set(r.x, r.y ?? 0, r.z + side * (r.width / 2 - .1));
    s.speed = 8;
    s.upright = true;
    s.yaw = r.dir > 0 ? 0 : Math.PI;
    const views = chaseViews.map(view => track(world,s,view));
    const point = new Vector3();
    let landed = false, peak = 0, hidden = 0, previous = 0;
    const turn = !side ? 0 : side*r.dir > 0 ? action.right : action.left;
    for (let i=0; i<210; ++i) {
      const held = i<16 ? action.ollie : s.mode === 'vert' ? turn : 0;
      step({held, pressed:held & ~previous, released:previous & ~held});
      previous = held;
      if (s.respawned || s.mode === 'bail') throw new Error(`Interrupted wall x=${r.x} side=${side} at tick ${i}`);
      peak = Math.max(peak, s.position.y - rim.y);
      landed ||= s.landed;
      for (const view of views) {
        view.sample();
        if (s.mode === 'vert' && s.position.y > rim.y) {
          point.copy(rim).setZ(s.position.z).project(view.camera);
          if (Math.max(Math.abs(point.y), Math.abs(point.x)) >= 1) hidden++;
        }
      }
      if (landed && (s.position.x-r.x)*r.dir < 0) break;
    }
    expect(peak).toBeGreaterThan(5);
    expect(landed && s.grounded).toBe(true);
    expect((s.position.x - r.x) * r.dir).toBeLessThan(0);
    expect(s.velocity.x * r.dir).toBeLessThan(-7);
    expect(hidden).toBe(0);
    for (const {stats} of views) expect(stats).toMatchObject({clipped:0, blocked:0});
  }
  world.bvh.geometry.dispose();
});

it.each([
  {id:'rio-airport', spawn:'start', ticks:525, signature:425},
  {id:'rio-airport', spawn:'wing_flight', ticks:270, signature:undefined},
  {id:'brasilia', spawn:'start', ticks:515, signature:378},
])('keeps clear of $id walls and gates from $spawn', async ({id,spawn,ticks,signature}) => {
  const {start, world} = await venue(id,false);
  const d = start(spawn);
  const views = chaseViews.map(view => track(world,d.state,view));
  for (let i=0; i<ticks; ++i) {
    if (id === 'brasilia') d.hold(1, action.push | (i===371 ? action.ollie : 0));
    else if (spawn==='wing_flight') d.hold(1,action.push);
    else if (i===229) d.hold(1, action.push | action.trick);
    else if (i>229 && i<425) d.balance(1);
    else d.hold(1, action.push);
    for (const view of views) view.sample();
  }
  expect(d.events.signature).toBe(signature);
  expect(d.bails).toBe(0);
  expect(d.state.grounded).toBe(true);
  for (const {stats} of views) {
    expect(stats).toMatchObject({clipped:0, blocked:0});
    expect(stats.near).toBeGreaterThan(1.5);
  }
  world.bvh.geometry.dispose();
});

it('shows the far coping throughout a charged Morro transfer descent', async () => {
  const {start, world} = await venue('morro',false);
  const d = start('transfer');
  const s = d.state;
  const views = chaseViews.map(view => track(world,s,view));
  const landing = world.ramps.find(r => !r.halfpipe && r.dir === -1 && r.z === s.position.z)!;
  const rim = new Vector3(landing.x - landing.height, landing.height, landing.z);
  const point = new Vector3();
  let descent = 0, hidden = 0;
  for (let i=0; i<410; ++i) {
    d.hold(1, action.push | ((i>=124 && i<148) || i===158 ? action.ollie : 0));
    for (const view of views) {
      view.sample();
      if (s.mode === 'vert' && s.velocity.y < 0) {
        point.copy(rim).project(view.camera);
        if (Math.max(Math.abs(point.y), Math.abs(point.x)) >= 1) hidden++;
      }
    }
    if (s.mode === 'vert' && s.velocity.y < 0) descent++;
  }
  expect(descent).toBeGreaterThan(50);
  expect(hidden).toBe(0);
  expect(d.bails).toBe(0);
  expect(s.position.x).toBeGreaterThan(landing.x + 10);
  expect(s.grounded).toBe(true);
  for (const {stats} of views) expect(stats).toMatchObject({clipped:0, blocked:0});
  world.bvh.geometry.dispose();
});
