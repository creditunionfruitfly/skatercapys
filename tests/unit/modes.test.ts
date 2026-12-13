import { Object3D } from 'three';
import { expect, it } from 'vitest';
import { loadLevel } from '../../tools/levels/pantanal.ts';
import { button, settings } from '../../src/input/layouts.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { createRide } from '../../src/physics/ride.ts';
import { createRun } from '../../src/tricks/run.ts';
import { createSession } from '../../src/stages/session.ts';
import { createMode, applyResult, newProfile, type Mode } from '../../src/modes/index.ts';

const world = collisionWorld(await loadLevel());

function setup(mode: Mode, stage = 'pantanal', heats: number[] = [], scene = world.scene) {
  const game = createMode(mode,stage,scene,heats);
  const { state } = createRide(world);
  const run = createRun();
  function step(m: typeof state.mode, mask = 0) {
    state.mode = m;
    run.step({held:0, pressed:mask, released:mask},state);
    game.step(state,run);
  }
  function wait(ticks: number) { for (let i=0; i<ticks; i++) step('grounded'); }
  return { game, state, run, step, wait };
}

it('times precisely 7,200 active steps and latches assist for a score-only session', () => {
  const { game, state, run, wait } = setup('single');
  expect(game.seconds).toBe(120);
  state.position.set(-16,0,0);
  run.bonus(70000);
  game.step(state,run,{task:true,signature:true,gag:true},true);
  wait(7198);
  expect(game).toMatchObject({seconds:1, done:false, overtime:false});
  wait(1);
  expect(game.result).toMatchObject({points:70000,goals:[],gaps:[],assisted:true,gag:false});
  expect(game.pickups.size).toBe(0);
  expect(game).toMatchObject({seconds:0, done:true, overtime:false});
});

it.each(['grounded','bail'] as const)('finishes exactly one overtime combo on %s', landing => {
  const { game, state, run, step, wait } = setup('career');
  wait(7199);
  run.bonus(9999);
  step('manual');
  expect(game).toMatchObject({seconds:0,overtime:true,done:false});
  state.position.set(-16,0,0);
  step('manual');
  expect(game.pickups.size).toBe(0);
  step(landing);
  const final = game.result!;
  expect(final.goals).toEqual(landing === 'bail' ? [] : ['high']);
  expect(final.points).toBe(landing === 'bail' ? 9999 : 9999 + run.score.latest);
  run.bonus(100000);
  step('manual');
  step('grounded');
  expect(game.end(run)).toBe(final);
  expect(game).toMatchObject({done:true,overtime:false});
});

it('does not bank a pending trick on End Run, or auto-end Free Skate', () => {
  const { game, run, step } = setup('career');
  step('manual');
  expect(game.end(run).points).toBe(0);
  const free = setup('free');
  free.wait(8000);
  expect(free.game.done).toBe(false);
});

it('uses distinct numbered markers for repeated letters and ignores bailed skaters', () => {
  const scene = new Object3D();
  scene.position.x = 12;
  const sequence = ['C_1','A_1','P_1','Y_1','B_1','A_2','R_1','A_3'];
  sequence.forEach((name,i) => {
    const node = new Object3D();
    node.name = 'letter_' + name;
    node.position.set(i*5,1,0);
    scene.add(node);
  });
  const { game, state, step } = setup('career','onsen',[],scene);
  state.position.set(12,0,0);
  step('bail');
  expect(game.pickups.size).toBe(0);
  for (const i of [7,1,1,0,2,3,4,6]) {
    state.position.x = 12 + i*5;
    step('grounded');
  }
  expect(game.letters).toEqual([true,true,true,true,true,false,true,true]);
  expect(game.goals.size).toBe(0);
  state.position.x = 37;
  step('grounded');
  expect(game.goals.has('letters')).toBe(true);
});

