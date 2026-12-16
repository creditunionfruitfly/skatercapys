import {MathUtils,type Object3D} from 'three';
import tuning from '../../data/staff.json' with {type:'json'};
import type {RideState} from '../physics/ride.ts';

// An authored refuge is beside the crossing, always on the same storey.
// The cast moves out of the way without displacing the board or affecting score.
const homes=new WeakMap<Object3D,Object3D['position']>();
export function stageStaff(scene:Object3D, dealers:boolean) {
  const crew:ReturnType<typeof worker>[]=[];
  function worker(body:Object3D) {
    const parts=[body,...['leg-1','leg1','arm-1','arm1'].map(s=>scene.getObjectByName(body.name+'_'+s)!)];
    const rest=parts.map(node=>{
      if(!homes.has(node)) homes.set(node,node.position.clone());
      node.rotation.set(0,0,0);
      return node.position.copy(homes.get(node)!).clone();
    });
    const origin=rest[0]!;
    const direction=Math.sign(body.userData.refuge);
    let wait=0,offset=0,face=1;
    function update(s:RideState) {
      const dx=s.position.x-origin.x, dz=s.position.z-origin.z;
      const same=Math.abs(s.position.y-origin.y)<tuning.verticalReach;
      const notice=s.mode==='grind'?tuning.noticeGrind:tuning.notice;
      const near=same && dx*dx+dz*dz<notice**2;
      if(near && s.speed>tuning.minimumSpeed && s.mode!=='bail') {
        if(!offset) face=dx>0?-1:1;
        wait=tuning.stayTicks;
      }
      if(wait>0) {
        offset=Math.min(1,offset+1/tuning.stepTicks);
        wait--;
      } else if(!same || dx*dx+dz*dz>tuning.clear**2) {
        offset=Math.max(0,offset-1/tuning.returnTicks);
      }
    }
    function present(tick:number,reduced:boolean) {
      const f=MathUtils.smoothstep(offset,0,1);
      const stride=reduced?0:Math.sin(offset*Math.PI*5)*Math.sin(f*Math.PI);
      const tilt=reduced?0:.12*Math.sin(f*Math.PI);
      const yaw=direction*(face>0?f*1.33:Math.PI-f*1.33);
      // A dealer signals the approach with the aisle-side paw. Reduced
      // motion keeps the step to safety and removes the extra gesture.
      const signal=dealers&&!reduced?Math.min(1,offset*3)*1.42:0;
      const bob=reduced?0:Math.abs(stride)*.085+.013*Math.sin(tick*.062);
      for(let j=0;j<parts.length;j++){
        const node=parts[j]!,p=rest[j]!;
        const sideways=p.z-origin.z;
        node.position.set(origin.x+Math.sin(yaw)*sideways,p.y+bob,origin.z+body.userData.refuge*f+Math.cos(yaw)*sideways);
        const swing=stride*((j===1||j===4) ? .85 : -.85);
        const raise=j===(direction>0?3:4)?signal:0;
        node.rotation.set(tilt,yaw,j===0?tilt:swing-raise,'YXZ');
      }
    }
    return {update,present};
  }
  scene.traverse(n=>{if(n.name.startsWith('staff_') && n.userData.refuge)crew.push(worker(n));});
  return {
    update(s:RideState){for(const actor of crew)actor.update(s);},
    present(tick:number,reduced:boolean){for(const actor of crew)actor.present(tick,reduced);},
  };
}
