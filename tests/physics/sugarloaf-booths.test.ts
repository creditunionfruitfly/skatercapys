import {DoubleSide,Mesh,Ray} from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {expect,it} from 'vitest';
import {action} from '../../src/input/actions.ts';
import {scenery} from './clearance.ts';
import {venue} from './venue-replay.ts';

it('gives every band on all four sides of each summit kiosk just one visible wall',async()=>{
  const {world}=await venue('sugarloaf',false);
  const wall=world.scene.getObjectByName('architecture') as Mesh;
  const geometry=wall.geometry.clone().applyMatrix4(wall.matrixWorld);
  const bvh=new MeshBVH(geometry);
  const ray=new Ray();
  let samples=0,layered=0,missing=0;
  for (const [x,y,z] of [[-23,0,-33],[-26,2,-75],[25,12,-142],[-24,12,-142],[20,0,-64],[46,6,-96]] as const) {
    for (const [nx,nz,width,half] of [[1,0,1.81,4.1],[-1,0,1.81,4.1],[0,1,4.1,1.81],[0,-1,4.1,1.81]] as const) {
      // Probe off the triangulation diagonal at both ends and along both
      // serving sides. Include grazing angles and both navy borders.
      for(const u of [-.87,-.28,.23,.81]) for(const h of [.16,.39,.77,1.09]) for(const angle of [0,1.28,-1.28]) {
        const a=Math.cos(angle),b=Math.sin(angle);
        ray.direction.set(-nx*a-nz*b,0,-nz*a+nx*b);
        ray.origin.set(x+nx*half-nz*width*u,y+h,z+nz*half+nx*width*u).sub(ray.direction);
        const hits=bvh.raycast(ray,DoubleSide,.97,1.03);
        samples++;
        if(!hits.length)missing++;
        if(hits.length>1)layered++;
      }
    }
  }
  geometry.dispose();
  world.bvh.geometry.dispose();
  expect({samples,missing,layered}).toEqual({samples:1152,missing:0,layered:0});
});

it.each([
  ['loop',30,245,-31,-80.71],['descent',56,177,-29.27,-145.55],
] as const)('rides past the booth from %s and brakes clear',async(marker,left,push,x,z)=>{
  const {world,start}=await venue('sugarloaf',false);
  const d=start(marker,'free');
  const views=scenery(world);
  const probe=views.follow(d.state);
  for(let i=1;i<=left+push+120;i++){
    d.hold(1,i<=left?action.left:i<=left+push?action.push:action.brake);
    probe.sample(i);
  }
  expect([...probe.hits]).toEqual([]);
  expect(d.state.position.x).toBeCloseTo(x,1);
  expect(d.state.position.z).toBeCloseTo(z,1);
  expect(d.state.speed).toBe(0);
  expect(d.bails).toBe(0);
  views.dispose();
  world.bvh.geometry.dispose();
});
