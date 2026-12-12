import { expect, it } from 'vitest';
import { Actions, padMask } from '../../src/input/actions.ts';
import { bindings, button, rebind, settings } from '../../src/input/layouts.ts';

it('maps Classic gamepad face buttons, triggers, d-pad and analog stick', () => {
  const { pad } = bindings(true);
  const input = (held: number, axes: number[] = []) => padMask({
    mapping: 'standard', axes,
    buttons: Array.from({length:16}, (_,i) => ({pressed:held===i, touched:held===i, value:Number(held===i)})),
  },pad);
  expect([0,1,2,3,4,5,6,7].map(i => input(i))).toEqual([
    button.ollie,button.grab,button.flip,button.grind,button.spinLeft,button.spinRight,button.nollie,button.revert,
  ]);
  expect(input(13)).toBe(button.brake);
  expect(input(2,[.8,-.9])).toBe(button.flip | button.push | button.right);
  rebind(pad,'2','1');
  expect(input(1)).toBe(button.flip);
  expect(input(2)).toBe(button.grab);
});

it('supports remapping and bounds the hold threshold in ticks', () => {
  const layout = settings(new URLSearchParams('layout=classic&assist=1&tap=123'));
  expect(layout).toMatchObject({classic:true,assisted:true,tapTicks:30});
  const input = new Actions();
  input.layout = layout.keys;
  rebind(layout.keys,'KeyJ','KeyF');
  expect(input.key('KeyJ',true)).toBe(false);
  expect(input.key('KeyF',true)).toBe(true);
  expect(input.read(0).pressed).toBe(button.flip);
});
