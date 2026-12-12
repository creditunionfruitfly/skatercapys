import stages from '../../data/stages.json' with { type: 'json' };
import { createRng } from '../core/rng.ts';
import type { Frame } from '../input/actions.ts';
import { button, type Settings } from '../input/layouts.ts';
import { createRide, type RideState } from '../physics/ride.ts';
import type { World } from '../physics/world.ts';
import { createRun } from '../tricks/run.ts';
import { readGaps } from './gaps.ts';

export type Stage = 'testpark' | 'pantanal';
export interface StageControls {
  resume(): void;
  restart(): void;
  showControls(): void;
  freeCamera(value: boolean): void;
}
export interface StageEvents {
  splash: boolean;
  taxi: RideState['taxi'];
  tick: number;
}
export interface StageHooks {
  onReady?(controls: StageControls): void;
  onPause?(paused: boolean): void;
  onTick?(state: RideState, run: ReturnType<typeof createRun>, frame: Frame, surface: string, events: StageEvents): void;
}

/** One independent 60 Hz session. Retry rewinds the simulation and the balance seed. */
export function createSession(world: World, stage: Stage, options: Settings, seed: string, enabled = true, initialMeter = 0) {
  const data = stages.stages.find(row => row.id === stage)!;
  const rng = createRng(seed).fork('simulation');
  const gaps = readGaps(world.scene, data.gaps!);
  const run = createRun({ gaps, tapTicks: options.tapTicks, ollieGaps: stage === 'pantanal', initialMeter });
  const ride = createRide(world, enabled && options.assisted);
  const { state } = ride;
  let tick = 0;
  function step(frame: Frame): StageEvents {
    if (enabled) {
      if (state.grounded && options.classic) frame.pressed &= ~button.spinRight;
      state.assisted = options.assisted;
      run.tapThreshold = options.tapTicks;
    }
    ride.step(frame, rng);
    if (enabled) {
      run.step(frame, state);
      if (state.taxi === 'complete' && data.bonus) run.bonus(data.bonus.points);
      state.boosted = run.score.boosted;
    }
    return { tick: ++tick, splash: state.splash, taxi: state.taxi };
  }
  return { ride, state, run, gaps, bonus: data.bonus, step };
}
