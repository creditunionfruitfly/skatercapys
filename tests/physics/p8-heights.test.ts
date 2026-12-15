import { describe, expect, it } from 'vitest';
import { action } from '../../src/input/actions.ts';
import en from '../../data/strings/en.json' with { type:'json' };
import pt from '../../data/strings/pt-BR.json' with { type:'json' };
import { skate, type Target } from './venue-pilot.ts';
import { venue } from './venue-replay.ts';

// The controller decides when to brake and push. No speed, angle, location,
// score, rail, recovery marker or goal overrides during a lap.
const routes: Record<string,{height:number; turns:Target[]}> = {
  sugarloaf: {height:6.6, turns:[
    [-37,18.6,'collect'],[-30,18.6,'collect'],[28,18.6],[36,18.6,'tight'],[36,11,'tight'],[-39,11],[-39,0],
  ]},
  amazon: {height:9.7, turns:[
    [-34,-22.5,'collect'],[-22,-22.5,'collect'],
    ...Array.from({length:12},(_,i):Target=>{
      const theta = (i+1)*Math.PI/6;
      return [-22+8.5*Math.sin(theta),-14-8.5*Math.cos(theta),'collect'];
    }),
    [-12,-22.6],[17,-22.5],[32,-22.5],[36,-20,'tight'],[36,18],[36,26,'tight'],[-38,28],[-39,0],
  ]},
  brasilia: {height:5.6, turns:[
    [-32.5,-14],[-29.8,-19.8],[-23,-22.5],[-14,-22.5],[-9,-7],[-9,0],
    [-27,0,'tight'],[-33,8],[-39,8],[-39,0],
  ]},
  onsen: {height:9, turns:[
    [-34,-21],[-36,-27,'tight'],[-39,-23,'tight'],[-38,-9,'collect'],[-38,16],
    [-35.36,22.36,'collect'],[-29,25],[29,25],[35.36,22.36,'collect'],[38,16],
    [38,-22,'tight'],[38,-27,'tight'],[-34,-27],[-34,-9],[-39,0],
  ]},
};

describe.each(['smart','classic'])('P8 upper routes with %s controls',layout=>{
  it.each(Object.keys(routes))('climbs %s from spawn and gets back without grinding',async id=>{
    const {world}=await venue(id,layout==='classic');
    const {height,turns}=routes[id]!;
    const lap=skate(world,id,[...turns,[world.spawn.x,world.spawn.z]],{
      layout,finish:true,slowReturnFrom:turns.length-3,maxTicks:3600,
    });
    expect(lap.corner).toBe(turns.length+1);
    expect(lap.peak).toBeCloseTo(height,1);
    expect(lap.mounted).toBe('');
    expect(lap.state.grounded && lap.state.upright).toBe(true);
    expect(lap.state.speed).toBeGreaterThan(3);
    expect(Math.cos(lap.state.yaw-world.yaw)).toBeGreaterThan(.93);
    expect(lap.state.position.distanceTo(world.spawn)).toBeLessThan(.35);
    world.bvh.geometry.dispose();
  });

  it.each([
    ['amazon','vine','rail_swing_0',23,370],
    ['onsen','drop_east','rail_steam_east',44,201],
    ['onsen','drop_west','rail_steam_west',44,201],
  ] as const)('grinds the %s %s shortcut to the bottom',async(id,marker,rail,push,ticks)=>{
    const {world,start}=await venue(id,layout==='classic');
    const d=start(marker);
    d.hold(push,action.push);
    d.hold(1,action.push|action.trick);
    d.balance(ticks-1);
    expect(d.state.rail).toBe(rail);
    d.balance(1);
    expect(d.state.rail).toBe('');
    if (marker==='drop_west') {
      // The western rail feeds directly into the cloud launch.
      d.hold(61);
      expect(d.state.position.y).toBeGreaterThan(5);
      d.hold(45);
      expect(d.state.landed).toBe(true);
    } else d.hold(27);
    expect(d.state.grounded).toBe(true);
    expect(d.bails).toBe(0);
    expect(world.buried(d.state.position)).toBe(false);
    world.bvh.geometry.dispose();
  });
});

it.each(Object.entries(en.routes))('offers only authored practice starts for %s', async(id,line)=>{
  const {world}=await venue(id,false);
  const names=world.spawns.map(s=>s.name);
  expect(Object.keys(pt.routes[id as keyof typeof pt.routes].spots)).toEqual(Object.keys(line.spots));
  for (const key of ['start','halfpipe',...Object.keys(line.spots)]) expect(names).toContain('spawn_'+key);
  world.bvh.geometry.dispose();
});
