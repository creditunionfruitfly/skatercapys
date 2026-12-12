import { Vector3 } from 'three';
import { expect, it } from 'vitest';
import spike from '../../data/skater.json' with { type: 'json' };
import { strand } from '../../src/skater/springs.ts';

it('keeps ten moving links pinned and outside a thigh capsule', () => {
  const pose = Array.from({ length: spike.chain.links + 1 }, (_, i) => new Vector3(i * 0.02, 0.5, 0.1));
  const thigh = { a: new Vector3(0.1, 0, 0), b: new Vector3(0.1, 0.6, 0), radius: 0.12 };
  const rope = strand(pose, spike.chain, true, 0.032);
  for (let t = 0; t < 400; ++t) {
    pose[0]!.y = 0.5 + 0.02 * Math.sin(t * 0.03);
    rope.step(new Vector3(0, 0, -1), [thigh], 0);
  }
  const { particles } = rope;
  expect(particles[0]).toEqual(pose[0]);
  expect(particles.at(-1)).toEqual(pose.at(-1));
  expect(particles[5]!.y).toBeLessThan(0.42);
  for (const p of particles) expect(Math.hypot(p.x - 0.1, p.z)).toBeGreaterThanOrEqual(0.119999);
  for (const [i, p] of particles.slice(1).entries()) expect(p.distanceTo(particles[i]!)).toBeCloseTo(0.032, 2);
});

it('keeps joint positions reproducible through wind, skull contact and a respawn', () => {
  function record() {
    const center = new Vector3();
    const pose = Array.from({ length: 4 }, (_, i) => new Vector3(i * 0.04, 0.145, 0));
    const hair = strand(pose, spike.hair);
    for (let t = 0; t < 80; ++t) {
      hair.step(new Vector3(-10, 0, Math.sin(t) * 20), [{ a: center, b: center, radius: 0.15 }], 0.06);
      for (const p of hair.particles.slice(1)) expect(p.length()).toBeGreaterThanOrEqual(0.149999);
    }
    const before = hair.particles.map(p => p.toArray());
    for (const p of pose) p.x += 20;
    hair.step(center, []);
    expect(hair.particles[3]!.x).toBeCloseTo(20.12, 2);
    return before;
  }
  expect(record()).toEqual(record());
});
