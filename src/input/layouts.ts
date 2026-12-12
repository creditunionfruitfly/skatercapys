import { action, type Layout } from './actions.ts';

export const button = { ...action, grind: 512, revert: 1024, flip: 2048, grab: 4096, nollie: 8192 };
export const classicKeys: Layout = {
  ArrowUp: action.push, ArrowDown: action.brake, ArrowLeft: action.left, ArrowRight: action.right,
  Space: action.ollie, KeyJ: button.flip, KeyK: button.grab, KeyL: button.grind,
  KeyA: action.spinLeft, KeyD: action.spinRight, KeyQ: button.nollie, KeyE: button.revert,
  Escape: action.pause, Enter: action.pause,
};
