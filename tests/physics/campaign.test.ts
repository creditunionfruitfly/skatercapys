import { expect, it } from 'vitest';
import stages from '../../data/stages.json' with {type:'json'};
import { settings } from '../../src/input/layouts.ts';
import { applyResult, newProfile } from '../../src/modes/index.ts';
import { collisionWorld, type World } from '../../src/physics/world.ts';
import { migrate } from '../../src/save/profile.ts';
import { createSession, type Play } from '../../src/stages/session.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';
import { golden, skate } from './venue-pilot.ts';

// Same six alternating Smart taps as the Pantanal route. End Run is allowed
// after banking. Neither the score nor the position is set by this test.
function scoringLine(world:World,id:string,play:Play) {
  const {step,run,progress} = createSession(world,id,settings(new URLSearchParams()),id,true,0,play);
  let previous=0;
  function hold(ticks:number,held=0) {
    for (let n=0;n<ticks;n++) {
      step({held,pressed:held&~previous,released:previous&~held});
      previous=held;
    }
  }
  for (let n=0;n<23;n++) {
    hold(24,16);
    hold(2,64);
    for (const mask of [96,64,100,64,104,64,96,64,100,64,104]) hold(4,mask);
    hold(6);
  }
  hold(30);
  return progress.end(run);
}

it('completes a fresh Career with only stage-start input, saves between venues and all six judged heats',async()=>{
  const play:Play = {mode:'career',deck:'default',speed:false,heats:[]};
  let profile = newProfile();
  for (const row of stages.stages.slice(1)) {
    const {id,number,competition}=row;
    expect(profile.unlocked,id).toBe(number);
    const world=collisionWorld(await loadLevel('public/assets/art/stages/'+id+'/park.glb'));
    const scored=scoringLine(world,id,play);
    expect(scored.points,id).toBeGreaterThanOrEqual(row.scoreThresholds!.sick);
    profile=applyResult(profile,scored);
    expect(profile.unlocked).toBe(number);
    const {progress,run}=skate(world,id,id==='pantanal'?[[-32,-25,'collect']]:golden[id]!,{play});
    const fruit=progress.end(run);
    expect(fruit.goals,id).toContain('yuzu');
    profile=applyResult(profile,fruit);
    expect(profile.stages[id]!.goals.length).toBeGreaterThanOrEqual(4);
    if (competition) {
      expect(profile.unlocked).toBe(number);
      let heats:number[]=[];
      for (let i=0;i<3;i++) {
        const result=scoringLine(world,id,{...play,mode:'competition',heats});
        profile=applyResult(profile,result);
        heats=result.heats;
        expect(heats).toHaveLength(i+1);
        if(i<2) expect(profile.stages[id]!.medal).toBeUndefined();
      }
      expect(profile.stages[id]!.medal,id).toBeDefined();
    }
    world.bvh.geometry.dispose();
    profile=migrate(JSON.parse(JSON.stringify({version:1,profile})))!.profile;
  }
  expect(profile.stages.onsen!.medal).toBeDefined();
},30000);
