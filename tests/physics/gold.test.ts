import { describe, expect, it } from 'vitest';
import { Actions } from '../../src/input/actions.ts';
import { button, settings } from '../../src/input/layouts.ts';
import { collisionWorld, type World } from '../../src/physics/world.ts';
import { createSession } from '../../src/stages/session.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';

type Cue = [tick:number, duration:number, keys:number];
const { left, right, push, brake, ollie, spinRight } = button;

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
  const flipKey = classic ? button.flip : button.trick;
  const grabKey = classic ? button.grab : button.trick;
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
  function flip(start:number, direction=0, taps=1) {
    const cues:Cue[] = [];
    for (let i=0;i<taps;i++) {
      const tick = start+i*4;
      cues.push([tick,2,direction|flipKey],[tick+2,2,direction]);
    }
    return cues;
  }
  function special(tick:number, first:number, second:number, key=flipKey): Cue[] {
    return [[tick,2,first],[tick+4,2,second|key]];
  }
  const manual:Cue[] = [[41,2,push],[45,2,brake]];
  const nose:Cue[] = [[38,2,brake],[42,2,push]];
  function jump(...moves:Cue[]) {
    for (let t=0;t<50;t++) {
      const cue = moves.find(([at,n])=>at<=t && t<at+n);
      hold(1,(cue?.[2] ?? 0) | (t<45 ? spinRight : 0));
    }
  }

  // First bank fills Special. Link five different directional flips to a
  // manual, two doubles and an Indy, using the default 15-tick grab threshold.
  hold(35,push|ollie);
  jump(...flip(3),...flip(11,left),...flip(19,right),...flip(27,brake),...flip(35,push),...manual);
  hold(24,ollie);
  jump(...flip(3,0,2),...flip(16,left,2),[29,17,right|grabKey]);
  expect(run.score.meter).toBe(100);

  // Five linked airs. The nose manual sets up Lily Pad Hop. Holding a
  // direction across multiple flip taps avoids a second special gesture.
  hold(24,ollie);
  jump(...special(2,left,right,grabKey),...special(11,right,left),
    ...special(20,push,push),...special(29,brake,brake),...nose);
  hold(1,flipKey);
  hold(24,ollie);
  jump(...special(2,left,right,grabKey),...flip(19,0,3),...flip(32,right,2),...manual);
  hold(24,ollie);
  jump(...flip(2,right,3),...flip(15,push,2),...flip(25,left,3),...manual);
  hold(24,ollie);
  jump(...flip(2,brake,2),...flip(11,push,3),[23,17,left|grabKey],...manual);
  hold(24,ollie);
  jump(...flip(2,brake,3),[13,17,push|grabKey],[32,17,brake|grabKey]);
  expect(ticks).toBe(530);
  expect(tricks).toHaveLength(30);
  expect(new Set(tricks).size).toBe(26);
  hold(120,brake);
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
