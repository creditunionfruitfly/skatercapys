import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import type { InstancedMesh } from 'three';
import { animateSkater } from '../../src/skater/player.ts';
import { expect, it } from 'vitest';
import { Actions } from '../../src/input/actions.ts';
import { classicKeys } from '../../src/input/layouts.ts';
import { createRun } from '../../src/tricks/run.ts';
import { createRide } from '../../src/physics/ride.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { createRng } from '../../src/core/rng.ts';
import lines from '../physics/lines-replay.json' with { type: 'json' };
import transitions from '../physics/transition-replay.json' with { type: 'json' };
import table from '../../data/tricks.json' with { type: 'json' };
import { directions, sequences } from './inputs.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';

const bytes = readFileSync('public/assets/art/stages/testpark/park.glb');
const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '');
const world = collisionWorld(scene);
const wetland = collisionWorld(await loadLevel());

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const load = (id: string) => loader.parseAsync(
  Uint8Array.from(readFileSync('public/assets/art/characters/' + id + '.glb')).buffer, '');
const { animations } = await load('motion');
const clips = new Set(animations.map(c => c.name));
const models = await Promise.all([load('spike_lod0'), load('spike_lod1')]);

/** Start at measured fixtures. From tick zero only keyboard input drives contacts and scoring. */
function park(id: string, family: string, classic: boolean, actor: ReturnType<typeof animateSkater>, level: typeof world) {
  const input = new Actions();
  const rng = createRng('catalog').fork('simulation');
  const ride = createRide(level);
  const pantanal = level === wetland;
  const wallZ = pantanal ? -28.6 : -7;
  const {state} = ride;
  if (classic) input.layout = classicKeys;
  const run = createRun({initialMeter: family === 'special' ? 100 : 0});
  const grab = classic ? 'KeyK' : 'KeyW';
  const flip = classic ? 'KeyJ' : 'KeyW';
  const grind = classic ? 'KeyL' : 'KeyW';
  const ollie = classic ? 'Space' : 'KeyS';
  const dir = [...(sequences[id.replace(/^(double|triple)-/, '')] ?? '')].map(k => directions[k]!);
  let tick = 0;
  const seen = new Set<string>();
  const previous = new Set<string>();
  function frame(...keys: string[]) {
    for (const key of previous) if (!keys.includes(key)) { input.key(key, false); previous.delete(key); }
    for (const key of keys) if (!previous.has(key)) { input.key(key, true); previous.add(key); }
    const controls = input.read(tick++);
    ride.step(controls,rng);
    run.step(controls,state);
    state.boosted = run.score.boosted;
    const move = run.active;
    const clip = actor.step(state, controls.held, move);
    if (move?.id === 'wallride' && move.ticks >= 3) {
      expect(actor.model.position.z).toBeCloseTo(wallZ + 0.135, 3);
      expect(state.position.z).toBeCloseTo(wallZ + 0.35, 3);
    }
    if (move) {
      seen.add(move.id);
      if (!clip.startsWith(move.spikeClip) || !clips.has(move.boardClip + clip.slice(move.spikeClip.length))) {
        throw new Error('Unpaired motion ' + clip);
      }
    }
  }
  function coast(n: number) { for (let i = 0; i < n; ++i) frame(); }
  function sequence() {
    for (const key of dir) { frame(key); frame(); }
  }
  function start(position: number[], speed: number, airborne = false) {
    state.position.fromArray(position);
    state.velocity.x = state.speed = speed;
    state.upright = true;
    if (airborne) { state.mode = 'air'; state.grounded = false; }
  }

  if (family === 'grind' || family === 'lip' || id === 'hot-spring-darkslide') {
    const spec = family === 'lip' ? lines.lip : lines.rail;
    const fixture = family === 'lip' ? [27.85,1.8,0] : [1,0,19.2];
    start(pantanal ? fixture : spec.position,spec.speed);
    if (id === 'boardslide' || id === 'lipslide') state.yaw = Math.PI/2;
    state.backwards = id === 'lipslide';
    if (id === 'hot-spring-darkslide') { frame(grind); sequence(); frame(grind); }
    else frame(grind,...dir);
    coast(12);
    if (family === 'lip') frame(ollie);
  } else if (family === 'manual' || id === 'lily-pad-hop') {
    start([pantanal ? -10 : -16,0,0],5);
    if (family === 'manual') sequence();
    else { frame('ArrowDown'); frame('ArrowUp'); frame(flip); }
    coast(12);
    frame(ollie);
  } else if (family === 'wall') {
    start(pantanal ? [8,1.2,wallZ+.35] : lines.wall.position,lines.wall.speed,true);
    frame(grind);
    frame(grind);
    if (id === 'wallie') frame(grind,ollie);
    else { frame(grind); frame(grind); }
  } else if (family === 'transition') {
    if (id === 'acid-drop') { start([27,1.2,0],10,true); frame(ollie); }
    else {
      const ramps = pantanal ? {quarter:{x:26,z:0,speed:10,press:56}, spine:{x:-6.5,z:-25,speed:9,press:14}} : transitions;
      const spec = id === 'revert' ? ramps.quarter : ramps.spine;
      start([spec.x,0,spec.z],spec.speed);
      coast(spec.press);
      frame(classic && id === 'revert' ? 'KeyE' : ollie);
    }
  } else {
    frame(ollie);
    frame();
    if (family === 'grab') {
      for (let i = 0; i < 22; i++) frame(grab,...dir);
    } else if (family === 'flip') {
      const count = id.startsWith('double-') ? 2 : id.startsWith('triple-') ? 3 : 1;
      for (let i = 0; i < count; i++) { frame(flip,...dir); frame(); }
    } else { sequence(); frame(id === 'yuzu-900' ? grab : flip); }
  }
  coast(135);
  return { points:run.score.points, seen:[...seen], position:state.position.toArray() };
}

