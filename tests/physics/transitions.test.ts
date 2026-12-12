import { readFileSync } from 'node:fs';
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
