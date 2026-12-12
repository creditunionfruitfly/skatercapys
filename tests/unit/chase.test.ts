import { DoubleSide, PerspectiveCamera, Ray, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { loadLevel } from '../../tools/levels/pantanal.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { createRide } from '../../src/physics/ride.ts';
import { chaseCamera, chaseViews } from '../../src/stages/chase.ts';
import routes from '../physics/pantanal-replay.json' with { type: 'json' };

const world = collisionWorld(await loadLevel());

it('retains the original chase and progressively moves nearer and more level with Spike', () => {
  const { state } = createRide(world);
  const camera = new PerspectiveCamera(75);
  const chase = chaseCamera(world,state);
  const direction = new Vector3();
  chase.render(camera,1);
  expect(camera.position.y - state.position.y).toBeCloseTo(1.8);
  expect(camera.position.x - state.position.x).toBeCloseTo(-4);
  let distance = camera.position.distanceTo(state.position);
  let tilt = Math.abs(camera.getWorldDirection(direction).y);
  for (const preset of chaseViews.slice(1)) {
    chase.setView(preset,false);
    chase.step();
    chase.render(camera,1);
    expect(camera.position.distanceTo(state.position)).toBeGreaterThan(preset.distance+.25);
    for (let i=0;i<60;i++) chase.step();
    chase.render(camera,1);
    expect(camera.position.y - state.position.y).toBeCloseTo(preset.height);
    expect(camera.position.x - state.position.x).toBeCloseTo(-preset.distance);
    expect(camera.position.distanceTo(state.position)).toBeLessThan(distance);
    expect(Math.abs(camera.getWorldDirection(direction).y)).toBeLessThan(tilt);
    distance = camera.position.distanceTo(state.position);
    tilt = Math.abs(direction.y);
  }
  expect(tilt).toBeLessThan(.16);
  chase.setView(chaseViews[0]!,true);
  chase.render(camera,0);
  expect(camera.position.x - state.position.x).toBeCloseTo(-4);
});

it.each(chaseViews)('keeps head and board on screen in $name across the Pantanal routes', view => {
  const camera = new PerspectiveCamera(75,16/9,.05,170);
  const ray = new Ray();
  const side = new Vector3(0,0,1), up = new Vector3(0,1,0), point = new Vector3();
  let clipped = 0, blocked = 0;
  const seen = new Set<string>();
  for (const route of routes) {
    const {state, step} = createRide(world);
    const spawn = world.scene.getObjectByName('spawn_'+route.spawn)!;
    state.position.copy(spawn.position);
    state.yaw = spawn.userData.yaw;
    const chase = chaseCamera(world,state,view);
    let previous = 0;
    for (const [count=0,held=0] of route.trace) {
      for (let i=0;i<count;i++) {
        step({held,pressed:held & ~previous,released:previous & ~held});
        previous = held;
        seen.add(state.mode);
        chase.step(state.respawned);
        chase.render(camera,1);
        camera.updateMatrixWorld();
        ray.origin.copy(state.position).y += .07;
        ray.direction.subVectors(camera.position,ray.origin).normalize();
        if (world.bvh.raycastFirst(ray,DoubleSide,0,ray.origin.distanceTo(camera.position))) blocked++;
        for (const y of [0,1.12]) {
          point.set(0,y,0).applyAxisAngle(side,state.pitch).applyAxisAngle(up,-state.yaw);
          point.add(state.position).project(camera);
          if (!(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))<1)) clipped++;
        }
      }
    }
  }
  expect([...seen]).toEqual(expect.arrayContaining(['air','vert','grind','lip','bail']));
  expect({clipped,blocked}).toEqual({clipped:0,blocked:0});
});
