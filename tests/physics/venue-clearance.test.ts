import {afterAll,beforeAll,describe,expect,it} from 'vitest';
import {action as a} from '../../src/input/actions.ts';
import {airportLaps} from './airport-laps.ts';
import {scenery} from './clearance.ts';
import {skate} from './venue-pilot.ts';
import {venue} from './venue-replay.ts';

// Sample every simulation tick including the spring lag after contact and
// dismount. Independently exercise visible art, physical surfaces and framing.
const u=a.push, pop=u|a.ollie, grip=u|a.trick, balance=-1;
type Steps = [number,number][];
type Ride = [string,Steps,string?,number?];
const terminal:Ride[]=[
  ['start',[[228,grip],[240,balance]],'customs-check'],
  ['carousel',[[149,grip],[348,balance],[1,a.ollie],[65,0]],'cabin-crew'],
  ['carousel_2',[[149,grip],[348,balance],[1,a.ollie],[65,0]]],
  ['carousel',[[305,grip],[145,0]],undefined,1],
  ['transfer',[[164,u],[1,pop],[142,u]],'gate-change'],
  ['street',[[126,grip],[160,balance]],'air-pocket'],
  ['street',[[457,u],[1,pop],[88,u]],'jet-stream'],
  ['concourse',[[144,grip],[142,balance],[130,u]]],
  ['gallery',[[580,u]]],
  ['wing_flight',[[270,u]],'final-call'],
  ['wing_flight',[[132,u],[4,pop],[154,u]]],
  ['apron',[[148,u],[8,u|a.left],[134,u]]],
];
const lounge:Ride[]=[
  ['start',[[229,grip],[301,balance]],'high-roller-jackpot'],
  ['start',[[310,grip],[250,0]],undefined,1],
  ['start',[[480,u]]],
  ['velvet',[[128,u],[1,grip],[169,balance],[1,a.ollie],[29,0],[1,a.trick],[290,balance]],'velvet-drop'],
  ['transfer',[[153,u],[1,pop],[78,u]],'night-swim'],
  ['street',[[118,grip],[170,balance]],'gold-leaf'],
  ['dance',[[148,u],[24,pop],[78,u]],'last-dance'],
  ['baize',[[185,u],[1,0],[1,u],[1,a.brake],[600,balance],[1,a.ollie],[60,0]],'after-hours'],
  ['flick',[[365,u]]],['salao',[[420,u]]],['mirante',[[450,u]]],
  ['patio',[[440,u],[105,a.brake],[13,0],[60,a.left],[425,u]]],
  ['spring',[[126,grip],[270,balance],[1,a.ollie],[49,0]]],
  ...['roda','opposite'].map((n):Ride=>[n,[[182,grip],[511,balance],[1,a.ollie],[64,0]]]),
  ...['practice_wheel','practice_east'].map((n):Ride=>[n,[[141,grip],[232,balance],[1,a.ollie],[64,0]]]),
];

for (const [id,rides] of [['rio-airport',terminal],['neon-lounge',lounge]] as const)describe(id+' visibility',()=>{
  let park:Awaited<ReturnType<typeof venue>>, scene:ReturnType<typeof scenery>;
  beforeAll(async()=>{park=await venue(id,false);scene=scenery(park.world);});
  afterAll(()=>{scene.dispose();park.world.bvh.geometry.dispose();});

  it('keeps every marked start visible',()=>{
    for(const node of park.world.spawns){
      const d=park.start(node.name.slice(6),'free');
      const view=scene.follow(d.state);
      view.sample(0);
      expect(Object.fromEntries(view.hits),node.name).toEqual({});
    }
  });

  for(const [n,[name,steps,gap,bails=0]] of rides.entries())it(name+' · '+(gap??n+1),()=>{
    const d=park.start(name);
    const view=scene.follow(d.state);
    view.sample(0);
    for(const [ticks,mask] of steps)for(let i=0;i<ticks;i++){
      if(mask===balance)d.balance(1);
      else d.hold(1,mask);
      view.sample(d.elapsed);
    }
    expect(Object.fromEntries(view.hits)).toEqual({});
    expect(d.bails).toBe(bails);
    expect(d.state.mode).toBe('grounded');
    if(gap){
      expect([...d.run.discovered]).toContain(gap);
      expect(d.run.score.points).toBeGreaterThan(0);
    }else if(!bails)expect(d.run.discovered.size).toBe(0);
    else expect(d.run.score.points).toBe(0);
  });
  if(id!=='rio-airport')return;
  it.each(Object.keys(airportLaps))('rolls the %s circuit back to Customs',name=>{
    const hits=new Map<string,string>();
    const targets=airportLaps[name]!;
    const lap=skate(park.world,id,targets,{finish:true,maxTicks:5000,observe:s=>{
      const view=scene.follow(s);
      return tick=>{
        view.sample(tick);
        for(const [key,value] of view.hits)hits.set(key,value);
      };
    }});
    expect(lap.corner).toBe(targets.length);
    expect(Object.fromEntries(hits)).toEqual({});
  });
  for(const marker of ['e1_up','e2_up','e1_down','e2_down'])it(marker+' off centre with the speed reward',()=>{
    for(const offsetZ of [-3,3]){
      const d=park.start(marker,'career',{speed:true,offsetZ});
      const view=scene.follow(d.state);
      const up=marker.endsWith('_up');
      for(let t=0;t<490;t++){
        d.hold(1,t<(up?342:265)?u:a.brake);
        view.sample(d.elapsed);
      }
      expect(d.state.position.y).toBeCloseTo(up?3.32:0);
      expect([d.state.mode,d.state.speed,d.bails]).toEqual(['grounded',0,0]);
      expect(Object.fromEntries(view.hits)).toEqual({});
    }
  });
});
