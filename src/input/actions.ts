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

export function padMask(pad: Pick<Gamepad, 'mapping' | 'axes' | 'buttons'> | undefined | null) {
  if (!pad || pad.mapping !== 'standard') return 0;
  const [x = 0, y = 0] = pad.axes;
  const held = (index: number) => pad.buttons[index]?.pressed;
  return (held(12) || y < -0.3 ? action.push : 0) | (held(13) || y > 0.3 ? action.brake : 0)
    | (held(14) || x < -0.3 ? action.left : 0) | (held(15) || x > 0.3 ? action.right : 0)
    | (held(0) ? action.ollie : 0) | (held(2) ? action.trick : 0)
    | (held(4) ? action.spinLeft : 0) | (held(5) ? action.spinRight : 0) | (held(9) ? action.pause : 0);
}

/** Collapse repeats but preserve short taps that begin and end between two steps. */
export class Actions {
  device: 'keyboard' | 'gamepad' = 'keyboard';
  keys = new Set<string>();
  held = 0;
  private pressed = 0;
  private released = 0;
  private pad = 0;
  private buffered = new Map<number, number>();
  layout: Layout = smartKeys;

  private sync() {
    let combined = this.pad;
    for (const code of this.keys) combined |= this.layout[code] ?? 0;
    this.pressed |= combined & ~this.held;
    this.released |= this.held & ~combined;
    this.held = combined;
  }

  key(code: string, down: boolean) {
    if (!this.layout[code]) return false;
    if (down) this.keys.add(code);
    else this.keys.delete(code);
    this.device = 'keyboard';
    this.sync();
    return true;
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
    this.pad = this.pressed = 0;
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
