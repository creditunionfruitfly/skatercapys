import { MathUtils } from 'three';
import rules from '../../data/physics.json' with { type: 'json' };
import { dt } from '../core/loop.ts';
import { action, type Frame } from '../input/actions.ts';
import { button } from '../input/layouts.ts';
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
  let queued: Ramp | undefined;
  let queueTicks = 0, queuedCharge = 0;
  let pump = 0, available = 0, lift = 0;
  let popWork: number | undefined;
  const edge = (r: Ramp) => r.x + r.dir * r.height;
  const inside = (r: Ramp) => Math.abs(p.z - r.z) <= r.width / 2;
  const height = (r: Ramp, angle: number) => (r.y ?? 0) + r.height * (1 - Math.cos(angle));
  const rim = (r: Ramp) => (r.y ?? 0) + r.height;
  // Buffer a release on the last stretch of flat. The board still rolls and steers
  // normally until it reaches this specific wall, rather than jumping into its face.
  function bufferOllie() {
    if (s.speed < rules.halfpipePumpStart) return false;
    const forward = Math.cos(s.yaw);
    for (const r of world.ramps) {
      if (!r.halfpipe || forward * r.dir <= .65 || Math.abs((r.y ?? 0) - p.y) > .25) continue;
      const seconds = (r.x - p.x) / (s.speed * forward);
      if (seconds < 0 || seconds > rules.halfpipeOllieLeadSeconds ||
          Math.abs(p.z + s.speed * Math.sin(s.yaw) * seconds - r.z) > r.width / 2) continue;
      queued = r;
      queueTicks = Math.ceil(rules.halfpipeOllieLeadSeconds / dt);
      queuedCharge = s.charge;
      s.charge = 0;
      return true;
    }
    return false;
  }
  function popUp(charge: number) {
    const speed = rules.ollieSpeed * (1 + charge * rules.ollieChargeBonus);
    if (!ramp?.halfpipe) along = Math.hypot(along, speed);
    else if (popWork === undefined) {
      // Use one release per wall. Any work above the speed cap stays vertical,
      // even when there is no headroom for a faster ride up the curve.
      const work = speed * speed / 2;
      popWork = Math.min(available, work);
      lift += work * rules.halfpipeOllieWorkScale - popWork;
      along = Math.sqrt(along * along + 2 * popWork);
    }
    s.charge = 0;
  }
  function lock(r: Ramp, angle: number, speed: number) {
    ramp = r;
    s.surface = r.material;
    slope = angle;
    along = speed;
    s.grounded = true;
    s.mode = 'grounded';
    s.upright = true;
  }
  function leave() {
    queued = ramp = target = undefined;
    pump = available = lift = revert = 0;
    popWork = undefined;
  }

  function step({ pressed, held, released }: Frame) {
    const pop = pressed & (action.ollie | action.revert);
    if (!ramp) {
      if (queued && --queueTicks < 0) queued = undefined;
      for (const r of world.ramps) {
        if (!inside(r)) continue;
        const distance = (p.x - r.x) * r.dir;
        if (distance < -0.001 || distance > r.height) continue;
        const angle = Math.asin(Math.max(0, distance) / r.height);
        const clearance = p.y - height(r, angle);
        if (s.grounded && s.speed > 0 && Math.cos(s.yaw) * r.dir > 0.65 && Math.abs(clearance) < 0.25) {
          lock(r, angle, s.speed);
          if (r.halfpipe) {
            // Bound the rolling work (J/kg) by the normal speed limit. The
            // one-time launch impulse is independent of the rolling cap.
            const limit = (rules.maxSpeed + s.speedBonus) * (s.boosted ? 1.1 : 1);
            available = Math.max(0, (limit ** 2 - s.speed ** 2) / 2);
            const effort = MathUtils.smoothstep(s.speed, rules.halfpipePumpStart, rules.halfpipePumpFull);
            pump = Math.min(available, rules.halfpipePumpWork * effort);
            lift = rules.halfpipeLaunchWork * effort;
            available -= pump;
            if (queued === r) popUp(queuedCharge);
          }
          queued = undefined;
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
          && v.y >= 0 && apex > Math.max(rim(r), rim(ramp)) + 0.035);
        if (target) s.transfer = true;
        else revert = Math.round(rules.revertSeconds / dt);
      }
      const origin = target ?? ramp;
      const touchdown = height(origin, launch);
      if (target && p.y >= rim(ramp)) {
        const remaining = (v.y + Math.sqrt(Math.max(0, v.y ** 2 + 2 * rules.gravity * (p.y - rim(target))))) / rules.gravity;
        const goal = target.x + target.dir * target.height * Math.sin(launch);
        v.x = (goal - p.x) / Math.max(dt, remaining);
      } else if (target && v.y < 0) {
        v.x = 0;
      }
      if (ramp.halfpipe && !target) {
        // Steer the return along the coping without drifting off the end.
        // A quick directional trick tap barely moves the board.
        const input = Number(!!(held & action.right)) - Number(!!(held & action.left));
        const trick = held & (button.trick | button.flip | button.grab | button.grind);
        const sideways = trick ? 0 : input * ramp.dir * rules.halfpipeCarveSpeed;
        const delta = rules.halfpipeCarveAcceleration * dt;
        const limit = ramp.width / 2;
        v.z += MathUtils.clamp(sideways - v.z, -delta, delta);
        v.z = MathUtils.clamp(v.z, (ramp.z - limit - p.z) / dt, (ramp.z + limit - p.z) / dt);
      } else v.z = 0;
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
        // Bank into the carve over the apex, flattening as the board
        // tips back towards the wall. Spins keep the same board normal.
        const carve = ramp.dir * v.z / rules.halfpipeCarveSpeed;
        s.roll = MathUtils.degToRad(rules.halfpipeCarveRoll) * carve * Math.cos(s.pitch) ** 2;
        revert = Math.max(0, revert - 1);
        return true;
      }
    } else {
      s.spin = 0;
      if (held & action.ollie) s.charge = Math.min(1, s.charge + dt / rules.chargeSeconds);
      if (released & action.ollie && along > 0) popUp(s.charge);
      // Spread the pump over the arc. Compression on descent absorbs the pump
      // and ollie work, keeping the entry speed (less drag) on the next flat.
      const assist = (pump + (along < 0 ? popWork ?? 0 : 0)) / (ramp.height * launch);
      const gravity = rules.gravity * Math.sin(slope);
      // Near the flat, rolling resistance must not reverse a slow rollback every tick.
      const drag = along < 0 && gravity <= rules.friction ? 0 : rules.friction;
      const acceleration = assist - gravity - Math.sign(along) * drag;
      const previous = slope;
      slope += (along * dt + acceleration * dt * dt / 2) / ramp.height;
      // The last fractional step to the coping must not add energy on return.
      const next = MathUtils.clamp(slope, 0, launch);
      const climb = height(ramp, next) - height(ramp, previous);
      const work = rules.gravity * climb + drag * Math.abs(next - previous) * ramp.height
        - assist * (next - previous) * ramp.height;
      const updated = along + acceleration * dt;
      const squared = along * along - 2 * work;
      along = squared > 0 ? Math.sign(updated) * Math.sqrt(squared) : updated;
    }
    const direction = Math.sign(along || 1) * ramp.dir;
    const returning = along < 0;
    if (Math.cos(s.yaw) * direction < 0 && !s.reverted) s.backwards = !s.backwards;
    s.yaw = direction > 0 ? 0 : Math.PI;
    s.speed = Math.min(Math.abs(along), (rules.maxSpeed + s.speedBonus) * (s.boosted ? 1.1 : 1));
    if (slope <= 0 && returning) {
      p.set(ramp.x + ramp.dir * ramp.height * slope, ramp.y ?? 0, p.z);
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
      s.vertPop = popWork !== undefined;
      s.grounded = false;
      if (ramp.halfpipe) s.charge = 0;
      returnSpeed = s.speed;
      // Convert the last extension to lift at the lip. Reconnect at the
      // original rolling speed so a taller flight cannot accelerate the next lap.
      v.set(0, Math.sqrt(s.speed ** 2 + 2 * lift), 0);
    }
    return true;
  }
  // A missed landing still follows the return arc. The flat, horizontal
  // recovery capsule would straddle the steep face and resolve underneath it.
  const coast = { held: 0, pressed: 0, released: 0 };
  function slide() { return !!ramp && step(coast); }
  return { step, leave, slide, bufferOllie, get current() { return ramp; }, get transferring() { return !!target; } };
}
