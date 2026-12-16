import { DoubleSide, Line3, MathUtils, Ray, Vector3 } from 'three';
import rules from '../../data/physics.json' with { type: 'json' };
import { dt } from '../core/loop.ts';
import { createRng, type Rng } from '../core/rng.ts';
import { action, type Frame } from '../input/actions.ts';
import type { RideState } from './ride.ts';
import type { World } from './world.ts';

const grip = action.trick | action.grind;
const directions = action.push | action.brake | action.left | action.right;

export function skateLines(world: World, s: RideState, cableStarts:readonly string[] = [],
  heldGrinds:readonly string[] = []) {
  const { position: p, velocity: v } = s;
  const rails: { name: string; line: Line3; material: string; ferrySpeed?: number; boardingLength?: number;
    next: number; previous: number; length: number; cableTail?:number }[] = [];
  world.scene.traverse(node => {
    if (!/^(rail|ledge|coping)_/.test(node.name)) return;
    const points = node.userData.points;
    if (!Array.isArray(points) || points.length < 6 || points.length % 3 || !points.every(Number.isFinite)) {
      throw new Error('Invalid rail points '+node.name);
    }
    const first = rails.length;
    let length = 0;
    for (let i = 3; i < points.length; i += 3) {
      const { material, boardingLength, ferrySpeed } = node.userData;
      const line = new Line3(new Vector3().fromArray(points, i - 3), new Vector3().fromArray(points, i));
      const span = line.distance();
      if (span <= .001) throw new Error('Degenerate rail segment '+node.name);
      length += span;
      rails.push({ name: node.name, material, boardingLength, ferrySpeed, line, length,
        next:i+3 < points.length ? rails.length+1 : -1, previous:i > 3 ? rails.length-1 : -1 });
    }
    if (first === rails.length) return;
    const last = rails.length - 1;
    if (rails[first]!.line.start.distanceToSquared(rails[last]!.line.end) < .0001) {
      rails[first]!.previous = last;
      rails[last]!.next = first;
    }
    for (let i=first;i<=last;i++) {
      const rail = rails[i]!;
      if (cableStarts.includes(rail.name)) rail.cableTail=length-rail.length;
      rail.length = length;
    }
  });
  const posts = rails.filter(r=>r.previous===-1 && cableStarts.includes(r.name));
  const approaches = rails.filter(r=>heldGrinds.includes(r.name));
  const approachCos = Math.cos(MathUtils.degToRad(rules.heldGrindAngle));
  const entryCos = Math.cos(MathUtils.degToRad(rules.cableMountAngle));
  let segment: typeof rails[number] | undefined, forward = true;
  const nearest = new Vector3(), tangent = new Vector3(), end = new Vector3();
  const next = new Vector3();
  const ray = new Ray(), wallNormal = new Vector3();
  const fallback = createRng('testpark').fork('simulation');
  let buffer = 0, elapsed = 0, lastArrow = 0, arrowAge = 0, manual = 0, immunity = 0;
  let airTap = false, upTap = false, chord = 0;
  let drift = 0, ferry = false, gripUsed = false;
  function reset() {
    buffer = elapsed = lastArrow = arrowAge = manual = 0;
    airTap = upTap = s.railPending = false;
    s.balance = 0;
    s.rail = '';
    segment = undefined;
    ferry = false;
  }

  // Forgive sideways aim while retaining the original vertical and forward reach.
  function airDistance(point: Vector3, x: number, z: number, name: string) {
    const dx = nearest.x - point.x, dz = nearest.z - point.z;
    const ahead = dx * x + dz * z;
    if (ahead < -1e-6) return Infinity;
    const side = (dz * x - dx * z) * rules.railSnapRadius / rules.railAirWidth;
    // A fast rising board may clear the lip between two key samples. Test
    // the last tick of vertical travel so Up + W still has chord grace.
    const rise = s.mode === 'vert' && name.startsWith('coping_') ? Math.max(0, v.y * dt) : 0;
    const dy = point.y - nearest.y;
    return Math.hypot(ahead, side, dy > 0 ? Math.max(0, dy - rise) : dy);
  }

  function blockedExit(point: Vector3, direction: number) {
    ray.origin.copy(point).y += .3;
    ray.direction.copy(tangent).multiplyScalar(direction);
    return !!world.bvh.raycastFirst(ray, DoubleSide, 0, rules.railSnapRadius);
  }

  function snap(held: number, post?: typeof rails[number], early=false) {
    let selected: typeof rails[number] | undefined;
    let range = rules.railSnapRadius;
    const x = Math.cos(s.yaw), z = Math.sin(s.yaw);
    for (const rail of early ? approaches : rails) {
      if (post && post !== rail) continue;
      if (early) {
        rail.line.delta(tangent).normalize();
        if (Math.abs(tangent.x*x+tangent.z*z)<approachCos) continue;
      }
      rail.line.closestPointToPoint(p, true, nearest);
      // Only the basking animal is solid. The rest of the spline is its swim path.
      if (rail.boardingLength && nearest.distanceTo(rail.line.start) > rail.boardingLength) continue;
      let d = nearest.distanceTo(p);
      if (airTap && !early) {
        // The ferry is a gag with its own boarding zone. Keep it on explicit grip.
        if (rail.ferrySpeed) {
          if (upTap || buffer <= rules.railAirBufferTicks - rules.railBufferTicks) continue;
        } else {
          d = airDistance(p, x, z, rail.name);
          // Include the fall when deciding whether W could still catch this line.
          // A horizontal-only estimate can award a flip just before the grind.
          const time = buffer * dt;
          const reach = time * Math.hypot(s.speed, Math.abs(v.y) + rules.gravity * time / 2);
          if (d <= rules.railSnapRadius + reach) s.railPending = true;
          if (upTap && d <= range && buffer > 1) {
            // Allow a slightly staggered Up + W plant or Up–Down manual.
            // Commit immediately on the last reachable tick of a jump.
            next.copy(p).addScaledVector(v, dt);
            next.y -= rules.gravity * dt * dt / 2;
            const descending = s.mode === 'air' && v.y < 0;
            const landing = descending && next.y <= world.ground(next, s.yaw).height + 1e-6;
            const grace = rules.railAirBufferTicks - buffer < rules.railChordTicks;
            const ahead = (nearest.x - p.x) * x + (nearest.z - p.z) * z;
            const above = descending && next.y > nearest.y && ahead < s.speed * dt;
            if (!landing && (grace || above)) {
              rail.line.closestPointToPoint(next, true, nearest);
              if (airDistance(next, x, z, rail.name) <= rules.railSnapRadius) continue;
            }
          }
        }
      }
      if (d <= range) { range = d; selected = rail; }
    }
    if (!selected) return false;
    if (post) s.speed = Math.max(s.speed,rules.cableMountSpeed);
    selected.line.closestPointToPoint(p, true, p);
    selected.line.delta(tangent).normalize();
    let dot = selected.ferrySpeed ? 0 : tangent.x * x + tangent.z * z;
    // Vert locks yaw perpendicular to the wall. Carve along the coping on Up,
    // or a neutral W on the way down. W on ascent and W + arrows still plant.
    const arrows = held & directions || chord;
    const carve = upTap || (s.mode === 'vert' && v.y < 0 && !arrows);
    if (carve && selected.name.startsWith('coping_') && Math.abs(dot) < Math.SQRT1_2) {
      const steer = Number(!!(arrows & action.right)) - Number(!!(arrows & action.left));
      if (steer) dot = steer * (tangent.z * x - tangent.x * z);
      else {
        // Prefer the longer ride unless it sends Spike straight into a post.
        const { start, end } = selected.line;
        const longer = p.distanceToSquared(end) >= p.distanceToSquared(start) ? 1 : -1;
        const blocked = blockedExit(end, 1), reverseBlocked = blockedExit(start, -1);
        dot = blocked === reverseBlocked ? longer : blocked ? -1 : 1;
      }
    }
    s.approach = MathUtils.radToDeg(Math.acos(Math.min(1, Math.abs(dot))));
    end.copy(dot < 0 ? selected.line.start : selected.line.end);
    if (dot < 0) tangent.negate();
    const lip = selected.name.startsWith('coping_') && s.approach > 45;
    gripUsed = !!(held & grip);
    s.rail = selected.name;
    segment = selected;
    forward = dot >= 0;
    s.railDistance = 0;
    s.railLength = selected.length;
    s.surface = selected.material;
    ferry = !!selected.ferrySpeed;
    if (selected.ferrySpeed) { s.speed = selected.ferrySpeed; s.taxi = 'start'; }
    s.mode = lip ? 'lip' : 'grind';
    s.grounded = s.upright = true;
    s.spin = s.pitch = s.balance = 0;
    buffer = elapsed = manual = lastArrow = 0;
    airTap = upTap = s.railPending = false;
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

  function step(frame: Frame, rng: Rng = fallback, transferring = false) {
    const { held, pressed, released } = frame;
    if (!(held & grip)) gripUsed = false;
    immunity = Math.max(0, immunity - 1);
    s.railPending = false;
    buffer = Math.max(0, buffer - 1);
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
        // Scrub speed progressively before a short rooftop landing. The
        // remaining cable length sets the braking distance, even after a pop-on.
        if (forward && segment?.cableTail!==undefined) {
          const remaining = segment.cableTail + end.distanceTo(p);
          s.speed = Math.min(s.speed, Math.sqrt(rules.cableExitSpeed**2 + 2*rules.cableBrake*remaining));
        }
        v.copy(tangent).multiplyScalar(s.speed);
        let distance = s.speed * dt;
        // Follow authored bends and closed loops, preserving the unused fraction
        // of each tick. A loop counts only after riding its entire circumference.
        while (segment) {
          const remaining = end.distanceTo(p);
          const prior = s.railDistance;
          s.railDistance += Math.min(distance,remaining);
          if (prior < segment.length-1e-6 && s.railDistance >= segment.length-1e-6) s.railComplete = segment.name;
          if (distance < remaining && s.speed) {
            if (distance === s.speed * dt) p.addScaledVector(v, dt);
            else p.addScaledVector(tangent,distance);
            break;
          }
          if (s.speed) p.copy(end);
          const nextSegment = rails[forward ? segment.next : segment.previous];
          if (!nextSegment || !s.speed) {
            if (ferry) s.taxi = 'complete';
            if (s.speed) s.railComplete = segment.name;
            exit(false);
            break;
          }
          segment = nextSegment;
          distance -= remaining;
          segment.line.delta(tangent).normalize();
          if (!forward) tangent.negate();
          end.copy(forward ? segment.line.end : segment.line.start);
          s.yaw = Math.atan2(tangent.z,tangent.x);
          v.copy(tangent).multiplyScalar(s.speed);
        }
      }
      return 'locked';
    }
    const airborne = s.mode === 'air' || s.mode === 'vert';
    if ((airTap && !airborne) || (upTap && (manual || transferring))) buffer = 0;
    // Only a fresh push while aloft requests a line. A completed manual chord wins.
    const request = airborne && !manual && !transferring && !(held & grip) && (pressed & action.push);
    if ((pressed & grip) || request) {
      airTap = airborne;
      upTap = !(pressed & grip);
      chord = (held | pressed) & directions;
      buffer = airTap ? rules.railAirBufferTicks : rules.railBufferTicks;
    }
    if (!immunity && buffer && s.speed >= rules.railMinSpeed && snap(held)) return 'locked';
    // A held button can line up a marked floor grind from either direction.
    // Give explicit taps, manual chords and ollies priority. One grip per hold
    // prevents an automatic remount when the rider exits a loop.
    if (approaches.length && !immunity && !buffer && !edge && !manual && !gripUsed &&
        s.mode==='grounded' && s.speed>=rules.railMinSpeed && (held & grip) &&
        !((held|released) & action.ollie) && snap(held,undefined,true)) return 'locked';
    // A marked cable starts at a solid post. A rider who reaches it before
    // tapping Grind can still push off in the wire direction. Check the same
    // reach as normal grinds, only at the takeoff, never along the span.
    if (!immunity && posts.length && !manual &&
        (s.mode==='grounded' ? (pressed|held)&grip : s.mode==='air' && (pressed&grip))) {
      for (const post of posts) {
        if (post.line.start.distanceToSquared(p) > rules.railSnapRadius**2) continue;
        post.line.delta(tangent).normalize();
        if (tangent.x*Math.cos(s.yaw)+tangent.z*Math.sin(s.yaw)<entryCos) continue;
        if (snap(held,post)) return 'locked';
      }
    }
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
