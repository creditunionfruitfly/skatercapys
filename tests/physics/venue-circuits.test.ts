import { describe, expect, it } from 'vitest';
import { Actions } from '../../src/input/actions.ts';
import { settings } from '../../src/input/layouts.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { createSession } from '../../src/stages/session.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';

type Lap = [number,number][];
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
    [[-27,-14],[-9,-14],[-9,-7],[-39,-7],[-39,0]],
    [[-34,-15],[-21,-15],[27,-15],[27,-22],[-39,-22],[-39,0]],
    [[-31,9],[-15,9],[35,9],[35,15],[34,18.8],[-37,18.8],[-39,0]],
  ],
  'morro': [
    [[-35,-27],[-14,-27],[-14,-19],[-39,-19],[-39,0]],
    [[-35,24],[24,24],[24,20],[-39,20],[-39,0]],
    [[31,0],[32,22],[-39,21],[-39,0]],
  ],
  'itaipu': [
    [[-36,11],[-23,11],[-23,19],[-39,19],[-39,0]],
    [[-29,24],[24,24],[24,19],[-39,19],[-39,0]],
    [[19,0],[19,-7],[-39,-7],[-39,0]],
  ],
  'capivarao': [
    [[-27,-13],[-9,-13],[-9,-7],[-39,-7],[-39,0]],
    [[-35,25],[24,25],[24,20.5],[-39,20.5],[-39,0]],
    [[-29,-16],[11,-16],[11,-8],[-39,-8],[-39,0]],
  ],
};

for (const [id,routes] of Object.entries(laps)) {
  const world = collisionWorld(await loadLevel('public/assets/art/stages/'+id+'/park.glb'));
  describe.each(['smart','classic'])(id+' %s', layout => {
    it.each(['return','express','landmark'])('completes the %s lap from spawn_start', name => {
      const config = settings(new URLSearchParams({layout}));
      const input = new Actions();
      input.layout = config.keys;
      const jump = config.classic ? 'Space' : 'KeyS';
      const grind = config.classic ? 'KeyL' : 'KeyW';
      const {state,run,step} = createSession(world,id,config,'circuits');
      const route = routes[name === 'return' ? 0 : name === 'express' ? 1 : 2];
      const targets: Lap = [...route,[world.spawn.x,world.spawn.z]];
      const landmark = name === 'landmark';
      const express = name === 'express';
      const rail = express ? 'rail_express' : id === 'rio-airport' ? 'rail_xray'
        : id === 'neon-lounge' ? 'rail_jackpot' : id === 'brasilia' ? 'ledge_marble' : '';
      const approach = name !== 'return' && rail ? world.scene.getObjectByName(rail)!.userData.points : null;
      let tick = 0, corner = 0, coast = 0, peak = 0, landed = 0;
      let task = false, signature = false, mounted = '';
      expect(state.upright).toBe(false);

      while (corner < targets.length && tick < 2200) {
        const [x,z] = targets[corner]!;
        const p = state.position;
        const heading = Math.atan2(z-p.z,x-p.x) - state.yaw;
        const steering = Math.atan2(Math.sin(heading),Math.cos(heading));
        // Brake before tight turns, then coast to avoid starting a manual.
        const tight = express && corner > 0 && (
          id === 'capivarao' && p.x > 12 || id === 'rio-airport' && p.x > 15 ||
          id === 'onsen' && p.x > 22
        ) || id === 'amazon' && landmark && p.x > 11 || id === 'onsen' && corner >= 2 && p.x < -20;
        const braking = tight && state.speed > 5.4;
        coast = braking ? 23 : Math.max(0,coast-1);
        const keys: string[] = braking ? ['ArrowDown'] : tight || coast ? [] : ['ArrowUp'];
        if (state.mode === 'grind' && Math.abs(state.balance) > .09) {
          keys.push(state.balance > 0 ? 'ArrowLeft' : 'ArrowRight');
        }
        if (Math.abs(steering) > .022 && state.grounded && state.mode !== 'grind') {
          keys.push(steering > 0 ? 'ArrowRight' : 'ArrowLeft');
        }
        if (approach && !mounted && Math.abs(p.z-approach[2]) < 1.3 &&
          p.x > approach[0]-.62 && p.x < approach[3]) keys.push(grind);
        if (landmark && (
          id === 'morro' && p.x > -5.6 && p.x < -2.25 && Math.abs(p.z) < 2 ||
          id === 'capivarao' && state.mode === 'vert' ||
          id === 'sugarloaf' && tick >= 330 && tick < 342
        )) keys.push(jump);

        for (const key of input.keys) if (!keys.includes(key)) input.key(key,false);
        for (const key of keys) if (!input.keys.has(key)) input.key(key,true);
        const events = step(input.read(++tick));
        if (state.mode === 'bail' || state.respawned || state.splash) {
          throw new Error('Interrupted at tick '+tick+' on the way to '+x+', '+z);
        }
        signature ||= !!events.signature;
        task ||= !!events.task;
        mounted ||= state.rail;
        peak = Math.max(peak,p.y);
        if (state.landed) landed++;
        const radius = corner === route.length ? .35 : tight ? 2.1 : 3.52;
        if (Math.hypot(x-p.x,z-p.z) < radius) corner++;
      }
      expect(corner).toBe(targets.length);
      expect(state.position.distanceTo(world.spawn)).toBeLessThan(.35);
      expect(Math.cos(state.yaw-world.yaw)).toBeGreaterThan(.93);
      expect(state.grounded && state.upright).toBe(true);
      expect(state.speed).toBeGreaterThan(3);
      if (approach) expect(mounted).toBe(rail);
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
