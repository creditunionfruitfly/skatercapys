import { readFileSync } from 'node:fs';
import { DoubleSide, PerspectiveCamera, Ray, Vector3 } from 'three';
import { action } from '../../src/input/actions.ts';
import { chaseCamera } from '../../src/stages/chase.ts';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { expect, it } from 'vitest';
import { collisionWorld } from '../../src/physics/world.ts';
import { createRide } from '../../src/physics/ride.ts';
import seed from './transition-replay.json' with { type: 'json' };

const bytes = readFileSync('public/assets/art/stages/testpark/park.glb');
const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '');
const world = collisionWorld(scene);
const coast = { held: 0, pressed: 0, released: 0 };

function line(key: keyof typeof seed) {
  const { x, z, speed } = seed[key];
  const ride = createRide(world);
  ride.state.position.set(x, 0, z);
  ride.state.speed = speed;
  ride.state.upright = true;
  return ride;
}

it.each(['quarter', 'spine'] as const)('locks the %s arc, performs a transition and rolls out', key => {
  const { step, state } = line(key);
  let apex = 0, vert = false, transfer = false, revert = false;
  for (let i = 0; i < 120; i++) {
    step({ ...coast, pressed: i === seed[key].press ? 16 : 0 });
    apex = Math.max(apex, state.position.y);
    vert ||= state.mode === 'vert';
    transfer ||= state.transfer;
    revert ||= state.reverted;
  }
  expect(vert).toBe(true);
  expect(Math.abs(apex - seed[key].apex)).toBeLessThan(0.04);
  expect(transfer).toBe(key === 'spine');
  expect(revert).toBe(key === 'quarter');
  expect(state.grounded).toBe(true);
  expect(state.position.y).toBeCloseTo(0);
  expect(Math.sign(state.velocity.x)).toBe(key === 'spine' ? 1 : -1);
  expect(state.speed).toBeLessThan(seed[key].speed);
});

it('drops into a ramp from within 1.5 m above the surface', () => {
  const { step, state } = line('quarter');
  state.position.set(27, 1.2, 0);
  state.grounded = false;
  state.mode = 'air';
  step({ ...coast, pressed: 16 });
  expect(state.acidDrop).toBe(true);
  expect(state.velocity.x).toBeLessThan(0);
});

it('bails at the wall, slides, shakes, remounts on all fours and finds a safe spawn', () => {
  const { step, state } = line('wall');
  state.yaw = seed.wall.yaw;
  const seen = new Set<string>();
  for (let i = 0; i < 190; ++i) { step(coast); seen.add(state.recoveryPhase); }
  expect([...seen]).toEqual(['none', 'fall', 'slide', 'shake', 'remount']);
  expect(state.upright).toBe(false);
  state.position.set(-31, -4, -16);
  step(coast);
  expect(state.position.toArray()).toEqual([-14, 0, -17]);
});

it('rolls back from a low-energy spine approach without teleporting through the deck', () => {
  const { step, state } = line('spine');
  state.speed = 8;
  let peak = 0;
  for (let i = 0; i < 100; ++i) {
    const x = state.position.x;
    step({ ...coast, pressed: i === 28 ? 16 : 0 });
    expect(Math.abs(state.position.x - x)).toBeLessThan(0.15);
    expect(state.transfer).toBe(false);
    peak = Math.max(peak, state.position.y);
  }
  expect(peak).toBeGreaterThan(1.6);
  expect(peak).toBeLessThan(2);
  expect(state.position.x).toBeLessThan(6);
});

it.each([false, true])('crosses the center line from rest and returns with charged=%s', charged => {
  const { state, step } = createRide(world);
  let apex = 0, vert = false, start = Infinity;
  const chase = chaseCamera(world, state);
  const camera = new PerspectiveCamera(75, 16 / 9, 0.05, 110);
  const point = new Vector3(), up = new Vector3(0, 1, 0), side = new Vector3(0, 0, 1);
  let extent = 0;
  for (let t = 0; t < 600; ++t) {
    if (charged && state.position.x > 23.4) start = Math.min(start, t);
    step({ held: t >= start && t < start + 24 ? 17 : 1, pressed: t === start ? 16 : 0,
      released: t === start + 24 ? 16 : 0 });
    apex = Math.max(apex, state.position.y);
    vert ||= state.mode === 'vert';
    // Check both deck and head in normalized device coordinates every tick through the 180° return.
    chase.step();
    chase.render(camera, 1);
    camera.updateMatrixWorld();
    for (const height of [0, 1.12]) {
      point.set(0, height, 0).applyAxisAngle(side, state.pitch).applyAxisAngle(up, -state.yaw);
      point.add(state.position).project(camera);
      extent = Math.max(extent, Math.abs(point.x), Math.abs(point.y), Math.abs(point.z));
    }
  }
  expect(extent).toBeLessThan(1);
  expect(vert).toBe(charged);
  expect(apex).toBeCloseTo(charged ? 3.29 : 1.73, 1);
  expect(state.velocity.x).toBeLessThan(0);
  expect(state.grounded).toBe(true);
});

it('keeps the deck visible past the second coping throughout the spine landing', () => {
  const { state, step } = createRide(world);
  const chase = chaseCamera(world, state);
  const camera = new PerspectiveCamera(75, 16 / 9, 0.05, 110);
  const sight = new Ray();
  let previous = 0, transferred = false, ticks = 0;
  // Reproduce the approach from spawn, then inspect every frame through the rollout.
  const { push, left, right, ollie } = action;
  const route = [
    [224, push], [38, push | right], [38, push], [38, push | left],
    [24, push | ollie], [15, 0], [1, ollie], [70, 0],
  ] as const;
  for (const [count, held] of route) {
    for (let i = 0; i < count; i++) {
      step({ held, pressed: held & ~previous, released: previous & ~held });
      previous = held;
      chase.step();
      transferred ||= state.transfer;
      if (!transferred) continue;
      chase.render(camera, 1);
      camera.updateMatrixWorld();
      sight.origin.copy(state.position).y += 0.07;
      sight.direction.subVectors(camera.position, sight.origin).normalize();
      const distance = camera.position.distanceTo(sight.origin);
      expect(world.bvh.raycastFirst(sight, DoubleSide, 0, distance)).toBeNull();
      const screen = sight.origin.project(camera);
      expect(Math.max(Math.abs(screen.x), Math.abs(screen.y), Math.abs(screen.z))).toBeLessThan(1);
      ++ticks;
    }
  }
  expect(ticks).toBe(71);
  expect(state.grounded).toBe(true);
});
