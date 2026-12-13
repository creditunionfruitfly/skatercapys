import { afterEach, expect, it, vi } from 'vitest';
import { newProfile } from '../../src/modes/progress.ts';
import { migrate, profileStore } from '../../src/save/profile.ts';

afterEach(() => vi.unstubAllGlobals());

it('upgrades unversioned records and distrusts corrupt or future data', () => {
  const old = { unlocked:70, equipped:'tray', stages:{
    pantanal:{goals:['letters','letters','bogus'],single:1200,career:-500,bestAssist:Infinity,gaps:['abc',2,'abc']},
  }};
  const save = migrate(old)!;
  expect(save).toMatchObject({version:1,revision:0});
  expect(save.profile).toMatchObject({school:false,equipped:'default',unlocked:12});
  expect(save.profile.stages.pantanal).toMatchObject({
    single:1200,career:0,singleAssist:0,bestAssist:0,gaps:['abc'],goals:['letters'],
  });
  expect(save.profile.stages.onsen).toBeDefined();
  expect(migrate({version:999,profile:old})).toBeUndefined();
  expect(migrate(null)).toBeUndefined();
  expect(migrate({stages:[]})).toBeUndefined();
});

it.each([['sao-paulo','tray'],['brasilia','briefcase']])('persists the %s reward after unlock', (stage,deck) => {
  const profile = newProfile();
  profile.stages[stage]!.gag = true;
  profile.equipped = deck;
  expect(migrate({version:1,profile,revision:12})).toEqual({version:1,profile,revision:12});
});

it('recovers from corrupt backups, isolates channels and preserves separate preferences', async () => {
  const preferences = '{"settings":{"version":1,"muted":true}}';
  const map = new Map([['skatercapys-main',preferences],['skatercapys-main:profile','{']]);
  vi.stubGlobal('indexedDB',undefined);
  vi.stubGlobal('localStorage',{
    getItem:(name:string)=>map.get(name), setItem:(name:string, value:string)=>map.set(name,value),
  });
  const store = profileStore('main');
  const profile = await store.loadProfile();
  expect(profile).toEqual(newProfile());
  profile.stages.pantanal!.singleAssist = 27000;
  expect(await store.saveProfile(profile)).toBe(true);
  expect(await profileStore('main').loadProfile()).toEqual(profile);
  expect(await profileStore('m1').loadProfile()).toEqual(newProfile());
  expect(map.get('skatercapys-main')).toBe(preferences);
});

it('keeps the profile playable in memory when both stores are unavailable', async () => {
  vi.stubGlobal('indexedDB',undefined);
  vi.stubGlobal('localStorage',undefined);
  const store = profileStore('private');
  const profile = await store.loadProfile();
  profile.unlocked = 3;
  expect(await store.saveProfile(profile)).toBe(false);
  expect(profile.unlocked).toBe(3);
});
