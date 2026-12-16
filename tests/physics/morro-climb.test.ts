import {afterAll,expect,it} from 'vitest';
import {action} from '../../src/input/actions.ts';
import {createRide} from '../../src/physics/ride.ts';
import {venue} from './venue-replay.ts';
import replay from './morro-climb.json' with {type:'json'};

const {world,start} = await venue('morro',false);
afterAll(()=>world.bvh.geometry.dispose());

it('replays a halfpipe transfer, left carve, court and tank roof from one input tape',()=>{
  const d=start(replay.marker);
  const actual:number[][]=[];
  for (const [duration,held] of replay.commands) {
    for(let i=0; i<duration!; i++) {
      d.hold(1,held);
      if(replay.millimetres.some(([tick])=>tick===d.elapsed)) {
        actual.push([d.elapsed,...[...d.state.position.toArray(),d.state.speed].map(x=>Math.round(x*1000))]);
      }
    }
  }
  expect(actual).toEqual(replay.millimetres);
  expect(d.bails).toBe(0);
  expect(d.state.grounded && d.state.upright).toBe(true);
});

it.each([['start',180,3],['west-alley',156,5.4],['tank-climb',198,11.5]] as const)(
  'holds only Up from the %s Free Skate marker through the crest',(marker,ticks,y)=>{
    const d=start(marker,'free');
    d.hold(ticks-1,action.push);
    expect(d.state.position.y).toBeLessThan(y-.001);
    d.hold(1,action.push);
    expect(d.state.position.y).toBeCloseTo(y,3);
    expect(d.state.mode).toBe('grounded');
    expect(d.state.speed).toBeGreaterThan(7);
    expect(d.bails).toBe(0);
  });

// Sample across the full width of the usual approaches, including the
// diagonal seams, at a standstill and up through the airport speed reward.
it.each([
  ['entry',-30,0,0,0,3,130],['terrace',-16,-11,3,-1,5.4,122],
  ['west alley',-32,-8.39,0,-1,5.4,151],['laundry',-13.5,-31.99,5.4,-1,8.5,130],
  ['canopy',-3.01,-50,8.5,0,11.5,148],['tank',33,-21.99,3.2,-1,11.5,193],
  ['court',31.5,-5.79,0,-1,3.2,137],
] as const)('Morro %s climbs cleanly from slow, angled and full-speed entries',(name,x,z,y,turn,goal,limit)=>{
  for (const speed of [0,1,3,5,6.3,7.25,8,9]) for(const offset of [-2,-1,0,1,2]) for(const angle of [-.04,0,.04]) {
    const d=start(), s=d.state;
    s.position.set(x+(turn?offset:0),y,z+(turn?0:offset));
    s.yaw=turn*Math.PI/2+angle;
    s.speed=speed;
    s.upright=speed>3;
    let interrupted=false;
    while (s.position.y<goal-.001 && d.elapsed<=limit) {
      d.hold(1,action.push);
      interrupted ||= s.respawned || s.splash || s.mode==='bail';
    }
    const context=[name,speed,offset,angle].join(' ');
    expect(interrupted,context).toBe(false);
    expect(d.elapsed,context).toBeLessThanOrEqual(limit);
    expect(s.position.y,context).toBeCloseTo(goal,1);
    expect(s.speed,context).toBeGreaterThan(6);
  }
});

it('does no extra work on descents, flat ground, coasting or brakes',()=>{
  for(const [pitch,held] of [[-1,action.push],[0,action.push],[1,0],[1,action.brake]] as const) {
    const runs=[false,true].map(on=>{
      const ride=createRide(world,false,{climbAssist:on});
      const s=ride.state;
      if(pitch) s.position.set(-32,2.7,-14.2);
      s.yaw=-pitch*Math.PI/2;
      s.upright=true;
      s.speed=3;
      for(let i=0;i<20;i++) ride.step({held,pressed:i?0:held,released:0});
      return [s.speed,s.yaw,...s.position.toArray()];
    });
    expect(runs[0]).toEqual(runs[1]);
  }
});
