import {afterAll,describe,expect,it} from 'vitest';
import {InstancedMesh, Matrix4, PerspectiveCamera, Vector3} from 'three';
import {action as a} from '../../src/input/actions.ts';
import {venue} from './venue-replay.ts';
import {scenery} from './clearance.ts';
import {chaseCamera,chaseViews} from '../../src/stages/chase.ts';

const {start,world}=await venue('amazon',false);
const park=scenery(world);
afterAll(()=>park.dispose());

function ride(spot:string,speed=false) {
  const d=start(spot,'free',{speed});
  const events: [number,string][]=[];
  const {hits,sample}=park.follow(d.state);
  const cameras=chaseViews.map(view=>({
    chase:chaseCamera(world,d.state,view), camera:new PerspectiveCamera(75,16/9,.05,180),
  }));
  let last=0,phase='',time=0;
  function until(tick:number,held=a.push) {
    while(time<tick) {
      const e=d.step({held,pressed:held&~last,released:last&~held});
      last=held;
      if ((e.crossing??'')!==phase) events.push([e.tick,phase=e.crossing??'']);
      if (d.state.respawned || d.state.mode==='bail') throw Error('Recovery at '+e.tick);
      sample(++time);
      for(const {chase} of cameras)chase.step(false);
    }
  }
  return {...d,events,cameras,until,hits};
}

describe.each(['','_reverse'])('Saimiri crossing %s',suffix=>{
  const sign=suffix?-1:1;
  it.each([false,true])('shows both jumps and coasts through the yield with bonus %s',speed=>{
    const d=ride('grove'+suffix,speed);
    const actor=world.scene.getObjectByName('moving_saimiri') as InstancedMesh;
    const p=new Vector3(),m=new Matrix4();
    for(const tick of [257,308]){
      d.until(tick);
      for(const reduced of [false,true]) {
        d.interactions!.present(d.cameras[0]!.camera,reduced);
        expect(actor.count).toBeLessThanOrEqual(actor.instanceMatrix.count);
        // Sample the visible crown, face and torso at the apex. Three presets
        // must all show the crossing above Spike without clipping the frame.
        const points=[];
        for(let i=0;i<actor.count;i++){
          actor.getMatrixAt(i,m);
          p.setFromMatrixPosition(m);
          if(Math.abs(p.z)<.65 && p.y>3.35)points.push(p.clone().add(actor.position));
        }
        expect(points.length).toBeGreaterThan(6);
        for(const {camera,chase} of d.cameras) {
          chase.render(camera,1);
          camera.updateMatrixWorld();
          for(const point of points) {
            p.copy(point).project(camera);
            expect(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))).toBeLessThan(1);
          }
        }
      }
    }
    d.until(330);
    expect(d.state.speed).toBeCloseTo(1.09,1);
    expect(sign*d.state.position.x).toBeLessThan(-5);
    d.until(560);
    expect(d.events).toEqual([[125,'warning'],[233,'yield'],[332,'clear'],[398,'']]);
    expect(d.state.speed).toBeGreaterThan(7.8);
    expect(d.state.grounded).toBe(true);
    expect(sign*d.state.position.x).toBeCloseTo(speed?18.1:16.65,1);
    expect(d.run.score.points).toBe(0);
    expect([...d.hits]).toEqual([]);
  });

  it('leaves the green stripe clear and uninterrupted',()=>{
    const d=ride('detour'+suffix);
    d.until(510);
    expect(d.events).toEqual([]);
    expect(sign*d.state.position.x).toBeCloseTo(26.65,1);
    expect(d.state.position.z).toBeCloseTo(70);
    expect([...d.hits]).toEqual([]);
  });
  it('allows a signaled lane change on ordinary wheels before the trees',()=>{
    const d=ride('grove'+suffix);
    d.until(150);
    d.until(172,a.push|(suffix?a.left:a.right));
    d.until(244);
    d.until(266,a.push|(suffix?a.right:a.left));
    d.until(455);
    expect(d.events.map(([,cue])=>cue)).toEqual(['warning','']);
    expect(sign*d.state.position.x).toBeCloseTo(14.96,1);
    expect(d.state.position.z).toBeCloseTo(70.09,1);
    expect([...d.hits]).toEqual([]);
  });
  it('allows a complete stop and a push after the last animal lands',()=>{
    const d=ride('grove'+suffix);
    d.until(188); d.until(333,a.brake);
    expect(d.state.speed).toBe(0);
    expect(d.events.at(-1)).toEqual([332,'clear']);
    d.until(560);
    expect(sign*d.state.position.x).toBeGreaterThan(9);
    expect([...d.hits]).toEqual([]);
  });
});

it('never grabs a fast rider, another level, or a late side entry',()=>{
  for(const spot of ['grove','detour']){
    const d=start(spot,'free');
    d.state.speed=d.state.velocity.x=14;
    d.hold(160,a.push);
    expect(d.state.position.x).toBeGreaterThan(5);
    expect(d.state.speed).toBeGreaterThan(13);
  }
  for(const offset of [{x:-20,y:0},{x:-10,y:4.8}]){
    const d=start('grove','free');
    d.state.position.set(offset.x,offset.y,60);
    d.state.speed=d.state.velocity.x=5;
    expect(d.step({held:a.push,pressed:a.push,released:0}).crossing).toBeUndefined();
  }
});

it('restarts the choreography, countdown and actor batch without duplication',()=>{
  const a1=ride('grove');
  a1.until(257);
  a1.interactions!.present(a1.cameras[0]!.camera,false);
  const actor=world.scene.getObjectByName('moving_saimiri') as InstancedMesh;
  const snapshot=actor.instanceMatrix.array.slice();
  for(let i=0;i<3;i++){
    const next=ride('grove');
    expect(actor.instanceMatrix.array).not.toEqual(snapshot);
    next.until(257);
    next.interactions!.present(next.cameras[0]!.camera,false);
    expect(actor.instanceMatrix.array).toEqual(snapshot);
  }
  expect(world.scene.children.filter(x=>x.name===actor.name)).toEqual([actor]);
});
