import { DoubleSide, Mesh, PerspectiveCamera, Ray, Sphere, Vector3 } from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import type { World } from '../../src/physics/world.ts';
import type { RideState } from '../../src/physics/ride.ts';
import { chaseCamera, chaseViews } from '../../src/stages/chase.ts';

// The physical world alone cannot detect a decorative column or sign through
// the rider. Keep separate probes for body, view obstruction and camera eye.
// Moving characters and triggered effects are checked in the live render.
export function scenery(world:World) {
  const meshes:{name:string;bvh:MeshBVH}[]=[];
  world.scene.traverseVisible(node=>{
    if(!(node instanceof Mesh) || /^(reveal_|npc_|staff_|moving_|gag_)/.test(node.name)) return;
    const geometry=node.geometry.clone().applyMatrix4(node.matrixWorld);
    meshes.push({name:node.name,bvh:new MeshBVH(geometry)});
  });
  const body=new Sphere(new Vector3(),.15);
  const eye=new Sphere(new Vector3(),.09);
  const ray=new Ray();
  const target=new Vector3();
  function follow(s:RideState) {
    const views=chaseViews.map(v=>({
      name:v.name,camera:new PerspectiveCamera(75,16/9,.05,240),chase:chaseCamera(world,s,v),
    }));
    const hits=new Map<string,string>();
    const report=(name:string,tick:number,p:Vector3)=>{
      if(!hits.has(name))hits.set(name,tick+' @ '+p.toArray().map(x=>x.toFixed(2)).join(', '));
    };
    // Match the rider's lean through a transition, including the side switch.
    const up = new Vector3(0,1,0), forward = new Vector3(1,0,0), side = new Vector3(0,0,1);
    let crossing=false;
    function rider(out:Vector3, height:number) {
      out.set(0,height,0).applyAxisAngle(forward,s.roll);
      out.applyAxisAngle(side,s.mode==='vert'&&!crossing?Math.abs(s.pitch):s.pitch);
      out.applyAxisAngle(up,-s.yaw).add(s.position);
    }
    function sample(tick:number){
      if(s.transfer)crossing=true;
      if(s.mode!=='vert')crossing=false;
      rider(body.center,.6);
      if(world.buried(s.position))report('inside collision',tick,s.position);
      for(const {name,bvh} of meshes){
        if(bvh.intersectsSphere(body))report('body · '+name,tick,s.position);
      }
      for(const {name:view,camera,chase} of views) {
        if(tick)chase.step(s.respawned);
        chase.render(camera,1);
        camera.updateMatrixWorld();
        eye.center.copy(camera.position);
        for(const y of [.08,.95]){
          rider(target,y);
          target.project(camera);
          if(Math.max(Math.abs(target.x),Math.abs(target.y),Math.abs(target.z))>=1)
            report(view+' · frame',tick,s.position);
        }
        ray.origin.copy(eye.center);
        ray.direction.subVectors(body.center,ray.origin).normalize();
        const far=body.center.distanceTo(ray.origin);
        for(const {name,bvh} of meshes){
          if(bvh.intersectsSphere(eye))report(view+' · eye · '+name,tick,camera.position);
          if(bvh.raycastFirst(ray,DoubleSide,0,far))report(view+' · blocked · '+name,tick,s.position);
        }
      }
    }
    return {sample,hits};
  }
  return {follow,dispose(){for(const {bvh} of meshes)bvh.geometry.dispose();}};
}
