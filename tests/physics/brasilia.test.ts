import { afterAll, describe, expect, it } from 'vitest';
import { action } from '../../src/input/actions.ts';
import { venue } from './venue-replay.ts';
import { skate, type Target } from './venue-pilot.ts';
import { scenery } from './clearance.ts';

const id='brasilia';
const {push,brake,ollie,left,right,trick}=action;
const balance=-1;
type Steps = [number,number][];

// Real controller inputs drive each circuit from Main approach. Tight
// corners use the normal brake, collect targets the centre of a curve.
const upper: Target[] = [
  [-32.5,-14],[-29.8,-19.8],[-22,-22.5],[-19.5,-31],[-19.5,-49,'collect'],[-15,-57],[-8,-61],
  [9,-61],[16,-57],[19.5,-48],[19.5,-32],[22,-24],[28,-21],[32.5,-15],
  [32.5,9],[34,16],[28,20.6],[-27,20.6],[-36,20.5],[-40,14],[-40,5,'tight'],
  [-39,1.2,'slow'],[-34,0],
];
const tower: Target[] = [
  [-32.5,-14],[-29.8,-19.8],[-21,-22.5],[-18,-28],[-24,-31],[-42,-31],[-51,-35],
  [-54,-43],[-54,-90],[-51,-99],[-43,-104],[40,-104],[62,-101],[70,-96],
  [70,10],[67,19,'tight'],[61,20.5],[42,21],[34,20.6],[-27,20.6],[-36,20.5],
  [-40,14],[-40,5,'tight'],[-39,1.2,'slow'],[-34,0],
];
const dry: Target[] = [
  [-34,3],[-40,3],[-40,-21],[-40,-31],[-36,-37],[-19,-37],[-11,-46],
  [-9,-63],[-3,-69],[0,-73],[0,-95],[7,-101],[12,-97],[12,-72],
  [12,-45],[13,-45],[22,-37],[36,-37],[40,-30],[40,27],[36,33],
  [18,33],[-25,33],[-36,30],[-40,25],[-40,5,'tight'],[-39,1.2,'slow'],[-34,0],
];
const stamp: Target[] = [
  [-34,3],[-39,3],[-40,-11],[-41,-21],[-46,-22],[-50,-18],[-50,16],
  [-46,24],[-33,24],[34,24],[45,24],[50,18],[50,-15],[47,-21],
  [50,-29],[46,-34],[40,-32],[40,-15],[40,8],[40,27],[36,33],
  [18,33],[-25,33],[-36,30],[-40,25],[-40,5,'tight'],[-39,1.2,'slow'],[-34,0],
];
const recovery: Target[] = [
  [-31,-95],[-37,-95],[-37,-99,'tight'],[-31,-99],[-24,-98],
  [-22.5,-91],[-22.5,-81],[-22.5,-56],[-22.5,-47],
];

