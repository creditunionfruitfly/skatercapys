import { it, expect } from 'vitest';
import { frameBudget, fromSample, selectTier } from '../../src/stages/quality.ts';

it('honors explicit video choices and falls back conservatively on touch',()=>{
  expect(selectTier('high','low',true)).toBe('high');
  expect(selectTier('low','high',false)).toBe('low');
  expect(selectTier('auto',undefined,true)).toBe('low');
  expect(selectTier('auto',undefined,false)).toBe('default');
  expect(selectTier('auto','high',true)).toBe('high');
  expect([fromSample(16.67,4),fromSample(17,4),fromSample(21,4),fromSample(16,2)])
    .toEqual(['high','default','low','low']);
});

it('responds to sustained misses, ignores background tabs and restores resolution after six stable seconds',()=>{
  const auto = frameBudget('high',true);
  const fixed = frameBudget('high',false);
  const sample=(ms:number,n:number)=>{
    for (let i=0;i<n;i++) {
      auto.observe(ms);
      expect(fixed.observe(ms)).toBe(false);
    }
  };
  sample(500,8);
  expect(auto.tier).toBe('high');
  sample(20,100);
  expect(auto.tier).toBe('default');
  expect(auto.scale).toBe(.85);
  sample(20,100);
  expect(auto.tier).toBe('low');
  sample(20,100);
  expect(auto.scale).toBe(.7);
  sample(1000/60,240);
  expect(auto.scale).toBe(.7);
  sample(1000/60,120);
  expect(auto.scale).toBe(.85);
  expect(fixed.scale).toBe(1);
});
