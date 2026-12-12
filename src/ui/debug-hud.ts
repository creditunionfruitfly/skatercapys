import { action, type Actions, type Frame } from '../input/actions.ts';

function names(mask: number) {
  return Object.entries(action).filter(([, bit]) => mask & bit).map(([name]) => name).join(' ') || '–';
}

export function debugHud() {
  const panel = document.createElement('pre');
  panel.id = 'debug';
  panel.style.cssText = 'position:fixed;right:2vw;top:2vh;background:#141414dc;color:#fff;padding:.7em;font:600 clamp(11px,1.8vmin,18px)/1.4 monospace;pointer-events:none';
  document.body.append(panel);
  let pressed = 0, released = 0, ms = 0, frames = 0, average = 0, refresh = 0;
  return {
    observe(input: Frame) {
      pressed |= input.pressed;
      released |= input.released;
    },
    draw(input: Actions, elapsed: number, tick: number, alpha: number) {
      ms += elapsed;
      refresh -= elapsed;
      frames++;
      if (ms >= 500) {
        average = ms / frames;
        frames = ms = 0;
      }
      if (refresh > 0) return;
      const timing = average ? `${(1000 / average).toFixed(1)} fps · ${average.toFixed(2)} ms` : '…';
      panel.textContent = [timing, `${input.device} · tick ${(tick + alpha).toFixed(1)}`,
        'Held: ' + names(input.held), 'Pressed: ' + names(pressed), 'Released: ' + names(released)].join('\n');
      pressed = released = 0;
      refresh = 180;
    },
    dispose: () => panel.remove(),
  };
}
