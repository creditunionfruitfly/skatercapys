import { MathUtils, Vector3 } from 'three';
import rules from '../../data/physics.json' with { type: 'json' };
import { action, type Frame } from '../input/actions.ts';
import { dt } from '../core/loop.ts';
import type { Rng } from '../core/rng.ts';
import { skateLines } from './lines.ts';
import { recovery } from './bail.ts';
import { transitions } from './transitions.ts';
import { landing } from './landing.ts';
import type { LoopRide } from './loop-world.ts';
import type { Ramp, World } from './world.ts';

export type RideState = ReturnType<typeof createRide>['state'];

interface Terrain {
  climbAssist?:boolean;
  cableStarts?:readonly string[];
  heldGrinds?:readonly string[];
  pumpLanes?:readonly {x:number;width:number;minY?:number;fromZ:number;toZ:number}[];
}
export function createRide(world: World, assisted = false, terrain:Terrain = {}) {
  const {pumpLanes} = terrain;
  const position = world.spawn.clone(), velocity = new Vector3();
  const state = {
    position, velocity, yaw: world.yaw, upright: false, grounded: true, pushes: 0,
    charge: 0, spin: 0, idle: 0, backwards: false, nollie: false, boosted: false,
    mode: 'grounded' as 'grounded' | 'air' | 'vert' | 'bail' | 'manual' | 'grind' | 'lip' | 'wallride',
    loop: undefined as LoopRide | undefined,
    get transition(): Ramp | undefined { return ramp.current; },
    rail: '', railPending: false, approach: 0, balance: 0, noseManual: false, wallie: false, wallSide: 0, wallContact: new Vector3(),
    recoveryPhase: 'none' as 'none' | 'fall' | 'slide' | 'shake' | 'remount',
    bailTicks: 0, recoveryTick: 0, boardPosition: position.clone(), boardAngle: 0,
    reverted: false, transfer: false, acidDrop: false, flick: false, vertPop: false,
    landed: false, landedSpeed: 0, missed: false, assisted,
    speed: 0, speedBonus: 0, pitch: 0, roll: 0, cooldown: 0, impact: 0, substeps: 1,
    railDistance: 0, railLength: 0, railComplete: '', launch, crash,
    surface: world.floor, splash: false, respawned: false, taxi: '' as '' | 'start' | 'complete',
  };

  const beforeLoop = new Vector3();
  const ramp = transitions(world, state);
  const bail = recovery(world, state, ramp.slide);
  const lines = skateLines(world, state, terrain.cableStarts, terrain.heldGrinds);
  const hillStarts = world.scene.getObjectByName('col_floor')?.userData.pumpHills;
  let rescue = 0, tick = 0;
  function crash() {
    if (state.mode === 'bail') return;
    state.loop = undefined;
    ramp.leave();
    lines.reset();
    bail.start();
  }
  function launch(x: number, y: number, z: number) {
    if (state.mode === 'bail') return;
    state.loop = undefined;
    ramp.leave();
    lines.reset();
    state.mode = 'air';
    state.grounded = false;
    state.upright = true;
    state.spin = state.pitch = state.charge = 0;
    state.speed = Math.hypot(x,z);
    if (state.speed > 0) state.yaw = Math.atan2(z,x);
    velocity.set(x,y,z);
  }
  function advance(frame: Frame, rng?: Rng) {
    const { held, pressed, released } = frame;
    state.wallie = state.reverted = state.transfer = state.acidDrop = state.flick = state.vertPop = false;
    state.landed = state.missed = false;
    state.roll = 0;
    state.taxi = '';
    state.railComplete = '';
    world.movePlatforms(++tick, position, state.mode === 'grounded' || state.mode === 'manual');
    state.splash = state.respawned = false;
    if (rescue) {
      if (--rescue === 0) {
        bail.reset(true);
        state.mode = 'bail';
        state.recoveryPhase = 'shake';
      }
      else { state.recoveryTick++; state.bailTicks++; }
      return;
    }
    const { min, max } = world.area;
    const outside = position.x < min.x || position.x > max.x || position.z < min.z || position.z > max.z;
    if (world.hazards.some(box => box.containsPoint(position)) || outside && world.water) {
      state.loop = undefined;
      // Keep the bail visible before rescue so the scoring reducer drops the combo.
      ramp.leave();
      lines.reset();
      bail.start();
      rescue = rules.fallTicks;
      state.splash = true;
      state.speed = 0;
      velocity.setScalar(0);
      return;
    }
    if (position.y < -3 || outside) {
      state.loop = undefined;
      ramp.leave();
      lines.reset();
      return bail.reset(true);
    }
    if (state.mode === 'bail') { lines.reset(); return bail.step(); }
    if (state.loop) {
      const active=state.loop, t=active.state;
      const release=active.release(frame);
      if (release===undefined) active.advance();
      position.copy(t.center);
      velocity.copy(t.velocity);
      state.speed=release ?? t.speed;
      if (release!==undefined) velocity.setLength(release);
      state.substeps=t.substeps;
      state.surface='wood';
      // Yaw is undefined on a vertical tangent. The actual board and
      // camera use the full contact frame throughout the turn.
      if (t.s<=0 || t.s>=active.length) state.yaw=Math.atan2(t.tangent.z,t.tangent.x);
      if (!t.done && release===undefined) return;
      if (t.returning) {
        state.yaw+=Math.PI;
        state.backwards=!state.backwards;
      }
      state.loop=undefined;
      if (t.done) return;
    }
    const result = lines.step(frame, rng, ramp.transferring);
    if (result !== 'free') {
      ramp.leave();
      if (result === 'bail') bail.start();
      return;
    }
    if (!state.grounded) {
      const turn = Number(!!(held & action.spinRight)) - Number(!!(held & action.spinLeft));
      state.spin += turn * rules.airSpin * dt;
    }
    if (ramp.step(frame)) {
      if (state.missed) bail.start();
      state.flick = state.landed && state.landedSpeed >= rules.heavyLandingSpeed;
      return;
    }
    const limit = (rules.maxSpeed + state.speedBonus) * (state.boosted ? 1.1 : 1);
    const manual = state.mode === 'manual';
    // Local banks can use the same uphill stroke as a hilly venue without
    // changing the approach speed at its original scored ramps.
    const lane = state.grounded && state.pitch > 0 && pumpLanes?.some(bank=>
      position.z>=bank.fromZ && position.z<=bank.toZ && Math.abs(position.x-bank.x)<=bank.width/2 &&
      (bank.minY===undefined || position.y>=bank.minY));
    const climbAssist = terrain.climbAssist || lane;
    if (state.grounded) {
      state.cooldown = Math.max(0, state.cooldown - 1);
      if (!manual && (held & action.push) && !state.cooldown && state.speed < rules.maxPush + state.speedBonus) {
        state.cooldown = Math.round(rules.pushInterval / dt);
        state.speed = Math.min(rules.maxPush + state.speedBonus, state.speed + (state.upright ? rules.pushStanding : rules.pushLow));
        if (++state.pushes >= rules.popUpMinPushes && state.speed >= rules.maxPush * rules.popUpFraction) state.upright = true;
      }
      if (pressed & action.spinLeft) state.backwards = !state.backwards;
      if (pressed & (action.spinRight | action.nollie)) state.nollie = !state.nollie;
      state.spin = 0;
      const steer = Number(!!(held & action.right)) - Number(!!(held & action.left));
      const rate = rules.turnRateSlow + (rules.turnRateAtMaxSpeed - rules.turnRateSlow) * state.speed / rules.maxSpeed;
      state.yaw += steer * rate * dt * Math.PI / 180;
      const slope = Math.sin(state.pitch);
      // Long street banks can start a metre from spawn. While actively
      // pushing, pump enough to keep the first low-stance stroke moving
      // uphill until the next one. Unpowered coasting still rolls back.
      const uphill = (hillStarts || lane) && (held & action.push) && slope > 0;
      const drag = uphill ? Math.min(rules.gravity*slope,rules.pushLow/(2*rules.pushInterval)) : rules.gravity*slope;
      // Extend the stroke on a climb, fading as Spike reaches cruising speed.
      // No work is added when coasting, braking, balancing or riding a transition.
      const effort = climbAssist && uphill && !manual && !(held & action.brake)
        ? Math.max(0, 1 - state.speed / ((rules.maxPush + state.speedBonus) * rules.climbCruiseFraction)) : 0;
      const drive = Math.min(rules.climbDrive, rules.gravity * Math.max(0,slope)) * effort;
      state.speed += (drive - drag) * dt;
      if (state.speed < 0) {
        state.speed *= -1;
        state.yaw += Math.PI;
        state.pitch *= -1;
        state.backwards = !state.backwards;
      }
      state.speed = MathUtils.clamp(state.speed - (!manual && (held & action.brake) ? rules.brake : rules.friction) * dt, 0, limit);
      state.idle = state.speed || (held & action.ollie) ? 0 : state.idle + 1;
      if (state.idle >= rules.idleSeconds / dt) { state.upright = false; state.pushes = 0; }
      velocity.set(Math.cos(state.yaw) * state.speed, 0, Math.sin(state.yaw) * state.speed);
      if (held & action.ollie) state.charge = Math.min(1, state.charge + dt / rules.chargeSeconds);
      if (released & action.ollie && !ramp.bufferOllie()) {
        state.grounded = false;
        state.upright = true;
        velocity.y = rules.ollieSpeed * (1 + rules.ollieChargeBonus * state.charge);
        state.charge = 0;
      }
    }
    state.substeps = velocity.length() > 10 ? 2 : 1;
    const h = dt / state.substeps;
    const gravity = rules.gravity * (state.mode === 'wallride' ? rules.wallrideGravityScale : 1);
    state.impact = 0;
    if (world.loops) beforeLoop.copy(position);
    for (let i = 0; i < state.substeps; i++) {
      velocity.y -= gravity * h * 0.5;
      state.impact = Math.max(state.impact, world.sweep(position, velocity, h, state.yaw, state.upright,
        climbAssist && state.grounded && state.pitch > 0));
      velocity.y -= gravity * h * 0.5;
      const surface = world.ground(position, state.yaw);
      const onGround = velocity.y <= 0 && position.y <= surface.height + (state.grounded ? 0.18 : 1e-6);
      if (onGround) {
        if (!state.grounded) {
          const result = landing(surface.normal, state.pitch, state.yaw, state.spin, state.assisted);
          state.missed = !result.ok;
          state.landed = true;
          state.landedSpeed = -velocity.y;
          if (result.fakie) state.backwards = !state.backwards;
        }
        position.y = surface.height;
        state.surface = surface.material;
        velocity.y = 0;
        const n = surface.normal;
        state.pitch = Math.atan2(-n.x * Math.cos(state.yaw) - n.z * Math.sin(state.yaw), n.y);
      }
      state.grounded = onGround;
    }
    state.speed = Math.hypot(velocity.x, velocity.z);
    state.mode = state.grounded ? manual ? 'manual' : 'grounded' : state.mode === 'wallride' ? 'wallride' : 'air';
    lines.after();
    state.flick = state.landed && state.landedSpeed >= rules.heavyLandingSpeed;
    if (state.missed || state.impact >= rules.bailImpactSpeed) bail.start();
    else if (world.loops && state.mode==='grounded' && state.upright &&
        !state.landed && !(held & action.ollie)) {
      state.loop=world.loops.enter(beforeLoop,position,state.yaw,state.speed,frame,limit);
      if (state.loop) {
        lines.reset();
        ramp.leave();
        state.charge=state.cooldown=state.pitch=state.impact=0;
      }
    }
  }

  const anchor = position.clone(), probe = new Vector3(), back = new Vector3();
  let stalled = 0, turned = false;
  function hasRoom(yaw: number) {
    const distance = 2 * rules.stuckDistance;
    probe.copy(position);
    back.set(Math.cos(yaw), 0, Math.sin(yaw)).multiplyScalar(distance);
    world.sweep(probe, back, 1, yaw, state.upright);
    return probe.distanceTo(position) >= distance - .01 &&
      Math.abs(world.ground(probe, yaw).height - position.y) < .18;
  }
  function step(frame: Frame, rng?: Rng) {
    advance(frame, rng);
    if (state.loop) {
      // A valid inversion or slow turnaround must not run the flat-ground
      // buried-board or stationary escape tests.
      stalled=0;
      turned=false;
      anchor.copy(position);
      return;
    }
    // Opposing contacts can report nonzero speed without moving the board.
    // Never time out a stationary plant, an idle player or intentional braking.
    const pushing = state.mode === 'grounded' && (frame.held & action.push) && !(frame.held & action.brake);
    if ((!pushing && state.mode !== 'air') || state.respawned ||
        position.distanceToSquared(anchor) > rules.stuckDistance ** 2) {
      stalled = 0;
      turned = false;
      anchor.copy(position);
    } else stalled++;
    if (rescue || state.respawned) return;
    const invalid = world.buried(position) ||
      (state.mode === 'bail' && state.bailTicks >= rules.maxRecoverySeconds / dt);
    if (!invalid && stalled < rules.stuckSeconds / dt) return;
    ramp.leave();
    lines.reset();
    stalled = 0;
    if (!invalid && pushing && !turned && hasRoom(state.yaw + Math.PI) &&
        (hasRoom(state.yaw - Math.PI/2) || hasRoom(state.yaw + Math.PI/2))) {
      // Let the next push roll away from a single wall without teleporting.
      state.yaw += Math.PI;
      state.speed = state.cooldown = state.pitch = 0;
      velocity.setScalar(0);
      turned = true;
      return;
    }
    // A narrow pocket or invalid position needs a fresh, playable spawn.
    bail.reset(true);
    state.bailTicks = 0;
    state.mode = 'bail';
    state.recoveryPhase = 'shake';
    turned = false;
  }
  return { state, step };
}
