import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import flags from '../../data/flags.json' with { type: 'json' };
import { Actions } from '../../src/input/actions.ts';
import { button, settings } from '../../src/input/layouts.ts';
import { applyResult, goals, newProfile, type Profile, type Result } from '../../src/modes/progress.ts';
import { earned, equipped, prizes } from '../../src/modes/rewards.ts';
import { collisionWorld, type World } from '../../src/physics/world.ts';
import { profileStore } from '../../src/save/profile.ts';
import { createSession, type Play } from '../../src/stages/session.ts';
import { canPlay, venues } from '../../src/ui/tour.ts';
import { civicLine, millionLine, signatureLine, steamLine } from '../../tools/engine/finale-career.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';
import { goldLine } from './gold-input.ts';
import { finaleWords, golden, skate } from './venue-pilot.ts';

const enabled=(id:string)=>flags.flags.some(flag=>flag.id===id && flag.enabled);
const load=async(id:string)=>collisionWorld(await loadLevel('public/assets/art/stages/'+id+'/park.glb'));
const play=(profile:Profile,mode:Play['mode']='career',heats:number[]=[]):Play=>({
  mode,heats,deck:profile.equipped,speed:mode==='career' && profile.stages['rio-airport']!.gag,
});

// Resolve masks through the current keyboard layout and the game's edge detector.
// The only starting point is the exported Main approach.
function start(world:World,id:string,classic:boolean,options:Play) {
  const config=settings(new URLSearchParams(classic?'layout=classic':''));
  const keys=new Actions();
  keys.layout=config.keys;
  const bindings=Object.entries(keys.layout);
  const {state,progress,run,step}=createSession(world,id,config,id,true,0,options);
  expect(state.position.toArray()).toEqual(world.scene.getObjectByName('spawn_start')!.position.toArray());
  expect([state.upright,state.speed,run.score.points,run.score.meter]).toEqual([false,0,0,0]);
  expect(state.speedBonus).toBe(Number(options.speed));
  const rails=new Set<string>();
  const at:Partial<Record<'task'|'signature'|'gag'|'bank',number>>={};
  let tick=0;
  function hold(ticks:number,mask=0) {
    for (const [code,bit] of bindings) if ((keys.held^mask)&bit) keys.key(code,!!(mask&bit));
    if (keys.held!==mask) throw Error('Unbound input '+mask);
    for (let n=0;n<ticks;n++) {
      if (progress.done) throw Error('Input past result at '+tick);
      const e=step(keys.read(++tick));
      if (state.respawned || state.mode==='bail' || e.splash) throw Error(id+' interrupted at '+tick);
      if (state.rail) rails.add(state.rail);
      if (e.task) at.task=tick;
      if (e.signature) at.signature=tick;
      if (e.gag) at.gag=tick;
      if (run.banked?.length) at.bank=tick;
    }
  }
  function finish() {
    expect(tick).toBeLessThanOrEqual(options.mode==='competition'?3600:7200);
    expect(run.score.combo).toHaveLength(0);
    return progress.result ?? progress.end(run);
  }
  return {hold,finish,progress,rails,at,state,get tick(){return tick;}};
}

// Revisit the customs rail in both directions to earn the permanent bonus.
async function customs(classic:boolean,profile:Profile) {
  const id='rio-airport';
  const world=await load(id);
  const d=start(world,id,classic,play(profile));
  const {push,brake,left,right,grind,trick}=button;
  for (const [runup,rail] of [[229,195],[146,192],[146,192]] as const) {
    if (d.tick) {
      d.hold(45,push);
      d.hold(76,brake);
      d.hold(60,left);
    }
    d.hold(runup,push);
    d.hold(1,push|(classic?grind:trick));
    for (let n=0;n<rail;n++) {
      const b=d.state.balance;
      d.hold(1,Math.abs(b)>.13 ? (b>0?left:right) : 0);
    }
  }
  expect(d.at.gag).toBe(1459);
  expect(d.state.speedBonus).toBe(1);
  world.bvh.geometry.dispose();
  return d.finish();
}

