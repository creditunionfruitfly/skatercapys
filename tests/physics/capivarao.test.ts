import { InstancedMesh, Mesh, MeshBasicMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import { action as a } from '../../src/input/actions.ts';
import { capivaraoFans } from '../../src/stages/capivarao-fans.ts';
import { skate, type Target } from './venue-pilot.ts';
import { venue } from './venue-replay.ts';

describe.each(['smart','classic'])('Capivarão, %s controls',layout=>{
  it('keeps the goal lane open and returns over both bridges in both directions',async()=>{
    const {world,start} = await venue('capivarao',layout==='classic');
    const straight = start();
    straight.hold(485,a.push);
    expect(straight.state.position.x).toBeGreaterThan(20);
    expect(straight.state.position.y).toBeCloseTo(0);
    expect(straight.bails).toBe(0);

    const circuit = (points:Target[],height:number)=>{
      points.push([-39,0],[-34,0]);
      const lap = skate(world,'capivarao',points,{layout,finish:true,maxTicks:3200});
      expect(lap.corner).toBe(points.length);
      expect(lap.peak).toBeCloseTo(height);
      expect(lap.state.position.distanceTo(world.spawn)).toBeLessThan(.35);
      expect(lap.state.grounded && lap.state.upright).toBe(true);
      expect(lap.state.speed).toBeGreaterThan(3);
    };
    for (const x of [-31.5,31.5]) for (const z of [48.5,54.5]) {
      circuit([[-31.5,22],[x,23,'tight'],[x,47.9,'collect'],[x,z,'tight'],
        [-x,z],[-x,25],[-x,22,'tight'],[-39,x<0 ? 21 : 20]],z===48.5 ? 7.65 : 6.55);
    }
    // Cross the same area on top of the parade, below both spans and along
    // the three kickers in front. The pilot throws on bail or recovery.
    circuit([[-31.5,23],[-25,30,'tight'],[-26,42,'tight'],[-20,42.3],
      [10,42.35,'collect'],[12.9,43.38,'tight'],[13,48.5,'tight'],[-31.5,48.5],
      [-31.5,25],[-31.5,22,'tight'],[-39,20]],7.65);
    circuit([[-31.5,23],[-25.8,31,'tight'],[-25.8,47.5,'collect'],[-25.8,52.19,'tight'],
      [-15,52.19,'collect'],[19,52.19],[23.5,51.5,'tight'],[23,22,'tight'],[-39,20]],.54);
    circuit([[-31.5,23],[-24,31,'tight'],[-24,33.85,'tight'],[-18,33.85,'collect'],
      [19,33.85],[24,33.85,'tight'],[24,22,'tight'],[-39,20]],.77);
    world.bvh.geometry.dispose();
  });

  it('can drop through the split and recover below after a mistimed transfer',async()=>{
    const {world,start} = await venue('capivarao',layout==='classic');
    for (const turn of [13,15]) {
      const d = start('dip','free');
      d.hold(176,a.push);
      d.hold(turn,a.push|a.left);
      d.hold(34,a.push);
      d.hold(turn,a.push|a.right);
      expect(d.state.position.y).toBeCloseTo(6.55);
      d.hold(62,a.push);
      expect(d.state.position.y).toBeLessThan(.3);
      d.hold(192,a.push);
      if (turn===13) {
        expect(d.bails).toBe(0);
        expect(d.state.position.x).toBeGreaterThan(24);
      }
      expect(world.buried(d.state.position)).toBe(false);
      expect(d.state.grounded).toBe(true);
      expect(d.state.speed).toBeGreaterThan(3);
      expect(d.state.position.y).toBeLessThan(.6);
    }
    world.bvh.geometry.dispose();
  });

  it('scores one uninterrupted grind across both joins of the mint dip',async()=>{
    const {world,start} = await venue('capivarao',layout==='classic');
    const d = start('dip','free');
    d.hold(160,a.push);
    d.hold(7,a.push|a.right);
    d.hold(33,a.push);
    d.hold(7,a.push|a.left);
    d.hold(10,a.push|a.ollie);
    d.hold(10,a.push|a.trick);
    expect(d.state.position.x).toBeLessThan(-10.5);
    expect(d.state.mode).toBe('grind');
    d.balance(260);
    expect(d.state.position.x).toBeGreaterThan(15.5);
    expect(d.state.rail).toBe('rail_victory');
    expect(d.state.railDistance).toBeGreaterThan(32);
    d.balance(80);
    expect(d.state.railDistance).toBeGreaterThan(40);
    expect(d.state.grounded).toBe(true);
    expect(d.bails).toBe(0);
    world.bvh.geometry.dispose();
  });

  it('catches the medal rail, balances across the crest and rolls down the far bank',async()=>{
    const {world,start} = await venue('capivarao',layout==='classic');
    for (const approach of [184,204]) {
      const d = start('medal','free');
      d.hold(approach,a.push);
      d.hold(8,a.push|a.ollie);
      d.hold(14,a.push|a.trick);
      expect(d.state.rail).toBe('rail_medal');
      d.balance(110);
      expect(d.state.position.y).toBeCloseTo(8.11);
      d.balance(210);
      expect(d.bails).toBe(0);
      expect(d.state.grounded).toBe(true);
      expect(d.state.position.x).toBeGreaterThan(24);
    }
    world.bvh.geometry.dispose();
  });
});

it('batches the whole crowd, freezes both reactions and reuses the seats on retry',async()=>{
  const {world,start} = await venue('capivarao',false);
  const {state} = start();
  const crowd = capivaraoFans(world.scene);
  const sections: InstancedMesh[] = [];
  let triangles = 0;
  world.scene.traverse(mesh=>{
    if (!(mesh instanceof Mesh) || mesh.name.startsWith('col_')) return;
    const instances = mesh instanceof InstancedMesh ? mesh.count : 1;
    triangles += instances*(mesh.geometry.index?.count ?? mesh.geometry.getAttribute('position').count)/3;
    if (mesh instanceof InstancedMesh && mesh.name.startsWith('torcida_')) sections.push(mesh);
  });
  expect(sections.length).toBeLessThanOrEqual(8);
  expect(sections.reduce((n,s)=>n+s.count,0)).toBeGreaterThan(500);
  expect(triangles).toBeLessThan(120_000);
  const first = sections[0]!;
  const material = first.material as MeshBasicMaterial;
  // Capture the real shader inputs without requiring a WebGL context in Node.
  const shader = {uniforms:{},vertexShader:'#include <begin_vertex>'} as Parameters<typeof material.onBeforeCompile>[0];
  material.onBeforeCompile(shader,null!);
  const {waveTime,reaction,atlas} = shader.uniforms;
  expect(atlas!.value.image.width).toEqual(first.geometry.getAttribute('position').count);
  expect(atlas!.value.image.height).toEqual(3*32);
  for (const sign of [1,-1]) {
    crowd.update({...state,landed:sign>0,mode:sign>0 ? 'grounded' : 'bail'},10);
    crowd.present(30,false);
    expect(reaction!.value).toBe(sign);
    expect(waveTime!.value).toBe(30);
    crowd.present(31,true);
    expect(reaction!.value).toBe(0);
    expect(waveTime!.value).toBeLessThan(0);
  }
  const retry = capivaraoFans(world.scene);
  retry.present(33,false);
  expect(world.scene.getObjectByName(first.name)).toBe(first);
  expect(reaction!.value).toBe(0);
  expect(waveTime!.value).toBe(33);
  let disposed = false;
  atlas!.value.addEventListener('dispose',()=>{ disposed = true; });
  material.dispose();
  expect(disposed).toBe(true);
  world.bvh.geometry.dispose();
});
