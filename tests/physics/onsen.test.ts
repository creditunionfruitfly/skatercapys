import { afterAll, describe, expect, it } from 'vitest';
import { button } from '../../src/input/layouts.ts';
import { scenery } from './clearance.ts';
import { finaleWords, golden, skate, type Target } from './venue-pilot.ts';
import { venue } from './venue-replay.ts';

const {push,brake,ollie,trick,spinRight,revert,left,right} = button;
type Input = [ticks:number,held:number|'balance'];
const climb:Target[] = [
  [-34,-21],[-36,-27,'tight'],[-39,-23,'tight'],[-38,-9,'collect'],[-38,16],
  [-35.36,22.36,'collect'],[-29,25],[-24,25],[-24,69],[-10,69],
];
const circuits:[string,number,number,Target[]][] = [
  ['spring and dry shore',818,0,[[-25,10],[-24,18],[-9,18],[-9,5],[-39,4],[-39,0]]],
  ['lower arcade',3005,7.6,[
    [-25,10],[-24,18],[-32,44],[49,44],[49,0],[49,-39],[-49,-39],[-49,0],[-39,0],
  ]],
  ['crown to Cedar',3763,26,[...climb,[-10,16],[10,16],[10,-72],[-49,-72],[-49,0],[-39,0]]],
  ['mist transfer',5103,26,[
    ...climb,[-10,-72],[-49,-72],[-49,-39],[-3,-39,'pop'],[49,-39],
    [49,44],[-49,44],[-49,0],[-39,0],
  ]],
];
const approach:[string,number,number][] = [
  ['lantern',409,14.3],['crown',324,26],['peel',344,13.5],
  ['cascade',472,0],['orchard',565,0],['switchback',609,6.75],
];

