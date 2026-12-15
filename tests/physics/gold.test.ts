import { describe, expect, it } from 'vitest';
import { Actions } from '../../src/input/actions.ts';
import { button, settings } from '../../src/input/layouts.ts';
import { collisionWorld, type World } from '../../src/physics/world.ts';
import { createSession } from '../../src/stages/session.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';

import { goldLine } from './gold-input.ts';

// Use the real bindings and keyboard edge detector from the first frame to
// the horn. No meter, score, movement or heat values come from a fixture.
function heat(world:World, stage:string, classic:boolean, heats:number[]) {
  const options = settings(new URLSearchParams(classic?'layout=classic':''));
  const keys = new Actions();
  keys.layout = options.keys;
  const bindings = Object.entries(keys.layout);
  const {state,step,progress,run} = createSession(world,stage,options,stage,true,0,{
    mode:'competition', heats, deck:'default', speed:false,
  });
  expect(state.position.toArray()).toEqual([-34,0,0]);
  const tricks:string[] = [];
  let ticks = 0, bails = 0;
  function hold(duration:number, mask=0) {
    for (const [code,bit] of bindings) if ((keys.held^mask)&bit) keys.key(code,!!(mask&bit));
    for (let i=0;i<duration;i++) {
      step(keys.read(++ticks));
      if (state.mode==='bail' && state.bailTicks===0) bails++;
      if (run.banked) for (const entry of run.banked) tricks.push(entry.id);
    }
  }
  goldLine(classic,hold,()=>expect(run.score.meter).toBe(100));
  expect(ticks).toBe(530);
  expect(tricks).toHaveLength(30);
  expect(new Set(tricks).size).toBe(26);
  hold(120,button.brake);
  hold(3600-ticks);
  expect(bails).toBe(0);
  expect(progress.result).toMatchObject({assisted:false,points:classic?385497:383697,best:classic?368865:367290});
  return progress.result!;
}

describe.each(['capivarao','onsen'])('%s gold from the ordinary spawn',stage=>{
  it.each([false,true])('earns three 92-point heats on classic layout %s',async classic=>{
    const world = collisionWorld(await loadLevel('public/assets/art/stages/'+stage+'/park.glb'));
    const first = heat(world,stage,classic,[]);
    const second = heat(world,stage,classic,first.heats);
    expect(second.medal).toBeUndefined();
    const final = heat(world,stage,classic,second.heats);
    expect(final).toMatchObject({heats:[92,92,92],rating:92,medal:'gold'});
    world.bvh.geometry.dispose();
  });
});
