import { afterAll, describe, expect, it } from 'vitest';
import { action } from '../../src/input/actions.ts';
import { skate, type Target } from './venue-pilot.ts';
import { venue } from './venue-replay.ts';

const {push, left, right, ollie, trick} = action;
const crane: Target[] = [[-20,0],[-20,-45],[-36,-45],[-69,-45],[-69,-12]];
const hall: Target[] = [[-69,46.5],[-45,46.5]];
const outfall: Target[] = [[31.5,46.5],[32,24,'tight'],[32,20]];
const valves: Target[] = [[-49,-10],[-49,20,'tight']];
const home: Target[] = [[-39,20],[-39,0],[-34,0]];

// Continuous Free Skate laps begin at the main spawn. No position changes,
// teleports, or resets. The pilot checks every tick for bails and splashes.
const laps: [string, number, Target[]][] = [
  ['inspection pier to crane, gallery, outfall and back',12.4,[...crane,...hall,[-7,46.5],...outfall]],
  ['crane to crosspipe and valve bank',12.4,[...crane,[-69,-10,'tight'],...valves]],
  ['channel under the crossing and back over the pump deck',4.2,
    [[-38,19],[-59,18],[-59,-37],[-48,-37],[-49,-11],[-49,20,'tight']]],
  ['climb back up the crane descent and exit via valves',7.4,[[-39,19],[-69,19],[-69,-9],...valves]],
  ['up the service bank and out to the pipes',3.8,[[-38,20],[-6,20],[-6,46.5],...outfall]],
  ['gallery to the service bank in reverse',4.5,[[-39,20],[-69,20],...hall,[-6,46.5],[-6,20,'tight']]],
  ['low piston table and service lane',1.32,[[-38,17],[-52,25],[-55,35],[-11.5,35],[-11.5,20]]],
];

describe.each(['smart','classic'])('Itaipu works, %s', async layout => {
  const {world,start} = await venue('itaipu',layout==='classic');
  afterAll(() => world.bvh.geometry.dispose());

  it.each(laps)('returns to spawn via %s', (_name,height,route) => {
    const targets = [...route,...home];
    const lap = skate(world,'itaipu',targets,{
      layout,finish:true,maxTicks:3050,play:{mode:'free',heats:[],deck:'default',speed:false},
    });
    expect(lap.corner).toBe(targets.length);
    expect(lap.peak).toBeGreaterThanOrEqual(height-.01);
    expect(lap.state.position.distanceTo(world.spawn)).toBeLessThan(.35);
    expect(Math.cos(lap.state.yaw-world.yaw)).toBeGreaterThan(.93);
    expect(lap.state.grounded && lap.state.upright).toBe(true);
  });

  it('replays the original Free Skate push, 500-point landing and roll back', () => {
    const d = start('start','free');
    d.hold(379,push);
    expect(d.events.signature).toBe(379);
    expect(d.run.discovered.has('mist-wall-vert')).toBe(true);
    expect(d.run.score.latest).toBe(500);
    expect(d.state.position.x).toBeCloseTo(7.44964,4);
    d.hold(146,push);
    expect(d.state.mode).toBe('vert');
    d.hold(90,push);
    expect(d.state.position.x).toBeCloseTo(19.49065,4);
    expect(d.state.mode).toBe('grounded');
    expect(d.bails).toBe(0);
  });

  it('carries crane speed into the gallery and catches a missed jump', () => {
    const d = start('gantry','free');
    d.hold(400,push);
    expect(d.state.speed).toBeGreaterThan(13.9);
    d.hold(105,push);
    d.hold(45,push | left);
    d.hold(185,push);
    expect(d.state.mode).toBe('air');
    d.hold(15,push);
    expect(d.state.landed).toBe(true);
    expect(d.state.position.y).toBeCloseTo(3.26,2);
    d.hold(195,push);
    expect(d.state.position.x).toBeCloseTo(15.21,2);
    expect(d.bails).toBe(0);
  });

  it('returns a missed south turn to the gallery deck after one water bail', () => {
    const d = start('gantry','free');
    d.hold(573,push);
    expect(d.state.splash).toBe(true);
    d.hold(200);
    const gallery = world.scene.getObjectByName('spawn_gallery')!;
    expect(d.state.position.distanceTo(gallery.position)).toBeLessThan(.01);
    d.hold(100,push);
    expect(d.state.position.x).toBeGreaterThan(-63);
    expect(d.state.grounded && d.state.upright).toBe(true);
    expect(d.bails).toBe(1);
  });

  it('pops from the crossover, lands on the valve deck and turns right to street level', () => {
    const d = start('crossover','free');
    d.hold(138,push);
    d.hold(24,push | ollie);
    d.hold(67,push);
    expect(d.state.landed).toBe(true);
    expect(d.state.position.y).toBeCloseTo(4.2);
    d.hold(3,push);
    d.hold(40,push | right);
    d.hold(118,push);
    expect(d.state.position.z).toBeCloseTo(16.86,2);
    expect(d.state.mode).toBe('grounded');
    expect(d.bails).toBe(0);
  });

  it('clears the gallery catch bank, then returns from the flywheel wall', () => {
    const d = start('gallery','free');
    d.hold(339,push);
    d.hold(24,push | ollie);
    d.hold(51,push);
    expect(d.state.landed).toBe(true);
    expect(d.state.position.x).toBeCloseTo(-19.74133,4);
    expect(d.state.position.y).toBeCloseTo(3.8);
    d.hold(350,push);
    expect(d.state.mode).toBe('vert');
    d.hold(150,push);
    expect(d.state.mode).toBe('grounded');
    expect(d.state.position.x).toBeLessThan(19);
    expect(d.bails).toBe(0);
  });

  it.each([
    ['trilho','rail_crane',[[146,push]],220],
    ['gallery','rail_jump_bypass',[[95,push],[5,push | right],[123,push],[5,push | left],[57,push]],238],
    ['crossover','rail_valves',[[10,push | left],[93,push],[10,push | right],[7,push]],140],
  ] as const)('balances a grind from %s along %s and banks it', (spawn,line,keys,total) => {
    const d = start(spawn,'free');
    for (const [ticks,mask] of keys) d.hold(ticks,mask);
    d.hold(1,push | trick);
    d.balance(20);
    expect(d.state.rail).toBe(line);
    d.balance(total-20);
    expect(d.state.mode).toBe('grounded');
    expect(d.run.score.latest).toBeGreaterThan(0);
    expect(d.bails).toBe(0);
  });

  // Exercise the whole timing window, including early pops and late releases.
  it.each([['gallery',325,374],['crossover',138,177]] as const)(
    'keeps imperfect ollie timing recoverable on %s', (id,from,to) => {
      for (let release=from;release<=to;release++) {
        const d = start(id,'free');
        d.hold(release-25,push);
        d.hold(24,push | ollie);
        d.hold(96,push);
        expect(d.bails,'release tick '+release).toBe(0);
        expect(d.state.mode,'release tick '+release).toBe('grounded');
        expect(d.state.upright,'release tick '+release).toBe(true);
      }
    });
});
