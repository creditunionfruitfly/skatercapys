import { describe, expect, it } from 'vitest';
import { venue } from './venue-replay.ts';
import { action as a } from '../../src/input/actions.ts';
import { Object3D, PerspectiveCamera } from 'three';

describe.each([false,true])('Tier two, classic layout %s', classic=>{
  it('Airport: ride a full carousel and make three separate customs scans for the speed reward',async()=>{
    const {start,world} = await venue('rio-airport',classic);
    const lap = start('carousel');
    lap.hold(145,a.push);
    lap.hold(1,a.push|a.trick);
    lap.balance(350);
    expect(lap.events.task).toBeUndefined();
    lap.balance(2);
    expect(lap.events.task).toBe(497);
    expect(lap.state.railDistance).toBeGreaterThanOrEqual(lap.state.railLength);
    const d = start();
    for (const [n,locked] of [[229,195],[146,192],[146,192]] as const) {
      if (d.elapsed) {
        d.hold(45,a.push);
        d.hold(76,a.brake);
        d.hold(60,a.left);
      }
      expect(d.state.speedBonus).toBe(0);
      d.hold(n,a.push);
      d.hold(1,a.push|a.trick);
      d.balance(locked);
      expect(d.events.signature).toBe(d.elapsed);
    }
    expect(d.events.gag).toBe(1459);
    expect(d.state.speedBonus).toBe(1);
    expect(d.progress.gag).toBe(true);
    expect(d.bails).toBe(0);
    expect(world.scene.getObjectByName('reveal_scan')!.visible).toBe(true);
    world.bvh.geometry.dispose();
  });
  it('Neon Lounge: link velvet ropes, hit jackpot and balance a full ten seconds on the felt',async()=>{
    const {start,world} = await venue('neon-lounge',classic);
    const d = start('velvet');
    d.hold(128,a.push);
    d.hold(1,a.push|a.trick);
    d.balance(169);
    d.hold(1,a.ollie);
    d.hold(29);
    d.hold(1,a.trick);
    d.balance(290);
    expect(d.events.task).toBe(569);
    expect(d.bails).toBe(0);
    const rim = start();
    rim.hold(229,a.push);
    rim.hold(1,a.push|a.trick);
    rim.balance(40);
    rim.interactions!.present(new PerspectiveCamera(),false);
    expect(world.scene.getObjectByName('celebration')!.visible).toBe(true);
    expect(rim.progress.goals.has('signature')).toBe(false);
    rim.balance(200);
    expect(rim.events.signature).toBe(460);
    const mat = start('baize');
    mat.hold(116,a.push);
    mat.hold(1);
    mat.hold(1,a.push);
    mat.hold(1,a.brake);
    mat.balance(598);
    expect(mat.progress.gag).toBe(false);
    mat.balance(1);
    expect(mat.events.gag).toBe(718);
    expect(world.scene.getObjectByName('reveal_stack')!.visible).toBe(true);
    world.bvh.geometry.dispose();
  });
  it('Sugarloaf: time a moving roof landing, miss it out of phase and ride the cable end-to-end',async()=>{
    const {start,world} = await venue('sugarloaf',classic);
    const gondola = start();
    gondola.hold(340,a.push);
    expect(gondola.events.signature).toBe(330);
    expect(gondola.state.position.y).toBeCloseTo(3.2);
    expect(gondola.state.position.z).toBeGreaterThan(.4);
    gondola.hold(1,a.push|a.ollie);
    gondola.hold(60,a.push);
    expect(gondola.state.position.x).toBeGreaterThan(9);
    expect(gondola.bails).toBe(0);
    const late = start();
    late.hold(120);
    late.hold(350,a.push);
    expect(late.bails).toBe(1);
    expect(late.events.signature).toBeUndefined();
    late.hold(150);
    expect(late.state.mode).toBe('grounded');
    expect(world.buried(late.state.position)).toBe(false);
    // Repeat the original short run-in even after moving the practice start back four metres.
    const cable = start('cable','career',{offsetX:4});
    cable.hold(109,a.push);
    cable.hold(1,a.push|a.trick);
    cable.balance(510);
    expect(cable.events.task).toBe(594);
    expect(cable.state.railDistance).toBeGreaterThanOrEqual(40);
    expect(cable.bails).toBe(0);
    world.bvh.geometry.dispose();
  });
  it('Amazon: clear the river, miss into the piranhas, then bounce three lilies to the amber wall',async()=>{
    const {start,world} = await venue('amazon',classic);
    const pit = start();
    pit.hold(350,a.push);
    expect(pit.events.signature).toBe(349);
    expect(pit.state.position.x).toBeGreaterThan(9);
    const miss = start();
    miss.hold(241,a.ollie|a.push);
    miss.hold(95,a.push);
    expect(miss.events.nibble).toBeGreaterThan(0);
    expect(miss.events.signature).toBeUndefined();
    const d = start('lilies');
    d.hold(450,a.push);
    expect(d.events.task).toBe(246);
    expect(d.events.gag).toBe(402);
    expect(d.bails).toBe(0);
    expect(world.scene.getObjectByName('reveal_fossil')!.visible).toBe(true);
    expect(world.scene.getObjectByName('gag_1')!.visible).toBe(false);
    world.bvh.geometry.dispose();
  });
  it('Brasília: drop off the dome, link a manual to marble, then tie four pool rails into a single bank',async()=>{
    const {start,world} = await venue('brasilia',classic);
    const roll = start();
    roll.hold(390,a.push);
    expect(roll.events.signature).toBeUndefined();
    const dome = start();
    dome.hold(371,a.push);
    dome.hold(1,a.push|(classic?a.revert:a.ollie));
    dome.hold(18,a.push);
    expect(dome.events.signature).toBe(378);
    const ledge = start('manual');
    ledge.hold(150,a.push);
    ledge.hold(1);
    ledge.hold(1,a.push);
    ledge.hold(1,a.brake);
    ledge.balance(140);
    ledge.hold(1,a.trick);
    ledge.balance(280);
    expect(ledge.events.task).toBe(555);
    const pools = start('pools');
    pools.hold(137,a.push);
    pools.hold(1,a.push|a.trick);
    for (const n of [88,100,113]) {
      pools.balance(n);
      pools.hold(1,a.ollie);
      pools.hold(29);
      pools.hold(1,a.trick);
    }
    pools.balance(159);
    expect(pools.events.gag).toBe(691);
    expect(pools.bails).toBe(0);
    expect(pools.run.banked?.filter(e=>e.id==='50-50')).toHaveLength(3);
    world.bvh.geometry.dispose();
  });
  it('Onsen: ride all three geysers and land a Cloud 900 with revert into manual',async()=>{
    const {start,world} = await venue('onsen',classic);
    const steam = start('springs');
    steam.hold(444,a.push);
    expect(steam.events.task).toBe(366);
    expect(steam.bails).toBe(0);
    const straight = start();
    straight.hold(380,a.push);
    expect(straight.events.signature).toBeUndefined();
    const d = start();
    d.hold(267,a.push);
    d.hold(75,a.spinRight);
    d.hold(15);
    d.hold(1,classic?a.revert:a.ollie);
    d.hold(3);
    expect(d.state.spin).toBe(900);
    expect(d.state.reverted).toBe(true);
    d.hold(1,a.push);
    d.hold(1,a.brake);
    d.hold(5);
    expect(d.state.mode).toBe('manual');
    expect(d.progress.goals.has('signature')).toBe(false);
    d.hold(1,a.ollie);
    d.hold(41);
    expect(d.events.signature).toBe(410);
    expect(d.run.banked?.map(e=>e.id)).toEqual(['revert','manual','gap:cloud-900']);
    world.bvh.geometry.dispose();
  });
});

