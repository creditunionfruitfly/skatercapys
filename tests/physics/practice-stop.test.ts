import {describe, expect, it} from 'vitest';
import {settings,button} from '../../src/input/layouts.ts';
import {createSession} from '../../src/stages/session.ts';
import {venue} from './venue-replay.ts';

describe.each(['vine','crown'])('Amazon practice · %s',async marker=>{
  const {world}=await venue('amazon',false);
  const node=world.scene.getObjectByName('spawn_'+marker)!;
  world.spawn.copy(node.position);
  world.yaw=node.userData.yaw;
  const options=settings(new URLSearchParams());
  const play={mode:'free',speed:false,heats:[],deck:'default'} as const;
  function sample(idle:number){
    const {step,state}=createSession(world,'amazon',options,'amazon',true,0,{...play,heats:[]});
    for(let i=0;i<idle;i++)step({held:0,pressed:0,released:0});
    expect(state.position.toArray()).toEqual(node.position.toArray());
    expect(state.speed).toBe(0);
    const frames=[];
    for(let t=1,last=0;t<=120;t++){
      const held=t===24 && marker==='vine'?button.push|button.trick:button.push;
      step({held,pressed:held&~last,released:last&~held});
      frames.push([state.mode,state.rail,...state.position.toArray()]);
      last=held;
    }
    if(marker==='vine')expect(state.rail).toBe('rail_swing_0');
    else expect(state.position.x).toBeGreaterThan(-16);
    return frames;
  }
  it('starts the same ride immediately or after ten seconds reading the guide',()=>{
    expect(sample(600)).toEqual(sample(0));
  });
  it('leaves a scored session on ordinary slope physics even at the same point',()=>{
    const {step,state}=createSession(world,'amazon',options,'amazon',true,0,{...play,mode:'single',heats:[]});
    for(let t=0;t<180;t++)step({held:0,pressed:0,released:0});
    expect(state.position.distanceTo(node.position)).toBeGreaterThan(.05);
  });
});

it.each([
  ['capivarao','medal'],['capivarao','dip'],['rio-airport','wing_flight'],
  ['rio-airport','apron'],['neon-lounge','flick'],
] as const)('waits for a push on %s %s despite the moving walk or slope',async(id,marker)=>{
  const {world}=await venue(id,false);
  const node=world.scene.getObjectByName('spawn_'+marker)!;
  world.spawn.copy(node.position);
  world.yaw=node.userData.yaw;
  const {state,step}=createSession(world,id,settings(new URLSearchParams()),id,true,0,
    {mode:'free',speed:false,heats:[],deck:'default'});
  for(let t=0;t<600;t++)step({held:0,pressed:0,released:0});
  expect(state.position.distanceTo(node.position)).toBe(0);
  for(let t=0;t<90;t++)step({held:button.push,pressed:t?0:button.push,released:0});
  expect(state.position.distanceTo(node.position)).toBeGreaterThan(1);
  world.bvh.geometry.dispose();
});
