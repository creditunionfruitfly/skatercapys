import { readFileSync } from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { expect, it } from 'vitest';
import catalog from '../../audio/sfx/catalog.json' with { type: 'json' };
import captions from '../../data/captions.json' with { type: 'json' };
import type { Effects } from '../../src/audio/effects.ts';
import { foley } from '../../src/audio/foley.ts';
import { Actions, action, padMask, type Frame } from '../../src/input/actions.ts';
import { bindings, button } from '../../src/input/layouts.ts';
import { createRide, type RideState } from '../../src/physics/ride.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { createRun } from '../../src/tricks/run.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';

const bytes = readFileSync('public/assets/art/stages/testpark/park.glb');
const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '');
const world = collisionWorld(scene);

function cue(name: string, looping: boolean) {
  const stem = 'sfx_' + name;
  const row = catalog.sounds.find(r => r.stem === stem);
  expect(row?.loop, stem).toBe(looping);
  for (const text of Object.values(captions[stem as keyof typeof captions])) expect(text).toMatch(/^\[.+\]$/);
}

/** Drive the production event adapter and trick resolver, replacing only the audio output. */
function performance(run = createRun()) {
  const state = { ...createRide(world).state };
  const loops: Record<string,string> = {};
  let tick = 0;
  const sounds: string[] = [];
  const fx: Effects = {
    async fire(name) { cue(name,false); sounds.push(name); },
    loop(key, name = '') { if (name) cue(name,true); loops[key] = name; },
    silence() {}, prime() {},
  };
  const play = foley(fx);
  function step(input: Partial<RideState>, frame: Partial<Frame> = {}, surface = 'wood') {
    Object.assign(state, { splash:false, respawned:false, taxi:'', wallie:false, landed:false, reverted:false, flick:false }, input);
    const controls = { held:0, pressed:0, released:0, ...frame };
    run.step(controls,state);
    play(state, run, controls, surface, { tick:++tick, splash:state.splash, taxi:state.taxi });
    return sounds.splice(0);
  }
  return { step, loops, restart() { tick = 0; } };
}

it('maps every rolling and grind surface to a loop with both captions and releases on air or vert', () => {
  const { step, loops } = performance();
  for (const surface of ['concrete','wood','metal','stone_mosaic','tile','marble','asphalt','grass']) {
    step({speed:6}, {}, surface);
    expect(loops.contact).toBe('roll_wheels_' + (surface === 'grass' ? 'asphalt' : surface));
    expect(loops.chain).toBe('spike_chain');
  }
  for (const surface of ['metal','wood','concrete','marble','cable']) {
    expect(step({mode:'grind', grounded:true}, {}, surface)).toContain('grind_start');
    expect(loops.contact).toBe('grind_slide_' + surface);
    expect(step({})).not.toContain('grind_start');
    expect(step({mode:'air', grounded:false})).toContain('grind_end');
    expect(loops.contact).toBe('');
  }
  step({mode:'vert'});
  expect(loops.contact).toBe('');
  step({mode:'manual',grounded:true});
  expect(loops.contact).toBe('balance_manual');
  expect(step({mode:'lip'})).toContain('balance_lip');
  expect(step({mode:'wallride',grounded:false})).toContain('balance_scrape');
  expect(loops.contact).toBe('balance_wallride');
  expect(step({mode:'air',wallie:true})).toContain('balance_wallie');
});

it('plays pushes, pops, brake, landing and rollback cues only on their events', () => {
  const { step, loops, restart } = performance();
  expect(step({pushes:1, speed:1})).toEqual(expect.arrayContaining(['push_quad','voice_huff']));
  expect(step({})).toEqual([]);
  expect(step({pushes:2,upright:true})).toContain('push_upright');
  expect(step({}, {held:action.brake})).toContain('pop_scrub');
  expect(step({}, {held:action.brake})).not.toContain('pop_scrub');
  for (const surface of ['wood','concrete','metal']) {
    const nollie = surface === 'metal';
    expect(step({mode:'air',grounded:false,nollie}, {released:action.ollie})).toContain(nollie ? 'pop_nollie' : 'pop_ollie');
    expect(step({mode:'grounded',grounded:true,landed:true}, {}, surface)).toContain('pop_land_' + surface);
  }
  expect(step({landed:true,flick:true})).toEqual(expect.arrayContaining(['pop_heavy','spike_swoop','voice_chirp']));
  expect(step({reverted:true})).toEqual(expect.arrayContaining(['pop_scrub','spike_shoe']));
  step({speed:0});
  expect(loops.chain).toBe('');
  restart();
  expect(step({pushes:1,upright:false})).toContain('push_quad');
});

