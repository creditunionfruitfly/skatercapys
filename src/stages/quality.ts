// Presentation only. A slow frame must never change the simulation tick.
export type Quality = 'high' | 'default' | 'low';
export type Request = 'auto' | 'low' | 'high';
export function selectTier(requested:Request, sample:Quality | undefined, touch:boolean):Quality {
  return requested === 'auto' ? sample ?? (touch ? 'low' : 'default') : requested;
}
export function fromSample(ms:number, samples:number): Quality {
  return samples < 4 || ms > 17.3 ? 'low' : ms > 16.85 ? 'default' : 'high';
}

export function frameBudget(tier:Quality, auto:boolean) {
  let scale = tier === 'low' ? .85 : 1;
  let time = 0, frames = 0, stable = 0;
  return {
    get tier() { return tier; },
    get scale() { return scale; },
    reset() { time = frames = stable = 0; },
    // Demote only after sustained misses. Reclaim resolution more slowly
    // than we shed it, so a borderline GPU doesn't reallocate every second.
    observe(ms:number) {
      if (ms <= 0 || ms > 250 || (tier === 'high' && !auto)) return false;
      time += ms;
      frames++;
      if (time < 1999) return false;
      const average = time/frames;
      time = frames = 0;
      const before = tier, prior = scale;
      if (average > 17.55) {
        stable = 0;
        if (tier === 'high') tier = 'default';
        else if (auto && tier === 'default' && scale === .85) tier = 'low';
        scale = tier === 'low' ? (before === 'low' ? .7 : .85) : .85;
      } else if (average <= 16.85 && ++stable >= 3) {
        stable = 0;
        scale = tier === 'low' ? .85 : 1;
      } else if (average > 16.85) stable = 0;
      return tier !== before || scale !== prior;
    },
  };
}
