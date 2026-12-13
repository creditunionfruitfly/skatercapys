import { expect, it } from 'vitest';
import { judge, competitionResult } from '../../src/modes/judging.ts';
import { applyResult, newProfile, type Result } from '../../src/modes/progress.ts';

const result: Result = {
  stage: 'pantanal', mode: 'career', points: 30000, best: 4000, assisted: false, school: false,
  goals: ['high','pro','letters'], gaps: ['dock-skip'], gag: true, heats: [],
};

it('caps points, variety and repeat penalties and deducts each bail', () => {
  expect(judge(90000,360000,4,2,1)).toBe(35 + 15 - 4 - 5);
  expect(judge(900000,360000,20,40,1)).toBe(80);
  expect(judge(0,360000,0,0,3)).toBe(0);
  expect(judge(400000,360000,10,0,0)).toBe(100);
});

it('averages only the top two heats, without reordering the original scores', () => {
  const thresholds = { bronze:60, silver:75, gold:90 };
  expect(competitionResult([100,99],thresholds)).toEqual({});
  const scores = [85,30,95];
  expect(competitionResult(scores,thresholds)).toEqual({rating:90, medal:'gold'});
  expect(scores).toEqual([85,30,95]);
  expect(competitionResult([69,81,60],thresholds).medal).toBe('silver');
  expect(competitionResult([90,0,30],thresholds).medal).toBe('bronze');
  expect(competitionResult([45,5,55],thresholds).medal).toBeUndefined();
});

it('accumulates unique goals and gaps, unlocking at four without counting gags', () => {
  const first = applyResult(newProfile(), result);
  expect(first.unlocked).toBe(1);
  expect(applyResult(first,result)).toEqual(first);
  const next = applyResult(first,{ ...result, goals:['task'], points:0 });
  expect(next.unlocked).toBe(2);
  expect(next.stages.pantanal).toMatchObject({gag:true, career:30000, goals:['high','pro','letters','task']});
  expect(first.stages.pantanal!.goals).toHaveLength(3);
});

it('requires a medal on a competition stage and keeps the best medal', () => {
  const contest = { ...result, stage:'capivarao' };
  const profile = applyResult({ ...newProfile(), unlocked:6 }, { ...contest, goals:[...result.goals,'task'] });
  expect(profile.unlocked).toBe(6);
  const heats: Result = { ...contest, mode:'competition', heats:[80,80,60], medal:'silver' };
  const silver = applyResult(profile,heats);
  expect(silver.unlocked).toBe(7);
  expect(applyResult(silver,{ ...heats, medal:'bronze' }).stages.capivarao!.medal).toBe('silver');
});

it('keeps single-session and assisted records separate without unlocking career goals', () => {
  const profile = newProfile();
  expect(applyResult(profile,{ ...result, mode:'free' })).toBe(profile);
  const assisted = applyResult(profile,{ ...result, mode:'single', assisted:true });
  expect(assisted.stages.pantanal).toEqual({ ...profile.stages.pantanal, singleAssist:30000, bestAssist:4000 });
  const normal = applyResult(assisted,{ ...result, mode:'single', points:999, best:777 });
  expect(normal.stages.pantanal).toMatchObject({single:999,best:777,bestAssist:4000,career:0});
  const career = applyResult(normal,{ ...result, assisted:true });
  expect(career.stages.pantanal).toMatchObject({careerAssist:30000,career:0,single:999});
});
