import catalog from '../../data/stages.json' with { type: 'json' };

export const goals = ['high', 'pro', 'sick', 'letters', 'yuzu', 'signature', 'task'] as const;
export const medals = ['bronze', 'silver', 'gold'] as const;
export type Goal = typeof goals[number];
export type Medal = typeof medals[number];
export type Mode = 'free' | 'single' | 'career' | 'competition' | 'school';

export interface Result {
  stage: string;
  mode: Mode;
  assisted: boolean;
  points: number;
  best: number;
  gaps: string[];
  goals: Goal[];
  gag: boolean;
  heats: number[];
  rating?: number;
  medal?: Medal;
  school: boolean;
}
export interface StageRecord {
  single: number;
  singleAssist: number;
  career: number;
  careerAssist: number;
  best: number;
  bestAssist: number;
  gaps: string[];
  goals: Goal[];
  gag: boolean;
  medal?: Medal;
}
export interface Profile {
  unlocked: number;
  school: boolean;
  equipped: string;
  fireflyBest: number;
  fireflyAssist: number;
  stages: Record<string, StageRecord>;
}

export function newProfile(): Profile {
  const stages: Profile['stages'] = {};
  for (const { id } of catalog.stages) {
    stages[id] = {
      single: 0, singleAssist: 0, career: 0, careerAssist: 0, best: 0, bestAssist: 0,
      gaps: [], goals: [], gag: false,
    };
  }
  return { unlocked: 1, school: false, equipped: 'default', fireflyBest: 0, fireflyAssist: 0, stages };
}

/** Only finished runs change the profile. Retrying a save cannot earn a goal twice. */
export function applyResult(profile: Profile, result: Result): Profile {
  const { mode, stage, assisted } = result;
  if (mode === 'free') return profile;
  if (mode === 'school') return result.school ? { ...profile, school: true } : profile;
  const row = catalog.stages.find(s => s.id === stage);
  if (!row || !row.number || (mode !== 'single' && row.number > profile.unlocked)) return profile;
  const record = { ...profile.stages[stage]! };
  if (mode === 'competition') {
    if (!row.competition || !result.medal || result.heats.length !== 3) return profile;
    if (!record.medal || medals.indexOf(result.medal) > medals.indexOf(record.medal)) record.medal = result.medal;
  } else {
    const score = assisted ? mode === 'single' ? 'singleAssist' : 'careerAssist' : mode;
    const combo = assisted ? 'bestAssist' : 'best';
    record[score] = Math.max(record[score], result.points);
    record[combo] = Math.max(record[combo], result.best);
    if (mode === 'career') {
      record.gaps = [...new Set([...record.gaps, ...result.gaps])];
      record.goals = goals.filter(g => record.goals.includes(g) || result.goals.includes(g));
      record.gag ||= result.gag;
    }
  }
  const cleared = row.competition ? !!record.medal : record.goals.length >= 4;
  const next = catalog.stages.find(s => s.number === row.number + 1);
  const unlocked = cleared && mode !== 'single' && next ? Math.max(profile.unlocked, next.number) : profile.unlocked;
  return { ...profile, unlocked, stages: { ...profile.stages, [stage]: record } };
}
