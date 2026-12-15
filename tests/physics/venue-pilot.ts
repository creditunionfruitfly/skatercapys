import { Actions } from '../../src/input/actions.ts';
import { settings } from '../../src/input/layouts.ts';
import type { World } from '../../src/physics/world.ts';
import { createSession, type Play } from '../../src/stages/session.ts';

// Tight and collect flags slow down a turn or aim for the center of a pickup.
export type Target = [number, number, ('tight' | 'collect' | 'slow' | 'pop' | 'grind')?];
interface Options {
  layout?: string;
  play?: Play;
  rail?: string;
  landmark?: boolean;
  finish?: boolean;
  slowReturnFrom?: number;
  maxTicks?: number;
}

/** Drive the same keys a player would use from spawn_start. Never set the
 * position, heading, speed, rail state or pickup state directly. */
export function skate(world: World, id: string, targets: Target[], options: Options = {}) {
  const config = settings(new URLSearchParams({layout:options.layout ?? 'smart'}));
  const input = new Actions();
  input.layout = config.keys;
  const jump = config.classic ? 'Space' : 'KeyS';
  const grind = config.classic ? 'KeyL' : 'KeyW';
  const {state,run,step,progress} = createSession(world,id,config,'circuits',true,0,options.play);
  const {rail,landmark} = options;
  const approach = rail ? world.scene.getObjectByName(rail)!.userData.points : null;
  const express = rail === 'rail_express';
  let tick = 0, corner = 0, coast = 0, peak = 0, landed = 0;
  let task = false, signature = false, mounted = '';
  const initialStance = state.upright;

  while (corner < targets.length && tick < (options.maxTicks ?? 2200)) {
    const [x,z,command] = targets[corner]!;
    const p = state.position;
    const heading = Math.atan2(z-p.z,x-p.x) - state.yaw;
    const steering = Math.atan2(Math.sin(heading),Math.cos(heading));
    // Brake before tight turns, then coast to avoid starting a manual.
    const tight = command === 'tight' || command === 'slow' || express && corner > 0 && (
      id === 'capivarao' && p.x > 12 || id === 'rio-airport' && p.x > 15 ||
      id === 'onsen' && p.x > 22
    ) || id === 'amazon' && landmark && p.x > 11 ||
      options.finish && id === 'onsen' && corner >= (options.slowReturnFrom ?? 2) && p.x < -20;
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
    if (command === 'grind') keys.push(grind);
    if (command === 'pop' || landmark && (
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
    const radius = options.finish && corner === targets.length-1 ? .35
      : command === 'collect' || command === 'slow' ? .76 : tight ? 2.1 : 3.52;
    if (Math.hypot(x-p.x,z-p.z) < radius) corner++;
  }
  return {state,run,progress,tick,corner,task,signature,mounted,peak,landed,initialStance};
}

// Short routes to each golden fruit, usable before and after the airport bonus.
export const golden: Record<string,Target[]> = {
  pantanal: [[-32,-25,'collect']],
  'sao-paulo': [[-30,-19.5],[36,-19.5],[36,-22,'collect']],
  'copacabana': [[-38,25,'collect']],
  'morro': [[-35,21],[25,21],[35,25,'collect']],
  'itaipu': [[-37,21,'collect']],
  'capivarao': [[-32,-22,'collect']],
  'rio-airport': [[-29,-6],[36,-6],[36,-26,'collect']],
  'neon-lounge': [[-29,-22],[0,-20],[25,-22],[34,-23,'collect']],
  'sugarloaf': [[-35,21,'collect']],
  'amazon': [[-29,-19.8],[35,-19.8],[35,-26,'collect']],
  'brasilia': [[-29,21],[36,21,'collect']],
  'onsen': [[-34,-20],[-36,-25,'collect']],
};
