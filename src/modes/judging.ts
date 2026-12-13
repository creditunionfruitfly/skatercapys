import rules from '../../data/judging.json' with { type: 'json' };
import { medals, type Medal } from './progress.ts';

export function judge(points: number, sick: number, unique: number, repeats: number, bails: number) {
  const score = rules.pointsWeight * Math.min(1, points / (sick * rules.sickFraction));
  const variety = rules.varietyWeight * Math.min(1, unique / rules.fullVariety);
  const penalty = Math.min(rules.repeatCap, rules.repeatPenalty * repeats) + rules.bailPenalty * bails;
  return Math.max(0, Math.min(100, score + variety - penalty));
}

export function competitionResult(heats: number[], thresholds: Record<Medal, number>) {
  if (heats.length !== 3) return {};
  const rating = (heats.reduce((sum, score) => sum + score, 0) - Math.min(...heats)) / 2;
  const medal = medals.findLast(m => rating >= thresholds[m]);
  return { rating, medal };
}
