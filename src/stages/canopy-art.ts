import {
  Color, DodecahedronGeometry, InstancedMesh, MathUtils, MeshBasicMaterial, Object3D,
  Vector3,
} from 'three';
import c from '../../data/canopy-crossing.json' with {type:'json'};
import physics from '../../data/physics.json' with {type:'json'};
import {Hz} from '../core/loop.ts';

const cache=new WeakMap<Object3D,ReturnType<typeof create>>();
export function canopyArt(scene:Object3D,center:Vector3) {
  let paint=cache.get(scene);
  if (!paint) { paint=create(scene,center); cache.set(scene,paint); }
  paint(0,-1,1,true);
  return paint;
}

const cream=0xffefcc, back=0x815339, dark=0x371f24, gold=0xffa42b, ear=0xcc7741;
const rise=physics.gravity*(c.flightTicks/Hz)**2/2;
const sides=[-1,1];
const up=new Vector3(0,1,0);

// Original low-poly Saimiri pair. One batch for the articulated figures,
// the perches and countdown lights. Local forward is +Z.
function create(scene:Object3D,center:Vector3) {
  const part=new Object3D(),color=new Color(),joint=new Vector3();
  const geo=new DodecahedronGeometry(1),material=new MeshBasicMaterial();
  const batch=new InstancedMesh(geo,material,144);
  batch.name='moving_saimiri';
  batch.position.copy(center);
  // The bounds must include both trajectories on every frame.
  batch.frustumCulled=false;
  scene.add(batch);
  let n=0;
  const pivot=new Object3D();
  function oval(x:number,y:number,z:number,w:number,h:number,d:number,tint:number,lean=0) {
    part.position.set(x,y,z);
    part.rotation.set(lean,0,0);
    part.scale.set(w,h,d);
    draw(tint);
  }
  function limb(x:number,y:number,z:number,a:number,b:number,k:number,r:number,tint:number) {
    joint.set(a-x,b-y,k-z);
    part.position.set((x+a)/2,(y+b)/2,(z+k)/2);
    part.scale.set(r,joint.length()*.63,r);
    part.quaternion.setFromUnitVectors(up,joint.normalize());
    draw(tint);
  }
  function draw(tint:number) {
    part.updateMatrix();
    batch.setMatrixAt(n,part.matrix.premultiply(pivot.matrix));
    batch.setColorAt(n++,color.setHex(tint));
  }
  function perches(age:number) {
    pivot.matrix.identity();
    const h=c.perchHeight;
    for(const side of sides) {
      const trunk=side*c.trunkOffset,edge=side*c.perchOffset;
      limb(0,h-.72,trunk,0,h-.17,edge,.18,0x653f31);
      limb(-1.25,h-.14,edge,1.25,h-.14,edge,.16,0x8b5a38);
      for (const x of sides) {
        limb(x*.33,h-.57,trunk,x*.89,h-.18,edge,.13,0x77432c);
        oval(x*1.28,h-.16,edge,.06,.13,.13,0xf2b95d);
        limb(x*.72,h+.96,trunk,x*1.05,h+.96,trunk-side*.39,.11,0x432b24);
        limb(x*1.02,h+.54,trunk-side*.44,x*1.02,h+1.44,trunk-side*.44,.18,dark);
        // Remove lights one by one as the animals prepare to cross.
        for(let j=0;j<3;j++){
          const t=age<0 || age>=c.warningTicks+c.betweenTicks+c.flightTicks ? 0x65ffd8 :
            age<c.warningTicks ? (age<(j+1)*c.warningTicks/3?0xffc337:0x624034) : 0xff5939;
          oval(x*1.17,h+.66+.33*j,trunk-side*.47,.125,.145,.145,t);
        }
      }
    }
  }
  function animal(which:number,age:number,side:number,tick:number,reduced:boolean) {
    const elapsed=age-c.warningTicks-(which===1?c.betweenTicks:0);
    const u=MathUtils.clamp(elapsed/c.flightTicks,0,1);
    const jump=Math.sin(Math.PI*u), extension=Math.sin(2*Math.PI*u);
    const crouch=Math.max(0,1-Math.min(Math.abs(elapsed+5),Math.abs(elapsed-c.flightTicks-4))/9);
    const breath=reduced?0:.014*Math.sin(tick*.08+which);
    const h=.435+.06*jump-.105*crouch+breath;
    const yaw=which*side;
    const turn=MathUtils.smoothstep(elapsed,c.flightTicks+4,c.flightTicks+30);
    const y=c.perchHeight+rise*u*(1-u);
    pivot.position.set(which*c.branchSeparation/2,y,yaw*c.perchOffset*(1-2*u));
    pivot.rotation.set(0,(yaw>0?Math.PI:0)+which*Math.PI*turn,0);
    pivot.updateMatrix();
    const tan=which===1?0xc4792e:0xeb9936;
    oval(0,h,0,.238,.258,.39,back,.38*extension);
    oval(0,h-.003,.166,.2,.221,.23,cream);
    // High golden crown and a split arch over the dark muzzle.
    const head=h+.273-.086*jump, nose=.248+.198*jump;
    oval(0,head,nose,.31,.307,.287,tan);
    for(const k of sides){
      oval(.28*k,head-.023,nose,.106,.133,.087,ear);
      oval(.301*k,head-.024,nose+.052,.064,.076,.048,dark);
      oval(.118*k,head-.016,nose+.174,.158,.215,.13,cream);
      oval(.119*k,head+.009,nose+.286,.06,.078,.044,0x21181d);
      oval(.118*k-.012,head+.036,nose+.325,.019,.019,.012,0xffffff);
      // Fold at the hip and elbow before takeoff, extend and then tuck.
      const knee=.018-.40*jump, heel=-.236-.53*jump;
      const foot=.075+.39*jump-.116*extension;
      limb(.124*k,h,-.16,.187*k,h-.157,knee,.116,tan);
      limb(.187*k,h-.157,knee,.18*k,foot,heel,.08,gold);
      oval(.18*k,foot,heel+.029,.076,.059,.133,dark);
      const hand=.303+.506*jump, wrist=.076+.348*jump+.166*extension;
      limb(.178*k,h+.063,.17,.227*k,h-.147,.085+.38*jump,.084,back);
      limb(.227*k,h-.147,.085+.38*jump,.201*k,wrist,hand,.071,gold);
      oval(.201*k,wrist,hand+.03,.07,.054,.104,dark);
    }
    oval(0,head-.121,nose+.294,.13,.094,.088,dark);
    oval(0,head-.079,nose+.361,.066,.039,.042,0x24171c);
    // Tail follows the hips with a delayed S curve and a dark brush.
    let x=0,b=h,z=-.24;
    for(let j=1;j<=11;j++){
      const t=j/11, curve=t*Math.PI;
      const a=which*(.14*Math.sin(curve)+(reduced?0:.061*t*Math.sin(tick*.069-curve)));
      const v=h+.17*Math.sin(1.5*curve)+.32*jump*t-.67*t*(1-jump);
      const d=-.24-1.32*t+.78*t*t*(1-jump);
      limb(x,b,z,a,v,d,.057+(j>8?.018:0),j>8?dark:j<4?back:tan);
      x=a;b=v;z=d;
    }
  }
  let painted=-1,lastReduced=false;
  return (tick:number,age:number,side:number,reduced:boolean) => {
    if(tick===painted && reduced===lastReduced) return;
    n=0;
    perches(age);
    for (const which of sides) animal(which,age,side,tick,reduced);
    batch.count=n;
    batch.instanceMatrix.needsUpdate=true;
    batch.instanceColor!.needsUpdate=true;
    painted=tick;
    lastReduced=reduced;
  };
}
