import { DoubleSide, Ray, Vector3, type Camera } from 'three';
import type { World } from '../physics/world.ts';
import type { RideState } from '../physics/ride.ts';
import { dt } from '../core/loop.ts';
import rules from '../../data/physics.json' with { type: 'json' };

export function chaseCamera(world: World, state: RideState) {
  const ray = new Ray();
  const eye = new Vector3(), previous = new Vector3(), velocity = new Vector3();
  const target = new Vector3(), lastTarget = new Vector3();
  const desired = new Vector3(), offset = new Vector3();
  let bearing = state.yaw, crossing = false, lead = 1;
  function step(initial = false) {
    const { position: p } = state;
    const orbit = state.mode === 'bail' ? Math.max(0, state.bailTicks - 24) * dt * 0.75 : 0;
    // When rollback reverses the board in a tick, follow an arc instead of crossing through Spike.
    const delta = Math.atan2(Math.sin(state.yaw - bearing), Math.cos(state.yaw - bearing));
    const turn = 2 * Math.PI * dt;
    bearing += Math.max(-turn, Math.min(turn, delta));
    const yaw = bearing + orbit;
    const x = Math.cos(yaw), z = Math.sin(yaw);
    const distance = rules.chaseDistance;
    desired.set(p.x - distance * x, p.y + rules.chaseHeight, p.z - distance * z);
    if (state.mode === 'vert') desired.y -= 1;
    // On a spine the far landing is hidden behind two copings. Move alongside the
    // skater while airborne and keep the side view through the rollout.
    if (state.transfer) crossing = true;
    if (state.mode !== 'vert' && (state.mode !== 'grounded' || state.pitch >= -0.05)) crossing = false;
    if (crossing) desired.set(p.x + 1.2 * x - distance * z, p.y + rules.chaseHeight, p.z + 1.2 * z + distance * x);
    if (state.mode === 'grind') {
      desired.set(p.x - x * 2.8 - z * 2, p.y + 1.1, p.z - z * 2.8 + x * 2);
    }
    if (!initial && state.mode === 'bail' && state.bailTicks <= 24) desired.copy(eye);
    lastTarget.copy(target);
    lead = crossing ? 0 : Math.min(1, lead + 4 * dt);
    target.set(p.x + 2 * x * lead, p.y + 0.6 - 0.3 * lead, p.z + 2 * z * lead);
    if (state.mode === 'vert' || state.mode === 'bail' || Math.abs(delta) > turn) target.copy(p).y += 0.6;
    if (initial || desired.distanceToSquared(eye) > 100) {
      eye.copy(desired);
      velocity.setScalar(0);
      lastTarget.copy(target);
    }
    previous.copy(eye);
    const k = rules.chaseSpring;
    velocity.addScaledVector(offset.subVectors(desired, eye), k * k * dt).multiplyScalar(1 / (1 + 2 * k * dt));
    eye.addScaledVector(velocity, dt);
    ray.origin.copy(p).y += 0.65;
    ray.direction.subVectors(eye, ray.origin).normalize();
    const hit = world.bvh.raycastFirst(ray, DoubleSide, 0, eye.distanceTo(ray.origin));
    if (hit) {
      ray.at(Math.max(0.1, hit.distance - 0.18), eye);
      velocity.setScalar(0);
    }
  }
  step(true);
  return {
    step,
    render(camera: Camera, alpha: number) {
      camera.position.lerpVectors(previous, eye, alpha);
      camera.lookAt(offset.lerpVectors(lastTarget, target, alpha));
    },
  };
}
