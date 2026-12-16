import { afterAll, describe, expect, it } from 'vitest';
import { button } from '../../src/input/layouts.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { scenery } from './clearance.ts';
import { golden, skate, type Target } from './venue-pilot.ts';
import { venue } from './venue-replay.ts';

const {push,brake,ollie,trick,flip} = button;
type Input = [ticks:number,held:number|'balance'];
const flights:[string,string,number,Input[]][] = [
  ['start','piranha-pit',1000,[[350,push]]],
  ['lilies','field-notes',500,[[450,push]]],
  ['transfer','vine-swing',2200,[[155,push],[1,push|ollie],[140,push]]],
  ['street','tree-line',1256,[[116,push],[1,push|trick],[150,'balance']]],
  ['amber','amber-glow',600,[[158,push],[24,push|ollie],[90,push]]],
  ['mist','river-mist',1770,[[146,push],[1,0],[1,push],[1,brake],[160,'balance'],[1,ollie],[72,0]]],
];

const west:Target[] = [[-34,22],[-34,55]];
const east:Target[] = [[34,54],[34,27,'tight'],[-39,28],[-39,0]];
const home:Target[] = [[-34,30,'tight'],[-38,28],[-39,0]];
const crown:Target[] = [
  [-34,-22.5,'collect'],[-22,-22.5,'collect'],
  ...Array.from({length:12},(_,i):Target=>{
    const theta = (i+1)*Math.PI/6;
    return [-22+8.5*Math.sin(theta),-14-8.5*Math.cos(theta),'collect'];
  }),
  [-12,-22.6],[17,-22.5],[32,-22.5],[52,-21],
];
const routes:[string,number,Target[]][] = [
  ['hollow log',0,[[-32,-14],[-21,-14],[-20,-7],[-39,-7],[-39,0]]],
  ['under the roots',0,[[-35,28],[-20,28],[-20,72],[20,72],[20,28,'tight'],[-39,28],[-39,0]]],
  ['tree crossing',4.8,[...west,[-34,60],[34,60],...east]],
  ['clear bypass',4.8,[...west,[-34,70],[34,70],...east]],
  ['sprint lane',4.8,[...west,[-34,97.5],[34,97.5],...east]],
  ['field lab to the east bank',9.7,[...crown,[52,70],[34,70],...east]],
  ['field lab to the west bank',9.7,[...crown,[52,97.5],[-34,97.5],...home]],
];

// Aim through the gate before steering toward the offset runout.
// Both lines are accessible together from the normal start on the river.
const double:Target[] = [
  ...west,[-34,87],[-14,87,'collect'],[2,87],[34,90],
  [34,109],[14,109,'collect'],[-2,109],[-34,103.67],...home,
];
const reverse:Target[] = [
  ...west,[-34,70],[34,70],[34,90],[14,90,'collect'],[-2,90],[-34,87],
  [-34,103.67],[-16,103.67,'collect'],[-.75,103.67],[34,109],...east,
];

