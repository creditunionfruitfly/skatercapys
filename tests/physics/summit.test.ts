import { DoubleSide, Mesh, Ray, Vector3 } from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { afterAll, describe, expect, it } from 'vitest';
import { action } from '../../src/input/actions.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';
import { scenery } from './clearance.ts';
import { skate, type Target } from './venue-pilot.ts';
import { venue } from './venue-replay.ts';

const id = 'sugarloaf';

// All three circuits start and finish at Main approach. Aim at the next
// landmark with the normal keys. No injected velocity, jumps or poses.
const shore: Target[] = [[-36,-8],[-38,-24],[-38,-36]];
const west: Target[] = [
  ...shore,[-31,-40],[8,-40],[26,-45],[50,-47],[65,-49],[68,-55],[68,-70],
  [68,-117],[65,-125],[57,-128],[49,-125],[46,-117],[46,-111],[43,-105],[38,-103],
  [25,-103],[10,-102],[-9,-104],[-16,-111],[-17,-126],[-10,-137],[1,-139],
  [16,-135],[21,-123],[20,-111],[10,-102],[-9,-104],[-20,-115],[-28,-126],
  [-33,-122],[-33,-60],[-36,-34],[-38,-26],[-38,-6,'tight'],[-39,-2,'slow'],[-34,0],
];
const east: Target[] = [
  ...shore,[-37,-47],[-32,-55],[-18,-55],[-5,-55],[3,-55],[10,-52],[23,-52],[48,-52],
  [64,-52],[67,-62],[67,-77],[64,-84],[55,-86],[25,-86],[14,-91.33],[-12,-91.32],
  [-19,-93.5],[-22,-99],[-22,-116],[-22,-124],[-14,-135],[2,-140],[14,-137],
  [20,-129],[23,-118],[21,-110],[12,-104],[2,-103],[-12,-106],[-18,-116],
  [-16,-129],[-9,-137],[3,-139],[14,-137],[20,-129],[23,-118],[31,-117],
  [57,-117],[65,-117],[72,-112],[77,-106],[77,-68],[77,-53],[77,-36],
  [71,-23],[64,-9],[51,-2],[38,-2],[36,8],[27,11],[10,11],[-13,11],[-31,11],
  [-38,6,'tight'],[-39,3,'slow'],[-34,0],
];
const inlet: Target[] = [
  ...shore,[-37,-47],[-34,-66],[-31,-70],[-22,-72],[-16,-72],[-10,-74],
  [-1,-79],[5,-80],[31,-80],[62,-80],[68,-73],[68,-58],[64,-48],[28,-44],
  [-4,-40],[-30,-40],[-38,-33],[-38,-8],[-38,-6,'tight'],[-39,-2,'slow'],[-34,0],
];

const routes = [
  {name:'station, switchback, summit ring and bowl descent',line:west,y:12,tracks:[]},
  {name:'two inversions, shoulder, high viaduct and causeway',line:east,y:15.081,tracks:['stone','sky']},
  {name:'inlet shortcut and bank return',line:inlet,y:6,tracks:[]},
];

