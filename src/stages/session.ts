import type { Fireflies } from './fireflies.ts';
import stages from '../../data/stages.json' with { type: 'json' };
import { createRng } from '../core/rng.ts';
import type { Frame } from '../input/actions.ts';
import { button, type Settings } from '../input/layouts.ts';
import { createRide, type RideState } from '../physics/ride.ts';
import type { World } from '../physics/world.ts';
import { createRun } from '../tricks/run.ts';
import { readGaps } from './gaps.ts';
import { createInteractions,type StageActions } from './interactions.ts';
import { createMode, type Mode, type ModeState, type Result } from '../modes/index.ts';

export type Stage = typeof stages.stages[number]['id'];
export interface Play {
  mode: Mode;
  heats: number[];
  deck: string;
  speed: boolean;
}
export interface StageControls {
  readonly progress: ModeState;
  finish(): Result;
  pause(): void;
  resume(): void;
  restart(marker?: string): void;
  showControls(): void;
  freeCamera(value: boolean): void;
}
export interface StageEvents extends StageActions {
  lit?: boolean;
  splash: boolean;
  taxi: RideState['taxi'];
  tick: number;
}
export interface StageHooks {
  play?: Play;
  onResult?(result: Result): void;
  onFireflies?(jam:Fireflies, assisted:boolean): void;
  onReady?(controls: StageControls): void;
  onPause?(paused: boolean): void;
  onTick?(state: RideState, run: ReturnType<typeof createRun>, frame: Frame, surface: string, events: StageEvents): void;
}

/** One independent 60 Hz session. Retry rewinds the simulation and the balance seed. */
export function createSession(world: World, stage: Stage, options: Settings, seed: string, enabled = true, initialMeter = 0, play?: Play) {
  const data = stages.stages.find(row => row.id === stage)!;
  const progress = createMode(play?.mode ?? 'free',stage,world.scene,play?.heats);
  const rng = createRng(seed).fork('simulation');
  const gaps = readGaps(world.scene, data.gaps!);
  const interactions = data.number > 1 ? createInteractions(world,stage,play?.mode==='career') : undefined;
  const ordinary = interactions ? gaps.filter(g=>g.id!==data.signatureGap?.id) : gaps;
  const run = createRun({ gaps:ordinary, tapTicks: options.tapTicks, ollieGaps: data.number > 0, initialMeter });
  const ride = createRide(world, enabled && options.assisted, data);
  const { state } = ride;
  if (play?.speed) state.speedBonus = 1;
  // A practice marker on a bank can roll away while the player reads the
  // line. Hold only the initial stance, leaving the approach and every
  // subsequent rollback on the normal controller, including after a bail.
  let waiting = play?.mode==='free' && data.practiceStops?.some(name =>
    world.spawns.some(node=>node.name==='spawn_'+name && node.position.equals(world.spawn)));
  let tick = 0, chillAt = 0;
  function step(frame: Frame): StageEvents {
    if (enabled) {
      if (state.grounded && options.classic) frame.pressed &= ~button.spinRight;
      state.assisted = options.assisted;
      run.tapThreshold = options.tapTicks;
    }
    if (waiting && ((frame.held | frame.pressed) & ~button.pause)) waiting=false;
    if (!waiting) ride.step(frame, rng);
    interactions?.before(state,frame,tick+1);
    if (enabled) {
      run.step(frame, state);
      if (state.taxi === 'complete' && data.bonus) run.bonus(data.bonus.points);
      state.boosted = run.score.boosted;
    }
    tick++;
    const actions = interactions?.step(state,run,frame,tick);
    if (actions?.gag && !progress.overtime) {
      if (stage==='morro') run.bonus(1000);
      if (stage==='rio-airport' && play?.mode==='career') state.speedBonus = 1;
      if (stage==='onsen' && play?.mode==='career') chillAt = tick+120;
    }
    progress.step(state,run,actions,options.assisted);
    if (chillAt===tick) progress.end(run);
    return { tick, splash: state.splash, taxi: state.taxi, ...actions };
  }
  return { ride, state, run, gaps, progress, interactions, bonus: data.bonus, step };
}
