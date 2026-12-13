import { Hz } from '../core/loop.ts';

export const action = {
  push: 1, brake: 2, left: 4, right: 8, ollie: 16, trick: 32, spinLeft: 64, spinRight: 128, pause: 256,
  grind: 512, revert: 1024, nollie: 8192,
};
export type Action = keyof typeof action;
export type Layout = Readonly<Record<string, number>>;
export const smartKeys: Layout = {
  ArrowUp: action.push, ArrowDown: action.brake, ArrowLeft: action.left, ArrowRight: action.right,
  KeyS: action.ollie, KeyW: action.trick, KeyA: action.spinLeft, KeyD: action.spinRight,
  Escape: action.pause, Enter: action.pause,
};

export interface Frame {
  held: number;
  pressed: number;
  released: number;
}

export const defaultPad: Layout = {
  0: action.ollie, 2: action.trick, 4: action.spinLeft, 5: action.spinRight, 9: action.pause,
  12: action.push, 13: action.brake, 14: action.left, 15: action.right,
};

export function padMask(pad: Pick<Gamepad, 'mapping' | 'axes' | 'buttons'> | undefined | null, mapping?: Layout) {
  if (!pad || pad.mapping !== 'standard') return 0;
  const [x = 0, y = 0] = pad.axes;
  const keys = mapping ?? defaultPad;
  let mask = (y < -.3 ? action.push : y > .3 ? action.brake : 0) |
    (x < -.3 ? action.left : x > .3 ? action.right : 0);
  for (let i = 0; i < pad.buttons.length; i++) if (pad.buttons[i]?.pressed) mask |= keys[i] ?? 0;
  return mask;
}

/** Collapse repeats but preserve short taps that begin and end between two steps. */
export class Actions {
  device: 'keyboard' | 'gamepad' | 'touch' = 'keyboard';
  keys = new Set<string>();
  held = 0;
  private pressed = 0;
  private released = 0;
  private pad = 0;
  private fingers = 0;
  private buffered = new Map<number, number>();
  layout: Layout = smartKeys;

  private binding(code: string) {
    // W also works alongside Classic's default L, without overriding a rebind.
    return this.layout[code] ?? (code === 'KeyW' && this.layout.KeyL === action.grind ? action.grind : 0);
  }

  private sync() {
    let combined = this.pad | this.fingers;
    for (const code of this.keys) combined |= this.binding(code);
    this.pressed |= combined & ~this.held;
    this.released |= this.held & ~combined;
    this.held = combined;
  }

  key(code: string, down: boolean) {
    if (!this.binding(code)) return false;
    if (down) this.keys.add(code);
    else this.keys.delete(code);
    this.device = 'keyboard';
    this.sync();
    return true;
  }

  touch(mask: number) {
    if (mask === this.fingers) return;
    this.fingers = mask;
    this.device = 'touch';
    this.sync();
  }

  gamepad(mask: number) {
    if (mask === this.pad) return;
    this.device = 'gamepad';
    this.pad = mask;
    this.sync();
  }

  clear() {
    this.buffered.clear();
    this.keys.clear();
    this.pad = this.fingers = this.pressed = 0;
    this.sync();
  }

  read(tick: number): Frame {
    const frame = { held: this.held, pressed: this.pressed, released: this.released };
    for (let bits = this.pressed; bits; bits &= bits - 1) {
      this.buffered.set(bits & -bits, tick + Math.round(0.15 * Hz));
    }
    this.pressed = this.released = 0;
    return frame;
  }

  consume(bit: number, tick: number) {
    const until = this.buffered.get(bit);
    this.buffered.delete(bit);
    return until !== undefined && tick < until;
  }
}