describe.each(['smart','classic'])('%s harbor circuits',async layout=>{
  // Exercise the ordinary bypass with the low ribbon guards present as
  // well as in a default world. Dedicated track tests cover reverse rides.
  const active=collisionWorld(await loadLevel('public/assets/art/stages/sugarloaf/park.glb'),true);
  const art=scenery(active);
  const {world,start}=await venue(id,layout==='classic');
  const ordinary=scenery(world);
  afterAll(()=>{
    art.dispose();
    ordinary.dispose();
    world.bvh.geometry.dispose();
    active.bvh.geometry.dispose();
  });

  it.each(routes)('returns to Main approach via $name',({line,y,tracks})=>{
    const visited=new Set<string>();
    let hits: Map<string,string> | undefined;
    const options={layout,maxTicks:5400,finish:true};
    const result=skate(active,id,line,{
      ...options,play:{mode:'free',deck:'default',heats:[],speed:false},
      observe:s=>{
        const v=art.follow(s);
        hits=v.hits;
        return tick=>{
          if(s.loop)visited.add(s.loop.name);
          v.sample(tick);
        };
      },
    });
    expect(result.corner).toBe(line.length);
    expect(result.state.grounded && result.state.upright).toBe(true);
    expect(result.state.position.distanceTo(active.spawn)).toBeLessThan(.35);
    expect(result.peak).toBeCloseTo(y);
    expect([...visited]).toEqual(tracks);
    expect([...hits!.entries()]).toEqual([]);
    if(!tracks.length){
      const plain=skate(world,id,line,options);
      expect(plain.corner).toBe(line.length);
      expect(plain.peak).toBeCloseTo(y);
      expect(plain.state.position.distanceTo(world.spawn)).toBeLessThan(.35);
    }
  });

  it('takes the summit inlay on wheels or grinds it above the lower switchback',()=>{
    for(const grind of [false,true]){
      const d=start('summit','free'),view=ordinary.follow(d.state);
      for(let t=1;t<=464;t++){
        if(grind && t===301)d.hold(1,action.push|action.trick);
        else if(d.state.mode==='grind')d.balance(1);
        else d.hold(1,action.push);
        view.sample(t);
        if(t===301)expect(d.state.rail).toBe(grind?'rail_summit_transfer':'');
        if(t===442)expect(d.state.railComplete).toBe(grind?'rail_summit_transfer':'');
      }
      expect(d.state.position.x).toBeGreaterThan(63);
      expect(d.state.position.y).toBeCloseTo(15);
      expect(d.state.grounded && !d.state.rail).toBe(true);
      expect(d.bails).toBe(0);
      expect([...view.hits]).toEqual([]);
    }
  });

  it('brakes on both shoulders with ordinary and upgraded speed',()=>{
    for(const name of ['summit','switchback','descent']){
      for(const speed of [false,true])for(const offset of [-2.3,2.3]){
        const d=start(name,'career',{speed,initialMeter:speed?100:0,
          offsetX:name==='summit'?0:offset,offsetZ:name==='summit'?offset:0});
        const s=d.state,p=s.position;
        const underway=()=>name==='summit'?p.x<52:name==='switchback'?p.z>-105:p.z< -82;
        while(underway() && d.elapsed<420 && !d.bails)d.hold(1,action.push);
        expect(underway()).toBe(false);
        d.hold(180,action.brake);
        expect(d.bails).toBe(0);
        expect(s.speed).toBe(0);
        expect(s.grounded && !world.buried(p)).toBe(true);
        if(name==='switchback')expect(p.y).toBeGreaterThan(7);
        else expect(p.y).toBeCloseTo(name==='summit'?15:2);
      }
    }
  });

  it('recovers to the far ring after missing the moving roof without awarding the gap',()=>{
    const d=start('start','free');
    d.hold(35);
    d.hold(315,action.push);
    d.hold(22,action.push|action.ollie);
    d.hold(13);
    expect(d.state.splash).toBe(true);
    d.hold(115);
    expect(d.bails).toBe(1);
    expect(d.events.signature).toBeUndefined();
    expect(d.run.discovered.size).toBe(0);
    expect(d.state.mode).toBe('grounded');
    expect(d.state.position.distanceTo(world.scene.getObjectByName('spawn_lookout')!.position)).toBeLessThan(.01);
    d.hold(20,action.push);
    expect(d.state.position.x).toBeLessThan(9.7);
  });
});

it('stops a full speed approach at the visible summit granite from 48 bearings',async()=>{
  const {world}=await venue(id,false);
  function mesh(name:string){
    const node=world.scene.getObjectByName(name);
    if(!(node instanceof Mesh))throw new Error('Missing summit mesh '+name);
    return new MeshBVH(node.geometry.clone().applyMatrix4(node.matrixWorld));
  }
  const stone=mesh('col_peak'),art=mesh('architecture');
  for(let i=0;i<48;i++){
    const a=(i+.5)*Math.PI/24;
    const inward=new Vector3(-Math.cos(a),0,-Math.sin(a));
    const p=new Vector3(1,12,-121).addScaledVector(inward,-10.57);
    const ray=new Ray(p.clone().add(new Vector3(0,.65,0)),inward);
    const hit=stone.raycastFirst(ray,DoubleSide);
    expect(hit).toBeTruthy();
    expect(art.raycastFirst(ray,DoubleSide)?.distance).toBeCloseTo(hit!.distance,4);
    expect(world.sweep(p,inward.clone().multiplyScalar(14),.4,a+Math.PI,true)).toBeGreaterThan(0);
    expect(world.buried(p)).toBe(false);
    expect(stone.closestPointToPoint(p.clone().add(new Vector3(0,.53,0)))!.distance).toBeGreaterThan(.22);
  }
  world.bvh.geometry.dispose();
  art.geometry.dispose();
  stone.geometry.dispose();
});
