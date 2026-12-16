import {DoubleSide,Mesh,Ray,Vector3} from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {expect,it} from 'vitest';
import {venue} from './venue-replay.ts';

it('shows one opaque end face below every L0 and L1 plaque on E1 and E2',async()=>{
  const {world}=await venue('rio-airport',false);
  const bvhs:MeshBVH[]=[];
  world.scene.traverseVisible(n=>{
    if(n instanceof Mesh)bvhs.push(new MeshBVH(n.geometry.clone().applyMatrix4(n.matrixWorld)));
  });
  const collisions:string[]=[];
  // Shoot into both ends, avoiding the triangle diagonal and signage.
  // All visible colours at the same depth compete in the depth buffer.
  for(const z of [-18,18])for(const side of [-1,1])for(const dir of [1,-1]){
    const p=z+side*8.14, x=dir===1?2:18;
    for(const height of [3.78,4.42,5.86,7.36])for(const offset of [-.47,-.218,.016,.173,.428]){
      const ray=new Ray(new Vector3(x-dir,height,p+offset),new Vector3(dir,0,0));
      const hits=bvhs.flatMap(b=>b.raycast(ray,DoubleSide,0,1.005));
      if(hits.length!==1)collisions.push([x,p,height,offset,hits.length].join('/'));
    }
    const plaque=new Ray(new Vector3(x-dir,5.07,p+.023),new Vector3(dir,0,0));
    const face=bvhs.flatMap(b=>b.raycast(plaque,DoubleSide,0,.999));
    expect.soft(face.some(h=>Math.abs(h.distance-.96)<.001),'plaque at '+x+', '+p).toBe(true);
  }
  for(const b of bvhs)b.geometry.dispose();
  world.bvh.geometry.dispose();
  expect(collisions).toEqual([]);
});
