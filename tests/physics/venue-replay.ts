import { settings } from '../../src/input/layouts.ts';
import { action } from '../../src/input/actions.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { createSession, type Play, type StageEvents } from '../../src/stages/session.ts';
import { loadLevel } from '../../tools/levels/pantanal.ts';

/** Recorded controller runs use the stage's own start markers, real simulation,
 * scoring, and career goals. The balance correction reads only the HUD value. */
export async function venue(id: string, classic: boolean) {
  const world = collisionWorld(await loadLevel('public/assets/art/stages/'+id+'/park.glb'));
  function start(spawn='start', mode:Play['mode']='career', variant:{
    speed?:boolean; offsetX?:number; offsetZ?:number; initialMeter?:number;
  }={}) {
    const node = world.scene.getObjectByName('spawn_'+spawn)!;
    const options = settings(new URLSearchParams(classic ? 'layout=classic' : ''));
    const session = createSession(world,id,options,id,true,variant.initialMeter??0,{mode,speed:!!variant.speed,deck:'default',heats:[]});
    const {state:s} = session;
    s.position.copy(node.position);
    s.position.x+=variant.offsetX??0;
    s.position.z+=variant.offsetZ??0;
    s.yaw = node.userData.yaw;
    const events: Record<string,number> = {};
    let last = 0, elapsed = 0, bails = 0;
    function hold(ticks:number, held=0) {
      if (classic && (held & action.trick)) held = (held & ~action.trick) | action.grind;
      for (let i=0;i<ticks;i++) {
        const was = s.mode;
        const e = session.step({held,pressed:held & ~last,released:last & ~held});
        last = held;
        elapsed++;
        if (was !== 'bail' && s.mode === 'bail') bails++;
        for (const key of ['task','gag','signature','clap','nibble'] as const satisfies readonly (keyof StageEvents)[]) {
          if (e[key]) events[key] = elapsed;
        }
      }
    }
    function balance(n:number) {
      for (let i=0;i<n;i++) {
        const {mode,balance:b} = s;
        const axis = mode === 'grind' ? [action.left,action.right] : [action.push,action.brake];
        const correcting = mode==='grind' || mode==='lip' || mode==='manual';
        hold(1,correcting && Math.abs(b)>.15 ? axis[Number(b<0)]! : 0);
      }
    }
    return { ...session, hold, balance, events, get elapsed(){ return elapsed; }, get bails(){ return bails; } };
  }
  return {start,world};
}