for(const classic of [false,true]){
  const {world,start}=await venue(id,classic);
  const layout=classic?'classic':'smart';
  const art=scenery(world);
  afterAll(()=>{art.dispose();world.bvh.geometry.dispose();});

  // The balance command reads the same drift shown on the HUD. The driver
  // uses Smart W or Classic L for trick, depending on the selected layout.
  function replay(name:string,steps:Steps,offsetX=0){
    const d=start(name,'free',{offsetX});
    const s=d.state, view=art.follow(s);
    const banked=new Map<string,number>();
    let crossings=0,first=0,peak=0,blocked=false;
    view.sample(0);
    for(const [ticks,held] of steps)for(let j=0;j<ticks;j++){
      if(held===balance)d.balance(1);
      else d.hold(1,held);
      view.sample(d.elapsed);
      if(s.landed)crossings++;
      if(s.rail)first ||= d.elapsed;
      for(const event of d.run.banked??[])banked.set(event.id,d.elapsed);
      if(name==='lift' && held===push && s.speed===0 && s.position.z< -78 && s.position.z> -78.5)blocked=true;
      peak=Math.max(peak,s.position.y);
    }
    expect([...view.hits],name).toEqual([]);
    expect(d.bails).toBe(0);
    return {d,s,banked,crossings,first,peak,blocked};
  }

  describe('Brasília · '+layout,()=>{
    it.each([
      {route:'reflecting oval',path:upper,ticks:1728,peak:8.8},
      {route:'towers and high return',path:tower,ticks:3648,peak:14},
      {route:'dry plaza and lower hall',path:dry,ticks:3127,peak:0},
      {route:'paper bridge',path:stamp,ticks:2608,peak:8.15},
    ])('rolls the $route back to the same heading without leaving the ground',({path,ticks,peak})=>{
      const contacts: string[]=[];
      const lap=skate(world,id,path,{layout,finish:true,maxTicks:4000,observe:s=>{
        const view=art.follow(s);
        return t=>{
          view.sample(t);
          if(!s.grounded || s.rail || view.hits.size)contacts.push(t+' '+s.mode+' '+[...view.hits]);
        };
      }});
      expect(contacts.slice(0,3)).toEqual([]);
      expect(lap.corner).toBe(path.length);
      expect(lap.tick).toBe(ticks);
      expect(lap.peak).toBeCloseTo(peak);
      expect(lap.mounted).toBe('');
      expect(lap.state.position.distanceTo(world.spawn)).toBeLessThan(.35);
      expect(Math.cos(lap.state.yaw-world.yaw)).toBeGreaterThan(.96);
    });

    it('keeps each authored start supported while waiting for the lift',()=>{
      for(const marker of world.spawns){
        const {s}=replay(marker.name.slice(6),[[125,0]]);
        expect(s.grounded && !s.upright).toBe(true);
        expect(s.position.distanceTo(marker.position)).toBeLessThan(.01);
      }
    });

    it.each([
      {name:'start',gap:'saucer-drop-in',bank:378,steps:[
        [371,push],[1,push|(classic?action.revert:ollie)],[23,push],
      ]},
      {name:'manual',gap:'white-arc',bank:555,steps:[
        [134,push],[1,0],[1,push],[1,brake],[156,balance],[1,trick],[280,balance],
      ]},
      {name:'transfer',gap:'reflection',bank:178,steps:[[106,push],[22,push|ollie],[92,push]]},
      {name:'street',gap:'plaza-shift',bank:256,steps:[[117,push],[1,push|trick],[183,balance]]},
      {name:'boxes',gap:'twin-towers',bank:213,steps:[[145,push],[22,push|ollie],[84,push]]},
      {name:'pools',gap:'rubber-stamp',bank:691,steps:[
        [137,push],[1,push|trick],
        [88,balance],[1,ollie],[29,0],[1,trick],
        [100,balance],[1,ollie],[29,0],[1,trick],
        [113,balance],[1,ollie],[29,0],[1,trick],[159,balance],
      ]},
    ] satisfies {name:string;gap:string;bank:number;steps:Steps}[])('banks $gap from $name',({name,gap,bank,steps})=>{
      const {d,s,banked,first}=replay(name,steps);
      expect(banked.get('gap:'+gap)).toBe(bank);
      expect([...d.run.discovered]).toEqual([gap]);
      expect(s.grounded).toBe(true);
      if(name==='start')expect(d.events.signature).toBe(bank);
      if(name==='manual')expect([first,d.events.task]).toEqual([294,bank]);
      if(name==='street')expect(first).toBe(118);
      if(name==='pools'){
        expect([first,d.events.gag]).toEqual([138,bank]);
        expect(world.scene.getObjectByName('reveal_clerk')!.visible).toBe(true);
      }
    });

    it.each([
      ['vista',295,135,18.22,5.6,-22.5],
      ['podium',301,140,-18.19,5.6,-27],
      ['arc',237,90,40.50,8.44,-31],
      ['hall',345,100,0,0,-103.20],
    ] as const)('brakes on the %s approach', (name,rolling,stop,x,y,z)=>{
      const {s}=replay(name,[[rolling,push],[stop,brake]]);
      expect(s.position.x).toBeCloseTo(x,1);
      expect(s.position.y).toBeCloseTo(y,1);
      expect(s.position.z).toBeCloseTo(z,1);
      expect(s.grounded && s.speed===0).toBe(true);
    });

    it.each(['west','east'])('climbs %s off centre at both speeds, or turns early to the lower floor',name=>{
      for(const speed of [false,true])for(const offsetX of [-2.5,0,2.5]){
        const d=start(name,'career',{offsetX,speed,initialMeter:speed?100:0});
        const view=art.follow(d.state);
        let interrupted=false;
        for(let i=1;i<=216;i++){
          d.hold(1,push);
          interrupted ||= !d.state.grounded || world.buried(d.state.position);
          view.sample(i);
        }
        expect(interrupted).toBe(false);
        expect(d.state.position.y).toBeGreaterThan(3.5);
        expect(d.bails).toBe(0);
        expect([...view.hits]).toEqual([]);
      }
      const turn=name==='west'?right:left;
      for(const [delay,steer,stop] of [[103,23,171],[127,16,155],[164,23,171]] as const){
        const {s,crossings}=replay(name,[[delay,push],[steer,push|turn],[42,push],[stop,brake]]);
        expect(crossings).toBe(1);
        expect(s.grounded && s.speed===0).toBe(true);
        expect(s.position.y).toBeCloseTo(0);
      }
    });

    it('boards the lift, leaves at the high stop and clears both tower transfers',()=>{
      const rise:Steps=[[220,push],[259,brake]];
      const top=replay('lift',[...rise,[170,push],[71,brake]]);
      expect(top.s.position.y).toBeCloseTo(14);
      expect(top.s.position.z).toBeCloseTo(-101.71,1);
      for(const [start,approach] of [
        ['tower',[[143,push],[22,push|ollie],[102,push]]],
        ['lift',[...rise,[130,push],[115,brake],[30,right],[200,push],[22,push|ollie],[105,push]]],
      ] satisfies [string,Steps][]){
        const {s,crossings}=replay(start,approach);
        expect(crossings).toBe(1);
        expect(s.grounded).toBe(true);
        expect(s.position.y).toBeCloseTo(14);
        expect(s.position.x*(start==='lift'?1:-1)).toBeGreaterThan(33);
      }
    });

    it('stops at a late lift, clears the underside and continues on dry ground',()=>{
      for(const offset of [-2.3,0,2.3]){
        const {s,blocked}=replay('lift',[[70,0],[419,push]],offset);
        expect(blocked).toBe(true);
        expect(s.position.y).toBeCloseTo(0);
        expect(s.grounded && s.speed>0).toBe(true);
      }
    });

    it('reaches the lower veranda on a miss and takes the bank back to Stamp hall',()=>{
      const marker=world.scene.getObjectByName('spawn_tower')!;
      const contacts:string[]=[];
      const d=skate({...world,spawn:marker.position.clone(),yaw:marker.userData.yaw},id,recovery,{
        layout,finish:true,maxTicks:820,observe:s=>{
          const view=art.follow(s);
          return t=>{
            view.sample(t);
            if(view.hits.size)contacts.push(...view.hits.keys());
          };
        },
      });
      expect(contacts.slice(0,3)).toEqual([]);
      expect(d.corner).toBe(recovery.length);
      expect(d.landed).toBe(1);
      expect(d.state.grounded).toBe(true);
      expect(d.state.position.y).toBeCloseTo(0);
      expect(d.state.position.z).toBeCloseTo(-47,0);
    });
  });
}