function heat(world:World,id:string,classic:boolean,profile:Profile,heats:number[]) {
  const d=start(world,id,classic,play(profile,'competition',heats));
  goldLine(classic,d.hold);
  d.hold(120,button.brake);
  d.hold(3600-d.tick);
  expect(d.progress.done).toBe(true);
  return d.finish();
}

// Earn access once from a clean profile. Reuse the campaign's stationary
// six-tap air, fruit approaches and Capivarão's actual three-heat event.
let firstTen:Profile;
beforeAll(async()=>{
  let profile=newProfile();
  for (const row of venues.slice(0,10)) {
    expect(canPlay(row,'career',profile,enabled)).toBe(true);
    const world=await load(row.id);
    if (row.competition) {
      let heats:number[]=[];
      for (let i=0;i<3;i++) {
        const result=heat(world,row.id,false,profile,heats);
        heats=result.heats;
        profile=applyResult(profile,result);
      }
    } else {
      const options=play(profile);
      const d=start(world,row.id,false,options);
      const {ollie,spinLeft,trick,left,right}=button;
      for (let i=0;i<23;i++) {
        d.hold(24,ollie);
        d.hold(2,spinLeft);
        for (const direction of [0,left,right,0,left]) {
          d.hold(4,spinLeft|trick|direction);
          d.hold(4,spinLeft);
        }
        d.hold(4,spinLeft|trick|right);
        d.hold(6);
      }
      d.hold(30);
      profile=applyResult(profile,d.finish());
      const lap=skate(world,row.id,golden[row.id]!,{play:options,seed:row.id});
      profile=applyResult(profile,lap.progress.end(lap.run));
    }
    world.bvh.geometry.dispose();
    expect(profile.unlocked).toBe(row.number+1);
  }
  firstTen=profile;
},30000);

afterEach(()=>vi.unstubAllGlobals());

