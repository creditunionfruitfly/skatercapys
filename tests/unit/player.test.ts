import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Vector3, InstancedMesh, Mesh } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { animateSkater } from '../../src/skater/player.ts';
import { action } from '../../src/input/actions.ts';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
function read(file: string) {
  const bytes = readFileSync('public/assets/art/characters/' + file + '.glb');
  return loader.parseAsync(Uint8Array.from(bytes).buffer, '');
}

describe.each(['spike_lod0', 'spike_lod1'])('%s', file => {
  it('runs the stance blend, pin constraints, loose board and four-legged recovery on the exported skeleton', async () => {
    const [{ scene }, { animations }] = await Promise.all([read(file), read('motion')]);
    const player = animateSkater(scene, animations, 'look', false);
    const chain = scene.getObjectByName('Chain_Sim') as InstancedMesh;
    const board = scene.getObjectByName('Board')!;
    const hair = scene.getObjectByName('Hair_EmoSwoop_SM') as Mesh;
    expect(hair.geometry.hasAttribute('_flutter')).toBe(true);
    expect(chain.count).toBe(10);
    const head = () => scene.getObjectByName('Head')!.getWorldPosition(new Vector3()).y;
    const s: Parameters<typeof player.step>[0] = {
      speed: 0, position: new Vector3(), velocity: new Vector3(), yaw: 0, pitch: 0, spin: 0,
      grounded: true, upright: false, backwards: false, nollie: false, charge: 0, idle: 0,
      cooldown: 0, landed: false, flick: false, recoveryPhase: 'none', boardPosition: new Vector3(), boardAngle: 0,
    };
    expect(player.step(s, 0)).toBe('spike.quadruped.idle');
    const spawnHeight = head();
    expect(head()).toBeLessThan(0.6);
    s.cooldown = 27;
    expect(player.step(s, action.push)).toBe('spike.quadruped.push');
    s.upright = true;
    s.cooldown = 0;
    for (let tick = 0; tick < 24; tick++) expect(player.step(s, 0)).toBe('spike.quadruped.pop-up');
    expect(player.step(s, 0)).toBe('spike.riding.stance-idle');
    expect(head()).toBeGreaterThan(0.8);
    s.upright = false;
    s.boardPosition.set(2, 0, 0);
    s.recoveryPhase = 'fall';
    player.step(s, 0);
    expect(board.getWorldPosition(new Vector3()).x).toBeCloseTo(2);
    for (const phase of ['slide', 'shake', 'remount', 'none'] as const) {
      s.recoveryPhase = phase;
      for (let i = 0; i < 40; i++) player.step(s, 0);
    }
    expect(board.position.y).toBeCloseTo(0.098);
    expect(head()).toBeLessThan(0.6);
    expect(chain.instanceMatrix.array.every(Number.isFinite)).toBe(true);
    s.grounded = false;
    s.upright = true;
    for (let tick = 0; tick < 24; ++tick) expect(player.step(s, 0)).toBe('spike.quadruped.pop-up-ollie');
    expect(player.step(s, 0)).toBe('spike.air.air-idle');
    s.grounded = s.landed = true;
    s.spin = 178;
    expect(player.step(s, 0)).toBe('spike.air.land-clean');
    s.grounded = s.landed = false;
    s.spin = 0;
    s.wallSide = -1;
    s.velocity.x = 6;
    const wall = { id: 'wallride', spikeClip: 'spike.wall.wallride',
      boardClip: 'board.wall.wallride', phase: 'loop' as const, ticks: 0 };
    expect(player.step(s, 0, wall)).toBe('spike.wall.wallride');
    s.backwards = true;
    expect(player.step(s, 0, wall)).toBe('spike.wall.wallride-right');
    s.wallSide = 1;
    expect(player.step(s, 0, wall)).toBe('spike.wall.wallride');
    s.mode = 'vert';
    s.backwards = false;
    s.pitch = -1.08;
    const side = () => new Vector3(0,1,0).applyQuaternion(scene.quaternion).x;
    for (const spin of [0,90,180,360]) {
      s.spin = spin;
      player.step(s, 0);
      expect(side()).toBeCloseTo(-Math.sin(1.08));
    }
    // The lateral carve banks toward the intended side through a spin.
    for (const roll of [-.15,.15]) {
      s.roll = roll;
      for (const spin of [0,180,360,900]) {
        s.spin = spin;
        player.step(s, 0);
        const normal = new Vector3(0,1,0).applyQuaternion(scene.quaternion);
        expect(normal.z).toBeCloseTo(Math.sin(roll), 6);
        expect(normal.y).toBeGreaterThan(0);
      }
    }
    s.roll = 0;
    s.transfer = true;
    player.step(s, 0);
    s.transfer = false;
    player.step(s, 0);
    expect(side()).toBeCloseTo(Math.sin(1.08));
    expect(s.pitch).toBe(-1.08);
    player.restart();
    s.mode = 'grounded';
    s.grounded = true;
    s.spin = s.pitch = 0;
    s.upright = false;
    s.velocity.setScalar(0);
    expect(player.step(s, 0)).toBe('spike.quadruped.idle');
    expect(head()).toBeCloseTo(spawnHeight, 6);
    expect(board.position.y).toBeCloseTo(0.098);
    s.recoveryPhase = 'fall';
    player.step(s, 0);
    player.restart();
    s.recoveryPhase = 'none';
    expect(player.step(s, 0)).toBe('spike.quadruped.idle');
    expect(head()).toBeCloseTo(spawnHeight, 6);
    expect(board.position.x).toBeCloseTo(0);
    player.dispose();
  });
});
