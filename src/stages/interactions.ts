import { Vector3, type Camera, type Object3D } from 'three';
import catalog from '../../data/stages.json' with { type: 'json' };
import tuning from '../../data/physics.json' with { type: 'json' };
import { Hz } from '../core/loop.ts';
import { action, type Frame } from '../input/actions.ts';
import type { RideState } from '../physics/ride.ts';
import type { World } from '../physics/world.ts';
import type { Volume } from '../tricks/gaps.ts';
import type { createRun } from '../tricks/run.ts';
import { readGaps } from './gaps.ts';
import { canopyCrossing, type CrossingCue } from './canopy-crossing.ts';
import { performers } from './performers.ts';

type Run = ReturnType<typeof createRun>;
export interface StageActions {
  task?: boolean;
  signature?: boolean;
  gag?: boolean;
  clap?: boolean;
  nibble?: boolean;
  crossing?: CrossingCue;
}

function inside(p: Vector3, volume: Volume, margin = 0) {
  const { center, half } = volume;
  return Math.abs(p.x-center.x) <= half.x + margin && Math.abs(p.z-center.z) <= half.z + margin &&
    p.y <= center.y + half.y + .1 && p.y + 1.1 >= center.y - half.y;
}

function sensors(scene: Object3D) {
  const boxes = new Map<string,Volume>();
  const pads: { name: string; volume: Volume; velocity: Vector3; latched: boolean }[] = [];
  scene.traverse(node => {
    if (!node.userData.size || !/^(task_|gag_|launch_|npc_|walkway_)/.test(node.name)) return;
    const volume = { center: node.position, half: new Vector3().fromArray(node.userData.size).multiplyScalar(.5) };
    boxes.set(node.name,volume);
    if (node.userData.boost) pads.push({
      name:node.name, volume, velocity:new Vector3().fromArray(node.userData.boost), latched:false,
    });
  });
  function touches(p: Vector3, name: string) {
    const box = boxes.get(name);
    return !!box && inside(p,box,.24);
  }
  function launch(s: RideState) {
    for (const pad of pads) {
      if (!inside(s.position,pad.volume)) { pad.latched = false; continue; }
      if (pad.latched || !s.speed || !s.grounded || s.mode === 'grind' || s.mode === 'lip') continue;
      pad.latched = true;
      const { x, y, z } = pad.velocity;
      s.launch(x,y,z);
      return pad.name;
    }
    return '';
  }
  const belt = scene.getObjectByName('walkway_1');
  const beltSpeed = belt && new Vector3().fromArray(belt.userData.travel);
  return { touches, launch, beltSpeed };
}

/** Physical contacts resolve before trick scoring. Objective awards follow it so
 * a just-landed crossing can participate in the same combo settlement. */
