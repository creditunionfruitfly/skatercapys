import {
  AdditiveAnimationBlendMode, AnimationMixer, LoopOnce, LoopRepeat, SkinnedMesh, Vector3,
  type AnimationAction, type AnimationClip, type Object3D,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { assetUrl } from '../core/assets.ts';
import { dt, Hz } from '../core/loop.ts';
import { createRng } from '../core/rng.ts';
import { action } from '../input/actions.ts';
import type { LoopRide } from '../physics/loop-world.ts';
import { accessories } from './accessories.ts';

interface Pose {
  position: Vector3; velocity: Vector3; yaw: number; pitch: number; spin: number;
  grounded: boolean; speed: number; upright: boolean; backwards: boolean; nollie: boolean;
  idle: number; cooldown: number; charge: number; landed: boolean; flick: boolean;
  recoveryPhase: 'none' | 'fall' | 'slide' | 'shake' | 'remount';
  boardPosition: Vector3; boardAngle: number;
  balance?: number; wallSide?: number; wallContact?: Vector3;
  loop?: LoopRide;
  mode?: string; transfer?: boolean; roll?: number;
}

interface Move {
  id: string; spikeClip: string; boardClip: string; ticks: number;
  phase: 'single' | 'loop' | 'enter' | 'exit';
}

export async function loadSkater(params: URLSearchParams) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const read = (id: string) => loader.loadAsync(assetUrl(`art/characters/${id}.glb`));
  const [body, motion] = await Promise.all([
    read(params.get('lod') === '1' ? 'spike_lod1' : 'spike_lod0'), read('motion'),
  ]);
  const model = body.scene;
  model.getObjectByName('Hoodie_SM')!.visible = params.get('hoodie') !== 'off';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return animateSkater(model, motion.animations, params.get('seed') ?? 'testpark', reduced);
}

