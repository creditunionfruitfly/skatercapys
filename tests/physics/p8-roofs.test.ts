import { afterAll, describe, expect, it } from 'vitest';
import { action } from '../../src/input/actions.ts';
import { skate, type Target } from './venue-pilot.ts';
import { venue } from './venue-replay.ts';

type Ride = ReturnType<Awaited<ReturnType<typeof venue>>['start']>;
const push = action.push;
const charge = push | action.ollie;

function landed(d: Ride, gap?: string) {
  expect(d.bails).toBe(0);
  expect(d.state.mode).toBe('grounded');
  expect(d.state.upright).toBe(true);
  expect(d.state.speed).toBeGreaterThan(0);
  if (gap) {
    expect(d.run.discovered.has(gap)).toBe(true);
    expect(d.run.score.latest).toBeGreaterThan(0);
  }
}

// Start by a painted landmark for short attempts. The continuous routes below
// start at spawn_start and steer with the same key bindings as a player.
describe.each(['smart','classic'])('P8 hillside and spillway, %s', async layout => {
  const hill = await venue('morro',layout === 'classic');
  const dam = await venue('itaipu',layout === 'classic');
  afterAll(() => {
    hill.world.bvh.geometry.dispose();
    dam.world.bvh.geometry.dispose();
  });

  it.each([
    ['clothesline',101,'rail_clothesline',5.4,'clothesline'],
    ['laundry',111,'rail_laundry',5.4,'laundry-day'],
    ['descent',117,'rail_descent',3.2,undefined],
    ['view',88,'rail_varanda',11.5,'hill-view'],
    ['street',117,'rail_express',0,'water-tank'],
  ] as const)('Morro, grind from %s to a playable landing', (marker,ticks,line,y,gap) => {
    const d = hill.start(marker);
    d.hold(ticks,push);
    d.hold(1,push | action.trick);
    d.balance(12);
    expect(d.state.rail).toBe(line);
    while (d.elapsed < 420 && d.state.mode !== 'grounded') d.balance(1);
    landed(d,gap);
    expect(d.run.score.latest).toBeGreaterThan(0);
    expect(d.state.position.y).toBeCloseTo(y,2);
  });

  it.each([298,305,321])('Morro, clear Brick Alley releasing at tick %i', tick => {
    const d = hill.start();
    d.hold(210,push);
    d.hold(tick-210,charge);
    d.hold(410-tick,push);
    landed(d,'brick-alley-transfer');
    expect(d.progress.goals.has('signature')).toBe(true);
    expect(d.state.position.x).toBeGreaterThan(9);
  });

  it('Morro, the catch bank recovers a missed Brick Alley jump without scoring', () => {
    const d = hill.start();
    d.hold(410,push);
    landed(d);
    expect(d.state.position.x).toBeGreaterThan(9);
    expect(d.state.position.y).toBeCloseTo(2.5);
    expect(d.run.discovered.size).toBe(0);
    expect(d.progress.goals.has('signature')).toBe(false);
  });

  it('Morro, clear the half-pipe and ride the opposite wall out onto the return', () => {
    const d = hill.start('transfer');
    d.hold(160,push);
    d.hold(1,charge);
    expect(d.state.transfer).toBe(true);
    // The stronger climb reaches the crown earlier. Sample it before
    // the descent, then keep the original full length of the run.
    d.hold(215,push);
    landed(d);
    expect(d.state.position.x).toBeGreaterThan(33);
    expect(d.state.position.y).toBeCloseTo(1.88,2);
    d.hold(25,push);
    landed(d);
    expect(d.state.position.x).toBeGreaterThan(37);
    expect(d.state.position.y).toBeGreaterThan(0);
  });

  it.each([
    ['morro','wires',5,118,175,'kite-run'],
    ['itaipu','catwalk',0,128,167,'turbine-turn'],
  ] as const)('%s, link the two low rails and bank %s', (id,marker,wait,approach,first,gap) => {
    const d = (id === 'morro' ? hill : dam).start(marker);
    d.hold(wait);
    d.hold(approach,push);
    d.hold(1,push | action.trick);
    d.balance(first);
    d.hold(1,action.ollie);
    d.hold(29);
    d.hold(1,action.trick);
    d.balance(280);
    landed(d,gap);
    expect(d.progress.goals.has('task')).toBe(true);
  });

  it.each([
    ['street',118,'rail_express',150,'floodgate'],
    ['runoff',118,'ledge_drain',210,'drainage-run'],
    ['upperrail',105,'rail_sluice',510,undefined],
  ] as const)('Itaipu, carry a grind from %s through the exit', (marker,approach,line,ride,gap) => {
    const d = dam.start(marker);
    d.hold(approach,push);
    d.hold(1,push | action.trick);
    d.balance(15);
    expect(d.state.rail).toBe(line);
    d.balance(ride-15);
    landed(d,gap);
    expect(d.run.score.latest).toBeGreaterThan(0);
    expect(d.state.position.y).toBeCloseTo(marker === 'upperrail' ? 8.2 : 0,2);
  });

  it('Itaipu, ollie the River Bend tabletop', () => {
    const d = dam.start('bend');
    d.hold(118,push);
    d.hold(21,charge);
    d.hold(62,push);
    landed(d,'river-bend');
  });

  it.each(['transfer','uppertransfer'])('Itaipu, clear the turbine spine from %s', marker => {
    const d = dam.start(marker);
    d.hold(160,push);
    d.hold(1,charge);
    expect(d.state.transfer).toBe(true);
    d.hold(130,push);
    landed(d,marker === 'transfer' ? 'cross-current' : undefined);
    expect(d.state.position.x).toBeGreaterThan(31);
    expect(d.state.position.y).toBeGreaterThan(marker === 'transfer' ? 1 : 5);
  });

  it('Itaipu, an uncommitted upper transfer can descend into the bowl', () => {
    const d = dam.start('uppertransfer');
    d.hold(355,push);
    landed(d);
    expect(d.state.position.x).toBeLessThan(-3);
    expect(d.state.position.y).toBeLessThan(4);
  });

  it('Itaipu, rise above the mist deck quarter and ride back to the chute', () => {
    const d = dam.start('mistdeck');
    d.hold(145,push);
    d.hold(84,charge);
    let peak = 0;
    for (let j=0;j<181;j++) {
      d.hold(1,push);
      peak = Math.max(peak,d.state.position.y);
    }
    expect(peak).toBeGreaterThan(2.95+2.72);
    landed(d);
    expect(d.state.position.x).toBeLessThan(19);
  });

  it('Itaipu, clear Mist-Wall Vert on the first push and return from overflow', () => {
    const d = dam.start();
    d.hold(390,push);
    landed(d,'mist-wall-vert');
    expect(d.events.signature).toBe(379);
    d.hold(135,push);
    expect(d.state.position.x).toBeGreaterThan(27);
    d.hold(90,push);
    landed(d);
    expect(d.state.position.x).toBeLessThan(24);
  });

  it('Itaipu, recover a splash from an early takeoff on the mist approach', () => {
    const d = dam.start();
    d.hold(220,push);
    d.hold(72,charge);
    d.hold(58,push);
    expect(d.state.splash).toBe(true);
    expect(d.events.signature).toBeUndefined();
    d.hold(272,push);
    expect(d.bails).toBe(1);
    expect(d.state.mode).toBe('grounded');
    expect(d.run.discovered.has('mist-wall-vert')).toBe(true);
    expect(d.state.position.x).toBeGreaterThan(14);
  });

  it('Morro, climb from the start, ride Clothesline and loop home via the court', () => {
    const targets: Target[] = [
      [-16,0],[-16,-24],[-13,-50],[-10,-50],[-17.1,-45,'collect'],[-31,-31,'grind'],
      [-33,-26,'tight'],[-32,-21],[-15,-23],[32,-21],[32,-2,'tight'],
      [32,20],[-39,20],[-39,0],[-34,0],
    ];
    const {world} = hill;
    const lap = skate(world,'morro',targets,{maxTicks:2500,layout,finish:true});
    expect(lap.corner).toBe(targets.length);
    expect(lap.mounted).toBe('rail_clothesline');
    expect(lap.run.discovered.has('clothesline')).toBe(true);
    expect(lap.run.score.latest).toBeGreaterThan(0);
    expect(lap.state.position.distanceTo(world.spawn)).toBeLessThan(.35);
    expect(Math.cos(lap.state.yaw-world.yaw)).toBeGreaterThan(.93);
    expect(lap.state.grounded && lap.state.upright).toBe(true);
  });

  const laps: [string,string,number,Target[]][] = [
    ['morro','west alley, hub, canopy and tank roof',11.5,
      [[-32,-23],[-15,-23],[-13,-50],[32,-50],[33,-3,'tight']]],
    ['itaipu','crest, inspection catwalk and mist deck',8.2,
      [[-20,0],[-20,-45],[-37,-45],[-37,-57],[33,-57],[33,5,'tight']]],
    ['itaipu','crest, bowl, turbine ascent and spill',5.9,
      [[-20,0],[-20,-45],[-4,-45],[-4,-8],[13,-8],[13,-39],[33,-39],[33,5,'tight']]],
  ];
  it.each(laps)('%s, return without grinding via %s', (id,_name,height,route) => {
    const {world} = id === 'morro' ? hill : dam;
    const targets: Target[] = [...route,[33,20],[-39,20],[-39,0],[-34,0]];
    const lap = skate(world,id,targets,{maxTicks:3300,layout,finish:true});
    expect(lap.corner).toBe(targets.length);
    expect(lap.peak).toBeGreaterThanOrEqual(height-.01);
    expect(lap.mounted).toBe('');
    expect(lap.state.position.distanceTo(world.spawn)).toBeLessThan(.35);
    expect(Math.cos(lap.state.yaw-world.yaw)).toBeGreaterThan(.93);
    expect(lap.state.grounded && lap.state.upright).toBe(true);
  });
});
