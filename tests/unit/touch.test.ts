import { expect, it } from 'vitest';
import { action, Actions } from '../../src/input/actions.ts';
import { radial } from '../../src/input/touch.ts';

it('keeps the joystick centered through thumb jitter and clamps the rim', () => {
  expect(radial(1,1,29)).toEqual({ x:0,y:0,mask:0 });
  expect(radial(0,-100,29)).toEqual({ x:0,y:-1,mask:action.push });
  expect(radial(20,20,29).mask).toBe(action.brake | action.right);
  expect(radial(-20,-20,29).mask).toBe(action.push | action.left);
  expect(radial(-36,5,29).mask).toBe(action.left);
});

it('combines fingers, physical keys and gamepad without dropping a held direction', () => {
  const input = new Actions();
  input.touch(action.push | action.ollie);
  expect(input.read(0).pressed).toBe(action.push | action.ollie);
  input.gamepad(action.push);
  input.key('KeyA',true);
  input.touch(action.trick);
  expect(input.read(1)).toEqual({ pressed:action.trick | action.spinLeft, held:action.trick | action.spinLeft | action.push, released:action.ollie });
  input.clear();
  expect(input.read(2).held).toBe(0);
  expect(input.consume(action.ollie,2)).toBe(false);
});
