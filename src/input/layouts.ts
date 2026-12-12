import { action, defaultPad, smartKeys, type Layout } from './actions.ts';

export const button = { ...action, grind: 512, revert: 1024, flip: 2048, grab: 4096, nollie: 8192 };
export const classicKeys: Layout = {
  ArrowUp: action.push, ArrowDown: action.brake, ArrowLeft: action.left, ArrowRight: action.right,
  Space: action.ollie, KeyJ: button.flip, KeyK: button.grab, KeyL: button.grind,
  KeyA: action.spinLeft, KeyD: action.spinRight, KeyQ: button.nollie, KeyE: button.revert,
  Escape: action.pause, Enter: action.pause,
};

export function bindings(classic: boolean) {
  const keys: Record<string, number> = { ...(classic ? classicKeys : smartKeys) };
  const pad: Record<string, number> = {
    ...defaultPad,
    ...(classic ? {1:button.grab, 2:button.flip, 3:button.grind, 6:button.nollie, 7:button.revert} : {}),
  };
  return { classic, keys, pad };
}

export function rebind(map: Record<string,number>, oldKey: string, newKey: string) {
  if (oldKey === newKey || !Object.hasOwn(map, oldKey)) return;
  const mask = map[oldKey]!;
  if (Object.hasOwn(map,newKey)) map[oldKey] = map[newKey]!;
  else delete map[oldKey];
  map[newKey] = mask;
}

export type Settings = ReturnType<typeof bindings> & {
  assisted: boolean;
  tapTicks: number;
  paused: boolean;
  padInput?: (pressed: number) => void;
};

export function settings(params: URLSearchParams): Settings {
  const flags = params.get('flags')?.split(',') ?? [];
  const classic = params.get('layout') === 'classic' || flags.includes('classic');
  const assisted = params.get('assist') === '1' || flags.includes('assist');
  const tapTicks = Math.round(Math.max(6,Math.min(30,Number(params.get('tap')) || 15)));
  return { ...bindings(classic), assisted, tapTicks, paused: false };
}
