export interface Point { x: number; y: number; z: number }
export interface Volume { center: Point; half: Point }
export interface Gap {
  id: string;
  name: string;
  ptBR: string;
  points: number;
  start: Volume;
  end: Volume;
}

/** Segment vs box. A fast board can cross a thin marker within a single tick. */
function intersects(a: Point, b: Point, { center, half }: Volume) {
  let from = 0, to = 1;
  for (const axis of ['x','y','z'] as const) {
    const d = b[axis] - a[axis], s = center[axis] - a[axis], h = half[axis];
    if (d === 0) {
      if (Math.abs(s) > h) return false;
    } else {
      const p = (s-h)/d, q = (s+h)/d;
      from = Math.max(from, Math.min(p,q));
      to = Math.min(to, Math.max(p,q));
      if (from > to) return false;
    }
  }
  return true;
}

export function watchGaps(gaps: readonly Gap[], award: (gap: Gap) => void) {
  const previous = { x: 0, y: 0, z: 0 };
  const armed = new Set<Gap>();
  let ready = false;
  return (p: Point, inCombo: boolean) => {
    if (!inCombo) armed.clear();
    else if (ready) for (const gap of gaps) {
      const a = gap.start.center, b = gap.end.center;
      const direction = (p.x-previous.x)*(b.x-a.x) + (p.y-previous.y)*(b.y-a.y) + (p.z-previous.z)*(b.z-a.z);
      if (direction < 0) armed.delete(gap);
      if (direction <= 0) continue;
      if (intersects(previous, p, gap.start)) armed.add(gap);
      if (armed.has(gap) && intersects(previous, p, gap.end)) {
        armed.delete(gap);
        award(gap);
      }
    }
    Object.assign(previous, p);
    ready = true;
  };
}
