import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';
import { action } from '../../src/input/actions.ts';
import { skate, type Target } from './venue-pilot.ts';
import { venue } from './venue-replay.ts';

const street:Target[] = [[-39,-19.5],[-39,0,'tight'],[-34,0]];
const bypass:Target[] = [[27.6,8],[31.8,0],[32,-19.5,'tight'],...street];
const laps:[string,string,number,Target[]][] = [
  ['floor relay','start',0,[[-34,13],[-34,46,'tight'],[-23,46],[-9,46],[11,46],[34,46,'tight'],
    [33,28],[33,8],[33,-19.5,'tight'],...street]],
  ['atrium shortcut','start',0,[[-34,18],[-34,26,'tight'],[-10,26,'tight'],[-10,46,'tight'],
    [-34,46,'tight'],[-34,14],[-34,0]]],
  ['soccer roofs to cafeteria','start',4.1,[[5,0],[11,0,'tight'],[11,23],[11,48],[11,54,'tight'],
    [30,54,'tight'],[30,34],[28,25],...bypass]],
  ['up the gym bank','locker',3.6,[[-21,51],[-21,54,'collect'],[0,54],[30,54,'tight'],[30,32],...bypass]],
  ['back across the bridge','gallery',4.1,[[4,54],[11,54,'tight'],[11,41],[11,24],[11,6],
    [11,0,'tight'],[30,0],[32,-19.5,'tight'],...street]],
  ['cafeteria to gym','cafeteria',3.6,[[30,50],[30,54,'tight'],[0,54],[-17,54],[-21,54,'tight'],[-21,36],[-21,33]]],
];

describe.each(['smart','classic'])('Colégio Ipê • %s',layout=>{
  it.each(laps)('rides the %s without a reset',async(_,marker,top,targets)=>{
    const {world}=await venue('sao-paulo',layout==='classic');
    const n=world.scene.getObjectByName('spawn_'+marker)!;
    const run=skate({...world,spawn:n.position,yaw:n.userData.yaw},'sao-paulo',targets,{
      layout,maxTicks:3400,finish:true,play:{mode:'free',deck:'default',speed:false,heats:[]},
    });
    expect(run.corner).toBe(targets.length);
    expect(run.peak).toBeCloseTo(top,2);
    if(marker!=='cafeteria')expect(run.state.position.distanceTo(world.spawn)).toBeLessThan(.35);
  });

  it('replays full push on all three bank starts in mm and mm/s',async()=>{
    const {start}=await venue('sao-paulo',layout==='classic');
    const golden:Record<string,number[][]>={
      locker:[[220,-21000,3503,50355,7899]],
      cafeteria:[[220,30000,3254,48696,7899]],
      skywalk:[[105,11000,2399,4923,4500],[165,11000,4100,11023,7640],
        [300,11000,4100,28787,7991],[450,11000,3639,49373,8541]],
    };
    for(const [marker,frames] of Object.entries(golden)){
      const d=start(marker,'free');
      for(const [t,...expected] of frames){
        d.hold(t!-d.elapsed,action.push);
        expect([...d.state.position.toArray(),d.state.speed].map(x=>Math.round(x*1000))).toEqual(expected);
        expect(d.bails).toBe(0);
      }
    }
  });

  it('lands the library rail while the teacher yields even with reduced motion',async()=>{
    const {world,start}=await venue('sao-paulo',layout==='classic');
    const d=start('books','free');
    d.hold(101,action.push);
    d.hold(1,action.push|action.trick);
    d.balance(60);
    d.interactions!.present(new PerspectiveCamera(),true);
    expect(d.state.rail).toBe('rail_library_track');
    expect(world.scene.getObjectByName('staff_1')!.position.z).toBeCloseTo(49.55);
    expect(world.scene.getObjectByName('staff_1_leg1')!.rotation.z).toBeCloseTo(0);
    d.balance(240);
    expect(d.state.mode).toBe('grounded');
    expect(d.bails).toBe(0);
  });
});

it('staff clear their own storey, walk back and reset on retry',async()=>{
  const {world,start}=await venue('sao-paulo',false);
  const camera=new PerspectiveCamera();
  const d=start('relay','free');
  const at=(id:number)=>world.scene.getObjectByName('staff_'+id)!.position.z;
  for(const [tick,id,z] of [[140,0,49.25],[300,1,49.55],[488,2,49.15],[600,1,45.7]] as const){
    d.hold(tick-d.elapsed,action.push);
    d.interactions!.present(camera,false);
    expect(at(id)).toBeCloseTo(z);
    expect(at(3)).toBe(54);
  }
  expect(d.bails).toBe(0);
  const upper=start('gallery','free');
  expect(at(2)).toBe(46);
  upper.hold(260,action.push);
  upper.interactions!.present(camera,false);
  expect(at(3)).toBeCloseTo(55.98);
  expect(at(1)).toBeCloseTo(45.7);
  upper.hold(210,action.push);
  upper.interactions!.present(camera,false);
  expect(at(3)).toBe(54);
});
