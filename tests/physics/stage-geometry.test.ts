import { BoxGeometry, Group, Mesh, Object3D, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { createRide } from '../../src/physics/ride.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { action } from '../../src/input/actions.ts';

function fixture() {
  const scene = new Group();
  function add(name:string, x:number, y:number, z:number, data:Record<string,unknown> = {}, shape?:BoxGeometry) {
    const node = shape ? new Mesh(shape) : new Object3D();
    node.name = name;
    node.userData = { material:'concrete', ...data };
    node.position.set(x,y,z);
    scene.add(node);
  }
  add('col_floor',0,-.1,0,{},new BoxGeometry(80,.2,60));
  add('spawn_start',-10,0,0,{yaw:0});
  return { add, world:()=>collisionWorld(scene) };
}

it('passes below a skybridge, lands on top and rejects solid interiors', () => {
  const { add, world } = fixture();
  add('col_bridge',0,2.8,0,{},new BoxGeometry(7,.4,6));
  add('col_roof',0,6.8,0,{},new BoxGeometry(8,.4,6));
  const level = world();
  const { state:s, step } = createRide(level);
  for (let i=0;i<190;i++) {
    step({held:action.push,pressed:0,released:0});
    expect(s.position.y).toBeCloseTo(0);
    expect(s.respawned).toBe(false);
  }
  expect(s.position.x).toBeGreaterThan(3.5);
  for (const y of [3,7]) {
    expect(level.ground(new Vector3(0,y+.01,0),0).height).toBeCloseTo(y);
    expect(level.buried(new Vector3(0,y-.3,0))).toBe(true);
  }
});

it('moves the gondola and a grounded skater together, then releases a jump', () => {
  const { add, world } = fixture();
  add('moving_gondola',0,3,0,{size:[4,.25,2],travel:[0,0,5],period:480});
  const level = world();
  const { state:s, step } = createRide(level);
  s.position.set(0,3,0);
  for (let i=0;i<120;i++) step({held:action.ollie,pressed:0,released:0});
  expect(s.position.toArray()).toEqual([0,3,5]);
  step({held:0,pressed:0,released:action.ollie});
  const z = s.position.z;
  for (let i=0;i<30;i++) step({held:0,pressed:0,released:0});
  expect(s.mode).toBe('air');
  expect(s.position.z).toBe(z);
  expect(level.platforms[0]!.center.z).toBeLessThan(z);
});

it('keeps the gate solid while locked and uses the career speed bonus once', () => {
  const { add, world } = fixture();
  add('gate_spine',-4,1,0,{size:[.8,3,7]});
  const level = world();
  const { state:s, step } = createRide(level);
  s.speedBonus = 1;
  const push = {held:1,pressed:0,released:0};
  for (let i=0;i<152;i++) step(push);
  expect(s.position.x).toBeLessThan(-4);
  level.gates[0]!.closed = false;
  let peak = 0;
  for (let i=0;i<200;i++) { step(push); peak=Math.max(peak,s.speed); }
  expect(s.position.x).toBeGreaterThan(0);
  expect(peak).toBeGreaterThan(8.9);
  expect(peak).toBeLessThanOrEqual(9);
});

it.each([0,Math.PI])('follows a complete carousel from the middle of a segment heading %f', yaw => {
  const { add, world } = fixture();
  add('rail_carousel',0,0,0,{points:[-2,.35,0,2,.35,0,2,.35,3,-2,.35,3,-2,.35,0]});
  const {state:s,step} = createRide(world());
  s.position.set(0,0,0);
  s.speed = 8;
  s.yaw = yaw;
  step({held:32,pressed:32,released:0});
  for (let i=0;i<150 && !s.railComplete;i++) {
    step({held:0,pressed:0,released:0});
    expect(s.mode).toBe('grind');
    if(s.railDistance < 14) expect(s.railComplete).toBe('');
  }
  expect(s.railComplete).toBe('rail_carousel');
  expect(s.position.length()).toBeLessThan(.4);
  expect(s.railDistance).toBeGreaterThanOrEqual(14);
  step({held:0,pressed:0,released:0});
  expect(s.railComplete).toBe('');
});

it('rejects collapsed closed-loop rails before the first physics step', () => {
  const { add, world } = fixture();
  add('rail_invalid',0,0,0,{points:[1,1,1,1,1,1]});
  expect(()=>createRide(world())).toThrow('Degenerate rail segment rail_invalid');
});

it.each([action.trick,action.grind])('catches a marked floor rail in both directions on held input %i',grip=>{
  const {add,world}=fixture();
  add('rail_route',0,0,0,{points:[-2,.4,0,2,.4,0]});
  add('rail_next',0,0,0,{points:[4,.4,0,8,.4,0]});
  const level=world();
  for(const direction of [1,-1]){
    const {state:s,step}=createRide(level,false,{heldGrinds:['rail_route','rail_next']});
    s.position.x=direction===1?-10:16;
    s.yaw=direction===1?0:Math.PI;
    const input=action.push|grip;
    let mount='', releases=0;
    for(let t=0;t<235;t++){
      step({held:input,pressed:t===0?input:0,released:0});
      mount ||= s.rail;
      if(s.railComplete) releases++;
      if(s.rail) expect(s.rail).toBe(mount);
    }
    expect(mount).toBe(direction===1?'rail_route':'rail_next');
    expect(releases).toBe(1);
    expect(s.mode).toBe('grounded');
  }
  level.bvh.geometry.dispose();
});

it('reserves held grip for a marked, aligned rolling approach and protects manuals',()=>{
  const {add,world}=fixture();
  add('rail_cross',0,0,0,{points:[-4,.4,-5,-4,.4,5]});
  add('rail_ordinary',0,0,0,{points:[-2,.4,0,2,.4,0]});
  const level=world();
  for(const earlyRelease of [true,false]) {
    const {state:s,step}=createRide(level,false,{heldGrinds:earlyRelease?['rail_cross','rail_ordinary']:['rail_cross']});
    const input=action.push|action.trick;
    for(let t=0;t<190;t++){
      step({held:earlyRelease&&t>30?action.push:input,pressed:t===0?input:0,
        released:earlyRelease&&t===31?action.trick:0});
      expect(s.mode).toBe('grounded');
    }
    expect(s.position.x).toBeGreaterThan(0);
  }
  const {state,step}=createRide(level,false,{heldGrinds:['rail_ordinary']});
  state.position.x=-2.8;
  state.speed=5;
  step({held:action.brake|action.trick,pressed:action.brake,released:0});
  step({held:action.push|action.trick,pressed:action.push,released:action.brake});
  expect(state.mode).toBe('manual');
  level.bvh.geometry.dispose();
});
