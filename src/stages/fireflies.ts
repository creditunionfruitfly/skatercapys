import challenge from '../../data/fireflies.json' with { type: 'json' };
import { Hz } from '../core/loop.ts';
import type { RideState } from '../physics/ride.ts';
import type { Ramp } from '../physics/world.ts';

export type Fireflies = ReturnType<typeof createFireflies>;

/** Observe the ride once per tick. Only the matching clean touchdown banks a light. */
export function createFireflies() {
  const { heights, seconds, ollieFrom } = challenge;
  const limit = seconds * Hz;
  let elapsed = 0, count = 0, peak = 0;
  let side: -1 | 0 | 1 = 0;
  let flight: Ramp | undefined;
  let popped = false;

  function step(state: RideState) {
    if (elapsed >= limit || count === heights.length) return;
    elapsed++;
    const ramp = state.transition;
    if (state.mode === 'vert' && ramp?.halfpipe && !state.transfer) {
      if (flight !== ramp) {
        flight = ramp;
        popped = state.vertPop;
        peak = 0;
      }
      peak = Math.max(peak, state.position.y - (ramp.y ?? 0) - ramp.height);
      return;
    }
    if (flight && ramp === flight && state.mode === 'grounded' && state.landed &&
        !state.missed && !state.respawned && (!side || side === ramp.dir) &&
        peak >= heights[count]! && (count + 1 < ollieFrom || popped)) {
      count++;
      side = ramp.dir > 0 ? -1 : 1;
    }
    // Grinding the lip, transferring, bailing or respawning cancels the attempt.
    flight = undefined;
  }
  return {
    step,
    get elapsed() { return elapsed; },
    get remaining() { return Math.ceil((limit - elapsed) / Hz); },
    get count() { return count; },
    get target() { return heights[Math.min(count, heights.length - 1)]!; },
    get side() { return side; },
    get peak() { return peak; },
    get done() { return elapsed >= limit || count === heights.length; },
    get won() { return count === heights.length; },
  };
}
