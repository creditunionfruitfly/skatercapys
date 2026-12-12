import { mountStage } from './testpark.ts';
import type { StageHooks } from './session.ts';
import { wildlife } from './wildlife.ts';

export type { StageHooks, StageControls, StageEvents } from './session.ts';

export function mountPantanal(canvas: HTMLCanvasElement, params: URLSearchParams, hooks: StageHooks = {}) {
  return mountStage('pantanal', canvas, params, hooks, wildlife);
}
