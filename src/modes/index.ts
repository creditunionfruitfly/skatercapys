import type { Object3D } from 'three';
import catalog from '../../data/stages.json' with { type: 'json' };
import { Hz } from '../core/loop.ts';
import type { RideState } from '../physics/ride.ts';
import type { createRun } from '../tricks/run.ts';
import { tricks } from '../tricks/score.ts';
import { competitionResult, judge } from './judging.ts';
import { type Goal, type Mode, type Result } from './progress.ts';
export * from './progress.ts';

export type ModeState = ReturnType<typeof createMode>;
type Run = ReturnType<typeof createRun>;
export interface Objectives { task?: boolean; signature?: boolean; gag?: boolean }
export const lessons = ['push','ollie','trick','grind','manual','vert','combo'] as const;

function passed(index: number, state: RideState, run: Run, previous: RideState['mode']) {
  switch (lessons[index]) {
    case 'push': return state.pushes > 0;
    case 'ollie': return previous === 'grounded' && state.mode === 'air' && state.velocity.y > 0;
    case 'trick': return run.banked?.some(move => {
      const family = tricks.get(move.id)?.family;
      return family === 'flip' || family === 'grab';
    });
    case 'grind': return state.mode === 'grind';
    case 'manual': return state.mode === 'manual';
    case 'vert': return state.mode === 'vert' || state.reverted;
    case 'combo': return run.banked && run.banked.filter(move => !move.id.startsWith('gap:')).length >= 2;
  }
}

// Resolve exact marker identities once. CAPYBARA has three distinct A pickups.
function markers(scene: Object3D, word: string) {
  const counts = new Map<string, number>();
  const names = [...word].map(letter => {
    const n = (counts.get(letter) ?? 0) + 1;
    counts.set(letter,n);
    return 'letter_' + letter + '_' + n;
  });
  return [...names,'yuzu_golden'].flatMap((name,index) => {
    const node = scene.getObjectByName(name);
    return node ? [{ name, index, center:node.getWorldPosition(node.position.clone()) }] : [];
  });
}

/** One call per simulated tick after scoring. Menus and background tabs do not advance time. */
export function createMode(mode: Mode, stage: string, scene: Object3D, heats: readonly number[] = []) {
  const data = catalog.stages.find(row => row.id === stage)!;
  const career = mode === 'career';
  const timed = career || mode === 'single' || mode === 'competition';
  const tokens = career ? markers(scene,data.letters) : [];
  const letters = career ? [...data.letters].map(() => false) : [];
  const pickups = new Set<string>(), goals = new Set<Goal>(), crates = new Set<string>();
  const unique = new Set<string>();
  let ticks = timed ? Hz * (mode === 'competition' ? 60 : 120) : 0;
  let repeats = 0, bails = 0, lesson = 0;
  let assisted = false, gag = false;
  let previous: RideState['mode'] = 'grounded';
  let result: Result | undefined;

  function collect(s: RideState) {
    for (const { name, center, index } of tokens) {
      if (pickups.has(name)) continue;
      const dx = center.x - s.position.x, dz = center.z - s.position.z;
      const height = center.y - s.position.y;
      if (dx * dx + dz * dz > 1.1 ** 2 || height < -.45 || height > 1.8) continue;
      pickups.add(name);
      if (name === 'yuzu_golden') goals.add('yuzu');
      else {
        letters[index] = true;
        if (letters.every(Boolean)) goals.add('letters');
      }
    }
  }

  function careerTick(s: RideState, run: Run, events: Objectives) {
    if (ticks > 0 && s.mode !== 'bail') {
      collect(s);
      if (stage === 'pantanal' && s.mode === 'grind' && /^ledge_yuzu_[123]$/.test(s.rail)) crates.add(s.rail);
      if (events.task || crates.size === 3) goals.add('task');
      if (events.gag || s.taxi === 'complete') gag = true;
    }
    // A landing after the horn may still bank a signature gap and earn score goals.
    if (events.signature || run.banked?.some(move => move.id === 'gap:' + data.signatureGap?.id)) goals.add('signature');
    for (const goal of ['high','pro','sick'] as const) {
      if (data.scoreThresholds && run.score.points >= data.scoreThresholds[goal]) goals.add(goal);
    }
  }

  function end(run: Run): Result {
    if (result) return result;
    const { points, best } = run.score;
    result = {
      stage, mode, assisted, points, best, goals:[...goals], gaps:career ? [...run.discovered] : [],
      gag, heats:[], school:mode === 'school' && lesson === lessons.length,
    };
    if (mode === 'competition' && data.medalThresholds && data.scoreThresholds) {
      const score = judge(points,data.scoreThresholds.sick,unique.size,repeats,bails);
      result.heats = [...heats, score];
      Object.assign(result,competitionResult(result.heats,data.medalThresholds));
    }
    return result;
  }

  function step(s: RideState, run: Run, events: Objectives = {}, assist = false) {
    if (result || mode === 'free') return;
    assisted ||= assist || s.assisted;
    if (career) careerTick(s,run,events);
    if (mode === 'competition') {
      if (s.mode === 'bail' && previous !== 'bail') bails++;
      if (run.banked) for (const { id } of run.banked) {
        if (id.startsWith('gap:')) continue;
        if (unique.has(id)) repeats++;
        unique.add(id);
      }
    }
    if (mode === 'school' && passed(lesson,s,run,previous) && ++lesson === lessons.length) end(run);
    previous = s.mode;
    if (timed) {
      if (ticks > 0) ticks--;
      if (!ticks && !run.score.combo.length) end(run);
    }
  }

  return {
    mode, stage, step, end, pickups, letters, goals,
    get seconds() { return Math.ceil(ticks / Hz); },
    get overtime() { return timed && ticks === 0 && !result; },
    get done() { return !!result; },
    get result() { return result; },
    get lesson() { return lesson; },
    get gag() { return gag; },
    get crates() { return crates.size; },
  };
}
