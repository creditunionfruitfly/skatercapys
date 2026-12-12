import { Vector3 } from 'three';
import rules from '../../data/physics.json' with { type: 'json' };
import { action, type Frame } from '../input/actions.ts';
import { dt } from '../core/loop.ts';
import type { World } from './world.ts';

export function createRide(world: World) {
  const position = world.spawn.clone(), velocity = new Vector3();
  const state = {
    position, velocity, yaw: world.yaw, upright: false, grounded: true, pushes: 0,
    speed: 0, pitch: 0, cooldown: 0, impact: 0, substeps: 1,
  };

  function step({ held, released }: Frame) {
    if (state.grounded) {
      state.cooldown = Math.max(0, state.cooldown - 1);
      if ((held & action.push) && !state.cooldown && state.speed < rules.maxPush) {
        state.cooldown = Math.round(rules.pushInterval / dt);
        state.speed = Math.min(rules.maxPush, state.speed + (state.upright ? rules.pushStanding : rules.pushLow));
        if (++state.pushes >= rules.popUpMinPushes && state.speed >= rules.maxPush * rules.popUpFraction) state.upright = true;
      }
      const steer = Number(!!(held & action.right)) - Number(!!(held & action.left));
      const rate = rules.turnRateSlow + (rules.turnRateAtMaxSpeed - rules.turnRateSlow) * state.speed / rules.maxSpeed;
      state.yaw += steer * rate * dt * Math.PI / 180;
      state.speed = Math.max(0, state.speed - ((held & action.brake) ? rules.brake : rules.friction) * dt);
      velocity.set(Math.cos(state.yaw) * state.speed, 0, Math.sin(state.yaw) * state.speed);
      if (released & action.ollie) {
        state.grounded = false;
        state.upright = true;
        velocity.y = rules.ollieSpeed;
      }
    }
    state.substeps = velocity.length() > 10 ? 2 : 1;
    const h = dt / state.substeps;
    state.impact = 0;
    for (let i = 0; i < state.substeps; i++) {
      velocity.y -= rules.gravity * h * 0.5;
      state.impact = Math.max(state.impact, world.sweep(position, velocity, h, state.yaw, state.upright));
      velocity.y -= rules.gravity * h * 0.5;
      const surface = world.ground(position, state.yaw);
      const onGround = velocity.y <= 0 && position.y <= surface.height + (state.grounded ? 0.18 : 1e-6);
      if (onGround) {
        position.y = surface.height;
        velocity.y = 0;
        const n = surface.normal;
        state.pitch = Math.atan2(-n.x * Math.cos(state.yaw) - n.z * Math.sin(state.yaw), n.y);
      }
      state.grounded = onGround;
    }
    state.speed = Math.hypot(velocity.x, velocity.z);
    if (position.y < -3) {
      position.copy(world.spawn);
      velocity.setScalar(0);
      Object.assign(state, { speed: 0, pushes: 0, yaw: world.yaw, upright: false, grounded: true, pitch: 0 });
    }
  }
  return { state, step };
}
