import { MathUtils } from 'three';
import rules from '../../data/physics.json' with { type: 'json' };
import { dt } from '../core/loop.ts';
import { action, type Frame } from '../input/actions.ts';
import type { RideState } from './ride.ts';
import type { Ramp, World } from './world.ts';

/** Integrate along the authored circular transition, then lock the vert line over the launch point. */
export function transitions(world: World, s: RideState) {
  const { position: p, velocity: v } = s;
  const launch = MathUtils.degToRad(rules.vertAngle);
  let ramp: Ramp | undefined;
  let slope = 0, along = 0, revert = 0;
  let target: Ramp | undefined;
  let returnSpeed = 0;
  const edge = (r: Ramp) => r.x + r.dir * r.height;
  const inside = (r: Ramp) => Math.abs(p.z - r.z) <= r.width / 2;
  const height = (r: Ramp, angle: number) => r.height * (1 - Math.cos(angle));
  function lock(r: Ramp, angle: number, speed: number) {
    ramp = r;
    s.surface = r.material;
    slope = angle;
    along = speed;
    s.grounded = true;
    s.mode = 'grounded';
    s.upright = true;
  }
  function leave() { ramp = target = undefined; revert = 0; }

  function step({ pressed, held, released }: Frame) {
    const pop = pressed & (action.ollie | action.revert);
    if (!ramp) {
      for (const r of world.ramps) {
        if (!inside(r)) continue;
        const distance = (p.x - r.x) * r.dir;
        if (distance < -0.001 || distance > r.height) continue;
        const angle = Math.asin(Math.max(0, distance) / r.height);
        const clearance = p.y - height(r, angle);
        if (s.grounded && s.speed > 0 && Math.cos(s.yaw) * r.dir > 0.65 && Math.abs(clearance) < 0.25) {
          lock(r, angle, s.speed);
          break;
        }
        if (pop && !s.grounded && clearance >= 0 && clearance <= rules.dropHeight) {
          lock(r, angle, -Math.hypot(s.speed, v.y));
          s.acidDrop = true;
          break;
        }
      }
      if (!ramp) return false;
    }
    if (s.mode === 'vert') {
      if (pop && !target) {
        // A pair of nearby copings is not enough if the board cannot clear the deck.
        const ascent = Math.max(0, v.y);
        const apex = p.y + ascent * ascent / (2 * rules.gravity);
        target = world.ramps.find(r => inside(r) && ramp && r.dir === -ramp.dir
          && Math.abs(edge(r) - edge(ramp)) <= rules.transferDistance
          && v.y >= 0 && apex > Math.max(r.height, ramp.height) + 0.035);
        if (target) s.transfer = true;
        else revert = Math.round(rules.revertSeconds / dt);
      }
      const origin = target ?? ramp;
      const touchdown = height(origin, launch);
      if (target && p.y >= ramp.height) {
        const remaining = (v.y + Math.sqrt(Math.max(0, v.y ** 2 + 2 * rules.gravity * (p.y - target.height)))) / rules.gravity;
        const goal = target.x + target.dir * target.height * Math.sin(launch);
        v.x = (goal - p.x) / Math.max(dt, remaining);
      } else if (target && v.y < 0) {
        v.x = 0;
      }
      p.addScaledVector(v, dt);
      p.y -= rules.gravity * dt * dt / 2;
      v.y -= rules.gravity * dt;
      s.pitch = Math.atan2(v.y, 4);
      if (p.y <= touchdown && v.y < 0) {
        s.landed = true;
        s.landedSpeed = -v.y;
        s.missed = Math.abs(s.spin - 180 * Math.round(s.spin / 180)) > rules.landingHeadingTolerance;
        if (Math.cos(MathUtils.degToRad(s.spin)) < 0) s.backwards = !s.backwards;
        s.reverted = revert > 0;
        lock(origin, launch, -returnSpeed);
        target = undefined;
        revert = 0;
      } else {
        revert = Math.max(0, revert - 1);
        return true;
      }
    } else {
      s.spin = 0;
      if (held & action.ollie) s.charge = Math.min(1, s.charge + dt / rules.chargeSeconds);
      if (released & action.ollie && along > 0) {
        along = Math.hypot(along, rules.ollieSpeed * (1 + s.charge * rules.ollieChargeBonus));
        s.charge = 0;
      }
      const acceleration = -rules.gravity * Math.sin(slope) - Math.sign(along) * rules.friction;
      const previous = slope;
      slope += (along * dt + acceleration * dt * dt / 2) / ramp.height;
      // The last fractional step to the coping must not add energy on return.
      const next = MathUtils.clamp(slope, 0, launch);
      const climb = height(ramp, next) - height(ramp, previous);
      const work = rules.gravity * climb + rules.friction * Math.abs(next - previous) * ramp.height;
      const updated = along + acceleration * dt;
      const squared = along * along - 2 * work;
      along = squared > 0 ? Math.sign(updated) * Math.sqrt(squared) : updated;
    }
    const direction = Math.sign(along || 1) * ramp.dir;
    const returning = along < 0;
    if (Math.cos(s.yaw) * direction < 0 && !s.reverted) s.backwards = !s.backwards;
    s.yaw = direction > 0 ? 0 : Math.PI;
    s.speed = Math.min(Math.abs(along), rules.maxSpeed * (s.boosted ? 1.1 : 1));
    if (slope <= 0 && returning) {
      p.set(ramp.x + ramp.dir * ramp.height * slope, 0, p.z);
      v.set(direction * s.speed, 0, 0);
      s.pitch = 0;
      leave();
      return true;
    }
    slope = MathUtils.clamp(slope, 0, launch);
    p.set(ramp.x + ramp.dir * ramp.height * Math.sin(slope), height(ramp, slope), p.z);
    s.pitch = returning ? -slope : slope;
    v.set(direction * s.speed * Math.cos(slope), along * Math.sin(slope), 0);
    if (slope >= launch && along > 0) {
      s.mode = 'vert';
      s.grounded = false;
      returnSpeed = s.speed;
      v.set(0, s.speed, 0);
    }
    return true;
  }
  return { step, leave };
}
