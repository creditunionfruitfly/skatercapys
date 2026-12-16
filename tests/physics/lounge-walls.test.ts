import {DoubleSide,Mesh,Ray} from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {expect,it} from 'vitest';
import {venue} from './venue-replay.ts';

it('gives every Lounge fan rib and rim segment a single unambiguous colour',async()=>{
  const {world}=await venue('neon-lounge',false);
  const facade=world.scene.getObjectByName('sky_horizon') as Mesh;
  const bvh=new MeshBVH(facade.geometry.clone().applyMatrix4(facade.matrixWorld));
  const ray=new Ray();
  let probes=0,layered=0,missing=0;
  function panel(x:number,z:number,dx:number,dz:number){
    ray.direction.set(dz,0,-dx);
    for(let i=0;i<9;i++){
      const a=i*Math.PI/9, b=(i+1)*Math.PI/9;
      for(const [t,r] of [[.018,.78],[.46,.978],[.61,.72]] as const){
        // Inside the brass rib, turquoise border and glass respectively.
        // Interpolate along the chord so none of the rays falls on a corner.
        const u=2.95*r*((1-t)*Math.cos(a)+t*Math.cos(b));
        const y=5.09+3.22*r*((1-t)*Math.sin(a)+t*Math.sin(b));
        ray.origin.set(x+dx*u-dz,y,z+dz*u+dx);
        const hits=bvh.raycast(ray,DoubleSide,.82,.93);
        probes++;
        if(hits.length>1)layered++;
        if(!hits.length)missing++;
      }
    }
  }
  for(let i=0;i<15;i++){
    panel(-44.6,82.45-7.9*i,0,-1);
    panel(44.6,-28.15+7.9*i,0,1);
  }
  for(let i=0;i<11;i++){
    panel((i-5)*89.2/11,-32.1,1,0);
    panel((5-i)*89.2/11,86.4,-1,0);
  }
  world.bvh.geometry.dispose();
  bvh.geometry.dispose();
  expect({probes,layered,missing}).toEqual({probes:1404,layered:0,missing:0});
});
