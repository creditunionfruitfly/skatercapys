import {
  Color, DirectionalLight, DoubleSide, Fog, HemisphereLight, Mesh, MeshStandardMaterial, PCFShadowMap,
  PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { assetUrl } from '../../src/core/assets.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { loadSkater } from '../../src/skater/player.ts';
import { film, replayShot } from './film-replay.ts';

/** Offline only. No DOM game, real-time clock, sound or heads-up display. */
export async function studio(width: number) {
  const gl = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  gl.setSize(width, width * 9 / 16);
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 16 / 9, 0.012, 130);
  const level = (await new GLTFLoader().loadAsync(assetUrl('art/stages/testpark/park.glb'))).scene;
  const world = collisionWorld(level);
  scene.background = new Color(0x98cce2);
  scene.fog = new Fog(0xffe8ca, 14, 80);
  const sun = new DirectionalLight(0xffe1be, 2.25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.003;
  sun.shadow.bias = -0.00018;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.5, far: 40 });
  sun.shadow.camera.updateProjectionMatrix();
  const rim = new DirectionalLight(0xfff0ed, 1.15);
  rim.position.set(-3, 1, -3);
  scene.add(level, sun, sun.target, rim, new HemisphereLight(0xe2efff, 0xf7d7bd, 1.58));
  const surface = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.95 });
  level.traverse(node => {
    if (!(node instanceof Mesh) || !node.visible) return;
    node.material = surface;
    node.castShadow = node.receiveShadow = true;
  });
  const path = new Vector3(), at = new Vector3(), offset = new Vector3(-5, 9, 6);
  let actor: Awaited<ReturnType<typeof loadSkater>> | undefined;
  async function take(index: number) {
    if (actor) {
      scene.remove(actor.model);
      actor.dispose();
      actor.model.traverse(node => {
        if (!(node instanceof Mesh)) return;
        node.geometry.dispose();
        node.material.dispose();
      });
    }
    const shot = film.shots[index]!;
    actor = await loadSkater(new URLSearchParams({ seed: film.seed }));
    actor.model.traverse(node => {
      if (node instanceof Mesh) node.castShadow = node.receiveShadow = true;
    });
    scene.add(actor.model);
    const { tick, ride, run, frames } = replayShot(world, shot);
    const { state } = ride;
    const from = new Vector3().fromArray(shot.from);
    const to = new Vector3().fromArray(shot.to);
    const focus = new Vector3().fromArray(shot.focus);
    camera.fov = shot.fov;
    camera.updateProjectionMatrix();
    function step() {
      const input = tick();
      actor!.step(state, input.held, run.active);
    }
    for (let t = 0; t < shot.pre; ++t) step();
    return { frames, name: shot.name, render(i: number, expose: boolean) {
      step();
      if (!shot.slow) step();
      if (!expose) return;
      const p = state.position;
      camera.position.copy(p).add(path.lerpVectors(from, to, i / (frames - 1)));
      camera.lookAt(at.copy(p).add(focus));
      sun.target.position.copy(p);
      sun.position.copy(p).add(offset);
      gl.render(scene, camera);
      return gl.domElement.toDataURL('image/jpeg', 0.96).split(',')[1];
    } };
  }
  return { take, count: film.shots.length };
}
