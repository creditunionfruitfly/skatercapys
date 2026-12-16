import { afterAll, describe, expect, it } from 'vitest';
import { action } from '../../src/input/actions.ts';
import { scenery } from './clearance.ts';
import { skate, type Target } from './venue-pilot.ts';
import { venue } from './venue-replay.ts';

const {push,brake,ollie,trick,left} = action;
type Input = [ticks:number, buttons:number|'balance'];
const gaps:[string,string,Input[]][] = [
  ['start','high-roller-jackpot',[[229,push],[1,push|trick],[241,'balance']]],
  ['transfer','night-swim',[[155,push],[1,push|ollie],[164,push]]],
  ['dance','last-dance',[[148,push],[24,push|ollie],[78,push]]],
  ['velvet','velvet-drop',[[128,push],[1,push|trick],[169,'balance'],[1,ollie],[29,0],[1,trick],[290,'balance']]],
  ['street','gold-leaf',[[116,push],[1,push|trick],[191,'balance']]],
  ['baize','after-hours',[[168,push],[1,0],[1,push],[1,brake],[605,'balance'],[1,ollie],[60,0]]],
];

// Timings from rest. Carry on past the first lap at the spring so that
// the takeoff tangent points back into the deck, away from the rear wall.
const rims:[string,string,number,number,number][] = [
  ['practice_wheel','ledge_wheel_-25',141,373,0],
  ['practice_east','ledge_wheel_23',141,373,0],
  ['roda','rail_roda',182,693,0],
  ['opposite','rail_roda',182,693,0],
  ['spring','rail_bath',126,344,52],
];

const west:Target[] = [[-32,14]];
const east:Target[] = [[27,0],[30,14]];
const back:Target[] = [[30,14,'tight'],[-39,14],[-39,0]];
const reverse:Target[] = [[-32,14,'tight'],[-39,14],[-39,0]];
const loops:[string,Target[],number,string][] = [
  ['salon eastbound',[...west,[-32,38],[30,38],...back],1731,''],
  ['salon westbound',[...east,[30,38],[-32,38],...reverse],1726,'rail_jackpot'],
  ['balcony eastbound',[...west,[-32,74],[30,74],...back],2439,''],
  ['balcony westbound',[...east,[30,74],[-32,74],...reverse],2440,'rail_jackpot'],
  ['wheel crossing',[...west,[-32,38],[0,38],[0,60],[0,38],[30,38],...back],2062,''],
  ['both kickers',[...west,[-32,38],[-24,38],[-24,55],[24,55],[24,38],[30,38],...back],1894,''],
  ['tight west turn',[...west,[-32,38],[-26,38],[-26,55],[24,55],[24,38],[30,38],...back],1886,''],
  ['underpass',[...west,[-32,38],[-25,38],[-25,73],[24,73],[24,38],[30,38],...back],2204,''],
];

