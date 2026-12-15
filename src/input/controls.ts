import { bindTouch } from './touch.ts';
import { fixedLoop, type Streams } from '../core/loop.ts';
import { debugHud } from '../ui/debug-hud.ts';
import type { Settings } from './layouts.ts';
import { Actions, padMask, type Frame } from './actions.ts';

export interface Simulation {
  cycleCamera?(): void;
  step(frame: Frame, tick: number, streams: Streams, actions: Actions): void;
  render(alpha: number): void;
}

export function runPark(params: URLSearchParams, scene?: Simulation, options?: Settings) {
  const flags = params.get('flags')?.split(',') ?? [];
  const hud = flags.includes('debug-hud') ? debugHud() : undefined;
  if (!hud && !flags.includes('input') && !scene) return;

  const input = new Actions();
  if (options) input.layout = options.keys;
  const events = new AbortController();
  const { signal } = events;
  const paused = () => options?.paused || document.body.hasAttribute('data-portrait');
  const resetTouch = options && document.body.dataset.touch
    ? bindTouch(input, signal, params.get('lang') === 'pt-BR', () => {
      if (!paused()) scene?.cycleCamera?.();
    }) : undefined;
  function key(event: KeyboardEvent) {
    if (paused() || event.defaultPrevented) return;
    if (options) input.layout = options.keys;
    if (event.type === 'keydown' && (event.altKey || event.ctrlKey || event.metaKey)) return;
    if (event.type === 'keydown' && event.code === 'Tab' && !input.layout.Tab && !event.shiftKey && scene?.cycleCamera) {
      event.preventDefault();
      if (!event.repeat) scene.cycleCamera();
      return;
    }
    if (input.key(event.code, event.type === 'keydown')) event.preventDefault();
  }
  window.addEventListener('keydown', key, { signal });
  window.addEventListener('keyup', key, { signal });
  window.addEventListener('blur', () => input.clear(), { signal });
  window.addEventListener('gamepaddisconnected', () => input.gamepad(0), { signal });
  let count = 0;
  const advance = fixedLoop(params.get('seed') ?? 'testpark', (tick, streams) => {
    if (options?.paused) return;
    count = tick;
    const frame = input.read(tick);
    hud?.observe(frame);
    scene?.step(frame, tick, streams, input);
  });

  let id = 0, previousButton = -1;
  let wasPaused = false, waitForRelease = false, cameraHeld = false;
  let previous: number | undefined;
  document.addEventListener('visibilitychange', () => {
    previous = undefined;
    if (document.hidden) input.clear();
  }, { signal });
  function animate(now: number) {
    const elapsed = previous === undefined ? 0 : now - previous;
    previous = now;
    const portrait = document.body.hasAttribute('data-portrait');
    const paused = !!options?.paused || portrait || document.hidden;
    if (paused !== wasPaused) {
      if (paused) { resetTouch?.(); input.clear(); input.read(count); }
      if (options) input.layout = options.keys;
      wasPaused = paused;
      waitForRelease = !paused;
    }
    if (!portrait && document.hasFocus()) {
      try {
        const standard = Array.from(navigator.getGamepads?.() ?? []).find(pad => pad?.mapping === 'standard');
        const held = standard?.buttons.findIndex(b => b.pressed) ?? -1;
        if (paused && held !== -1 && held !== previousButton) options?.padInput?.(held);
        previousButton = held;
        if (held === -1) waitForRelease = false;
        const camera = !!standard?.buttons[11]?.pressed;
        if (!paused && !waitForRelease) {
          input.gamepad(padMask(standard, options?.pad));
          // R3 follows Tab. A player's explicit rebinding takes precedence.
          if (camera && !cameraHeld && !options?.pad[11]) scene?.cycleCamera?.();
        }
        cameraHeld = camera;
      } catch {
        input.gamepad(0);
      }
    }
    const alpha = paused ? 1 : advance(Math.min(elapsed, 250) * (options?.assisted ? .8 : 1));
    scene?.render(alpha);
    hud?.draw(input, elapsed, count, alpha);
    id = requestAnimationFrame(animate);
  }
  id = requestAnimationFrame(animate);
  return () => {
    cancelAnimationFrame(id);
    events.abort();
    hud?.dispose();
  };
}