it('reveals the distant Sugarloaf statue through the binoculars after the street grind',async()=>{
  const {start,world} = await venue('sugarloaf',false);
  const d = start('street');
  d.hold(118,a.push);
  d.hold(1,a.push|a.trick);
  d.balance(160);
  d.hold(287,a.push);
  expect(d.events.gag).toBe(504);
  expect(d.bails).toBe(0);
  expect(world.scene.getObjectByName('reveal_statue')!.visible).toBe(true);
  const camera = new PerspectiveCamera();
  camera.position.copy(d.state.position);
  d.interactions!.present(camera,false);
  expect(camera.position.distanceTo(d.state.position)).toBeGreaterThan(3);
  world.bvh.geometry.dispose();
});

it.each(['career','free','single','competition'] as const)('only Career rolls credits on the million-point Onsen landing in %s',async mode=>{
  const {start,world} = await venue('onsen',false);
  const {hold,run,state,events,progress,interactions} = start('start',mode);
  const spin = a.spinRight;
  hold(35,a.ollie);
  for (let i=0;i<3;i++) {
    hold(1,spin);
    for (const dir of [a.push,a.right,a.left,a.brake]) {
      hold(1,dir|spin|a.trick);
      hold(9,spin);
    }
    hold(4,spin);
    hold(8);
    hold(25,a.ollie);
  }
  hold(28,a.push|a.ollie);
  expect(run.score.meter).toBe(100);
  for (let hop=0;hop<12;hop++) {
    hold(2,spin);
    for (const [first,second] of [[a.left,a.right],[a.right,a.left],[a.push,a.push]] as const) {
      hold(2,spin|first);
      hold(3,spin);
      hold(2,spin|second|a.trick);
      hold(3,spin);
    }
    hold(2,a.push);
    hold(2,a.brake);
    hold(hop===0?15:6);
    hold(1,a.ollie);
  }
  expect(progress.gag).toBe(false);
  hold(93);
  expect(run.score.latest).toBe(1148640);
  if (mode !== 'career') {
    expect(events.gag).toBeUndefined();
    hold(130,a.push);
    expect(progress.done).toBe(false);
    expect(state.speed).toBeGreaterThan(0);
    world.bvh.geometry.dispose();
    return;
  }
  expect(events.gag).toBe(914);
  expect(progress.gag).toBe(true);
  const landing = state.position.clone();
  // An unchanged idle track can leave the same hips transform in place for
  // many mixer ticks. The pose must stay bounded, even with no channel write.
  const model = new Object3D(), hips = new Object3D(), camera = new PerspectiveCamera();
  model.position.copy(landing);
  hips.name = 'Hips';
  model.add(hips);
  for (let i=0;i<105;i++) {
    hold(1,a.push|a.right);
    interactions!.pose(model,915+i,false);
    interactions!.present(camera,false);
    expect(hips.position.y).toBeLessThan(1);
  }
  expect(hips.position.y).toBeGreaterThan(.8);
  expect(camera.position.distanceTo(landing)).toBeLessThan(2.5);
  interactions!.pose(model,1021,true);
  const stationary = hips.position.y;
  interactions!.pose(model,1022,true);
  expect(hips.position.y).toBe(stationary);
  expect(state.position.equals(landing)).toBe(true);
  hold(15);
  expect(progress.result?.gag).toBe(true);
  world.bvh.geometry.dispose();
});