/** Advance skeletal clips and secondary motion once per simulation tick, including in capture. */
export function animateSkater(model: Object3D, clips: AnimationClip[], seed: string, reduced: boolean) {
  let rng = createRng(seed).fork('animation');
  const mixer = new AnimationMixer(model);
  const rig = accessories(model, reduced);
  for (const clip of clips) {
    if (/^spike\.(air\.spin|grind\.lean)-/.test(clip.name)) clip.blendMode = AdditiveAnimationBlendMode;
  }
  const all = new Map(clips.map(c => [c.name, c]));
  const board = model.getObjectByName('Board')!;
  const rest = board.position.clone();
  const chest = model.getObjectByName('Chest')!;
  const chestQ = chest.quaternion.clone();
  const delta = new Vector3(), contact = new Vector3();
  let wallTicks = 0;
  const bones = new Set<SkinnedMesh['skeleton']>();
  model.traverse(node => {
    if (node instanceof SkinnedMesh) {
      node.frustumCulled = false;
      bones.add(node.skeleton);
    }
  });
  let upright = false, inAir = false, previousBack = false, pop = 0, sit = 0;
  let tick = 0, flick = 0, flop = 0, nextFlick = rng.int(6 * Hz, 10 * Hz);
  let air = 'ollie', landing = 'land-clean', switched = 0, popClip = '', lastSpecial = false;
  let turned = false, finishHalfTurn = false, crossingSpine = false;
  let timer = 0, bail = '', lastCooldown = 0;

  function layer() {
    let current: AnimationAction | undefined;
    return (name: string, repeat = false, restart = false, speed = 1, blend = 0.075) => {
      const clip = all.get(name);
      if (!restart && current?.getClip() === clip) return;
      const previous = current;
      current = clip ? mixer.clipAction(clip) : undefined;
      if (previous && current !== previous) {
        if (finishHalfTurn) previous.stop();
        else previous.fadeOut(blend);
      }
      if (!current) return;
      current.reset().setEffectiveWeight(1).setEffectiveTimeScale(speed);
      current.clampWhenFinished = !repeat;
      current.setLoop(repeat ? LoopRepeat : LoopOnce, repeat ? Infinity : 1);
      if (previous && previous !== current && !finishHalfTurn) current.fadeIn(blend);
      current.play();
    };
  }
  const bodyClip = layer(), boardClip = layer();
  const spinClip = layer();
  let loose = false;
  const lean = ['left', 'right'].map(dir => {
    const clip = all.get('spike.grind.lean-' + dir);
    return clip && mixer.clipAction(clip).play().setEffectiveWeight(0);
  });
  let blinkAt = rng.int(90, 220), earAt = rng.int(75, 200);
  function overlay(id: string, additive = true) {
    const clip = all.get('spike.recovery.' + id);
    if (!clip) return;
    const anim = mixer.clipAction(clip, model, additive ? AdditiveAnimationBlendMode : undefined);
    anim.reset().setLoop(LoopOnce, 1).play();
  }
  function locomotion(s: Pose, held: number) {
    const turn = held & action.left ? 'left' : held & action.right ? 'right' : '';
    if (s.recoveryPhase !== 'none') {
      pop = sit = timer = switched = 0;
      if (!bail) bail = ['forward-faceplant', 'backward-slam', 'side-fall', 'rail-straddle'][rng.int(0, 3)]!;
      const phase = s.recoveryPhase;
      return 'bail.' + (phase === 'fall' ? bail : phase);
    }
    bail = '';
    if (s.upright && !upright) {
      pop = 24;
      popClip = s.grounded ? 'pop-up' : 'pop-up-ollie';
    } else if (!s.upright && upright) sit = 24;
    if (!s.grounded && !inAir) {
      air = s.nollie ? 'nollie' : 'ollie';
      timer = pop ? 0 : 18;
    }
    if (s.landed) {
      pop = 0;
      landing = s.flick ? 'land-heavy' : Math.abs(s.spin - 180 * Math.round(s.spin / 180)) > 15 ? 'land-sketchy' : 'land-clean';
      timer = 15;
    }
    if (previousBack !== s.backwards) switched = 15;
    if (pop > 0) { --pop; return 'quadruped.' + popClip; }
    if (sit > 0) { --sit; return 'quadruped.sit-down'; }
    if (timer > 0) { --timer; return 'air.' + (s.grounded ? landing : air); }
    if (!s.grounded) return 'air.air-idle';
    if (!s.upright) {
      if (held & action.brake) return 'quadruped.brake';
      if (turn) return 'quadruped.turn-' + turn;
      return 'quadruped.' + (s.cooldown ? 'push' : s.speed ? 'coast' : 'idle');
    }
    if (s.loop) return s.backwards ? 'riding.fakie' : 'riding.stance-idle';
    if (s.charge) return 'riding.crouch';
    if (held & action.brake) return 'riding.brake';
    if (turn) return 'riding.carve-' + turn;
    if (switched > 0) { --switched; return 'riding.switch'; }
    if (s.cooldown) return 'riding.push';
    if (s.nollie) return 'riding.nollie-stance';
    return s.backwards ? 'riding.fakie' : 'riding.stance-idle';
  }

  function step(s: Pose, held: number, move?: Move) {
    rig.resetBones();
    if (loose && s.recoveryPhase === 'none') {
      board.position.copy(rest);
      board.quaternion.identity();
    }
    loose = s.recoveryPhase !== 'none';
    chest.quaternion.copy(chestQ);
    // A 900 ends fakie. Keep its final half turn on the model when the clip releases.
    if (finishHalfTurn && move?.id !== 'yuzu-900') turned = !turned;
    if (loose || !s.upright) turned = false;
    if (!tick) upright = s.upright;
    model.position.copy(s.position);
    if (move?.id === 'wallride' && s.wallContact) {
      // The banked wheels project 134–139 mm from the root on both skins.
      contact.copy(s.wallContact).setLength(Math.max(0, s.wallContact.length() - 0.135));
      wallTicks = Math.min(3, wallTicks + 1);
    } else wallTicks = loose ? 0 : Math.max(0, wallTicks - 1);
    if (wallTicks) model.position.addScaledVector(contact, wallTicks / 3);
    const againstWall = move?.id === 'wallride';
    const yaw = againstWall ? Math.atan2(s.velocity.z, s.velocity.x) : s.yaw;
    // A vert return keeps the nose above the tail until the trucks roll back down
    // the same wall. Only a transfer points the nose down the opposite wall.
    if (s.transfer) crossingSpine = true;
    if (s.mode !== 'vert') crossingSpine = false;
    const facing = s.backwards !== turned ? Math.PI : 0;
    const spin = s.grounded || againstWall ? 0 : s.spin * Math.PI / 180;
    if (s.loop) {
      model.position.copy(s.loop.state.model);
      model.quaternion.copy(s.loop.state.rotation);
      if (facing) model.rotateY(-facing);
    } else if (s.mode === 'vert') {
      // Spin around the tilted board normal. Turning 180° must not roll Spike into the wood.
      model.rotation.set(0, -yaw, crossingSpine ? s.pitch : Math.abs(s.pitch), 'YXZ');
      if (s.roll) model.rotateX(s.roll);
      model.rotateY(-spin - facing);
    } else model.rotation.set(0, -yaw - spin - facing, facing ? -s.pitch : s.pitch, 'YXZ');

    let name = locomotion(s, held);
    if (s.recoveryPhase === 'shake' || s.recoveryPhase === 'remount') name = 'recovery.' + (s.recoveryPhase === 'shake' ? 'shake-off' : 'remount');
    const special = !!move?.spikeClip.startsWith('spike.special.');
    if (s.flick) { flop = 14; flick = 36; }
    if ((lastSpecial && !special) || s.idle >= nextFlick) {
      flick = 22;
      nextFlick = s.idle + rng.int(6 * Hz, 10 * Hz);
    }
    if (!s.idle && nextFlick > 600) nextFlick = rng.int(6 * Hz, 10 * Hz);
    lastSpecial = special;
    const loop = /idle|push|coast|turn-|carve-|brake|slide|fakie/.test(name);
    const mirrored = (s.wallSide === 1) !== (s.backwards !== turned);
    const suffix = move?.spikeClip.startsWith('spike.wall.') && mirrored ? '-right'
      : move?.phase === 'enter' || move?.phase === 'exit' ? '-' + move.phase : '';
    const push = name.endsWith('.push');
    const restart = move ? !move.ticks : push && s.cooldown > lastCooldown;
    const selected = move ? move.spikeClip + suffix : 'spike.' + name;
    if (!all.has(selected)) throw new Error(`Missing motion ${selected}`);
    bodyClip(selected, move ? move.phase === 'loop' : loop, restart, !move && push ? 28 / 27 : 1, move ? 0.035 : 0.075);
    boardClip(move ? move.boardClip + suffix : '', move?.phase === 'loop', restart, 1, 0.035);
    if (tick >= blinkAt) {
      overlay('blink', false);
      blinkAt = tick + rng.int(90, 220);
    }
    if (tick >= earAt) {
      overlay('ear-flick');
      earAt = tick + rng.int(75, 200);
    }
    if (flick === 22) overlay(s.idle ? 'idle-hair-swoop' : 'head-flick');
    const spinDir = held & action.spinLeft ? 'left' : held & action.spinRight ? 'right' : '';
    spinClip(!s.grounded && spinDir ? 'spike.air.spin-' + spinDir : '', true);
    const tilt = move?.spikeClip.startsWith('spike.grind.') ? s.balance ?? 0 : 0;
    lean[0]?.setEffectiveWeight(Math.max(-tilt, 0));
    lean[1]?.setEffectiveWeight(Math.max(tilt, 0));
    finishHalfTurn = move?.id === 'yuzu-900' && move.ticks >= 35;
    mixer.update(dt);
    chestQ.copy(chest.quaternion);
    if (flick > 0) --flick;
    if (s.balance && !tilt) chest.rotateX(s.balance * 0.48);
    if (s.recoveryPhase !== 'none') {
      model.updateMatrixWorld();
      board.position.copy(board.parent!.worldToLocal(delta.copy(s.boardPosition))).add(rest);
      board.rotation.set(s.boardAngle, 0, Math.sin(s.boardAngle) * 0.4);
    }
    rig.step(s.velocity, Math.max(0, flop) / 14,
      move?.id === 'swoop-flip' ? Math.min(1, move.ticks / 32) : 0, !tick++);
    if (flop > 0) --flop;
    lastCooldown = s.cooldown;
    previousBack = s.backwards;
    inAir = !s.grounded;
    upright = s.upright;
    return selected;
  }
  return {
    model, step,
    set reducedMotion(value: boolean) { rig.reducedMotion = value; },
    restart() {
      // Drop held clips and reset the accessory solvers on the next step without
      // reloading the GLBs. A restart begins in the four-legged spawn pose.
      bodyClip('');
      boardClip('');
      spinClip('');
      mixer.stopAllAction();
      mixer.time = 0;
      for (const layer of lean) layer?.play().setEffectiveWeight(0);
      board.position.copy(rest);
      board.quaternion.identity();
      chestQ.copy(chest.quaternion);
      upright = inAir = previousBack = lastSpecial = loose = turned = finishHalfTurn = crossingSpine = false;
      tick = pop = sit = timer = switched = flick = flop = lastCooldown = wallTicks = 0;
      bail = '';
      rng = createRng(seed).fork('animation');
      nextFlick = rng.int(6 * Hz, 10 * Hz);
      blinkAt = rng.int(90, 220);
      earAt = rng.int(75, 200);
    },
    dispose() {
      mixer.stopAllAction();
      mixer.uncacheRoot(model);
      for (const skeleton of bones) skeleton.dispose();
    },
  };
}
