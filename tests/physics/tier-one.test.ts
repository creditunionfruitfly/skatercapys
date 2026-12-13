import { describe,expect,it } from 'vitest';
import { venue } from './venue-replay.ts';
import { action as a } from '../../src/input/actions.ts';
import { PerspectiveCamera } from 'three';

describe.each([false,true])('Tier one, classic layout %s', classic=>{
  it('São Paulo: land the gym transfer, cross or fail patrol and wallride through the hatch',async()=>{
    const {start,world} = await venue('sao-paulo',classic);
    const gym = start();
    gym.hold(361,a.push);
    expect(gym.progress.goals.has('signature')).toBe(false);
    gym.hold(1,a.push);
    expect(gym.events.signature).toBe(362);
    expect(gym.run.score.points).toBe(500);
    expect(gym.progress.goals.has('signature')).toBe(true);
    const clear = start('courtyard');
    clear.hold(455,a.push);
    expect(clear.events.task).toBe(431);
    expect(clear.bails).toBe(0);
    const caught = start('courtyard');
    caught.hold(36);
    caught.hold(610,a.push);
    expect(caught.bails).toBe(1);
    expect(caught.state.position.x).toBeGreaterThan(21);
    expect(caught.progress.goals.has('task')).toBe(false);
    const food = start('canteen');
    food.hold(164,a.push|a.ollie);
    food.hold(100,a.push|a.trick);
    expect(food.events.gag).toBe(174);
    expect(food.progress.gag).toBe(true);
    expect(world.scene.getObjectByName('reveal_cook')!.visible).toBe(true);
    start();
    expect(world.scene.getObjectByName('reveal_cook')!.visible).toBe(false);
    world.bvh.geometry.dispose();
  });
  it('Copacabana: unlock the gate, U-turn and cross the tower spine in one run',async()=>{
    const {start,world} = await venue('copacabana',classic);
    const blocked = start();
    blocked.hold(356,a.push);
    expect(blocked.state.position.x).toBeLessThan(-2.9);
    const d = start('sweep');
    d.hold(440,a.push);
    expect(d.events.task).toBe(434);
    expect(world.gates[0]!.closed).toBe(false);
    d.hold(38,a.left|a.push);
    d.hold(19,a.push);
    d.hold(39,a.left|a.push);
    d.hold(154,a.push);
    d.hold(1,a.push|a.ollie);
    d.hold(69,a.push);
    expect(d.events.signature).toBe(730);
    expect(d.run.score.latest).toBe(1600);
    expect(d.bails).toBe(0);
    d.interactions!.present(new PerspectiveCamera(),true);
    expect(world.scene.getObjectByName('task_5')!.rotation.z).toBeLessThan(-1);
    start();
    expect(world.scene.getObjectByName('task_5')!.rotation.z).toBe(0);
    expect(world.gates[0]!.closed).toBe(true);
    world.bvh.geometry.dispose();
  });
  it.each([
    ['morro','wires',5,118,175,485,2436],
    ['itaipu','catwalk',0,128,167,567,2394],
  ] as const)('%s: link both rails and land the roof or spray gap',async(id,spawn,wait,push,locked,award,points)=>{
    const {start,world} = await venue(id,classic);
    const d = start(spawn);
    d.hold(wait);
    d.hold(push,a.push);
    d.hold(1,a.push|a.trick);
    d.balance(locked);
    d.hold(1,a.ollie);
    d.hold(29);
    d.hold(1,a.trick);
    d.balance(280);
    expect(d.events.task).toBe(award);
    expect(d.progress.goals.has('task')).toBe(true);
    expect(d.run.score.latest).toBe(points);
    expect(d.bails).toBe(0);
    const main = start();
    if (id==='morro') {
      main.hold(210,a.push);
      main.hold(95,a.push|a.ollie);
      main.hold(60,a.push);
    } else main.hold(390,a.push);
    expect(main.events.signature).toBe(id==='morro'?356:379);
    expect(main.progress.goals.has('signature')).toBe(true);
    expect(main.bails).toBe(0);
    if (id==='morro') {
      const hit = start(spawn);
      hit.hold(push,a.push);
      hit.hold(1,a.push|a.trick);
      hit.balance(90);
      expect(hit.bails).toBe(1);
      const pool = start('party');
      pool.hold(167,a.push);
      pool.hold(1,a.push|a.ollie);
      pool.hold(12,a.push);
      expect(pool.events.gag).toBe(176);
      expect(pool.run.score.points).toBe(pool.run.score.latest+1000);
    }
    world.bvh.geometry.dispose();
  });
  it('Capivarão: transfer by the jumbotron and hold a five-second goalie stall until the dismount',async()=>{
    const {start,world} = await venue('capivarao',classic);
    const spine = start('transfer');
    spine.hold(150,a.push);
    spine.hold(1,a.push|a.ollie);
    spine.hold(45,a.push);
    expect(spine.events.task).toBe(190);
    const d = start();
    d.hold(528,a.push);
    d.hold(1,a.push|a.trick);
    d.balance(298);
    expect(d.run.discovered.has('goalie-lip-stall')).toBe(false);
    d.balance(4);
    expect(d.run.discovered.has('goalie-lip-stall')).toBe(true);
    expect(d.progress.goals.has('signature')).toBe(false);
    d.hold(1,a.ollie);
    d.hold(68);
    expect(d.events.signature).toBe(887);
    expect(d.progress.goals.has('signature')).toBe(true);
    expect(d.bails).toBe(0);
    world.bvh.geometry.dispose();
  });
});

it('tips the boombox, then claps when a real kickflip starts',async()=>{
  const {start,world} = await venue('copacabana',false);
  const d = start();
  d.hold(3,a.left);
  d.hold(389,a.push);
  d.hold(4,a.push|a.right);
  d.hold(135,a.push);
  expect(d.events.gag).toBe(510);
  expect(d.events.clap).toBeUndefined();
  d.hold(18,a.ollie);
  d.hold(2,a.trick);
  d.hold(40);
  expect(d.events.clap).toBe(559);
  expect(d.bails).toBe(0);
  world.bvh.geometry.dispose();
});

it('finds Piracema and keeps the fish jumping while the meditating capys stay put',async()=>{
  const {start,world} = await venue('itaipu',false);
  const d = start('catwalk');
  d.hold(4,a.right);
  d.hold(323,a.push);
  d.hold(5,a.push|a.left);
  d.hold(120,a.push);
  expect(d.events.gag).toBe(405);
  const fish = world.scene.getObjectByName('npc_fish_1')!;
  const view = new PerspectiveCamera();
  d.interactions!.present(view,false);
  const height = fish.position.y;
  d.hold(15,a.push);
  d.interactions!.present(view,false);
  expect(fish.position.y).not.toBeCloseTo(height);
  world.bvh.geometry.dispose();
});

it('records a missed spin, remounts and smashes the jumbotron controls behind the seats',async()=>{
  const {start,world} = await venue('capivarao',false);
  const d = start();
  d.hold(30,a.left);
  d.hold(70,a.push|a.ollie);
  d.hold(7,a.spinRight);
  d.hold(334,a.push);
  expect(d.bails).toBe(1);
  d.hold(38,a.push|a.right);
  d.hold(48,a.push);
  expect(d.events.gag).toBe(512);
  expect(d.events.clap).toBe(512);
  expect(world.scene.getObjectByName('gag_1')!.visible).toBe(false);
  world.bvh.geometry.dispose();
});
