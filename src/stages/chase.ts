import { DoubleSide, Ray, Vector3, type Camera } from 'three';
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
    const { distance, height } = view;
    const scale = distance / rules.chaseDistance;
    desired.set(p.x - distance * x, p.y + height, p.z - distance * z);
    if (state.mode === 'vert') desired.y -= scale;
    // On a spine the far landing is hidden behind two copings. Move alongside the
    // skater while airborne and keep the side view through the rollout.
    if (state.transfer) crossing = true;
    if (state.mode !== 'vert' && (state.mode !== 'grounded' || state.pitch >= -0.05)) crossing = false;
    if (crossing) {
      // Widen the tightest angle through the side switch so the camera misses Spike's head.
      const side = Math.max(distance, rules.mediumDistance);
      desired.set(p.x + 1.2 * x - side * z, p.y + Math.max(height, rules.mediumHeight), p.z + 1.2 * z + side * x);
    }
    if (state.mode === 'grind') {
      desired.set(p.x - (x * 2.8 + z * 2) * scale, p.y + 0.65 + 0.45 * scale, p.z + (x * 2 - z * 2.8) * scale);
    }
    if (!initial && state.mode === 'bail' && state.bailTicks <= 24) desired.copy(eye);
    lastTarget.copy(target);
    lead = crossing ? 0 : Math.min(1, lead + 4 * dt);
    const look = lead * scale;
    target.set(p.x + 2 * x * look, p.y + 0.6 - 0.3 * look, p.z + 2 * z * look);
    if (state.mode === 'vert' || state.mode === 'bail' || Math.abs(delta) > turn) target.copy(p).y += 0.6;
    if (initial || desired.distanceToSquared(eye) > 100) {
      eye.copy(desired);
      velocity.setScalar(0);
      lastTarget.copy(target);
    }
    previous.copy(eye);
    // Keep spring lag proportional to the framing distance, especially during vert returns.
    const k = rules.chaseSpring / (1 - lead * (1 - scale));
    velocity.addScaledVector(offset.subVectors(desired, eye), k * k * dt).multiplyScalar(1 / (1 + 2 * k * dt));
    eye.addScaledVector(velocity, dt);
    // A high deck can hide the board as it drops away from a coping grind.
    ray.origin.copy(p).y += scale < 1 || state.mode === 'air' ? 0.07 : 0.65;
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
    setView(next: typeof view, immediate: boolean) {
      view = next;
      if (immediate) step(true);
    },
    render(camera: Camera, alpha: number) {
      camera.position.lerpVectors(previous, eye, alpha);
      camera.lookAt(offset.lerpVectors(lastTarget, target, alpha));
    },
  };
}
