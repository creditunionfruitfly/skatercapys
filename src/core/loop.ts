import { createRng, type Rng } from './rng.ts';

export const Hz = 60;
export const dt = 1 / Hz;

export interface Streams {
  simulation: Rng;
  animation: Rng;
}

/** Input and RNG advance once per tick, never per display frame. */
export function fixedLoop(seed: string, step: (tick: number, streams: Streams) => void) {
  const rng = createRng(seed);
  const streams = { simulation: rng.fork('simulation'), animation: rng.fork('animation') };
  let tick = 0;
  let remainder = 0;
  return (elapsedMs: number) => {
    remainder += Math.max(0, elapsedMs) * Hz;
    while (remainder >= 1000 - 1e-8) {
      step(tick++, streams);
      remainder = Math.max(0, remainder - 1000);
    }
    return remainder / 1000;
  };
}
