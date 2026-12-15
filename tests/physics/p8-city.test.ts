import { describe, expect, it } from 'vitest';
import { action as a } from '../../src/input/actions.ts';
import { skate, type Target } from './venue-pilot.ts';
import { venue } from './venue-replay.ts';

// One unbroken lap from the menu spawn, including a climb and a lower return.
// "collect" just tightens the steering target at narrow gates. The pilot
// throws on a bail, respawn or splash. No physics or session state is edited.
const routes: Record<string,{height:number; turns:Target[]}> = {
  'sao-paulo': {
    height:2,
    turns:[[-28,-4.31,'collect'],[-20,-4.31,'collect'],[-6,-4.31,'collect'],
      [22,-4.31,'collect'],[32,-4.31],[32,-19.5,'tight'],[-39,-19.5],[-39,0]],
  },
  copacabana: {
    height:3.72,
    turns:[[-39,-7,'collect'],[-39,-10.6,'tight'],[-28,-10.6,'collect'],
      [27,-10.6],[30,9,'tight'],[-23,9],[-39,9],[-39,0]],
  },
  capivarao: {
    height:4.25,
    turns:[[-35,-20.26],[-24,-20.26],[38,-20.26],[38,0,'tight'],[33,7],[-39,7],[-39,0]],
  },
  'rio-airport': {
    height:3.32,
    turns:[[-30,-19.5],[-15,-19.5],[-15,-22.93,'tight'],[-9,-22.93,'collect'],
      [16,-22.93],[22,-22.93,'tight'],[22,-16],[39,-16],[37,-7.4],[-39,-7.4],[-39,0]],
  },
  'neon-lounge': {
    height:3.82,
    turns:[[22,0],[23,3,'tight'],[14.2,3.25],[14.21,-9,'collect'],[14.21,-23.7],
      [35.32,-23.7],[35.32,-8,'collect'],[35.32,14,'tight'],[-39,14],[-39,0]],
  },
};

describe.each(['smart','classic'])('P8 city routes, %s controls',layout=>{
  const classic = layout === 'classic';
  it.each(Object.keys(routes))('%s links both elevations and returns on wheels',async id=>{
    const {world} = await venue(id,classic);
    const {height,turns} = routes[id]!;
    const rail = id === 'neon-lounge' ? 'rail_jackpot' : '';
    const lap = skate(world,id,[...turns,[world.spawn.x,world.spawn.z]],{layout,rail,finish:true});
    expect(lap.corner).toBe(turns.length+1);
    expect(lap.peak).toBeGreaterThanOrEqual(height-.01);
    expect(lap.state.position.distanceTo(world.spawn)).toBeLessThan(.35);
    expect(Math.cos(lap.state.yaw-world.yaw)).toBeGreaterThan(.93);
    expect(lap.state.grounded && lap.state.upright).toBe(true);
    expect(lap.state.speed).toBeGreaterThan(3);
    if (id === 'copacabana') expect(lap.task).toBe(true);
    if (id === 'rio-airport') expect(lap.run.discovered.has('final-call')).toBe(true);
    if (id === 'neon-lounge') {
      expect(lap.mounted).toBe('rail_jackpot');
      expect(lap.signature).toBe(true);
    }
    world.bvh.geometry.dispose();
  });

  it('catches both off-centre Gym Roof approaches without an ollie',async()=>{
    const {world,start} = await venue('sao-paulo',classic);
    for (const [turn,straighten] of [[a.left,a.right],[a.right,a.left]] as const) {
      const d = start();
      d.hold(147,a.push);
      d.hold(24,a.push|turn);
      d.hold(24,a.push|straighten);
      d.hold(103,a.push);
      expect(Math.abs(d.state.position.z)).toBeCloseTo(2.53);
      expect(d.state.position.y).toBeCloseTo(2);
      d.hold(220,a.push);
      expect(d.events.signature).toBe(366);
      expect(d.bails).toBe(0);
      expect(d.state.position.x).toBeGreaterThan(27);
      expect(d.state.grounded).toBe(true);
    }
    world.bvh.geometry.dispose();
  });

  it('links four lunch tables, then checks the press-box exit',async()=>{
    const {world,start} = await venue('sao-paulo',classic);
    const d = start('lunch');
    for (const n of [165,62,59]) {
      d.hold(n,a.push);
      expect(d.state.position.y).toBeCloseTo(.54);
      d.hold(24,a.push|a.ollie);
    }
    d.hold(54,a.push);
    expect(d.state.position.y).toBeCloseTo(.54);
    d.hold(66,a.push);
    expect(d.state.position.x).toBeGreaterThan(21);
    expect(d.state.grounded).toBe(true);
    expect(d.bails).toBe(0);
    const press = start('press');
    press.hold(182,a.push);
    expect(press.state.position.y).toBeCloseTo(3.05);
    press.hold(70,a.push);
    expect(press.state.position.x).toBeGreaterThan(31);
    expect(press.state.position.y).toBeCloseTo(0);
    expect(press.bails).toBe(0);
    world.bvh.geometry.dispose();
  });

  it('crosses all three mosaic ledges between the planters and parasols',async()=>{
    const {world,start} = await venue('copacabana',classic);
    const d = start('mosaic');
    for (const n of [120,120,80]) {
      d.hold(n,a.push);
      expect(d.state.position.y).toBeCloseTo(.48);
    }
    d.hold(69,a.push);
    expect(d.state.position.x).toBeGreaterThan(16);
    expect(d.state.grounded).toBe(true);
    expect(d.bails).toBe(0);
    world.bvh.geometry.dispose();
  });

  it('drops into the trophy and lands the opposing wall back on the pitch',async()=>{
    const {world,start} = await venue('capivarao',classic);
    const d = start('trophy');
    d.hold(306,a.push);
    expect(d.state.position.y).toBeCloseTo(3.55);
    d.hold(197,a.push);
    expect(d.state.position.y).toBeGreaterThan(6.5);
    d.hold(128,a.push);
    expect(d.state.position.x).toBeLessThan(6);
    expect(d.state.position.y).toBeCloseTo(0);
    expect(d.state.grounded).toBe(true);
    expect(d.bails).toBe(0);
    world.bvh.geometry.dispose();
  });

  it('rolls over the Customs belt and takes the wing bypass without a free gap',async()=>{
    const {world,start} = await venue('rio-airport',classic);
    const d = start();
    d.hold(513,a.push);
    expect(d.events.signature).toBeUndefined();
    expect(d.bails).toBe(0);
    expect(d.state.position.x).toBeGreaterThan(24);
    const walk = start('apron');
    walk.hold(319,a.push);
    expect(walk.run.discovered.has('final-call')).toBe(false);
    expect(walk.state.position.x).toBeGreaterThan(37);
    expect(walk.state.grounded).toBe(true);
    expect(walk.bails).toBe(0);
    world.bvh.geometry.dispose();
  });

  it('rides the velvet hairpin and exits onto the lower aisle',async()=>{
    const {world,start} = await venue('neon-lounge',classic);
    const d = start('queue');
    d.hold(137,a.push);
    d.hold(1,a.push|a.trick);
    d.balance(126);
    expect(d.state.rail).toBe('rail_queue_1');
    expect(d.state.position.z).toBeCloseTo(22.16);
    d.balance(126);
    expect(d.state.position.x).toBeLessThan(3);
    expect(d.state.grounded).toBe(true);
    expect(d.bails).toBe(0);
    world.bvh.geometry.dispose();
  });
});