describe.each(['smart','classic'])('Amazon canopy, %s',async layout=>{
  const {world,start} = await venue('amazon',layout==='classic');
  const active = collisionWorld(world.scene,true);
  const views = scenery(active);
  afterAll(()=>{
    views.dispose();
    active.bvh.geometry.dispose();
    world.bvh.geometry.dispose();
  });

  function replay(marker:string,inputs:Input[],bails=0) {
    const d = start(marker);
    const view = views.follow(d.state);
    view.sample(0);
    for(const [ticks,held] of inputs) {
      for(let i=0;i<ticks;i++){
        if(held==='balance') d.balance(1);
        else d.hold(1,held);
        view.sample(d.elapsed);
      }
    }
    expect([...view.hits]).toEqual([]);
    expect(d.bails).toBe(bails);
    expect(d.state.grounded).toBe(true);
    return d;
  }

  it.each(flights)('banks the %s approach to %s with all three cameras clear',(marker,gap,points,inputs)=>{
    const d = replay(marker,inputs);
    expect([...d.run.discovered]).toEqual([gap]);
    expect(d.run.score.points).toBe(points);
    if(marker==='start') expect(d.events.signature).toBe(349);
    if(marker==='lilies') {
      expect(d.events.task).toBe(246);
      expect(d.events.gag).toBe(402);
    }
  });

  it('holds ollie into the boost and banks the airborne flip on the far shore',()=>{
    const key = layout==='classic'?flip:trick;
    const d = replay('start',[[220,push],[40,push|ollie],[9,push],[1,push|key],[79,push]]);
    expect(d.events.signature).toBe(349);
    expect(d.run.banked?.map(link=>link.id)).toEqual(['impossible','gap:piranha-pit']);
    expect(d.run.score.points).toBe(2500);
  });

  it('banks a neutral Kickflip with Piranha Pit from a fresh start',()=>{
    const key = layout==='classic'?flip:trick;
    const d = replay('start',[[220,push],[40,push|ollie],[20,0],[4,key],[65,0]]);
    expect(d.events.signature).toBe(349);
    expect(d.run.banked?.map(link=>link.id)).toEqual(['kickflip','gap:piranha-pit']);
    expect(d.run.score.points).toBe(2200);
  });

  it('recovers from an early pop into the water without points',()=>{
    const d = replay('start',[[241,push|ollie],[165,push]],1);
    expect(d.events.nibble).toBe(295);
    expect(d.run.score.points).toBe(0);
    expect(d.run.discovered.size).toBe(0);
  });

  it('crosses the extended ridge on wheels and stops before turning for the greenhouse',()=>{
    const d = replay('crown',[[530,push],[130,brake]]);
    expect(d.state.position.x).toBeCloseTo(51.9,1);
    expect(d.state.position.y).toBeCloseTo(8.4);
    expect(d.state.speed).toBe(0);
  });

  it('clears the swing vine past the trunk and lands on the middle deck',()=>{
    const d = replay('vine',[[23,push],[1,push|trick],[370,'balance'],[27,0]]);
    expect(d.state.position.y).toBeCloseTo(4.4);
    expect(d.run.score.points).toBeGreaterThan(0);
  });

  it('retrieves the golden fruit along the bank with the airport speed reward',()=>{
    let view:ReturnType<typeof views.follow>;
    const ride = skate(active,'amazon',golden.amazon!,{layout,
      play:{mode:'career',deck:'default',speed:true,heats:[]},
      observe:s=>(view=views.follow(s)).sample,
    });
    expect(ride.progress.pickups.has('yuzu_golden')).toBe(true);
    expect([...view!.hits]).toEqual([]);
  });

  function finish(lap:ReturnType<typeof skate>,targets:Target[]) {
    expect(lap.corner).toBe(targets.length);
    expect(lap.state.grounded && lap.state.upright).toBe(true);
    expect(lap.state.position.distanceTo(active.spawn)).toBeLessThan(.35);
    expect(Math.cos(lap.state.yaw-active.yaw)).toBeGreaterThan(.93);
    expect(lap.state.speed).toBeGreaterThan(3);
  }

  it.each(routes)('returns through %s without a shortcut, reset or blocked view',(name,peak,turns)=>{
    const targets:Target[] = [...turns,[-34,0]];
    let view:ReturnType<typeof views.follow>;
    const lap = skate(active,'amazon',targets,{layout,finish:true,maxTicks:4100,
      observe:s=>(view=views.follow(s)).sample,
    });
    finish(lap,targets);
    expect(lap.peak,name).toBeCloseTo(peak,1);
    expect(lap.mounted).toBe('');
    expect([...view!.hits]).toEqual([]);
  });

  it.each([false,true])('links the loop to the helix and returns to the river, reverse %s',back=>{
    const targets:Target[] = [...(back?reverse:double),[-34,0]];
    const entries:[string,boolean,number][] = [];
    const lap = skate(active,'amazon',targets,{layout,finish:true,maxTicks:4100,observe:s=>tick=>{
      if(s.loop && entries.at(-1)?.[0]!==s.loop.name)entries.push([s.loop.name,s.loop.reverse,tick]);
    }});
    finish(lap,targets);
    expect(entries).toEqual([['pollinator',back,back?1407:908],['fern',back,back?1959:1489]]);
    expect(lap.tick).toBe(back?3701:2955);
  });
});
