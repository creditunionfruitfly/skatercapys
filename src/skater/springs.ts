import { Vector3 } from 'three';
import { dt } from '../core/loop.ts';

export type Collider = { a: Vector3; b: Vector3; radius: number };
type Settings = { stiffness: number; damping: number; gravity: number };

/** Fixed-step strand with a pinned root, optionally a second pin at the tail.
 * The pose and collision coordinates must be in the same space. */
export function strand(pose: Vector3[], settings: Settings, twoPins = false, linkLength?: number) {
  const particles = pose.map(p => p.clone());
  const last = particles.map(p => p.clone());
  const end = particles.length - 1;
  const lengths = particles.slice(1).map((p, i) => linkLength ?? p.distanceTo(particles[i]!));
  const delta = new Vector3(), axis = new Vector3(), point = new Vector3();
  const freeEnd = twoPins ? end - 1 : end;
  const reset = () => {
    for (let i = 0; i <= end; ++i) last[i]!.copy(particles[i]!.copy(pose[i]!));
  };

  function project(p: Vector3, { a, b, radius }: Collider) {
    axis.subVectors(b, a);
    const t = delta.subVectors(p, a).dot(axis) / (axis.lengthSq() || 1);
    point.copy(a).addScaledVector(axis, Math.min(1, Math.max(0, t)));
    delta.subVectors(p, point);
    if (delta.lengthSq() >= radius * radius) return;
    if (delta.lengthSq() < 1e-12) delta.set(0, 0, 1);
    p.copy(point).addScaledVector(delta.normalize(), radius);
  }

  function step(force: Vector3, colliders: Collider[], pull = settings.stiffness) {
    if (particles[0]!.distanceToSquared(pose[0]!) > 1) reset();
    particles[0]!.copy(pose[0]!);
    if (twoPins) particles[end]!.copy(pose[end]!);
    for (let i = 1; i <= freeEnd; ++i) {
      const p = particles[i]!;
      delta.subVectors(p, last[i]!);
      last[i]!.copy(p);
      p.addScaledVector(delta, 1 - settings.damping).addScaledVector(force, dt * dt);
      p.y -= settings.gravity * dt * dt;
      p.lerp(pose[i]!, pull);
    }
    // Alternating sweeps carry pin motion to both ends of the wallet chain.
    for (let pass = 0; pass < (twoPins ? 10 : 4); ++pass) {
      for (let j = 0; j < end; ++j) {
        const i = pass % 2 ? end - j - 1 : j;
        const a = particles[i]!, b = particles[i + 1]!;
        delta.subVectors(b, a);
        const len = delta.length();
        if (len < 1e-8) continue;
        const pinned = i === 0 || (twoPins && i + 1 === end);
        delta.multiplyScalar((len - lengths[i]!) / len * (pinned ? 1 : 0.5) * settings.stiffness);
        if (i !== 0) a.add(delta);
        if (i + 1 <= freeEnd) b.sub(delta);
      }
      for (let i = 1; i <= freeEnd; ++i) {
        for (const c of colliders) project(particles[i]!, c);
      }
    }
  }
  return { particles, reset, step };
}
