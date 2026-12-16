import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { action as key } from '../../src/input/actions.ts';
import { venue } from './venue-replay.ts';
import { skate } from './venue-pilot.ts';
import { airportLaps } from './airport-laps.ts';

const id = 'rio-airport';
const flights = ['e1_up','e1_down','e2_up','e2_down'];

it('matches both measured run profiles and separates E2 from the runway',async()=>{
  const {world}=await venue(id,false);
  const surface = (x:number,z:number) => world.surfaceHeight(new Vector3(x,5,z));
  for (const [x,height] of [[-20,0],[0,0],[2,.18],[10,1.66],[18,3.14],[20,3.32],[40,3.32]] as const) {
    for (const center of [-18,18]) for(const z of [-4,0,4]) expect(surface(x,center+z)).toBeCloseTo(height);
    for (const z of [32,37,42]) expect(surface(x,z)).toBeCloseTo(0);
  }
  for(const [x,y] of [[78,3.32],[88,2.1],[100,2.1],[110,1.05],[118,0],[138,0]] as const) {
    for(const z of [-18,-11]) expect(surface(x,z)).toBeCloseTo(y);
  }
  world.bvh.geometry.dispose();
});

describe.each(['smart','classic'])('airport under %s controls',layout=>{
  it.each(flights)('rolls %s from the comb and at speed, including off-centre braking',async marker=>{
    const {world,start}=await venue(id,layout==='classic');
    const up=marker.endsWith('_up');
    for (const offsetZ of [-3.4,0,3.4]) for(const runIn of [false,true]) for(const speed of [false,true]) {
      const d=start(marker,'career',{
        offsetZ,offsetX:runIn?0:up?15.5:-15.5,speed,initialMeter:speed?100:0,
      });
      const s=d.state, originalZ=s.position.z;
      let boosted=false, interrupted=false;
      while (d.elapsed<480 && (up?s.position.x<20.5:s.position.x>-.5)) {
        d.hold(1,key.push);
        interrupted ||= !s.grounded || !!s.rail || s.respawned || world.buried(s.position);
        boosted ||= s.boosted;
      }
      d.hold(160,key.brake);
      expect({boosted,interrupted,bails:d.bails,gaps:d.run.discovered.size}).toEqual({
        boosted:speed,interrupted:false,bails:0,gaps:0,
      });
      expect(s.grounded && s.speed===0).toBe(true);
      expect(s.position.z).toBeCloseTo(originalZ);
      expect(s.position.y).toBeCloseTo(up?3.32:0);
      const beyond=up?s.position.x-20:-s.position.x;
      expect(beyond).toBeGreaterThan(0);
      expect(beyond).toBeLessThan(20);
    }
    world.bvh.geometry.dispose();
  });

  it.each(Object.entries(airportLaps))('completes the %s circuit from the ordinary start',async(name,turns)=>{
    const {world}=await venue(id,layout==='classic');
    const lap=skate(world,id,turns,{layout,finish:true,maxTicks:5000});
    expect(lap.corner).toBe(turns.length);
    expect(lap.mounted).toBe('');
    expect(lap.state.position.distanceTo(world.spawn)).toBeLessThan(.35);
    expect(lap.state.grounded && lap.state.upright).toBe(true);
    expect(Math.cos(lap.state.yaw-world.yaw)).toBeGreaterThan(.95);
    expect([...lap.run.discovered]).toEqual(name==='wing'?['final-call']:[]);
    world.bvh.geometry.dispose();
  });

  it('rolls over both inlays or grinds them with a full exit lane',async()=>{
    const {world,start}=await venue(id,layout==='classic');
    for(const [keyName,rail,lock,ride,end,dir] of [
      ['concourse','rail_concourse',144,133,62,1],['street','rail_express',126,124,-27,-1],
    ] as const) {
      for(const grip of [false,true]) {
        const d=start(keyName);
        d.hold(lock,key.push|(grip?key.trick:0));
        expect(d.state.rail).toBe(grip?rail:'');
        if(grip) {
          d.balance(ride);
          expect(d.state.railComplete).toBe(rail);
          d.hold(112,key.push);
        } else d.hold(370-lock,key.push);
        expect((d.state.position.x-end)*dir).toBeGreaterThan(12);
        expect(d.state.grounded && d.state.speed>3).toBe(true);
        expect(d.bails).toBe(0);
      }
    }
    world.bvh.geometry.dispose();
  });

  it('distinguishes wing flight, short ollie, late drift and the unassisted roll',async()=>{
    const {world,start}=await venue(id,layout==='classic');
    for (const [marker,push,tap,extra,award] of [
      ['wing_flight',132,4,key.ollie,false],['apron',148,8,key.left,false],
      ['apron',276,0,0,false],['wing_flight',249,0,0,true],
    ] as const) {
      const d=start(marker);
      d.hold(push,key.push);
      d.hold(tap,key.push|extra);
      while (d.elapsed<320 && d.state.position.x<118.1) d.hold(1,key.push);
      expect(d.state.position.x).toBeGreaterThan(118);
      expect(d.state.grounded).toBe(true);
      d.hold(170,key.brake);
      expect(d.state.position.x).toBeLessThan(138);
      expect(d.state.speed).toBe(0);
      expect(d.bails).toBe(0);
      expect(d.run.discovered.has('final-call')).toBe(award);
    }
    world.bvh.geometry.dispose();
  });

  it('crosses the glass gallery overhead and stops in the shops',async()=>{
    const {world,start}=await venue(id,layout==='classic');
    const d=start('gallery','free');
    let highest=0;
    while (d.elapsed<580) {
      d.hold(1,key.push);
      highest=Math.max(highest,d.state.position.y);
    }
    expect(highest).toBeCloseTo(9.70);
    d.hold(200,key.brake);
    expect(d.state.position.x).toBeGreaterThan(42);
    expect(d.state.position.y).toBeCloseTo(3.32);
    expect(d.state.grounded && d.state.speed===0).toBe(true);
    expect(d.bails).toBe(0);
    world.bvh.geometry.dispose();
  });
});