it('keeps the arrow from a short grip tap before reaching the rail in either layout', () => {
  for (const classic of [false, true]) {
    const ride = createRide(world), input = new Actions(), run = createRun();
    ride.state.position.fromArray(lines.lateRail.position);
    ride.state.speed = lines.lateRail.speed;
    if (classic) input.layout = classicKeys;
    for (let tick = 0; tick < lines.lateRail.frames; tick++) {
      input.key('ArrowUp', tick === 0);
      input.key(classic ? 'KeyL' : 'KeyW', tick === 0);
      const frame = input.read(tick);
      ride.step(frame);
      run.step(frame, ride.state);
      if (tick === 0) expect(ride.state.mode).toBe('grounded');
    }
    expect(run.score.combo.map(entry => entry.id)).toEqual(['nosegrind']);
  }
});

// These fixture durations start counting on the first locked or held tick.
function expectedPoints(id: string, family: string, base: number, classic: boolean) {
  if (id === 'wallie') return (200 + base) * 2;
  if (id === 'hot-spring-darkslide') return (100 + Math.floor(5 * 50 / 60) + base) * 2;
  if (id === 'lily-pad-hop') return (50 + base) * 2;
  if (family === 'grab') return base + Math.floor((classic ? 22 : 7) * 100 / 60);
  if (family === 'grind') return base + Math.floor(99 * 50 / 60);
  if (family === 'lip') return base + Math.floor(13 * 75 / 60);
  if (family === 'manual') return base + Math.floor(15 * 50 / 60);
  return base;
}

for (const level of [world, wetland]) for (const {id,family,basePoints} of table.tricks) {
  it(`performs and lands ${id} on ${level === wetland ? 'Pantanal' : 'the physical test park'}`, () => {
    for (const classic of [false,true]) {
      const [line, repeat] = models.map(({ scene }) => {
        const actor = animateSkater(clone(scene), animations, 'catalog', false);
        const result = park(id, family, classic, actor, level);
        const chain = actor.model.getObjectByName('Chain_Sim') as InstancedMesh;
        expect(chain.instanceMatrix.array.every(Number.isFinite)).toBe(true);
        actor.dispose();
        return result;
      });
      expect(line!.seen).toContain(id);
      expect(line!.points).toBe(expectedPoints(id,family,basePoints,classic));
      expect(repeat).toEqual(line);
    }
  });
}