it('awards the task for three distinct grinds, never a repeated stack or a gag', () => {
  const { game, state, step } = setup('career');
  for (const n of [1,1,3]) {
    state.rail = 'ledge_yuzu_' + n;
    step('grind');
  }
  expect(game.crates).toBe(2);
  expect(game.goals.size).toBe(0);
  state.rail = 'ledge_yuzu_2';
  step('grind');
  expect([...game.goals]).toEqual(['task']);
});

it('scores 3,600-tick heats on settled tricks, repeats and separate bails', () => {
  const { game, run, step, wait } = setup('competition','capivarao',[70,90]);
  run.bonus(180000);
  step('manual');
  step('grounded');
  step('manual');
  step('grounded');
  step('grind');
  step('bail');
  step('bail');
  wait(3592);
  expect(game.done).toBe(false);
  wait(1);
  const score = 70 + 30/8 - 2 - 5;
  expect(game.result).toMatchObject({heats:[70,90,score],rating:80,medal:'silver',goals:[]});
});

it('advances School in order through a landed flip, grind, manual, vert and banked combo', () => {
  const { game, state, step } = setup('school','testpark');
  step('grind');
  expect(game.lesson).toBe(0);
  state.pushes++;
  step('grounded');
  state.velocity.y = 5;
  step('air');
  step('air',button.flip);
  step('bail');
  expect(game.lesson).toBe(2);
  step('air',button.flip);
  step('grounded');
  step('grind');
  step('manual');
  step('grounded');
  expect(game.lesson).toBe(5);
  step('vert');
  step('grind');
  step('manual');
  expect(game.done).toBe(false);
  step('grounded');
  expect(game.lesson).toBe(7);
  expect(applyResult(newProfile(),game.result!).school).toBe(true);
});

it.each(['career','free','single'] as const)('replays the seven-goal line from the normal Pantanal start in %s', mode => {
  const play = {mode,heats:[],deck:'default',speed:false};
  const { progress:game, run, step } = createSession(world,'pantanal',settings(new URLSearchParams()),'pantanal',true,0,play);
  // [60 Hz ticks, Smart held mask]. Four charged 540s with alternating W directions.
  let previous = 0, ticks = 0;
  function skate(trace: [number,number][]) {
    for (const [count,held] of trace) for (let i=0; i<count; i++) {
      step({held, pressed:held & ~previous, released:previous & ~held});
      previous = held;
      ticks++;
    }
  }
  for (let i=0; i<4; i++) skate([[24,16],[2,64],[4,96],[4,64],[4,100],[4,64],[4,104],
    [4,64],[4,96],[4,64],[4,100],[4,64],[4,104],[6,0]]);
  // Collect the Golden Yuzu, turn back and link three crate grinds through P.
  skate([[130,0],[34,4],[231,1],[72,2],[60,8],[311,1],[33,5],[58,1],[1,32],[44,0],
    [1,16],[34,0],[1,33],[45,0],[1,16],[35,0],[1,34],[90,0]]);
  // Jump the dock and wetland for Y. Circle back to hop the caiman for C.
  skate([[39,25],[10,17],[91,1],[38,9],[86,1],[24,17],[198,1],[39,9],[145,1],[38,9],
    [4,1],[24,17],[118,1]]);
  // Carve into the halfpipe for A, brake and let the timer expire.
  skate([[38,5],[57,1],[39,5],[259,1],[300,2]]);
  expect(game.pickups.size).toBe(mode === 'career' ? 5 : 0);
  expect(game.crates).toBe(mode === 'career' ? 3 : 0);
  skate([[7200-ticks,0]]);
  expect(run.score.points).toBe(87844);
  expect(game.done).toBe(mode !== 'free');
  if (mode === 'free') return;
  expect(game.result).toMatchObject({
    assisted:false, points:87844, best:35250,
    goals:mode === 'career' ? ['high','pro','sick','yuzu','task','signature','letters'] : [],
    gaps:mode === 'career' ? ['yuzu-express','dock-skip','the-marshmallow-hop'] : [],
  });
  const profile = applyResult(newProfile(),game.result!);
  expect(profile.unlocked).toBe(mode === 'career' ? 2 : 1);
  expect(profile.stages.pantanal![mode]).toBe(87844);
});