export function createInteractions(world: World, stage: string, allowZen = true) {
  const definition = catalog.stages.find(row => row.id === stage);
  const gaps = definition?.gaps?.filter(gap => gap.id === definition.signatureGap?.id);
  const enabled = stage !== 'pantanal' && !!gaps?.length;
  const [signature] = enabled ? readGaps(world.scene,gaps) : [];
  const { touches, launch, beltSpeed } = sensors(world.scene);
  const cast = performers(world.scene,stage);
  const grove = stage==='amazon' ? canopyCrossing(world.scene) : undefined;
  const marks = new Set<string>(), rails = new Set<string>();
  for (const gate of world.gates) gate.closed = gate.node.visible = true;
  let gag = false, task = false, crossing = false, linked = false;
  let manual = false, passed = false, transferring = false, drop = false;
  let pad = '', goalTicks = 0, feltTicks = 0, scans = 0, revertUntil = 0;
  let landingWindow = 0, rail = '', mountedAt = 0;
  const hit = (s: RideState, name: string) => touches(s.position,name);
  const zen = new Vector3();

  function before(s: RideState, frame: Frame, tick: number) {
    if (!signature) return;
    if (stage === 'onsen' && gag) {
      s.mode = 'grounded';
      s.upright = s.grounded = true;
      s.position.copy(zen);
      s.velocity.setScalar(0);
      s.speed = s.pitch = s.charge = s.spin = s.idle = s.cooldown = 0;
    }
    cast.update(s,tick);
    grove?.update(s,tick);
    if (s.mode === 'bail') return;
    if (beltSpeed && hit(s,'walkway_1') && s.mode === 'grounded') {
      s.speed = beltSpeed.length();
      s.yaw = Math.atan2(beltSpeed.z,beltSpeed.x);
      s.velocity.copy(beltSpeed);
    }
    if (stage === 'sao-paulo' && hit(s,'npc_toucan') ||
        stage === 'morro' && (hit(s,'npc_kite_1') || hit(s,'npc_kite_2'))) {
      cast.bonk(tick);
      s.crash();
      return;
    }
    const pop = frame.pressed & (action.ollie | action.revert);
    if (stage === 'onsen' && pad === 'launch_cloud') {
      if (pop && (s.velocity.y < 0 || s.landed)) revertUntil = tick + Math.round(Hz*tuning.revertSeconds);
      if (s.landed && tick <= revertUntil) s.reverted = true;
    }
    // The dome and blue tank have open edges, not curved coping. Snap a
    // descending drop to the receiving surface using the same tolerance.
    if (pop && (stage === 'brasilia' || stage === 'morro') && s.mode === 'air' && s.velocity.y < 0) {
      const near = stage === 'brasilia' ? inside(s.position,signature.end,2) : hit(s,'gag_1');
      const clearance = s.position.y-world.surfaceHeight(s.position);
      if (near && clearance > 0 && clearance <= tuning.dropHeight) {
        s.velocity.y = Math.min(-9,s.velocity.y);
        s.acidDrop = true;
      }
    }
  }

  function step(s: RideState, run: Run, _frame: Frame, tick: number): StageActions {
    const event: StageActions = {};
    if (grove?.cue) event.crossing = grove.cue;
    if (!signature) return event;
    const { position:p, mode } = s;
    if (mode === 'bail' || s.respawned) {
      if (s.splash && stage === 'amazon') event.nibble = true;
      crossing = manual = passed = transferring = drop = linked = false;
      goalTicks = feltTicks = landingWindow = revertUntil = 0;
      rail = pad = '';
      rails.clear();
      if (stage === 'amazon' || stage === 'morro' || stage === 'sao-paulo') marks.clear();
      return event;
    }
    const near = hit(s,'gag_1');
    let done = false, surprise = false, gap = false;
    if (mode === 'grind' && s.rail !== rail) {
      rail = s.rail;
      mountedAt = tick;
      rails.add(rail);
    } else if (mode !== 'grind') rail = '';
    if (inside(p,signature.start) && s.velocity.x >= 0) crossing = true;
    if (p.x < signature.start.center.x-signature.start.half.x || s.velocity.x < 0) crossing = passed = false;
    const reached = inside(p,signature.end,1);
    if (crossing && (mode === 'air' || mode === 'vert') && reached) passed = true;
    if (s.acidDrop) drop = true;
    const boost = launch(s);
    if (boost) {
      pad = boost;
      cast.burst(p,tick);
      if (boost.startsWith('task_')) marks.add(boost);
    }
    switch (stage) {
      case 'sao-paulo':
        if (hit(s,'task_1')) marks.add('entrance');
        done = marks.has('entrance') && hit(s,'task_2');
        gap = s.landed && pad === 'launch_gym' && (passed || reached);
        surprise = mode === 'wallride' && near;
        break;
      case 'copacabana':
        for (let i=1;i<=5;i++) {
          const name = 'task_'+i;
          if (!marks.has(name) && s.speed > 0 && hit(s,name)) {
            marks.add(name);
            cast.tip(name,tick);
          }
        }
        done = marks.size === 5;
        if (done) for (const gate of world.gates) gate.closed = gate.node.visible = false;
        // After the sweep the shortest natural route is a U-turn back to the
        // tower. Either lip qualifies, but the separate boardwalk spine does not.
        if (s.transfer && done && (inside(p,signature.start) || reached)) transferring = true;
        gap = transferring && s.landed;
        surprise = near && s.speed > 0;
        if (gag && run.active?.ticks === 0 && run.active.id.endsWith('kickflip')) event.clap = true;
        break;
      case 'morro':
        if (rail.startsWith('rail_wire_') && s.railDistance > s.railLength*.7) marks.add(rail);
        done = marks.size >= 2;
        gap = s.landed && crossing && (passed || reached);
        surprise = near && s.landed && drop;
        break;
      case 'itaipu':
        linked ||= rails.has('rail_catwalk_1') && rails.has('rail_catwalk_2');
        gap = s.landed && crossing && pad === 'launch_mist' && (passed || reached);
        surprise = near;
        break;
      case 'capivarao':
        if (s.transfer && hit(s,'task_1')) transferring = true;
        done = s.landed && transferring;
        goalTicks = mode === 'lip' && s.rail === 'coping_goal' ? goalTicks+1 : 0;
        gap = goalTicks === Hz*5;
        surprise = near && s.speed > 0 && cast.hasReplay();
        if (!gag && surprise) event.clap = true;
        break;
      case 'rio-airport':
        done = (s.railComplete === 'rail_carousel' || s.railComplete === 'rail_carousel_2') &&
          s.railDistance >= s.railLength-1e-6;
        if (s.railComplete === 'rail_xray' && s.railDistance >= s.railLength-1) {
          scans++;
          gap = true;
          surprise = scans === 3;
        }
        break;
      case 'neon-lounge':
        linked ||= rails.has('rail_rope_1') && rails.has('rail_rope_2');
        gap = rail === 'rail_jackpot' && tick-mountedAt === 12;
        if (gap) cast.burst(p,tick);
        feltTicks = near && mode === 'manual' ? feltTicks+1 : 0;
        surprise = feltTicks === Hz*10;
        break;
      case 'sugarloaf':
        done = s.railComplete === 'rail_cable' && s.railDistance >= s.railLength-1;
        gap = s.landed && pad === 'launch_tower' && world.platforms.some(({ center, half }) =>
          Math.abs(p.x-center.x) <= half.x && Math.abs(p.z-center.z) <= half.z && Math.abs(p.y-center.y)<.01);
        surprise = near;
        break;
      case 'amazon':
        done = marks.size === 3;
        gap = s.landed && crossing && pad === 'launch_pit' && (passed || reached);
        surprise = near && s.speed > 0;
        break;
      case 'brasilia':
        if (mode === 'manual' && hit(s,'task_1')) manual = true;
        linked ||= manual && rail === 'ledge_marble';
        gap = crossing && s.landed && drop && (passed || reached);
        surprise = ['1','2','3','4'].every(i=>rails.has('rail_pool_'+i)) && !!run.banked;
        break;
      case 'onsen':
        done = marks.size === 3;
        if (s.landed && s.reverted && pad === 'launch_cloud' && Math.abs(Math.abs(s.spin)-900) <= tuning.landingHeadingTolerance &&
            (passed || reached)) landingWindow = tick + Math.round(Hz*tuning.revertSeconds);
        if (mode === 'manual' && tick <= landingWindow) {
          gap = true;
          landingWindow = 0;
        }
        surprise = allowZen && near && !!run.banked && run.score.latest >= 1_000_000;
        break;
    }
    if (gap) run.specialGap(signature);
    if (run.banked?.some(entry=>entry.id === 'gap:'+signature.id)) event.signature = true;
    if (!task && (done || (linked && run.banked))) task = event.task = true;
    if (!gag && surprise) {
      gag = event.gag = true;
      if (stage === 'onsen') zen.copy(s.position);
      cast.reveal(s,tick);
    }
    if (run.banked || (mode === 'grounded' && !run.score.combo.length)) {
      rails.clear();
      linked = manual = false;
    }
    if (s.landed) {
      crossing = passed = transferring = drop = false;
      if (!boost) pad = '';
    }
    return event;
  }
  function present(camera: Camera, reduced: boolean) { cast.present(camera,reduced); grove?.present(reduced); }
  function pose(skater: Object3D, tick: number, reduced: boolean) { cast.pose(skater,tick,reduced); }
  return { before, step, present, pose };
}
