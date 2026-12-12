import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { expect, it } from 'vitest';
import { collisionWorld } from '../../src/physics/world.ts';
import { createRide } from '../../src/physics/ride.ts';
import { action } from '../../src/input/actions.ts';
import seed from './lines-replay.json' with { type: 'json' };

const bytes = readFileSync('public/assets/art/stages/testpark/park.glb');
const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '');
const world = collisionWorld(scene);
const coast = { held: 0, pressed: 0, released: 0 };
const press = (button: number) => ({ held: button, pressed: button, released: 0 });

function run(key: keyof typeof seed) {
  const { position, speed } = seed[key];
  const ride = createRide(world);
  ride.state.position.fromArray(position);
  ride.state.velocity.x = ride.state.speed = speed;
  ride.state.upright = true;
  return ride;
}

it('snaps inside one meter and leaves the rail with forward velocity', () => {
  const { state, step } = run('rail');
  step(press(action.trick));
  expect(state.rail).toBe('rail_1');
  for (let i = 0; i < seed.rail.frames; i++) step(coast);
  expect(state.mode).toBe('grounded');
  expect(state.velocity.x).toBeGreaterThan(2);
  const outside = run('rail');
  outside.state.position.z = 3.9;
  outside.step(press(action.trick));
  expect(outside.state.rail).toBe('');
});

it('buffers a grind, leaves with an ollie and links a manual at touchdown', () => {
  const { state, step } = run('lateRail');
  step(press(action.grind));
  expect(state.mode).toBe('grounded');
  for (let i = 1; i < seed.lateRail.frames; i++) step(coast);
  expect(state.mode).toBe('grind');
  step(press(action.ollie));
  expect(state.mode).toBe('air');
  for (let i = 0; i < 38; i++) step(coast);
  step(press(action.push));
  step(press(action.brake));
  for (let i = 0; i < 12; i++) step(coast);
  expect(state.mode).toBe('manual');
  expect(state.noseManual).toBe(false);
});

it('locks a lip perpendicular to coping and bails after losing balance', () => {
  const { state, step } = run('lip');
  step(press(action.trick));
  expect(state.mode).toBe('lip');
  for (let i = 0; i < 36; i++) step({ ...coast, held: action.brake });
  expect(state.mode).toBe('bail');
});

it('holds a wallride under reduced gravity and pushes away into a wallie', () => {
  const { state, step } = run('wall');
  state.grounded = false;
  state.mode = 'air';
  step(press(action.trick));
  expect(state.mode).toBe('wallride');
  expect(state.position.z).toBeCloseTo(-6.65);
  expect(state.position.z + state.wallContact.z).toBeCloseTo(-7);
  expect(state.velocity.y).toBeCloseTo(-18 * 0.35 / 60);
  step({ ...press(action.ollie), held: action.trick });
  expect(state.wallie).toBe(true);
  expect(state.mode).toBe('air');
  expect(state.velocity.z).toBeGreaterThan(1);
  expect(state.velocity.y).toBeGreaterThan(5);
});
