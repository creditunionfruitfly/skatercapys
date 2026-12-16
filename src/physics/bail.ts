import { Vector3 } from 'three';
import rules from '../../data/physics.json' with { type: 'json' };
import { dt } from '../core/loop.ts';
import type { RideState } from './ride.ts';
import type { World } from './world.ts';

export function recovery(world: World, s: RideState, slideRamp: () => boolean) {
  const { position: p, velocity: v, boardPosition: board } = s;
  const flight = new Vector3();
  function start() {
    s.mode = 'bail';
    s.recoveryPhase = 'fall';
    s.bailTicks = s.recoveryTick = 0;
    s.upright = s.boosted = false;
    s.spin = s.charge = 0;
    board.copy(p);
    s.boardAngle = 0;
    flight.copy(v).multiplyScalar(0.7);
    flight.y = 2.3;
    flight.z -= Math.cos(s.yaw);
    flight.x += Math.sin(s.yaw);
  }
  function reset(respawn: boolean) {
    if (respawn) {
      const nearest = world.spawns.reduce((a, b) => a.position.distanceToSquared(p) < b.position.distanceToSquared(p) ? a : b);
      p.copy(nearest.position);
      s.yaw = Number(nearest.userData.yaw);
      s.respawned = true;
      s.impact = 0;
    }
    s.surface = world.floor;
    v.setScalar(0);
    board.copy(p);
    s.grounded = true;
    s.upright = s.boosted = s.nollie = s.backwards = false;
    s.speed = s.cooldown = s.pushes = s.pitch = s.charge = s.spin = s.recoveryTick = 0;
    s.mode = 'grounded';
    s.recoveryPhase = 'none';
  }
  function step() {
    s.bailTicks++;
    s.recoveryTick++;
    if (s.recoveryPhase === 'fall' || s.recoveryPhase === 'slide') {
      if (!slideRamp()) {
        const speed = Math.hypot(v.x, v.z);
        const drag = Math.max(0, 1 - rules.slideFriction * dt / (speed || 1));
        v.x *= drag;
        v.z *= drag;
        v.y -= rules.gravity * dt;
        world.sweep(p, v, dt, s.yaw, false);
        const { height } = world.ground(p, s.yaw);
        s.grounded = p.y <= height + 1e-6;
        if (s.grounded) { p.y = height; v.y = 0; }
        s.speed = speed * drag;
      }
      flight.y -= rules.gravity * dt;
      board.addScaledVector(flight, dt);
      s.boardAngle += flight.length() * dt * 3;
      const floor = world.surfaceHeight(board);
      if (board.y <= floor) {
        board.y = floor;
        flight.multiplyScalar(0.66);
        flight.y *= -0.6;
      }
      if (s.recoveryTick >= rules.fallTicks && s.recoveryPhase === 'fall') {
        s.recoveryPhase = 'slide';
        s.recoveryTick = 0;
      }
      else if (s.recoveryPhase === 'slide' && s.speed === 0 && s.grounded) {
        s.recoveryPhase = 'shake';
        s.recoveryTick = 0;
      }
    } else if (s.recoveryPhase === 'shake' && s.recoveryTick >= rules.shakeTicks) {
      s.recoveryPhase = 'remount';
      s.recoveryTick = 0;
    } else if (s.recoveryPhase === 'remount') {
      board.lerp(p, 1 / (rules.remountTicks - s.recoveryTick + 1));
      s.boardAngle *= 0.8;
      if (s.recoveryTick >= rules.remountTicks) reset(false);
    }
  }
  return { start, step, reset };
}
