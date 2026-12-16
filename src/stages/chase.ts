import { DoubleSide, MathUtils, Ray, Vector3, type Camera } from 'three';
import type { World } from '../physics/world.ts';
import type { RideState } from '../physics/ride.ts';
import { dt } from '../core/loop.ts';
import rules from '../../data/physics.json' with { type: 'json' };

export const chaseViews = [
  { name:'default', distance:rules.chaseDistance, height:rules.chaseHeight },
  { name:'medium', distance:rules.mediumDistance, height:rules.mediumHeight },
  { name:'close-up', distance:rules.closeDistance, height:rules.closeHeight },
];

export function chaseCamera(world: World, state: RideState, view = chaseViews[0]!) {
  const ray = new Ray();
  const near = {point:new Vector3(),distance:0,faceIndex:-1};
  const eye = new Vector3(), previous = new Vector3(), velocity = new Vector3();
  const target = new Vector3(), lastTarget = new Vector3();
  const desired = new Vector3(), offset = new Vector3();
  let bearing = state.yaw, crossing = false, rollout = 0, lead = 1;
  const easeEye = new Vector3(), easeTarget = new Vector3();
  let following: RideState['loop'], entry=0, reach=view.distance, elevation=view.height;
  function clearRibbon() {
    const loops=world.loops;
    if (!loops) return;
    // Ordinary traffic sees the separate curved guard too. Start from
    // Spike's actual chest normal, even near the ceiling of an inversion.
    const pose=state.loop?.state;
    if (pose) ray.origin.copy(pose.model).addScaledVector(pose.up,rules.chaseFocusHeight);
    else ray.origin.copy(state.position).y+=rules.chaseFocusHeight;
    ray.direction.subVectors(eye,ray.origin).normalize();
    const distance=eye.distanceTo(ray.origin);
    const hit=loops.bvh.raycastFirst(ray,DoubleSide,0,distance);
    const obstruction=pose && world.bvh.raycastFirst(ray,DoubleSide,0,distance);
    const nearest=Math.min(hit?.distance ?? Infinity,obstruction?.distance ?? Infinity);
    if (nearest<distance) {
      ray.at(Math.max(0.1,nearest-.18),eye);
      velocity.setScalar(0);
    }
  }
  function step(initial = false, reduced = false) {
    const { position: p, transition: ramp } = state;
    if (state.loop) {
      const track=state.loop, ride=track.state;
      if (initial || reduced || following!==track) {
        reach=view.distance;
        elevation=view.height;
      } else {
        reach=MathUtils.damp(reach,view.distance,rules.chaseSpring,dt);
        elevation=MathUtils.damp(elevation,view.height,rules.chaseSpring,dt);
      }
      const pose=track.chase(reduced,reach,elevation);
      previous.copy(eye);
      lastTarget.copy(target);
      if (following!==track || initial) {
        // Fade out the ordinary spring's lag only along the incoming flat.
        entry=ride.s;
        following=track;
        if (initial) {
          easeEye.setScalar(0);
          easeTarget.setScalar(0);
        } else {
          easeEye.subVectors(eye,pose.eye).addScaledVector(state.velocity,dt);
          easeTarget.subVectors(target,pose.target).addScaledVector(state.velocity,dt);
        }
      }
      const blend=ride.returning ? 0 : 1-MathUtils.smoothstep(ride.s,entry,0);
      eye.copy(pose.eye).addScaledVector(easeEye,blend);
      target.copy(pose.target).addScaledVector(easeTarget,blend);
      bearing=state.yaw+(ride.returning ? Math.PI : 0);
      crossing=false;
      lead=1;
      velocity.setScalar(0);
      clearRibbon();
      if (initial) { previous.copy(eye); lastTarget.copy(target); }
      return;
    }
    following=undefined;
    const orbit = state.mode === 'bail' ? Math.max(0, state.bailTicks - 24) * dt * 0.75 : 0;
    // When rollback reverses the board in a tick, follow an arc instead of crossing through Spike.
    let delta = Math.atan2(Math.sin(state.yaw - bearing), Math.cos(state.yaw - bearing));
    // A half-turn can go either way. Swing toward the centre of the bowl,
    // away from the adjacent deck and any rails outside this wall.
    if (ramp && p.z !== ramp.z && Math.abs(delta) > Math.PI - 1e-6) {
      delta = Math.sign(p.z - ramp.z) * ramp.dir * Math.PI;
    }
    const turn = 2 * Math.PI * dt;
    // Keep the camera alongside a steep rollback. Swinging straight behind
    // Spike before he reaches the flat puts the camera inside the ramp wall.
    const rollback = state.mode === 'grounded' && state.pitch < -.02 && Math.abs(delta) > Math.PI / 2 - turn;
    const rate = rollback ? MathUtils.clamp(Math.abs(delta) - Math.PI / 2, 0, turn) : turn;
    bearing += MathUtils.clamp(delta, -rate, rate);
    const yaw = bearing + orbit;
    const x = Math.cos(yaw), z = Math.sin(yaw);
    const { distance, height } = view;
    const scale = distance / rules.chaseDistance;
    // Widen with actual clearance, keeping both the coping and Spike in
    // frame high above the deck without changing the selected street view.
    const vert = state.mode === 'vert';
    const clearance = vert && ramp ? Math.max(0, p.y - (ramp.y ?? 0) - ramp.height) : 0;
    const boom = distance + clearance * rules.vertBoomPerMetre;
    desired.set(p.x - boom * x, p.y + height, p.z - boom * z);
    if (vert) desired.y += clearance * rules.vertRisePerMetre - scale;
    // On a spine the far landing is hidden behind two copings. Move alongside the
    // skater while airborne and keep the side view through the rollout.
    if (state.transfer) crossing = true;
    if (initial || (state.mode !== 'vert' && state.mode !== 'grounded')) crossing = false;
    if (crossing && state.mode==='vert') rollout = rules.spineRolloutTicks;
    if (crossing && state.mode==='grounded' && state.pitch >= -.05 && --rollout<=0) crossing = false;
    if (crossing) {
      // Widen the tightest angle through the side switch so the camera misses Spike's head.
      const side = Math.max(distance, rules.mediumDistance) + clearance * rules.vertBoomPerMetre;
      desired.set(p.x + 1.2 * x - side * z, p.y + Math.max(height, rules.mediumHeight), p.z + 1.2 * z + side * x);
      desired.y += clearance * rules.vertRisePerMetre;
    }
    if (state.mode === 'grind') {
      desired.set(p.x - (x * 2.8 + z * 2) * scale, p.y + 0.65 + 0.45 * scale, p.z + (x * 2 - z * 2.8) * scale);
    }
    // If the skater rolls off the landing below a rising lift, the
    // ordinary rear boom passes through the lip. Swing alongside the drop
    // until the rider has room to see beneath the landing again.
    let underLift = false;
    let headroom = Infinity;
    for (const {center,home,node,half,thickness} of world.lifts) {
      const space = center.y - thickness - p.y;
      const lowStop = home.y - Math.abs(node.userData.travel[1]);
      if (p.y < lowStop-rules.chaseDistance) continue;
      const underneath = space >= rules.chaseFocusHeight &&
        Math.abs(p.x-center.x)<=half.x && Math.abs(p.z-center.z)<=half.z;
      const leaving = !state.grounded && state.velocity.y < 0 && p.y <= center.y &&
        Math.abs(p.x-center.x)<half.x+distance && Math.abs(p.z-center.z)<half.z+distance;
      if (!underneath && !leaving) continue;
      if (underneath) headroom = center.y - thickness - rules.chaseEyeClearance;
      const span = Math.min(distance, rules.mediumDistance);
      desired.set(p.x - span*z, p.y + (underneath ? Math.min(height, space-rules.chaseEyeClearance) : height), p.z + span*x);
      underLift = true;
    }
    if (!initial && state.mode === 'bail' && state.bailTicks <= 24) desired.copy(eye);
    lastTarget.copy(target);
    const lock = underLift || crossing || vert || state.mode === 'bail' || Math.abs(delta) > turn;
    lead = lock ? 0 : Math.min(1, lead + 4 * dt);
    const look = lead * scale;
    target.set(p.x + 2 * x * look, p.y + 0.6 - 0.3 * look, p.z + 2 * z * look);
    target.y -= clearance * rules.vertLookDownPerMetre;
    if (initial || desired.distanceToSquared(eye) > 100) {
      eye.copy(desired);
      velocity.setScalar(0);
      lastTarget.copy(target);
    }
    previous.copy(eye);
    // Keep spring lag proportional to the framing distance, especially during vert returns.
    const k = rules.chaseSpring / (crossing ? 1 : scale);
    velocity.addScaledVector(offset.subVectors(desired, eye), k * k * dt).multiplyScalar(1 / (1 + 2 * k * dt));
    eye.addScaledVector(velocity, dt);
    // The moving ceiling can descend faster than the spring follows it.
    if (eye.y > headroom) {
      eye.y = headroom;
      velocity.y = Math.min(0,velocity.y);
    }
    // The sightline can miss the floor at a turn while the near plane
    // brushes the edge of a bank. Lift clear before testing the boom.
    const skin = rules.chaseEyeClearance;
    if (world.bvh.closestPointToPoint(eye,near,0,skin) && eye.y>near.point.y) {
      eye.y=Math.max(eye.y,near.point.y+skin);
    }
    // A slow roll off a climbing bank leaves the rider close to the fascia
    // for much longer than a jump. Allow room for trim beyond the solid lip.
    const slowDrop = state.mode==='air' && state.pitch>0 && state.velocity.y<0 && state.speed<rules.chaseDropSpeed;
    // A high deck can hide the board as it drops away from a coping grind.
    ray.origin.copy(p).y += .07;
    ray.direction.subVectors(eye, ray.origin).normalize();
    let hit = world.bvh.raycastFirst(ray, DoubleSide, 0, eye.distanceTo(ray.origin));
    // A lip or end post crossing the line to the board can collapse the boom
    // into the rider. Keep the view if the line to Spike's chest is clear.
    if (hit && hit.distance < rules.closeDistance) {
      ray.origin.y = p.y + rules.chaseFocusHeight;
      if (slowDrop) ray.origin.y-=skin;
      ray.direction.subVectors(eye, ray.origin).normalize();
      hit = world.bvh.raycastFirst(ray, DoubleSide, 0, eye.distanceTo(ray.origin));
    }
    if (hit) {
      ray.at(Math.max(0.1, hit.distance - 0.18), eye);
      velocity.setScalar(0);
    }
    if (slowDrop) {
      // Test the eye too. At grazing angles the centre ray can clear the
      // surface while the near plane still intersects the edging.
      for (let i=0;i<4 && eye.distanceToSquared(ray.origin)>1;i++) {
        if (!world.bvh.closestPointToPoint(eye,near,0,skin*1.25)) break;
        eye.addScaledVector(ray.direction,-skin);
      }
      if (eye.distanceTo(p)<distance) target.copy(p).y+=rules.chaseFocusHeight-skin/2;
    }
    clearRibbon();
    if (initial && world.loops) previous.copy(eye);
  }
  step(true);
  return {
    step,
    setView(next: typeof view, immediate: boolean) {
      view = next;
      if (immediate) step(true,true);
    },
    render(camera: Camera, alpha: number) {
      camera.position.lerpVectors(previous, eye, alpha);
      camera.lookAt(offset.lerpVectors(lastTarget, target, alpha));
    },
  };
}