describe.each(['smart','classic'])('Neon lounge, %s',async layout=>{
  const {world,start} = await venue('neon-lounge',layout==='classic');
  const views = scenery(world);
  afterAll(()=>{
    views.dispose();
    world.bvh.geometry.dispose();
  });

  function replay(marker:string, mode:'free'|'career'='career', variant:Parameters<typeof start>[2]={}) {
    const d = start(marker,mode,variant);
    const camera = views.follow(d.state);
    camera.sample(0);
    function play(...inputs:Input[]) {
      for (const [ticks,buttons] of inputs) {
        for (let i=0;i<ticks;i++) {
          if (buttons==='balance') d.balance(1);
          else d.hold(1,buttons);
          camera.sample(d.elapsed);
        }
      }
      expect(d.bails).toBe(0);
      expect([...camera.hits]).toEqual([]);
    }
    return {d,play};
  }

  it.each(gaps)('from %s, banks %s in the redesigned hall',(marker,gap,inputs)=>{
    const {d,play} = replay(marker);
    play(...inputs);
    expect(d.run.discovered.has(gap)).toBe(true);
    expect(d.state.grounded).toBe(true);
  });

  it('grinds from either end, including a missed entry and a U-turn',()=>{
    const held = replay('start','free');
    held.play([229,push|trick]);
    expect(held.d.state.rail).toBe('rail_jackpot');
    held.play([240,'balance']);
    expect(held.d.events.signature).toBe(459);
    const miss = replay('start','free');
    miss.play([480,push]);
    expect(miss.d.state.position.x).toBeGreaterThan(20);
    expect(miss.d.run.discovered.size).toBe(0);
    expect(miss.d.events.signature).toBeUndefined();
    miss.play([96,brake],[12,0],[60,left],[154,push|trick]);
    expect(miss.d.state.rail).toBe('rail_jackpot');
    miss.play([260,'balance']);
    expect(miss.d.events.signature).toBe(1032);
    expect(miss.d.state.position.x).toBeLessThan(-13);
  });

  it.each(rims)('from %s, rides one full lap of %s and banks on landing',(marker,id,mount,lap,extra)=>{
    const {d,play} = replay(marker,'free');
    play([mount,push|trick]);
    expect(d.state.rail).toBe(id);
    play([lap-mount,'balance']);
    expect(d.state.railComplete).toBe(id);
    play([extra,'balance'],[1,ollie],[49,0]);
    expect(d.state.grounded).toBe(true);
    expect(d.run.score.latest).toBeGreaterThan(0);
  });

  it('catches each wheel from 40 cm to either side of its approach',()=>{
    for (const [marker,id] of rims) {
      if (id==='rail_bath') continue;
      for (const offset of [-.4,.4]) {
        const variant = id==='rail_roda' ? {offsetZ:offset} : {offsetX:offset};
        const {d,play} = replay(marker,'free',variant);
        play([id==='rail_roda'?190:147,push|trick]);
        expect(d.state.rail).toBe(id);
      }
    }
  });

  it.each(['roda','opposite'])('dismounts %s across the bevel seams without a side impact',marker=>{
    for(const offsetZ of [-.4,-.25,0,.25,.4]){
      const d=start(marker,'free',{offsetZ});
      d.hold(190,push|trick);
      while(d.state.rail && !d.state.railComplete && d.elapsed<900)d.balance(1);
      expect(d.state.railComplete).toBe('rail_roda');
      d.hold(1,ollie);
      d.hold(64);
      expect([d.bails,d.state.mode]).toEqual([0,'grounded']);
    }
    for(const t of [687,703,754,791]){
      const d=start(marker,'free');
      d.hold(182,push|trick);
      d.balance(t-d.elapsed);
      d.hold(1,ollie);
      while(!d.state.landed && !d.bails && d.elapsed<t+70)d.hold(1);
      expect([d.bails,d.state.mode,d.state.impact]).toEqual([0,'grounded',0]);
      if(t===703 && marker==='roda'){
        const mm=[...d.state.position.toArray(),d.state.speed].map(x=>Math.round(1000*x));
        expect([d.elapsed,...mm,d.run.score.points]).toEqual([746,-213,260,46642,4134,560]);
      }
    }
  });

  it('lands on the salon wheel from a charged ollie and rolls across without one',()=>{
    const jump = replay('flick','free');
    jump.play([172,push],[24,push|ollie],[56,push]);
    expect(jump.d.state.landed).toBe(true);
    expect(jump.d.state.position.y).toBeCloseTo(.32);
    const roll = replay('flick','free');
    roll.play([312,push]);
    expect(roll.d.state.position.x).toBeGreaterThan(2);
    expect(roll.d.state.position.y).toBeCloseTo(.32);
  });

  it.each(loops)('returns through %s with all three views clear',(name,route,ticks,rail)=>{
    const targets:Target[] = [...route,[-34,0]];
    let camera:ReturnType<typeof views.follow>;
    const lap = skate(world,'neon-lounge',targets,{layout,rail,finish:true,maxTicks:2950,observe:s=>{
      camera = views.follow(s);
      return camera.sample;
    }});
    expect([...camera!.hits]).toEqual([]);
    expect(lap.corner).toBe(targets.length);
    expect(lap.tick).toBe(ticks);
    if (name.startsWith('balcony')) expect(lap.peak).toBeCloseTo(3.6);
    if (rail) expect(lap.mounted).toBe(rail);
    expect(lap.state.position.distanceTo(world.spawn)).toBeLessThan(.35);
    expect(Math.cos(lap.state.yaw-world.yaw)).toBeGreaterThan(.93);
    expect(lap.state.grounded && lap.state.upright).toBe(true);
  });
});
