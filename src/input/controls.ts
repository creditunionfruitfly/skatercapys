import { fixedLoop, type Streams } from '../core/loop.ts';
import { debugHud } from '../ui/debug-hud.ts';
import { Actions, padMask, type Frame } from './actions.ts';

export interface Simulation {
  step(frame: Frame, tick: number, streams: Streams, actions: Actions): void;
  render(alpha: number): void;
}

export function runPark(params: URLSearchParams, scene?: Simulation) {
  const flags = params.get('flags')?.split(',') ?? [];
  const hud = flags.includes('debug-hud') ? debugHud() : undefined;
  if (!hud && !flags.includes('input') && !scene) return;

  const input = new Actions();
  const events = new AbortController();
  const { signal } = events;
  function key(event: KeyboardEvent) {
    if (event.type === 'keydown' && (event.altKey || event.ctrlKey || event.metaKey)) return;
    if (input.key(event.code, event.type === 'keydown')) event.preventDefault();
  }
  window.addEventListener('keydown', key, { signal });
  window.addEventListener('keyup', key, { signal });
  window.addEventListener('blur', () => input.clear(), { signal });
  window.addEventListener('gamepaddisconnected', () => input.gamepad(0), { signal });
  let count = 0;
  const advance = fixedLoop(params.get('seed') ?? 'testpark', (tick, streams) => {
    count = tick;
    const frame = input.read(tick);
    hud?.observe(frame);
    scene?.step(frame, tick, streams, input);
  });

  let id = 0;
  let previous: number | undefined;
  document.addEventListener('visibilitychange', () => {
    previous = undefined;
    if (document.hidden) input.clear();
  }, { signal });
  function animate(now: number) {
    const elapsed = previous === undefined ? 0 : now - previous;
    previous = now;
    if (document.hasFocus()) {
      try {
        const standard = Array.from(navigator.getGamepads?.() ?? []).find(pad => pad?.mapping === 'standard');
        input.gamepad(padMask(standard));
      } catch {
        input.gamepad(0);
      }
    }
    const alpha = advance(Math.min(elapsed, 250));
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
