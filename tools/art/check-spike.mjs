// Run with hydrated LFS files after rebuilding either the models or actions.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AnimationMixer, Quaternion, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import rig from '../../art/characters/rig/skeleton.json' with { type: 'json' };

import catalog from '../../data/tricks.json' with { type: 'json' };
const { tricks } = catalog;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const parse = name => loader.parseAsync(Uint8Array.from(readFileSync('public/assets/art/characters/' + name + '.glb')).buffer, '');
const { animations } = await parse('motion');
for (const lod of [0, 1]) {
  const { scene } = await parse('spike_lod' + lod);
  for (const [bone, parent] of Object.entries(rig.parents)) {
    const node = scene.getObjectByName(bone);
    assert.ok(node.isBone);
    if (parent) assert.equal(node.parent.name, parent);
  }
  let triangles = 0;
  scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    assert.ok(mesh.isSkinnedMesh);
    triangles += mesh.geometry.index.count / 3;
  });
  assert.ok(triangles <= [4500, 2000][lod]);
  assert.ok(scene.getObjectByName(rig.hair.mesh).geometry.hasAttribute('_flutter'));
  const mixer = new AnimationMixer(scene);
  for (const clip of animations) {
    assert.ok(clip.duration > 0 && clip.validate());
    for (const track of clip.tracks) assert.ok(scene.getObjectByName(track.name.split('.')[0]), track.name);
    mixer.clipAction(clip).play();
    mixer.setTime(clip.duration / 2);
    if (clip.name === 'spike.quadruped.push') {
      mixer.setTime(6 / 30);
      const foot = scene.getObjectByName('Foot_R').getWorldPosition(new Vector3());
      assert.ok(foot.distanceTo(new Vector3(-.4, .069, .2)) < .001);
    }
    if (clip.name === 'spike.quadruped.pop-up') assert.ok(Math.abs(clip.duration - .4) < .001);
    if (clip.name.startsWith('spike.riding.')) {
      for (const bone of ['Foot_L', 'Foot_R']) {
        const shoe = scene.getObjectByName(bone).getWorldPosition(new Vector3());
        const height = clip.name.endsWith('.push') && bone === 'Foot_R' ? .069 : .174;
        assert.ok(Math.abs(shoe.y - height) < .01, clip.name + ' ' + bone);
      }
    }
    if (clip.name.startsWith('spike.bail.') || clip.name.startsWith('spike.recovery.')) {
      assert.ok(clip.tracks.every(t => !t.name.startsWith('Board.')));
      if (clip.name.endsWith('.remount')) {
        mixer.setTime(clip.duration - .001);
        const hips = scene.getObjectByName('Hips').getWorldPosition(new Vector3());
        assert.ok(hips.distanceTo(new Vector3(-.178, .378, 0)) < .001);
      }
    }
    mixer.stopAllAction();
  }
  console.log('Spike LOD', lod, triangles, 'triangles,', animations.length, 'actions');
}

const byName = new Map(animations.map(clip => [clip.name, clip]));
assert.equal(byName.size, animations.length);
assert.equal(tricks.length, 45);
for (const trick of tricks) {
  const phases = [''];
  if (['grab', 'grind', 'lip'].includes(trick.family)) phases.push('-enter');
  if (trick.family === 'grab') phases.push('-exit');
  if (trick.family === 'wall') phases.push('-right');
  for (const suffix of phases) {
    const spike = byName.get(trick.spikeClip + suffix);
    const board = byName.get(trick.boardClip + suffix);
    assert.ok(spike && board, trick.id + suffix);
    assert.equal(spike.duration, board.duration);
    const frames = Math.round(board.duration * 30);
    if (suffix === '-enter' || suffix === '-exit' || trick.id === 'revert') assert.equal(frames, 5);
    else if (trick.family === 'special') assert.equal(frames, 18);
    else if (['transition', 'wall'].includes(trick.family)) assert.equal(frames, 12);
    assert.ok(spike.tracks.every(t => !t.name.startsWith('Board.')));
    assert.ok(board.tracks.every(t => t.name.startsWith('Board.')));
  }
  if (trick.family === 'flip' || ['yuzu-900', 'swoop-flip', 'frontflip', 'backflip'].includes(trick.id)) {
    const clip = byName.get(trick.boardClip);
    if (trick.family === 'flip') assert.equal(Math.round(clip.duration * 30), 12);
    const track = clip.tracks.find(t => t.name === 'Board.quaternion');
    const sample = track.createInterpolant();
    const rotation = new Quaternion().fromArray(sample.evaluate(0));
    let arc = 0;
    for (let f = 1; f <= Math.round(clip.duration * 60); ++f) {
      const next = new Quaternion().fromArray(sample.evaluate(f/60));
      arc += next.angleTo(rotation);
      rotation.copy(next);
    }
    const count = trick.id.startsWith('triple') ? 3 : trick.id.startsWith('double') ? 2 : 1;
    const degrees = trick.id === 'yuzu-900' ? 900 : trick.id.includes('shove') ? 180 : 360;
    assert.ok(arc * 180 / Math.PI > count * degrees - 4, trick.id);
  }
}

// Catalog coverage above checks each paired move. Also require the standalone inventory.
const solo = {
  quadruped: 'idle push coast turn-left turn-right brake pop-up sit-down pop-up-ollie',
  riding: 'stance-idle push carve-left carve-right crouch brake switch nollie-stance fakie',
  air: 'ollie nollie air-idle spin-left spin-right land-clean land-heavy land-sketchy',
  grind: 'lean-left lean-right',
  bail: 'forward-faceplant backward-slam side-fall rail-straddle water-splash piranha-nibble slide',
  recovery: 'shake-off remount head-flick idle-hair-swoop celebrate taunt blink ear-flick',
};
for (const [group, names] of Object.entries(solo)) {
  for (const name of names.split(' ')) {
    const id = 'spike.' + group + '.' + name;
    assert.ok(byName.has(id), id);
  }
}
const { scene: armature } = await parse('motion');
const mixer = new AnimationMixer(armature);
const deck = armature.getObjectByName('Board');
let drift = 0;
for (const trick of tricks) {
  if (!['grind', 'lip', 'manual', 'grab'].includes(trick.family)) continue;
  const clip = byName.get(trick.spikeClip);
  mixer.clipAction(clip).play();
  mixer.clipAction(byName.get(trick.boardClip)).play();
  for (let tick = 0; tick < Math.round(clip.duration * 60); ++tick) {
    mixer.setTime(tick / 60);
    for (const side of ['L', 'R']) {
      const foot = armature.getObjectByName('Foot_' + side);
      const local = deck.worldToLocal(foot.getWorldPosition(new Vector3()));
      const rest = new Vector3(side === 'L' ? .19 : -.19, .076, -.02);
      drift = Math.max(drift, local.distanceTo(rest));
      assert.ok(drift < .001, trick.id + ' slipped on the deck');
    }
  }
  mixer.stopAllAction();
}
console.log('Maximum ankle drift relative to the deck in held moves:', (1000*drift).toFixed(3), 'mm');
