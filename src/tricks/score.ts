import table from '../../data/tricks.json' with { type: 'json' };
import { Hz } from '../core/loop.ts';

export const tricks = new Map(table.tricks.map(t => [t.id, t]));
const rates: Record<string, number> = { grab: 100, grind: 50, lip: 75, manual: 50 };
const repeat = [1, 0.75, 0.5, 0.25, 0.1];

export interface Entry {
  id: string;
  points: number;
  ticks: number;
  turns: number;
  factor: number;
}

export function emptyScore(meter = 0) {
  return {
    points: 0, best: 0, meter, boosted: meter === 100, subtotal: 0, combo: [] as Entry[],
    latest: 0, bailed: false,
  };
}
export type Score = ReturnType<typeof emptyScore>;

function priced(entry: Entry): Entry {
  const trick = tricks.get(entry.id)!;
  const bonus = entry.turns * 100 + (rates[trick.family] ?? 0) * entry.ticks / Hz;
  return { ...entry, points: Math.floor(entry.factor * (trick.basePoints + bonus)) };
}

/** Immutable reducers keep a replay's prior snapshots safe for review. */
export function link(score: Score, id: string, replace = -1, gapPoints?: number): Score {
  const combo = score.combo.slice();
  const previous = combo[replace];
  const repeats = combo.filter(entry => entry.id === id).length;
  const factor = repeat[Math.min(repeats, repeat.length - 1)]!;
  const move = { id, points: 0, ticks: 0, turns: previous?.turns ?? 0, factor };
  const entry = gapPoints === undefined ? priced(move) : { ...move, points: gapPoints };
  combo[previous ? replace : combo.length] = entry;
  return { ...score, combo, subtotal: score.subtotal + entry.points - (previous?.points ?? 0), bailed: false };
}

export function extend(score: Score, index: number, hold: boolean, turns: number): Score {
  const old = score.combo[index];
  if (!old || (!hold && !turns)) return score;
  const move = priced({ ...old, ticks: old.ticks + Number(hold), turns: old.turns + turns });
  const combo = score.combo.slice();
  combo[index] = move;
  return { ...score, combo, subtotal: score.subtotal + move.points - old.points };
}

export function bank(score: Score): Score {
  if (!score.combo.length) return score;
  const latest = score.subtotal * score.combo.length;
  const meter = Math.min(100, Math.round(score.meter * 100 + latest) / 100);
  return {
    ...emptyScore(meter), latest, boosted: meter === 100 || score.boosted,
    points: score.points + latest, best: Math.max(score.best, latest),
  };
}

export function bail(score: Score): Score {
  return { ...emptyScore(), points: score.points, best: score.best, bailed: true };
}

export function idle(score: Score): Score {
  if (!score.meter) return score;
  return { ...score, meter: Math.max(0, Math.round(score.meter * 100 - 300 / Hz) / 100) };
}
