import { readFileSync } from 'node:fs';
import { DoubleSide, Ray, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { expect, it } from 'vitest';
import { collisionWorld } from '../../src/physics/world.ts';
import { film, pantanal, replayShot, type Shot } from '../../tools/engine/film-replay.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';

const bytes = readFileSync('public/assets/art/stages/testpark/park.glb');
const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '');
const world = collisionWorld(scene);

function take(shot: Shot, level = world) {
  const { tick, ride, run, frames } = replayShot(level, shot);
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
    if (level.bvh.raycastFirst(ray, DoubleSide, 0, distance)) ++obstructed;
  }
  expect(() => tick()).toThrow(/End of shot/);
  return { frames, moves: [...moves], gaps:[...run.discovered], flick, start, history, stood, obstructed,
    points: run.score.points, grounded: state.grounded };
}

it('replays every cut exactly and keeps authored camera lines clear of collision geometry', () => {
  const shots = film.shots.map(shot => take(shot));
  expect(film.shots.map(shot => take(shot))).toEqual(shots);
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

it('replays every Pantanal shot and banks the final manual, Yuzu 900 and gap as a single line', async () => {
  const stage = collisionWorld(await loadLevel());
  const cut = () => pantanal.shots.map(shot => take(shot, stage));
  const shots = cut();
  expect(cut()).toEqual(shots);
  expect(shots.reduce((sum, shot) => sum + shot.frames, 0)).toBe(1581);
  expect(shots.flatMap((shot,i) => shot.obstructed ? [pantanal.shots[i]!.name] : [])).toEqual([]);
  const byName = (name: string) => shots[pantanal.shots.findIndex(shot => shot.name === name)]!;
  expect(byName('pop-up').stood).toBe(true);
  expect(byName('marshmallow-hop')).toMatchObject({ points:1200, gaps:['the-marshmallow-hop'] });
  expect(byName('taxi')).toMatchObject({ points:769, moves:['boardslide'] });
  expect(shots.flatMap(shot => shot.moves)).toEqual(expect.arrayContaining([
    'kickflip','spine-transfer','melon','revert','rock-to-fakie','50-50','nosegrind','5-0','indy','swoop-flip',
  ]));
  for (const line of [
    ['warehouse','corridor','transfer'], ['halfpipe','melon','revert','rock-to-fakie'],
    ['yuzu-express','five-oh'], ['airboat','indy'], ['nose-manual','yuzu-900','landing','title'],
  ]) {
    line.slice(1).forEach((name,i) => expect(byName(line[i]!).history.at(-1)).toEqual(byName(name).start));
  }
  expect(byName('landing')).toMatchObject({ grounded:true, flick:true, moves:['nose-manual','yuzu-900'],
    gaps:['over-the-reeds'], points:10053 });
});
