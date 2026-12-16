import { describe, expect, it } from 'vitest';
import { skate, type Target } from './venue-pilot.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';

type Lap = Target[];
// Three connected routes per venue. The first follows an open return line,
// the second takes the long rail, the third crosses a landmark or objective.
// Points are steering targets in metres (X, Z). The skater turns before the
// corner to leave room for the turning radius. Each lap starts on all fours.
const laps: Record<string,[Lap,Lap,Lap]> = {
  'sao-paulo': [
    [[-27,-20],[-15,-20],[-15,-6],[-40,-6],[-40,0]],
    [[-30,24],[28,24],[28,11.8],[-39,12.8],[-39,0]],
    [[31,0],[31,-19.5],[-39,-19.5],[-39,0]],
  ],
  'copacabana': [
    [[-24,-14],[-9,-14],[-9,-7],[-39,-7],[-39,0]],
    [[-41,-15],[-21,-15],[27,-15],[27,-22],[-39,-22],[-39,0]],
    [[-31,9],[-15,9],[35,9],[35,15],[34,18.8],[-37,18.8],[-39,0]],
  ],
  'morro': [
    [[-16,0],[-16,-24],[32,-21],[32,-2,'tight'],[32,20],[-39,20],[-39,0]],
    [[-35,24],[24,24],[24,20],[-39,20],[-39,0]],
    [[31,0],[32,22],[-39,21],[-39,0]],
  ],
  'itaipu': [
    [[-36,11],[-23,11],[-23,19],[-39,19],[-39,0]],
    [[-29,24],[24,24],[24,19],[-39,19],[-39,0]],
    [[31.5,0],[17,0],[17,-7],[-4,-7],[-4,-45],[-20,-33],[-30,-33],[-30,-9,'tight'],[-38,-7],[-39,-1]],
  ],
  'capivarao': [
    [[-27,-13],[-9,-13],[-9,-7],[-39,-7],[-39,0]],
    [[-35,25],[24,25],[24,20.5],[-39,20.5],[-39,0]],
    [[-29,-16],[11,-16],[11,-8],[-39,-8],[-39,0]],
  ],
  'rio-airport': [
    [[-88,15],[-94,10],[-94,-19],[-70,-19],[-70,23],[-76,22],[-76,43],[-88,43]],
    [[-88,17],[-81,17],[-81,37],[-5,37],[-5,45],[-62,45],[-88,45]],
    [[-88,-22],[-69,-22],[-69,24],[-76,22],[-76,43],[-88,43]],
  ],
  'neon-lounge': [
    [[-29,14],[12,14],[12,9],[-39,9],[-39,0]],
    [[-29,24],[29,24],[29,17],[-39,17],[-39,0]],
    [[30,0],[30,9],[-39,9],[-39,0]],
  ],
  'sugarloaf': [
    [[-29,-16],[-20,-16],[-20,-7],[-39,-7],[-39,0]],
    [[-35,24],[-28,24],[28,24],[30,21,'tight'],[17,21],[-39,21],[-39,0]],
    [[20,0],[31,0,'tight'],[30,-8,'tight'],[17,-8],[-39,-8],[-39,0]],
  ],
  'amazon': [
    [[-32,-14],[-21,-14],[-20,-7],[-39,-7],[-39,0]],
    [[-35,24],[24,24],[24,21],[-39,21],[-39,0]],
    [[26,0],[26,-7],[-39,-7],[-39,0]],
  ],
  'brasilia': [
    [[-28,-9],[-9,-14],[-9,-7],[-39,-13],[-45,-13,'tight'],[-45,0],[-39,0]],
    [[-29,24],[29,24],[29,21,'tight'],[-39,21],[-39,0]],
    [[-31,8],[-21,8],[33,8],[33,14],[34,18],[35,21],[-39,21],[-39,0]],
  ],
  'onsen': [
    [[-25,10],[-24,18],[-9,18],[-9,5],[-39,4],[-39,0]],
    [[-24,24],[28,24],[28,28],[-24,28],[-24,5],[-39,4],[-39,0]],
    [[23,0],[23,-28],[-34,-28],[-34,-9],[-39,0]],
  ],
};

for (const [id,routes] of Object.entries(laps)) {
  const world = collisionWorld(await loadLevel('public/assets/art/stages/'+id+'/park.glb'));
  describe.each(['smart','classic'])(id+' %s', layout => {
    it.each(['return','express','landmark'])('completes the %s lap from spawn_start', name => {
      const route = routes[name === 'return' ? 0 : name === 'express' ? 1 : 2];
      const targets: Lap = [...route,[world.spawn.x,world.spawn.z]];
      const landmark = name === 'landmark';
      const express = name === 'express';
      const rail = express ? 'rail_express' : id === 'rio-airport' ? 'rail_xray'
        : id === 'neon-lounge' ? 'rail_jackpot' : id === 'brasilia' ? 'ledge_marble' : '';
      const lap = skate(world,id,targets,{layout,landmark,finish:true,rail:name === 'return' ? '' : rail});
      const {state,run,corner,mounted,task,signature,peak,landed} = lap;
      expect(lap.initialStance).toBe(false);
      expect(corner).toBe(targets.length);
      expect(state.position.distanceTo(world.spawn)).toBeLessThan(.35);
      expect(Math.cos(state.yaw-world.yaw)).toBeGreaterThan(.93);
      expect(state.grounded && state.upright).toBe(true);
      expect(state.speed).toBeGreaterThan(3);
      if (name !== 'return' && rail) expect(mounted).toBe(rail);
      if (express) expect(run.discovered.size).toBeGreaterThan(0);
      if (!landmark) return;
      if (id === 'copacabana' || id === 'capivarao') expect(task).toBe(true);
      else if (id === 'onsen') {
        expect(peak).toBeGreaterThan(5);
        expect(landed).toBeGreaterThan(0);
      } else if (id !== 'brasilia') expect(signature).toBe(true);
    });
  });
}
