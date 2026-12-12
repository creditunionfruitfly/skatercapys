import {
  Color, DirectionalLight, DoubleSide, Fog, HemisphereLight, Mesh, ShadowMaterial, PCFShadowMap,
  PerspectiveCamera, Scene, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { assetUrl } from '../../src/core/assets.ts';
import { collisionWorld } from '../../src/physics/world.ts';
import { loadSkater } from '../../src/skater/player.ts';
import { wildlife } from '../../src/stages/wildlife.ts';
import { pantanal as film, replayShot } from './film-replay.ts';

/** Offline only. No DOM game, real-time clock, sound or heads-up display. */
export async function studio(width: number) {
  const gl = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  gl.setSize(width, width * 9 / 16);
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 16 / 9, 0.012, 170);
  const mark = new Image();
  mark.src = assetUrl('art/characters/wordmark.svg');
  await mark.decode();
  const plate = document.createElement('canvas');
  plate.width = width;
  plate.height = gl.domElement.height;
  const overlay = plate.getContext('2d')!;
  const level = (await new GLTFLoader().loadAsync(assetUrl('art/stages/pantanal/park.glb'))).scene;
  const world = collisionWorld(level);
  scene.background = new Color(0xffe9bf);
  scene.fog = new Fog(0xffe9bf, 32, 90);
  const sun = new DirectionalLight(0xffe1be, 2.25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.003;
  sun.shadow.bias = -0.00018;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.5, far: 40 });
  sun.shadow.camera.updateProjectionMatrix();
  const rim = new DirectionalLight(0xfff0ed, 1.15);
  rim.position.set(-3, 1, -3);
  scene.add(sun, sun.target, rim, new HemisphereLight(0xe2efff, 0xf7d7bd, 1.58));
  const surface = new ShadowMaterial({ color: 0x3d2334, opacity: 0.48, side: DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3, depthWrite: false });
  level.traverse(node => {
    if (node.name.startsWith('letter_') || node.name === 'yuzu_golden') node.visible = false;
    if (node instanceof Mesh && /^col_(floor|ramp_|yuzu_)/.test(node.name)) {
      node.material = surface;
      node.visible = node.receiveShadow = true;
    }
  });
  const path = new Vector3(), at = new Vector3(), offset = new Vector3(-5, 9, 6);
  let actor: Awaited<ReturnType<typeof loadSkater>> | undefined;
  let set = level;
  async function take(index: number) {
    if (actor) {
      scene.remove(actor.model, set);
      actor.dispose();
      actor.model.traverse(node => {
        if (!(node instanceof Mesh)) return;
        node.geometry.dispose();
        node.material.dispose();
      });
    }
    const shot = film.shots[index]!;
    actor = await loadSkater(new URLSearchParams({ seed: film.seed }));
    set = level.clone();
    const update = wildlife(set, actor.model, index === 0);
    actor.model.traverse(node => {
      if (node instanceof Mesh) node.castShadow = node.receiveShadow = true;
    });
    scene.add(actor.model, set);
    const { tick, ride, run, frames } = replayShot(world, shot);
    const { state } = ride;
    const from = new Vector3().fromArray(shot.from);
    const to = new Vector3().fromArray(shot.to);
    const focus = new Vector3().fromArray(shot.focus);
    camera.fov = shot.fov;
    camera.updateProjectionMatrix();
    let tickIndex = 0;
    function step() {
      const input = tick();
      actor!.step(state, input.held, run.active);
      update(++tickIndex, state.rail, false);
    }
    for (let t = 0; t < shot.pre; ++t) step();
    return { frames, name: shot.name, render(i: number, expose: boolean) {
      step();
      if (!shot.slow) step();
      if (!expose) return;
      const p = actor!.model.position;
      const t = i / (frames - 1);
      camera.position.copy(p).add(path.lerpVectors(from, to, t));
      camera.lookAt(at.copy(p).add(focus));
      sun.target.position.copy(p);
      sun.position.copy(p).add(offset);
      gl.render(scene, camera);
      if (shot.title) {
        const fade = Math.min(1, t * 3);
        overlay.drawImage(gl.domElement, 0, 0);
        overlay.fillStyle = 'rgba(19,14,17,' + (fade * 0.64) + ')';
        overlay.fillRect(0, 0, width, plate.height);
        if (t > .16) {
          const f = Math.min(1, (t - .16) * 8);
          const w = width * .55 * (1 + (1-f)**3 * .55 + Math.sin(f * Math.PI * 1.6) * .07 * (1-f));
          const h = w * mark.height / mark.width;
          overlay.globalAlpha = Math.min(1, f * 4);
          overlay.drawImage(mark, (width-w)/2, (plate.height-h)/2, w, h);
          overlay.globalAlpha = 1;
        }
        return plate.toDataURL('image/jpeg', .96).split(',')[1];
      }
      return gl.domElement.toDataURL('image/jpeg', 0.96).split(',')[1];
    } };
  }
  return { take, count: film.shots.length };
}
