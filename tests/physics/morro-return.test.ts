import {afterAll,expect,it} from 'vitest';
import {Actions,action} from '../../src/input/actions.ts';
import {settings} from '../../src/input/layouts.ts';
import {createSession} from '../../src/stages/session.ts';
import {Hz} from '../../src/core/loop.ts';
import {venue} from './venue-replay.ts';
import route from './morro-return.json' with {type:'json'};

const {world}=await venue('morro',false);
const entry=world.scene.getObjectByName('spawn_'+route.start)!;
afterAll(()=>world.bvh.geometry.dispose());

it.each(['smart','classic','touch','gamepad'])('rides the stopped-turn return home from court on %s',layout=>{
  expect(route.hz).toBe(Hz);
  const config=settings(new URLSearchParams({layout}));
  const input=new Actions();
  input.layout=config.keys;
  const {state:s,step}=createSession({...world,spawn:entry.position,yaw:entry.userData.yaw},
    'morro',config,'morro',true,0,{mode:'free',deck:'default',speed:false,heats:[]});
  let tick=0;
  const arrows:Record<string,number>={Right:action.right,Up:action.push,Down:action.brake};
  for(const [length,key,x,y,z,cue] of route.legs) {
    const bit=arrows[String(key)]!;
    if(layout==='touch'||layout==='gamepad') input[layout](bit);
    else input.key('Arrow'+key,true);
    for(let i=0;i<Number(length);i++) {
      step(input.read(++tick));
      if(s.respawned||s.splash||s.mode!=='grounded'||s.impact>0)
        throw new Error('Interrupted at '+tick+' during '+cue);
    }
    input.key('Arrow'+key,false);
    expect(s.position.toArray().map(n=>Math.round(n*1000)+0),String(cue)).toEqual([x,y,z]);
    if(key!=='Up') expect(s.speed).toBe(0);
  }
  expect(tick).toBe(1596);
  expect(s.position.distanceTo(world.spawn)).toBeLessThan(.35);
  expect(Math.cos(s.yaw-world.yaw)).toBeCloseTo(1);
  expect(s.upright).toBe(true);
});
