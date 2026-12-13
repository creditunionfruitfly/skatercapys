import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { expect, it } from 'vitest';
import { loadLevel } from '../../tools/levels/pantanal.ts';
import { createRide } from '../../src/physics/ride.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import routes from './escape-replay.json' with { type: 'json' };

const bytes = readFileSync('public/assets/art/stages/testpark/park.glb');
const park = collisionWorld((await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '')).scene);
const marsh = collisionWorld(await loadLevel());
function skate(world: typeof park) {
  const { state: s, step } = createRide(world);
  let last = 0;
  function tick(held = 0) {
    step({ held, pressed: held & ~last, released: last & ~held });
    last = held;
  }
  return { s, tick };
}

it.each(routes)('slides down the exposed halfpipe in $stage after a missed spin from spawn', route => {
  const world = route.stage === 'testpark' ? park : marsh;
  const wall = world.ramps.find(r => r.halfpipe && r.dir === 1)!;
  const { s, tick } = skate(world);
  let time = 0, bail = 0, remount = 0;
  const phases = new Set<string>();
  for (const [n = 0, buttons] of route.trace) {
    for (let i = 0; i < n; ++i) {
      tick(buttons);
      time++;
      if (s.respawned) throw Error('Normal falls must recover on the ramp');
      if (s.mode === 'bail') {
        bail ||= time;
        phases.add(s.recoveryPhase);
        // Independent of truck rays, including the hidden floor below the curve.
        const run = Math.max(0, s.position.x - wall.x);
        const height = wall.height - Math.sqrt(Math.max(0, wall.height ** 2 - run ** 2));
        expect(s.position.y).toBeGreaterThanOrEqual(height - 1e-6);
      } else if (bail) remount ||= time;
    }
  }
  expect([bail, remount]).toEqual([route.bail, route.remount]);
  expect([...phases]).toEqual(['fall','slide','shake','remount']);
  route.position.forEach((v,i) => expect(s.position.getComponent(i)).toBeCloseTo(v, 8));
  expect(s.speed).toBeGreaterThan(3);
});

for (const world of [park, marsh]) {
  const name = world === park ? 'testpark' : 'pantanal';
  it(name + ' recovers from the interior and both deck seams of every ramp', () => {
    for (const r of world.ramps) for (const inset of [-.49, 0, .49]) for (const d of [.85, 1, 1.1]) {
      const { s, tick } = skate(world);
      s.position.set(r.x + r.dir * d * r.height, 0, r.z + inset * r.width);
      tick();
      expect(s.respawned).toBe(true);
      expect(world.spawns.some(spawn => s.position.equals(spawn.position))).toBe(true);
      const safe = s.position.clone();
      for (let i = 0; i < 110; i++) tick(1);
      expect(s.position.distanceTo(safe)).toBeGreaterThan(1);
    }
  });

  it(name + ' rolls back through the toe of every transition at walking speed', () => {
    for (const r of world.ramps) {
      const { s, tick } = skate(world);
      s.position.set(r.x, 0, r.z);
      s.speed = .1;
      s.yaw = r.dir === 1 ? 0 : Math.PI;
      for (let i = 0; i < 110 && (s.position.x - r.x) * r.dir >= 0; i++) tick();
      expect((s.position.x - r.x) * r.dir).toBeLessThan(0);
      expect(s.mode).toBe('grounded');
    }
  });

  it(name + ' keeps the board above the curve during oblique collisions', () => {
    for (const r of world.ramps.filter(r => r.halfpipe)) {
      const { s, tick } = skate(world);
      s.position.set(r.x - r.dir, 0, r.z - r.width * .44);
      s.yaw = Math.acos(r.dir * .5);
      s.speed = 7.8;
      s.upright = true;
      for (let i = 0; i < 60; ++i) {
        tick(1);
        const x = Math.max(0, (s.position.x - r.x) * r.dir);
        const height = r.height - Math.sqrt(Math.max(0, r.height ** 2 - x ** 2));
        expect(s.position.y).toBeGreaterThanOrEqual(height - 1e-6);
        expect(s.respawned).toBe(false);
      }
    }
  });

  it(name + ' leaves intentional stops alone', () => {
    const { s, tick } = skate(world);
    for (let i = 0; i < 420; i++) {
      tick(i < 200 ? 0 : 2);
      expect(s.respawned).toBe(false);
    }
    expect(s.position.distanceTo(world.spawn)).toBeLessThan(1e-6);
  });
}

it.each([13, 17, 21])('cannot crawl through a rail at z = %d after a bail', z => {
  const { s, tick } = skate(park);
  s.position.set(-8.5, 0, z - 1.5);
  s.yaw = Math.PI / 2;
  s.speed = 8;
  s.upright = true;
  for (let i = 0; i < 275; ++i) {
    tick(1);
    expect(s.position.z).toBeLessThan(z - .25);
    expect(s.respawned).toBe(false);
  }
  expect(s.velocity.z).toBeLessThan(-2);
});

it.each([
  { stage:'testpark', x:28, z:-4.5, speed:7, turn:true },
  { stage:'pantanal', x:.5, z:-29.45, speed:7.8, turn:false },
])('releases a sustained push wedged in the $stage gap', ({stage,x,z,speed,turn}) => {
  const world = stage === 'testpark' ? park : marsh;
  const { s, tick } = skate(world);
  s.position.set(x,0,z);
  s.speed = speed;
  s.upright = true;
  let resets = 0;
  for (let i = 0; i < 360; ++i) {
    tick(turn && i >= 10 && i < 40 ? 5 : 1);
    if (s.respawned) {
      resets++;
      expect(s).toMatchObject({ mode:'bail', recoveryPhase:'shake', rail:'', speed:0 });
    }
  }
  expect(resets).toBe(1);
  expect(s.speed).toBeGreaterThan(2);
});
