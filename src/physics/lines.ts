import { DoubleSide, Line3, MathUtils, Ray, Vector3 } from 'three';
import rules from '../../data/physics.json' with { type: 'json' };
import { dt } from '../core/loop.ts';
import { createRng, type Rng } from '../core/rng.ts';
import { action, type Frame } from '../input/actions.ts';
import type { RideState } from './ride.ts';
import type { World } from './world.ts';

const grip = action.trick | action.grind;

export function skateLines(world: World, s: RideState) {
  const { position: p, velocity: v } = s;
  const rails: { name: string; line: Line3; material: string; ferrySpeed?: number; boardingLength?: number }[] = [];
  world.scene.traverse(node => {
    if (!/^(rail|ledge|coping)_/.test(node.name)) return;
    const points = node.userData.points;
    for (let i = 3; i < points.length; i += 3) {
      const { material, boardingLength, ferrySpeed } = node.userData;
      rails.push({ name: node.name, material, boardingLength, ferrySpeed,
        line: new Line3(new Vector3().fromArray(points, i - 3), new Vector3().fromArray(points, i)) });
    }
  });
  const nearest = new Vector3(), tangent = new Vector3(), end = new Vector3();
  const ray = new Ray(), wallNormal = new Vector3();
  const fallback = createRng('testpark').fork('simulation');
  let buffer = 0, elapsed = 0, lastArrow = 0, arrowAge = 0, manual = 0, immunity = 0;
  let drift = 0, ferry = false;
  function reset() {
    buffer = elapsed = lastArrow = arrowAge = manual = 0;
    s.balance = 0;
    s.rail = '';
    ferry = false;
  }

  function snap() {
    let selected: typeof rails[number] | undefined;
    let range = rules.railSnapRadius;
    for (const rail of rails) {
      const d = rail.line.closestPointToPoint(p, true, nearest).distanceTo(p);
      // Only the basking animal is solid. The rest of the spline is its swim path.
      if (rail.boardingLength && nearest.distanceTo(rail.line.start) > rail.boardingLength) continue;
      if (d <= range) { range = d; selected = rail; }
    }
    if (!selected) return false;
    selected.line.closestPointToPoint(p, true, p);
    selected.line.delta(tangent).normalize();
    const dot = selected.ferrySpeed ? 0 : tangent.x * Math.cos(s.yaw) + tangent.z * Math.sin(s.yaw);
    s.approach = MathUtils.radToDeg(Math.acos(Math.min(1, Math.abs(dot))));
    end.copy(dot < 0 ? selected.line.start : selected.line.end);
    if (dot < 0) tangent.negate();
    const lip = selected.name.startsWith('coping_') && s.approach > 45;
    s.rail = selected.name;
    s.surface = selected.material;
    ferry = !!selected.ferrySpeed;
    if (selected.ferrySpeed) { s.speed = selected.ferrySpeed; s.taxi = 'start'; }
    s.mode = lip ? 'lip' : 'grind';
    s.grounded = s.upright = true;
    s.spin = s.pitch = s.balance = 0;
    buffer = elapsed = 0;
    if (lip) v.setScalar(0);
    else {
      s.yaw = Math.atan2(tangent.z, tangent.x);
      v.copy(tangent).multiplyScalar(s.speed);
    }
    return true;
  }

  function wall() {
    ray.origin.copy(p).y += 0.3;
    for (const side of [1, -1]) {
      ray.direction.set(-Math.sin(s.yaw) * side, 0, Math.cos(s.yaw) * side);
      const hit = world.bvh.raycastFirst(ray, DoubleSide, 0, rules.wallrideReach);
      if (!hit?.face) continue;
      const degrees = MathUtils.radToDeg(Math.acos(hit.face.normal.y));
      if (degrees < rules.wallrideMinAngle || degrees > rules.wallrideMaxAngle) continue;
      wallNormal.copy(hit.face.normal);
      if (wallNormal.dot(ray.direction) > 0) wallNormal.negate();
      // Surface displacement for the visual rig. The collision capsule keeps its clearance.
      s.wallContact.copy(wallNormal).multiplyScalar(wallNormal.dot(ray.direction) * hit.distance);
      s.wallSide = side;
      return true;
    }
    return false;
  }

  function balance(held: number, rng: Rng) {
    const grind = s.mode === 'grind';
    const sign = Number(!!(held & (grind ? action.right : action.brake)))
      - Number(!!(held & (grind ? action.left : action.push)));
    if (elapsed === 0) drift = rng.next() < 0.5 ? -1 : 1;
    const growth = 1 + rules.balanceDriftGrowth * elapsed;
    const rate = rules.balanceDrift * growth * (s.assisted ? 0.55 : 1);
    s.balance += dt * (sign * rules.balanceControl + rate * (drift + s.balance));
    elapsed += dt;
    return Math.abs(s.balance) >= 1;
  }

  function exit(pop: boolean) {
    if (s.mode === 'lip') {
      s.yaw += Math.PI;
      v.set(Math.cos(s.yaw) * s.speed, 0, Math.sin(s.yaw) * s.speed);
    }
    reset();
    s.mode = 'air';
    s.grounded = false;
    immunity = 9;
    if (pop) v.y = rules.ollieSpeed;
  }

  function step(frame: Frame, rng: Rng = fallback) {
    const { held, pressed, released } = frame;
    immunity = Math.max(0, immunity - 1);
    buffer = pressed & grip ? 9 : Math.max(0, buffer - 1);
    const edge = pressed & (action.push | action.brake);
    if (edge) {
      if (lastArrow && edge !== lastArrow && arrowAge <= rules.manualSeconds / dt) {
        manual = Math.round(rules.manualSeconds / dt);
        s.noseManual = edge === action.push;
      }
      lastArrow = edge;
      arrowAge = 0;
    }
    arrowAge++;
    if (manual > 0) manual--;

    if (s.mode === 'grind' || s.mode === 'lip') {
      if (pressed & action.ollie) exit(true);
      else if (!ferry && balance(held, rng)) return 'bail';
      else if (s.mode === 'grind') {
        if (!ferry) s.speed = Math.max(0, s.speed - (rules.railDrag + rules.gravity * tangent.y) * dt);
        v.copy(tangent).multiplyScalar(s.speed);
        if (end.distanceTo(p) <= s.speed * dt || !s.speed) {
          if (s.speed) p.copy(end);
          if (ferry) s.taxi = 'complete';
          exit(false);
        } else p.addScaledVector(v, dt);
      }
      return 'locked';
    }
    if (!immunity && buffer && s.speed >= rules.railMinSpeed && snap()) return 'locked';
    if (!s.grounded && s.mode !== 'vert' && !immunity && (held & grip) &&
        s.speed >= rules.wallrideMinSpeed && wall()) {
      if (s.mode !== 'wallride') elapsed = 0;
      s.mode = 'wallride';
      s.upright = true;
      v.addScaledVector(wallNormal, -v.dot(wallNormal));
      elapsed += dt;
      if (pressed & action.ollie || elapsed >= rules.wallrideMaxSeconds) {
        s.wallie = !!(pressed & action.ollie);
        exit(s.wallie);
        v.addScaledVector(wallNormal, rules.wallKick);
        s.yaw = Math.atan2(v.z, v.x);
      }
      return 'free';
    }
    if (s.mode === 'wallride') exit(false);
    if (s.mode === 'manual') {
      if ((released & action.ollie) || !s.speed) { s.mode = 'grounded'; reset(); }
      else if (balance(held, rng)) return 'bail';
    }
    return 'free';
  }

  function after() {
    if (manual && s.mode === 'grounded' && s.speed > 0) {
      s.mode = 'manual';
      s.upright = true;
      s.balance = elapsed = manual = lastArrow = 0;
    }
  }
  return { step, after, reset };
}
