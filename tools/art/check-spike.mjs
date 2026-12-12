// Run with hydrated LFS files after rebuilding either the models or actions.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AnimationMixer, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import rig from '../../art/characters/rig/skeleton.json' with { type: 'json' };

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
