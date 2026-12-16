import {expect,it} from 'vitest';
import {applyResult,newProfile,type Result} from '../../src/modes/progress.ts';
import {earned,prizes,saveJam} from '../../src/modes/rewards.ts';
import {migrate} from '../../src/save/profile.ts';

const finish: Result = {
  stage:'pantanal',mode:'career',assisted:false,points:70000,best:70000,goals:['high','pro','sick','yuzu'],
  gaps:[],gag:false,heats:[],school:false,
};
it('unlocks from actual distinct Career records and recognises existing v1 saves',()=>{
  const start=newProfile();
  for(const mode of ['free','single','school','competition'] as const) {
    expect(prizes(start,applyResult(start,{...finish,mode}))).toEqual([]);
  }
  const first=applyResult(start,finish);
  expect(prizes(start,first)).toEqual(['fireflies','sunbird']);
  expect(earned(first,'moonriver')).toBe(false);
  const again=applyResult(first,finish);
  expect(prizes(first,again)).toEqual([]);
  const second=applyResult(again,{...finish,stage:'sao-paulo',gag:true});
  expect(prizes(again,second)).toEqual(['tray']);
  const third=applyResult(second,{...finish,stage:'copacabana'});
  expect(prizes(second,third)).toEqual(['moonriver']);
  for(const id of ['sunbird','moonriver','tray']) {
    const saved={...third,equipped:id};
    expect(migrate({profile:saved,version:1})?.profile).toEqual(saved);
  }
  expect(migrate({...second,equipped:'moonriver'})?.profile.equipped).toBe('default');
});

it('keeps the fastest completed challenge per assist setting, with no effect on scores',()=>{
  const start=newProfile();
  expect(saveJam(start,799,true)).toBe(start);
  const base=applyResult(start,{...finish,goals:['signature']});
  const saved=saveJam(saveJam(saveJam(base,815,false),822,false),796,true);
  expect(saveJam(saved,2701,false)).toBe(saved);
  expect(saveJam(saved,0,false)).toBe(saved);
  expect(migrate({profile:saved,version:1})?.profile).toEqual({...base,fireflyBest:815,fireflyAssist:796});
  expect(migrate({...base,fireflyBest:3.5,fireflyAssist:-1})?.profile).toEqual(base);
});
