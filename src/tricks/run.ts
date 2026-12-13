import rules from '../../data/physics.json' with { type: 'json' };
import { watchGaps, type Gap, type Point } from './gaps.ts';
import { button as b } from '../input/layouts.ts';
import type { Frame } from '../input/actions.ts';
import { bail, bank, emptyScore, extend, idle, link, tricks } from './score.ts';

export interface Motion {
  position?: Point;
  mode: 'grounded' | 'air' | 'vert' | 'grind' | 'lip' | 'manual' | 'wallride' | 'bail';
  spin: number;
  approach: number;
  railPending?: boolean;
  backwards: boolean;
  noseManual: boolean;
  wallie: boolean;
  transfer: boolean;
  acidDrop: boolean;
  reverted: boolean;
}
export interface Active {
  id: string;
  spikeClip: string;
  boardClip: string;
  ticks: number;
  phase: 'enter' | 'loop' | 'exit' | 'single';
}

function nextPhase(active: Active, mode: Motion['mode'], held: number): Active | undefined {
  const { id, phase } = active;
  const { family } = tricks.get(id)!;
  active.ticks++;
  if (phase === 'single') {
    const end = family === 'special' ? 36 : id === 'revert' ? 10 : 24;
    return active.ticks < end ? active : undefined;
  } else if (family === 'grab') {
    if (mode !== 'vert' && mode !== 'air') return;
    if (phase === 'exit') return active.ticks < 10 ? active : undefined;
    if (!(held & (trick | grab))) return { ...active, phase: 'exit', ticks: 0 };
  } else if ((id === 'wallride' ? id : family) !== mode) return;
  return phase === 'enter' && active.ticks >= 10 ? { ...active, phase: 'loop', ticks: 0 } : active;
}

const { push: up, brake: down, left, right, trick, grab, flip, grind } = b;
const directions = up | down | left | right;
const flips: Record<number, string> = { [left]: 'heelflip', [right]: 'varial-kickflip', [up]: 'impossible', [down]: 'pop-shove-it' };
const grabs: Record<number, string> = { [left]: 'melon', [right]: 'indy', [up]: 'nosegrab', [down]: 'tailgrab' };
const lips: Record<number, string> = { [left]: 'disaster', [right]: 'blunt-stall', [up]: 'nose-stall', [down]: 'axle-stall' };

function railMove(m: Motion, dir: number) {
  if (Math.abs(m.approach) >= 45) return m.backwards ? 'lipslide' : 'boardslide';
  if (dir & up) return dir & (left | right) ? 'crooked' : 'nosegrind';
  if (dir & down) return dir & left ? 'feeble' : dir & right ? 'smith' : '5-0';
  return '50-50';
}

function special(first: number, last: number, pressed: number, mode: Motion['mode']) {
  if (mode === 'grind' && first === up && last === down && pressed & (trick | grind)) return 'hot-spring-darkslide';
  if (mode === 'manual' && first === down && last === up && pressed & (trick | flip)) return 'lily-pad-hop';
  if (mode !== 'air' && mode !== 'vert') return;
  if (first === left && last === right && pressed & (trick | grab)) return 'yuzu-900';
  if (!(pressed & (trick | flip))) return;
  if (first === right && last === left) return 'swoop-flip';
  if (first === up && last === up) return 'frontflip';
  if (first === down && last === down) return 'backflip';
}