describe.each(['smart','classic'])('Golden Yuzu Onsen, %s',async layout=>{
  const classic=layout==='classic';
  const {world,start}=await venue('onsen',classic);
  const views=scenery(world);
  afterAll(()=>{
    views.dispose();
    world.bvh.geometry.dispose();
  });

  // Inputs are held for whole fixed steps. Observe real trajectory and chase
  // updates through takeoff, landing, balance corrections and the final bank.
  function replay(marker:string,inputs:Input[],speed=false) {
    const d=start(marker,'career',{speed});
    const view=views.follow(d.state);
    view.sample(0);
    for(const [ticks,held] of inputs) for(let i=0;i<ticks;i++){
      if(held==='balance') d.balance(1);
      else d.hold(1,held);
      view.sample(d.elapsed);
    }
    expect([...view.hits],marker).toEqual([]);
    expect(d.bails).toBe(0);
    expect(d.state.grounded).toBe(true);
    return d;
  }

  it('holds all starts still and keeps all three chase eyes clear',()=>{
    for(const node of world.spawns){
      const ride=replay(node.name.slice('spawn_'.length),[[90,0]]);
      expect(ride.state.position.distanceTo(node.position),node.name).toBeLessThan(.03);
    }
  });

  const gaps:[string,string,number,Input[]][] = [
    ['start','cloud-900',4965,[
      [267,push],[75,spinRight],[15,0],[1,classic?revert:ollie],[3,0],
      [1,push],[1,brake],[5,0],[1,ollie],[56,0],
    ]],
    ['springs','hot-stones',1968,[
      [184,push],[4,0],[1,push],[1,brake],[118,'balance'],[2,0],
      [1,push],[1,brake],[133,'balance'],
    ]],
    ['transfer','steam-bath',2200,[[155,push],[1,push|ollie],[159,push]]],
    ['street','citrus-peel',1256,[[116,push],[1,push|trick],[191,'balance']]],
    ['sage','sage-path',600,[[152,push],[24,push|ollie],[100,push]]],
    ['basalt','cloud-nine',1858,[[148,push],[1,push|trick],[189,'balance']]],
  ];
  it.each(gaps)('banks the %s approach to %s',(marker,id,points,inputs)=>{
    const ride=replay(marker,inputs);
    expect([...ride.run.discovered]).toEqual([id]);
    expect(ride.run.score.points).toBe(points);
    if(marker==='start') expect(ride.events.signature).toBe(410);
    if(marker==='springs') expect(ride.events.task).toBe(366);
  });

  it.each(circuits)('rides %s from Main in %i ticks',(name,ticks,height,targets)=>{
    const transfer=name==='mist transfer';
    let landing=0;
    let view:ReturnType<typeof views.follow>;
    const route:Target[]=[...targets,[-34,0]];
    const lap=skate(world,'onsen',route,{
      layout,finish:true,maxTicks:6000,slowReturnFrom:height===0?2:targets.length-3,
      record:keys=>{
        if(!transfer && keys.some(k=>!k.startsWith('Arrow'))) throw new Error('Expected only arrows');
      },
      observe:s=>{
        view=views.follow(s);
        return tick=>{
          view.sample(tick);
          if(s.landed && Math.abs(s.position.z+39)<3 && s.position.x>3 && s.position.x<7) landing=tick;
        };
      },
    });
    expect([...view!.hits]).toEqual([]);
    expect(lap.corner).toBe(route.length);
    expect(lap.tick).toBe(ticks);
    expect(lap.peak).toBeGreaterThanOrEqual(height);
    expect(lap.mounted).toBe('');
    expect(lap.state.grounded && lap.state.upright).toBe(true);
    expect(lap.state.position.distanceTo(world.spawn)).toBeLessThan(.35);
    if(transfer) expect(landing).toBe(2770);
  });

  it.each([['drop_west',211],['drop_east',207]] as const)(
    'coasts off %s through the exit saddle',(marker,ticks)=>{
      const d=replay(marker,[[44,push],[1,push|trick],[ticks,'balance'],[118,0]]);
      expect(d.run.score.points).toBeGreaterThan(0);
      expect(d.state.position.y).toBeCloseTo(0);
      expect(d.state.position.x*(marker==='drop_west'?1:-1)).toBeGreaterThan(10);
    },
  );

  describe.each([false,true])('airport reward %s',speed=>{
    it('accepts a held grind on both approaches and keeps the vent task accessible on push alone',()=>{
      const street=replay('street',[[118,push|trick],[173,'balance']],speed);
      expect([...street.run.discovered]).toEqual(['citrus-peel']);
      const ledge=replay('basalt',[[153,push|trick],[173,'balance']],speed);
      expect([...ledge.run.discovered]).toEqual(['cloud-nine']);
      const vents=replay('springs',[[444,push]],speed);
      expect(vents.events.task).toBe(366);
      expect(vents.run.discovered.size).toBe(0);
    });

    it.each(approach)('leaves %s on wheels',(marker,ticks,height)=>{
      const d=replay(marker,[[ticks,push]],speed);
      expect(d.state.position.y).toBeCloseTo(height);
      expect(d.state.speed).toBeGreaterThan(5);
    });

    it.each([left,right])('recovers an early %i turn on the orchard shoulder',turn=>{
      const ride=replay('orchard',[
        [236,push],[10,push|turn],[13,push|ollie],[60,push],[8,push|(turn===left?right:left)],
      ],speed);
      expect(ride.state.position.y).toBeCloseTo(0);
      expect((ride.state.position.z-44)*(turn===left?-1:1)).toBeGreaterThan(4);
      expect(ride.run.score.points).toBe(0);
    });

    it('keeps the letter run and golden fruit visible from Main',()=>{
      for(const letters of [false,true]){
        let view:ReturnType<typeof views.follow>;
        const route=(letters?finaleWords:golden).onsen!;
        const ride=skate(world,'onsen',route,{
          layout,maxTicks:2800,play:{mode:'career',deck:'default',heats:[],speed},
          observe:s=>(view=views.follow(s)).sample,
        });
        expect([...view!.hits]).toEqual([]);
        expect(ride.corner).toBe(route.length);
        if(letters) expect(ride.progress.pickups.size).toBeGreaterThanOrEqual(8);
        else expect(ride.progress.pickups.has('yuzu_golden')).toBe(true);
      }
    });
  });
});
