import {describe,expect,it} from 'vitest';
import {action as a} from '../../src/input/actions.ts';
import {venue} from './venue-replay.ts';

// Golden replays in ticks, millimetres and mm/s. Approach, release both
// keys at the diamond, balance from the HUD and pop only on a closed rail.
type Golden = [string,string,number,number,number,number[],number,string?];
const terminal:Golden[]=[
  ['start','rail_xray',228,417,423,[-88000,0,-10671,6707],2564,'customs-check'],
  ['carousel','rail_carousel',149,497,543,[-58206,0,-18768,5336],1830,'cabin-crew'],
  ['carousel_2','rail_carousel_2',149,497,543,[-59794,0,18768,5336],415],
  ['concourse','rail_concourse',144,277,283,[62678,3320,0,6784],235],
  ['street','rail_express',126,250,256,[-27540,0,45000,5398],1256,'air-pocket'],
];
const lounge:Golden[]=[
  ['start','rail_jackpot',229,445,459,[14522,0,0,6524],2610,'high-roller-jackpot'],
  ['roda','rail_roda',182,693,735,[-1007,245,46596,4200],551],
  ['opposite','rail_roda',182,693,735,[1007,245,46596,4200],551],
  ['practice_wheel','ledge_wheel_-25',141,373,417,[-19536,12,-14524,5933],319],
  ['practice_east','ledge_wheel_23',141,373,417,[28464,12,-11476,5933],319],
  ['street','rail_express',118,242,256,[22265,0,24000,5422],1256,'gold-leaf'],
];

describe.each([false,true])('Early ground grip · Classic %s',classic=>{
  for(const [id,lines] of [['rio-airport',terminal],['neon-lounge',lounge]] as const){
    it(id+' banks each approach at the first touchdown',async()=>{
      const {start,world}=await venue(id,classic);
      for(const [name,rail,entry,exit,land,pose,score,gap] of lines){
        const d=start(name),s=d.state;
        d.hold(entry-1,a.push|a.trick);
        expect(s.rail,name).toBe('');
        d.hold(1,a.push|a.trick);
        expect(s.rail,name).toBe(rail);
        d.balance(exit-entry-1);
        expect(d.events.task).toBeUndefined();
        expect(s.railComplete).toBeFalsy();
        d.balance(1);
        expect(s.railComplete,name).toBe(rail);
        if(name.startsWith('carousel'))expect(d.events.task).toBe(exit);
        if(s.rail)d.hold(1,a.ollie);
        d.hold(land-d.elapsed);
        expect(s.landed && s.grounded && d.bails===0,name).toBe(true);
        expect([...s.position.toArray(),s.speed].map(x=>Math.round(x*1000)||0),name).toEqual(pose);
        expect(d.run.score.points,name).toBe(score);
        expect([...d.run.discovered],name).toEqual(gap?[gap]:[]);
      }
      world.bvh.geometry.dispose();
    });
  }
  it('keeps each short ride below the full-lap threshold',async()=>{
    const {start,world}=await venue('rio-airport',classic);
    for(const name of ['carousel','carousel_2']){
      const d=start(name);
      d.hold(149,a.push|a.trick);
      d.balance(310);
      expect(d.state.railDistance).toBeGreaterThan(d.state.railLength*.86);
      d.hold(1,a.ollie);
      d.hold(80);
      expect(d.events.task).toBeUndefined();
      expect(d.state.grounded && d.bails===0).toBe(true);
    }
    world.bvh.geometry.dispose();
  });
});