export function createRun({ tapTicks = 15, initialMeter = 0, gaps = [] as Gap[], ollieGaps = false } = {}) {
  const discovered = new Set<string>();
  let pop: Gap | undefined, popUntil = 0;
  function award(gap: Gap) {
    score = link(score, 'gap:' + gap.id, -1, gap.points);
    discovered.add(gap.id);
    pop = gap;
    popUntil = clock + 120;
  }
  const crossings = watchGaps(gaps, award);
  let score = emptyScore(initialMeter);
  let settled: typeof score | undefined;
  let active: Active | undefined;
  let previous: Motion['mode'] = 'grounded';
  let clock = 0, linkUntil = 0, index = -1, spin = 0;
  let first = 0, last = 0, arrowTick = -100;
  let heldSince = -1, direction = 0, taps = 0, tapped = '', tapTick = -100;
  let gripDirection = 0, gripUntil = 0;
  let transitions = 0, graceUntil = initialMeter === 100 ? 9 : 0;
  let pending = '', resolveAt = 0, replace = false;

  function settle() {
    settled = score;
    score = bank(score);
    graceUntil = clock + 9;
  }

  // Stage-specific challenges run after the standard crossing check. A gap
  // earned on landing belongs to that same combo, including its multiplier.
  function specialGap(gap: Gap) {
    if (previous === 'bail' || (pop?.id === gap.id && popUntil === clock + 120)) return;
    const landing = previous === 'grounded' && !score.combo.length;
    if (landing && settled) score = { ...settled, points: score.points - score.latest };
    award(gap);
    if (landing) settle();
  }

  function flush() {
    if (pending) perform(pending, replace);
    pending = '';
  }

  function perform(id: string, upgrade = false) {
    const t = tricks.get(id)!;
    score = link(score, id, upgrade ? index : -1);
    if (!upgrade) index = score.combo.length - 1;
    const phase = ['grab','grind','lip'].includes(t.family) ? 'enter' :
      t.family === 'manual' || id === 'wallride' ? 'loop' : 'single';
    active = { id, spikeClip: t.spikeClip, boardClip: t.boardClip, ticks: 0, phase };
  }

  function step(frame: Frame, m: Motion) {
    clock++;
    settled = undefined;
    const { mode } = m;
    const { held, pressed, released } = frame;
    const entered = mode !== previous;
    previous = mode;
    if (mode === 'bail') {
      if (entered) score = bail(score);
      if (m.position) crossings(m.position, false);
      pop = undefined;
      active = undefined;
      pending = '';
      index = heldSince = -1;
      first = last = spin = transitions = linkUntil = gripUntil = 0;
      return;
    }
    if (active) active = nextPhase(active, mode, held);
    const airborne = mode === 'vert' || mode === 'air';
    // A nearby line can still catch an early tap. Keep the usual flip timing in open air.
    if (mode === 'grind' || mode === 'lip' || mode === 'wallride') pending = '';
    else if (!airborne || (clock >= resolveAt && !m.railPending)) flush();
    const arrows = pressed & directions;
    if (clock - arrowTick > 18) first = last = 0;
    if (arrows) {
      first = last;
      last = arrows;
      arrowTick = clock;
    }
    let dir = (held | pressed) & directions;
    if ((pressed & (trick | grind)) || (m.railPending && (pressed & up))) {
      gripDirection = dir;
      gripUntil = clock + (m.railPending ? rules.railAirBufferTicks : rules.railBufferTicks);
    }
    // A fresh arrow at contact overrides the chord that armed the rail snap.
    if (entered && (mode === 'grind' || mode === 'lip') && clock < gripUntil) {
      dir ||= gripDirection;
      gripUntil = 0;
    }
    const single = dir & -dir;
    const move = score.meter === 100 && special(first, last, pressed, mode);
    const flags = Number(m.wallie) | Number(m.transfer) * 2 | Number(m.acidDrop) * 4 | Number(m.reverted) * 8;
    const edge = flags & ~transitions;
    transitions = flags;
    if (move) {
      flush();
      perform(move);
      first = last = 0;
      heldSince = -1;
    } else if (edge & 8) {
      perform('revert');
      linkUntil = clock + 9;
    } else if (edge) perform(edge & 1 ? 'wallie' : edge & 2 ? 'spine-transfer' : 'acid-drop');
    else if (mode === 'grind' && (entered || (dir && (pressed & (trick | grind))))) {
      // A late W after Up has already caught the rail only counts if the grind changes.
      const id = railMove(m, dir);
      if (entered || active?.id !== id) perform(id);
    } else if (entered && mode === 'lip') perform(lips[single] ?? 'rock-to-fakie');
    else if (entered && mode === 'manual') perform(m.noseManual ? 'nose-manual' : 'manual');
    else if (entered && mode === 'wallride') perform('wallride');
    else if (airborne) {
      if (pressed & (trick | flip)) {
        heldSince = clock;
        direction = single;
      }
      if (pressed & grab || (held & trick && heldSince >= 0 && clock - heldSince >= tapTicks && !m.railPending)) {
        flush();
        perform(grabs[single || direction] ?? 'indy');
        heldSince = -1;
      } else if (released & (trick | flip) && heldSince >= 0) {
        const id = flips[direction] ?? 'kickflip';
        const upgrade = clock - tapTick <= tapTicks && taps > 0 && taps < 3 && tapped === id &&
          (pending || tricks.get(active?.id ?? '')?.family === 'flip');
        if (!upgrade) flush();
        if (!pending) {
          replace = !!upgrade;
          resolveAt = released & trick ? heldSince + rules.railBufferTicks : clock;
        }
        taps = upgrade ? taps + 1 : 1;
        tapped = id;
        tapTick = clock;
        pending = (taps === 3 ? 'triple-' : taps === 2 ? 'double-' : '') + id;
        if (clock >= resolveAt && !m.railPending) flush();
        heldSince = -1;
      }
    }

    if (!airborne) {
      heldSince = -1;
      taps = 0;
    }
    const turns = Math.floor(Math.abs(m.spin) / 180);
    const holding = mode === 'grind' || mode === 'lip' || mode === 'manual' ||
      !!(airborne && active?.phase !== 'exit' && (held & (trick | grab)) && tricks.get(active?.id ?? '')?.family === 'grab');
    score = extend(score, index, holding, Math.max(0, turns - spin));
    spin = airborne && index >= 0 ? Math.max(spin, turns) : 0;
    if (m.position) crossings(m.position, score.combo.length > 0 || (ollieGaps && airborne));
    if (mode === 'grounded' && clock > linkUntil) {
      if (m.position && score.combo.length) crossings(m.position, false);
      if (score.combo.length) settle();
      else if (clock > graceUntil && !(held & b.ollie)) score = idle(score);
      if (active?.id !== 'acid-drop') active = undefined;
      index = -1;
    }
  }

  return {
    step, discovered, specialGap,
    get banked() { return settled?.combo; },
    bonus(points: number) { score = { ...score, points: score.points + points }; },
    set tapThreshold(value: number) { tapTicks = value; },
    get gap() { return clock < popUntil ? pop : undefined; },
    get active() { return active; },
    get score() { return score; },
  };
}
