import { expect, it } from 'vitest';
import { fixedLoop } from '../../src/core/loop.ts';
import { action, Actions, padMask } from '../../src/input/actions.ts';

it('reproduces 60 Hz streams across arbitrary display cadences with fractional interpolation', () => {
  function trace(hz: number, extra: boolean) {
    const result: number[] = [];
    const advance = fixedLoop('jump', (tick, { simulation, animation }) => {
      if (extra) animation.next();
      result.push(simulation.next() + tick);
    });
    for (let frame = 0; frame < hz; frame++) advance(1000 / hz);
    expect(result).toHaveLength(60);
    expect(advance(1000 / 120)).toBeCloseTo(0.5);
    return result;
  }
  expect(trace(30, true)).toEqual(trace(144, false));
});

it('buffers a short tap for exactly nine steps, consuming each press once', () => {
  const actions = new Actions();
  actions.key('KeyW', true);
  actions.key('KeyW', false);
  expect(actions.read(0)).toEqual({ held: 0, pressed: action.trick, released: action.trick });
  expect(actions.consume(action.trick, 8)).toBe(true);
  expect(actions.consume(action.trick, 8)).toBe(false);
  actions.key('KeyW', true);
  actions.read(12);
  expect(actions.consume(action.trick, 21)).toBe(false);
});

it('combines keyboard and pad, clears on blur and releases disconnected controls', () => {
  const input = new Actions();
  input.key('ArrowUp', true);
  input.gamepad(padMask({ mapping: 'standard', axes: [0, -1], buttons: [{ pressed: true, touched: true, value: 1 }] }));
  expect(input.read(0).pressed).toBe(action.ollie | action.push);
  input.gamepad(0);
  expect(input.read(1)).toEqual({ held: action.push, pressed: 0, released: action.ollie });
  input.clear();
  expect(input.read(2)).toEqual({ held: 0, pressed: 0, released: action.push });
  expect(input.consume(action.ollie, 2)).toBe(false);
});
