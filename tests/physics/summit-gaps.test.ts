import {afterAll,describe,expect,it} from 'vitest';
import {action as a} from '../../src/input/actions.ts';
import {venue} from './venue-replay.ts';
import {scenery} from './clearance.ts';

const u=a.push;
for(const classic of [false,true]){
  const {start,world}=await venue('sugarloaf',classic);
  const park=scenery(world);
  afterAll(()=>{park.dispose();world.bvh.geometry.dispose();});
  describe('Sugarloaf gaps · '+(classic?'Classic':'Smart'),()=>{
    // Start on ordinary wheels at the menu marker. Let the game catch each
    // approaching rail, then steer against the visible balance needle.
    it.each([
      ['cable','granite-cut','rail_cable',145,516],
      ['street','sky-walk','rail_express',118,256],
      ['glass','lookout','rail_glass_1',138,278],
    ] as const)('rides the entire %s line with an early grip', (spot,gap,rail,mount,bank)=>{
      const d=start(spot,'free'),view=park.follow(d.state);
      let caught=0,banked=0;
      for(let i=1;i<=bank+32;i++){
        if(!caught)d.hold(1,u|a.trick);
        else d.balance(1);
        if(d.state.rail===rail)caught||=i;
        if(d.run.banked?.some(e=>e.id==='gap:'+gap))banked||=i;
        view.sample(i);
      }
      expect({caught,banked}).toEqual({caught:mount,banked:bank});
      expect(d.bails).toBe(0);
      expect(d.run.discovered.has(gap)).toBe(true);
      if(spot==='cable')expect(d.events.task).toBeGreaterThan(mount);
      expect(d.state.grounded && !d.state.rail).toBe(true);
      expect([...view.hits]).toEqual([]);
    });

    it.each([
      ['start','gondola-roof-transfer',315,330,405],
      ['transfer','bay-crossing',106,178,210],
      ['cloud','cloud-bank',100,172,206],
    ] as const)('lands %s from the indicated takeoff', (spot,gap,push,bank,finish)=>{
      const d=start(spot,'free'),view=park.follow(d.state);
      let at=0;
      for(let i=1;i<=finish;i++){
        d.hold(1,i>push&&i<=push+22?u|a.ollie:u);
        if(d.run.banked?.some(e=>e.id==='gap:'+gap))at||=i;
        view.sample(i);
      }
      expect(at).toBe(bank);
      expect(d.bails).toBe(0);
      expect(d.state.grounded).toBe(true);
      expect(d.run.discovered.has(gap)).toBe(true);
      expect([...view.hits]).toEqual([]);
    });
  });
}
