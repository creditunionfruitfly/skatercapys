import { afterEach, expect, it, vi } from 'vitest';
import flags from '../../data/flags.json' with {type:'json'};
import { Actions } from '../../src/input/actions.ts';
import { settings } from '../../src/input/layouts.ts';
import { applyResult, newProfile } from '../../src/modes/progress.ts';
import { earned, equipped, prizes, progressFor } from '../../src/modes/rewards.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { profileStore } from '../../src/save/profile.ts';
import { createSession } from '../../src/stages/session.ts';
import { canPlay, venues } from '../../src/ui/tour.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';

// One trip per venue from the normal start. The six-tap line matches the
// browser replay. The four-tap line leaves 0.2 s between directional flips.
const routes = [
  {layout:'smart',   taps:6, jumps:[5,6,8],    points:[96350,138200,221400]},
  {layout:'classic', taps:6, jumps:[5,7,9],    points:[71750,130850,189450]},
  {layout:'smart',   taps:4, jumps:[8,11,13],  points:[76100,141200,184100]},
  {layout:'classic', taps:4, jumps:[10,15,20], points:[70000,129000,187500]},
];
const enabled = (key:string)=>flags.flags.some(f=>f.id===key && f.enabled);
afterEach(()=>vi.unstubAllGlobals());

it.each(routes)('earns both decks from an empty Career with $taps taps on $layout',async({
  layout,taps,jumps,points,
})=>{
  // Use a new save adapter on each reload. Only its backing storage survives.
  const files = new Map<string,string>();
  vi.stubGlobal('indexedDB',undefined);
  vi.stubGlobal('localStorage',{
    getItem:(key:string)=>files.get(key) ?? null,
    setItem:(key:string,value:string)=>files.set(key,value),
  });
  const open = ()=>profileStore('normal-tour');
  let store = open();
  let profile = await store.loadProfile();
  expect(profile).toEqual(newProfile());
  expect(earned(profile,'fireflies')).toBe(false);
  for (const [i,count] of jumps.entries()) {
    const row = venues[i]!, next = venues[i+1]!;
    const {id} = row;
    expect(canPlay(row,'career',profile,enabled)).toBe(true);
    expect(canPlay(next,'career',profile,enabled)).toBe(false);
    const world = collisionWorld(await loadLevel('public/assets/art/stages/'+id+'/park.glb'));
    const options = settings(new URLSearchParams({layout}));
    const keys = new Actions();
    keys.layout = options.keys;
    const jump = options.classic ? 'Space' : 'KeyS';
    const flip = options.classic ? 'KeyJ' : 'KeyW';
    const {state,progress,run,step} = createSession(world,id,options,id,true,0,{
      mode:'career',deck:profile.equipped,heats:[],speed:false,
    });
    let tick = 0;
    function hold(n:number,...codes:string[]) {
      for(const code of keys.keys) if(!codes.includes(code)) keys.key(code,false);
      for(const code of codes) if(!keys.keys.has(code)) keys.key(code,true);
      for(let frame=0;frame<n;frame++) {
        step(keys.read(++tick));
        if (state.mode==='bail' || state.splash || state.respawned)
          throw new Error(id+' interrupted at tick '+tick);
      }
    }
    // Charge from rest and alternate left and right taps until the board lands.
    const press = taps===6 ? 4 : 6;
    for(let n=0;n<count;n++) {
      hold(taps===6 ? 24 : 30,jump);
      hold(2);
      for(let t=0;t<taps;t++) {
        hold(press,t%2 ? 'ArrowRight' : 'ArrowLeft',flip);
        hold(press);
      }
      hold(taps===6 ? 6 : 4);
    }
    expect([...progress.goals]).toEqual(['high','pro','sick']);
    if (id==='pantanal') {
      hold(136,'ArrowUp',jump); // Clear the caiman before the C.
      hold(70);
    } else if (id==='sao-paulo') {
      hold(440,'ArrowUp'); // Gym Roof Transfer from the centre lane.
    } else {
      hold(33,'ArrowRight'); // Face the fruit at the south end of the promenade.
      hold(270,'ArrowUp');
    }
    expect(state.mode).toBe('grounded');
    expect(run.score.combo).toHaveLength(0);
    expect(progress.seconds).toBeGreaterThan(0);
    const result = progress.end(run); // Pause → End Run
    expect(result).toMatchObject({
      assisted:false,points:points[i],gaps:i===2 ? [] : [row.signatureGap!.id],
      goals:['high','pro','sick',i===2 ? 'yuzu' : 'signature'],
    });
    const saved = applyResult(profile,result);
    expect(prizes(profile,saved)).toEqual([['fireflies','sunbird'],[],['moonriver']][i]);
    const deck = i===2 ? 'moonriver' : 'sunbird';
    expect(equipped(saved,deck)).toBe(deck);
    expect(await store.saveProfile({...saved,equipped:deck})).toBe(true);
    store = open();
    profile = await store.loadProfile();
    expect(profile).toEqual({...saved,equipped:deck});
    expect(progressFor(profile,'moonriver')).toEqual({count:4*(i+1),total:12});
    expect(earned(profile,'moonriver')).toBe(i===2);
    expect(earned(profile,'fireflies') && earned(profile,'sunbird')).toBe(true);
    expect(canPlay(next,'career',profile,enabled)).toBe(true);
    world.bvh.geometry.dispose();
  }
});
