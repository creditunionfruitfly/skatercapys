import rewards from '../../data/rewards.json' with {type:'json'};
import {type Profile} from './progress.ts';
import {Hz} from '../core/loop.ts';
import challenge from '../../data/fireflies.json' with {type:'json'};

export const decks = ['default','sunbird','moonriver','tray','briefcase'] as const;
export type Deck = typeof decks[number];
export type Reward = keyof typeof rewards;

// Derive ownership from the same saved Career goals and gags as the tour.
// Old profiles earn the rewards immediately, without flags to reconcile.
export function progressFor(profile:Profile, id:Reward) {
  const rule = rewards[id];
  if ('gag' in rule) return {count:Number(!!profile.stages[rule.gag]?.gag), total:1};
  const count = 'stage' in rule ? profile.stages[rule.stage]?.goals.length ?? 0
    : Object.values(profile.stages).reduce((n,r)=>n+r.goals.length,0);
  return {count,total:rule.goals};
}

export function earned(profile:Profile, id:Deck|'fireflies') {
  if(id==='default') return true;
  const {count,total}=progressFor(profile,id);
  return count>=total;
}

export function equipped(profile:Profile, value:unknown):Deck {
  return decks.find(id=>id===value && earned(profile,id)) ?? 'default';
}

export function prizes(before:Profile,after:Profile) {
  return (Object.keys(rewards) as Reward[]).filter(id=>earned(after,id) && !earned(before,id));
}

export function saveJam(profile:Profile, ticks:number, assisted:boolean) {
  if(!earned(profile,'fireflies') || !Number.isSafeInteger(ticks) || ticks<=0 || ticks>challenge.seconds*Hz) return profile;
  const key=assisted?'fireflyAssist':'fireflyBest';
  return profile[key] && profile[key]<=ticks ? profile : {...profile,[key]:ticks};
}
