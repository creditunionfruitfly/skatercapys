import { readFileSync } from 'node:fs';
import { DoubleSide, Ray, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { expect, it } from 'vitest';
import { collisionWorld } from '../../src/physics/world.ts';
import { film, replayShot, type Shot } from '../../tools/engine/film-replay.ts';

const bytes = readFileSync('public/assets/art/stages/testpark/park.glb');
const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '');
const world = collisionWorld(scene);

function take(shot: Shot) {
  const { tick, ride, run, frames } = replayShot(world, shot);
  const { state } = ride;
  const moves = new Set<string>();
  const history: number[][] = [];
  const ray = new Ray();
  const from = new Vector3().fromArray(shot.from), to = new Vector3().fromArray(shot.to);
  const focus = new Vector3().fromArray(shot.focus);
  let obstructed = 0;
  let flick = false;
  let pushed = false;
  let stood = false;
  function sample() {
    tick();
    if (state.mode === 'bail') throw new Error(`${shot.name}: failed take`);
    if (run.active) moves.add(run.active.id);
    if (state.flick) flick = true;
    pushed ||= state.pushes > 0 && !state.upright;
    stood ||= pushed && state.upright;
  }
  for (let i = 0; i < shot.pre; ++i) sample();
  const start = state.position.toArray();
  for (let i = 0; i < frames; ++i) {
    sample();
    if (!shot.slow) sample();
    history.push(state.position.toArray());
    ray.origin.lerpVectors(from, to, i / (frames - 1));
    ray.direction.subVectors(focus, ray.origin);
    const distance = ray.direction.length();
    ray.direction.normalize();
    ray.origin.add(state.position);
    if (world.bvh.raycastFirst(ray, DoubleSide, 0, distance)) ++obstructed;
  }
  expect(() => tick()).toThrow(/End of shot/);
  return { frames, moves: [...moves], flick, start, history, stood, obstructed, points: run.score.points, grounded: state.grounded };
}

it('replays every cut exactly and keeps authored camera lines clear of collision geometry', () => {
  const shots = film.shots.map(take);
  expect(film.shots.map(take)).toEqual(shots);
  expect(shots.reduce((total, shot) => total + shot.frames, 0)).toBe(1487);
  const blocked = shots.flatMap((shot, i) => shot.obstructed ? [[film.shots[i]?.name, shot.obstructed]] : []);
  expect(blocked).toEqual([]);
  expect(shots.some(shot => shot.stood)).toBe(true);
  expect(shots.flatMap(shot => shot.moves)).toEqual(expect.arrayContaining([
    'kickflip', '50-50', 'manual', 'nosegrind', 'wallride', 'wallie', 'melon',
    'revert', 'spine-transfer', 'crooked', 'swoop-flip', 'yuzu-900',
  ]));
  expect(shots.at(-2)?.history.at(-1)).toEqual(shots.at(-1)?.start);
  expect(shots.at(-1)).toMatchObject({ grounded: true, points: 3000, flick: true });
});
