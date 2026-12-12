import { PerspectiveCamera, Vector3 } from 'three';
import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { expect, it } from 'vitest';
import { landing } from '../../src/physics/landing.ts';
import { chaseCamera } from '../../src/stages/chase.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { createRide } from '../../src/physics/ride.ts';

const up = new Vector3(0, 1, 0);
it('checks both inclusive landing limits and accepts a fakie heading', () => {
  const check = (pitch: number, spin: number) => landing(up, pitch * Math.PI / 180, 0, spin);
  expect(check(35, -30).ok).toBe(true);
  expect(check(-35.001, 0).ok).toBe(false);
  expect(check(0, 30.001).ok).toBe(false);
  expect(check(0, 150)).toMatchObject({ ok: true, fakie: true });
  expect(check(0, 210.001).ok).toBe(false);
  expect(check(0, 900)).toMatchObject({ ok: true, fakie: true });
});

it('pulls the chase camera forward when a wall blocks its view', async () => {
  const bytes = readFileSync('public/assets/art/stages/testpark/park.glb');
  const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '');
  const park = collisionWorld(scene);
  const { state } = createRide(park);
  state.position.set(-8, 0, -6);
  state.yaw = Math.PI / 2;
  const chase = chaseCamera(park, state);
  const camera = new PerspectiveCamera(75);
  chase.render(camera, 1);
  expect(camera.position.z).toBeGreaterThan(-7);
  expect(camera.position.z).toBeLessThan(-6);
});