it.each([
  ['smart',false],['classic',false],['smart',true],['classic',true],
] as const)('earns and reloads both seven-goal finales from Main using %s keys, airport %s',async (layout,airport)=>{
  const classic=layout==='classic';
  const memory=new Map<string,string>();
  vi.stubGlobal('indexedDB',undefined);
  vi.stubGlobal('localStorage',{
    getItem:(key:string)=>memory.get(key) ?? null,
    setItem:(key:string,value:string)=>memory.set(key,value),
  });
  const channel='finale-'+layout+'-'+airport;
  let profile=firstTen;
  async function save(result?:Result) {
    const next=result ? applyResult(profile,result) : profile;
    const store=profileStore(channel);
    await store.loadProfile();
    expect(await store.saveProfile(next)).toBe(true);
    profile=await profileStore(channel).loadProfile();
    expect(profile).toEqual(next);
  }
  const onsen=venues.find(s=>s.id==='onsen')!;
  function access(allowed:boolean) {
    for (const mode of ['career','competition','single','free'] as const) {
      expect(canPlay(onsen,mode,profile,enabled)).toBe(allowed);
      if (allowed) expect(canPlay(onsen,mode,profile,f=>f!=='stage-onsen' && enabled(f))).toBe(false);
    }
  }
  await save();
  if (airport) await save(await customs(classic,profile));
  access(false);
  expect(earned(profile,'briefcase')).toBe(false);
  for (const id of ['brasilia','onsen'] as const) {
    const civic=id==='brasilia';
    const world=await load(id);
    expect(profile.unlocked).toBe(civic?11:12);
    expect(play(profile).speed).toBe(airport);

    // Score-only remains separate even for an identical seven-figure landing.
    const single=start(world,id,classic,play(profile,'single'));
    millionLine(classic,single.hold);
    expect(single.at.gag).toBeUndefined();
    const points=civic ? 1159536 : 1159440;
    const best=civic ? 1148736 : 1148640;
    await save(single.finish());
    expect(profile.stages[id]).toMatchObject({single:points,best,career:0,goals:[],gag:false});

    const score=start(world,id,classic,play(profile));
    millionLine(classic,score.hold);
    if (civic) {
      score.hold(7200-score.tick,button.brake);
    } else {
      expect(score.at.bank).toBe(914);
      expect(score.at.gag).toBe(score.at.bank);
      const landing=score.state.position.clone();
      const tub=world.scene.getObjectByName('gag_1')!;
      expect(Math.abs(landing.x-tub.position.x)).toBeLessThan(tub.userData.size[0]/2);
      expect(Math.abs(landing.z-tub.position.z)).toBeLessThan(tub.userData.size[2]/2);
      expect(world.scene.getObjectByName('reveal_yuzu')!.visible).toBe(true);
      score.hold(1033-score.tick,button.push);
      expect(score.state.position).toEqual(landing);
      expect(score.state.speed).toBe(0);
      expect(score.progress.done).toBe(false);
      score.hold(1);
    }
    expect(score.progress.done).toBe(true);
    await save(score.finish());
    expect(profile.stages[id]).toMatchObject({career:points,best,goals:['high','pro','sick'],gag:!civic});
    if (civic) {
      access(false);
      const clerk=start(world,id,classic,play(profile));
      civicLine(classic,clerk.hold,true,airport);
      expect([...clerk.rails]).toEqual([1,2,3,4].map(n=>'rail_pool_'+n));
      expect(clerk.at.gag).toBe(airport?700:780);
      expect(world.scene.getObjectByName('reveal_clerk')!.visible).toBe(true);
      const before=profile;
      await save(clerk.finish());
      expect(prizes(before,profile)).toEqual(['briefcase']);
      expect(profile.stages[id]!.gaps).toContain('rubber-stamp');
      profile={...profile,equipped:equipped(profile,'briefcase')};
      await save();
      expect(profile.equipped).toBe('briefcase');
      access(false);
    }

    const sig=start(world,id,classic,play(profile));
    signatureLine(id,classic,sig.hold,airport);
    expect(sig.at.signature).toBe(civic ? (airport?362:378) : (airport?398:410));
    await save(sig.finish());
    access(true);
    expect(canPlay(onsen,'competition',profile,f=>f!=='competitions' && enabled(f))).toBe(false);
    expect(profile.stages[id]!.gaps).toContain(civic?'saucer-drop-in':'cloud-900');

    const task=start(world,id,classic,play(profile));
    if (civic) civicLine(classic,task.hold,false,airport);
    else steamLine(task.hold,airport);
    expect(task.at.task).toBe(civic ? (airport?580:641) : (airport?479:485));
    if (!civic) expect(task.at.bank).toBe(airport?553:559);
    await save(task.finish());
    expect(profile.stages[id]!.gaps).toContain(civic?'white-arc':'hot-stones');
    for (const [what,path] of [['letters',finaleWords[id]!],['yuzu',golden[id]!]] as const) {
      const lap=skate(world,id,path,{layout,seed:id,play:play(profile),maxTicks:7200});
      expect(lap.corner).toBe(path.length);
      expect(lap.progress.seconds).toBeGreaterThan(0);
      expect(lap.state.grounded).toBe(true);
      expect(lap.run.score.combo).toHaveLength(0);
      expect(lap.progress.goals.has(what)).toBe(true);
      await save(lap.progress.end(lap.run));
    }
    expect(profile.stages[id]).toMatchObject({goals,gag:true,single:points,career:points,best});
    if (!civic) {
      let heats:number[]=[];
      for (let i=0;i<3;i++) {
        const result=heat(world,id,classic,profile,heats);
        heats=result.heats;
        expect(heats).toEqual(Array(i+1).fill(92));
        expect(result.rating).toBe(i===2?92:undefined);
        await save(result);
        expect(profile.stages.onsen!.medal).toBe(i===2?'gold':undefined);
      }
      expect(profile.stages.onsen).toMatchObject({goals,gag:true,single:points,career:points,best});
      expect(profile.equipped).toBe('briefcase');
    }
    world.bvh.geometry.dispose();
  }
},30000);