it('commits a flip, catch, grab and gap once, then announces the new record and meter', () => {
  const volume = (x: number) => ({center:{x,y:0,z:0},half:{x:.1,y:1,z:1}});
  const { step } = performance(createRun({ initialMeter:99, gaps:[{
    id:'stripe', name:'Stripes', ptBR:'Faixas', points:150, start:volume(1), end:volume(4),
  }] }));
  const point = world.spawn.clone();
  const air = {mode:'air' as const, grounded:false,position:point};
  expect(step(air, {pressed:button.flip,released:button.flip})).toContain('flip_flick');
  point.x = 5;
  expect(step({})).toContain('ui_gap');
  for (let i = 2; i < 18; i++) expect(step({})).toEqual([]);
  expect(step({})).toContain('flip_catch');
  expect(step({}, {pressed:button.grab,held:button.grab})).toContain('flip_grab');
  expect(step({}, {held:button.grab})).toEqual([]);
  expect(step({mode:'grounded',grounded:true,landed:true})).toEqual(expect.arrayContaining(['ui_special','ui_score','voice_chirp']));
  expect(step({})).toEqual([]);
});

it('distinguishes the dry slide and board from a water rescue', () => {
  for (const splash of [false,true]) {
    const { step, loops } = performance();
    const fall = step({mode:'bail', recoveryPhase:'fall', splash});
    expect(fall).toEqual(expect.arrayContaining(['voice_grumble','bail_thud','bail_clatter']));
    expect(fall.includes('bail_splash')).toBe(splash);
    expect(step({recoveryPhase:'slide'})).toEqual([]);
    expect(loops.board).toBe(splash ? '' : 'bail_rollaway');
    expect(loops.slide).toBe('bail_slide_wood');
    expect(step({recoveryPhase:'shake',respawned:splash})).toContain(splash ? 'voice_shake' : 'spike_swoop');
    expect(loops.slide).toBe('');
    expect(step({})).toEqual([]);
  }
});

it('plays a single wildlife greeting, sustained wake and arrival on the ferry', () => {
  const { step, loops } = performance();
  const boarding = step({mode:'grind',taxi:'start',speed:4});
  expect(boarding).toEqual(expect.arrayContaining(['pantanal_caiman','pantanal_bird']));
  expect(boarding).not.toContain('grind_start');
  expect(step({})).toEqual([]);
  expect(loops.contact).toBe('pantanal_taxi');
  const arrival = step({mode:'air',grounded:false,taxi:'complete'});
  expect(arrival).toEqual(expect.arrayContaining(['pantanal_unbothered','pantanal_wings','voice_whistle']));
  expect(arrival).not.toContain('grind_end');
  expect(loops.contact).toBe('');
  expect(step({})).toEqual([]);
});

it('restarts same-mode cues and pops off a rail on press without a second pop on release', () => {
  const { step, loops, restart } = performance();
  step({mode:'grounded',speed:1}, {}, 'unknown');
  expect(loops.contact).toBe('roll_wheels_concrete');
  expect(step({mode:'grind'}, {}, 'unknown')).toContain('grind_start');
  expect(loops.contact).toBe('grind_slide_metal');
  restart();
  expect(step({mode:'grind'})).toContain('grind_start');
  expect(step({mode:'air',grounded:false},{pressed:action.ollie})).toContain('pop_ollie');
  expect(step({},{released:action.ollie})).not.toContain('pop_ollie');
});

it.each([false,true])('sounds a single timed gamepad pop at takeoff, Classic = %s', async classic => {
  const park = collisionWorld(await loadLevel());
  const spawn = park.scene.getObjectByName('spawn_halfpipe')!;
  const mapping = bindings(classic).pad;
  for (const charged of [false,true]) {
    const {state:s,step} = createRide(park);
    s.position.copy(spawn.position);
    s.yaw = spawn.userData.yaw;
    const input = new Actions();
    const fx = performance();
    const pop: number[] = [], landing: number[] = [];
    let peak = 0;
    for (let i=0; i<330; i++) {
      const down = charged && i>=124 && i<148;
      const buttons = Array.from({length:16}, (_,b) => {
        const pressed = (b===0 && down) || (b===6 && classic && i===50);
        return {pressed, touched:pressed, value:Number(pressed)};
      });
      input.gamepad(padMask({mapping:'standard', axes:[0,-1], buttons}, mapping));
      const frame = input.read(i);
      step(frame);
      const sounds = fx.step(s,frame,s.surface);
      if (sounds.includes('pop_ollie') || sounds.includes('pop_nollie')) {
        expect(sounds).toContain(classic ? 'pop_nollie' : 'pop_ollie');
        pop.push(i);
      }
      if (sounds.includes('pop_heavy')) landing.push(i);
      peak = Math.max(peak,s.position.y);
    }
    expect(pop).toEqual(charged ? [178] : []);
    expect(landing).toEqual(charged ? [293] : [273]);
    expect(peak).toBeCloseTo(charged ? 10.125 : 7,3);
  }
  park.bvh.geometry.dispose();
});
