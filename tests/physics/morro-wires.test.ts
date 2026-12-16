import { afterAll,expect,it } from 'vitest';
import { action } from '../../src/input/actions.ts';
import { skate, type Target } from './venue-pilot.ts';
import { venue } from './venue-replay.ts';

const hill = await venue('morro',false);
const {start,world} = hill;
const {push,ollie,trick} = action;
afterAll(()=>world.bvh.geometry.dispose());

it('catches a 50-50 after the reported 1.5 s push, 0.5 s charge and 0.2 s delay',()=>{
  const d=start('clothesline','free');
  // Golden post recovery. Tick, position (mm) and speed (mm/s).
  const sample = ()=>[d.elapsed,...[...d.state.position.toArray(),d.state.speed].map(x=>Math.round(x*1000))];
  d.hold(90,push);
  d.hold(30,push|ollie);
  expect(d.state.speed).toBeCloseTo(0);
  d.hold(12);
  expect(d.state.mode).toBe('air');
  d.hold(1,trick);
  expect(d.state.rail).toBe('rail_clothesline');
  expect(d.run.active?.id).toBe('50-50');
  expect(sample()).toEqual([133,-17100,8920,-45000,4600]);
  d.hold(72,push);
  expect(d.state.railDistance).toBeGreaterThan(5);
  expect(sample()).toEqual([205,-21005,7962,-40871,7109]);
  d.balance(75);
  expect(sample()).toEqual([280,-28119,5820,-33350,5680]);
  d.balance(19);
  expect(sample()).toEqual([299,-29175,5400,-32233,4870]);
  expect(d.state.mode).toBe('grounded');
  expect(d.bails).toBe(0);
  expect(d.run.discovered.has('clothesline')).toBe(true);
});

it.each(['clothesline','laundry','descent'])('a stopped rider can push off %s only when facing the marked wire', marker=>{
  const node=world.scene.getObjectByName('rail_'+marker)!;
  for(const away of [true,false]) {
    const d=start(marker,'free');
    const s=d.state;
    const y=s.position.y;
    s.position.fromArray(node.userData.points);
    s.position.y=y;
    s.position.x-=.35*Math.cos(s.yaw);
    s.position.z-=.35*Math.sin(s.yaw);
    if(away) s.yaw+=Math.PI;
    d.hold(1,trick);
    expect(s.mode).toBe(away?'grounded':'grind');
  }
});

const home:Target[]=[[32,-2,'tight'],[32,20],[-39,20],[-39,0],[-34,0]];
const circuits:[string,number,number,Target[]][]=[
  ['clothesline',96,5.4,[[-28.45,-33,'grind'],[-32,-26,'tight'],[-32,-21],[-15,-23],[32,-21],...home]],
  ['laundry',111,5.4,[[-6.65,-26,'grind'],[-14,-22,'tight'],[-32,-23,'tight'],[-32,-6,'tight'],
    [-32,2,'tight'],[-32,12,'tight'],[-39,12],[-39,0],[-34,0]]],
  ['descent',123,3.2,[[28,-17,'grind'],[33,-17,'tight'],...home]],
];
it.each(circuits)('holds grind at one second, lands %s with room to turn and can ride back to the entry',(marker,tick,deck,targets)=>{
  const d=start(marker,'free');
  d.hold(60,push);
  d.hold(tick-60,push|trick);
  expect(d.state.rail).toBe('rail_'+marker);
  while(d.state.mode!=='grounded' && d.elapsed<500) d.balance(1);
  expect(d.bails).toBe(0);
  expect(d.state.position.y).toBeCloseTo(deck,2);
  expect(d.state.speed).toBeLessThan(5);
  expect(d.state.speed).toBeGreaterThan(4);
  d.hold(45,action.brake);
  expect(d.state.speed).toBe(0);
  expect(d.state.position.y).toBeCloseTo(deck,2);
  const entry=world.scene.getObjectByName('spawn_'+marker)!;
  for(const layout of ['smart','classic']) {
    const lap=skate({...world,spawn:entry.position,yaw:entry.userData.yaw},'morro',targets,
      {finish:true,layout,play:{mode:'free',deck:'default',speed:false,heats:[]}});
    expect(lap.corner).toBe(targets.length);
    expect(lap.mounted).toBe('rail_'+marker);
    expect(lap.state.position.distanceTo(world.spawn)).toBeLessThan(.35);
    expect(lap.state.upright && lap.state.grounded).toBe(true);
  }
});
