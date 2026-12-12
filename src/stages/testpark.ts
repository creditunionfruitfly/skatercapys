import {
  CircleGeometry, Color, DirectionalLight, Fog, HemisphereLight, Mesh, MeshBasicMaterial,
  PerspectiveCamera, Scene, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import flags from '../../data/flags.json' with { type: 'json' };
import stages from '../../data/stages.json' with { type: 'json' };
import { readGaps } from './gaps.ts';
import { button, settings } from '../input/layouts.ts';
import { createRun } from '../tricks/run.ts';
import { runHud } from '../ui/run-hud.ts';
import { assetUrl } from '../core/assets.ts';
import { runPark } from '../input/controls.ts';
import { createRide } from '../physics/ride.ts';
import { chaseCamera } from './chase.ts';
import { collisionWorld } from '../physics/world.ts';

export async function mountPark(canvas: HTMLCanvasElement, params: URLSearchParams) {
  const loader = new GLTFLoader();
  const [level, capsule] = await Promise.all(['art/stages/testpark/park.glb', 'art/characters/capsule.glb']
    .map(path => loader.loadAsync(assetUrl(path))));
  const park = level!.scene;
  const skater = capsule!.scene;
  const low = skater.getObjectByName('Quadruped')!;
  const high = skater.getObjectByName('Biped')!;
  const board = skater.getObjectByName('Board')!;
  const rest = board.position.clone(), orientation = board.quaternion.clone();
  const world = collisionWorld(park);
  const requested = params.get('flags')?.split(',') ?? [];
  const enabled = flags.flags.some(f => f.id === 'tricks' && f.enabled) ||
    requested.some(id => ['tricks','classic','combos','hud','gaps','specials'].includes(id));
  const options = settings(params);
  const gaps = readGaps(park, stages.stages[0]!.gaps!);
  const run = createRun({ gaps, tapTicks:options.tapTicks });
  const hud = enabled ? runHud(run, options, gaps, params.get('lang') === 'pt-BR') : undefined;
  const ride = createRide(world, enabled && options.assisted);
  const { state } = ride;
  const renderer = new WebGLRenderer({ canvas, powerPreference: 'low-power' });
  const camera = new PerspectiveCamera(75, 1, 0.05, 110);
  const scene = new Scene();
  scene.background = new Color(0xa7d1dd);
  scene.fog = new Fog(scene.background, 26, 85);
  const sun = new DirectionalLight(0xfff2d8, 2.1);
  sun.position.set(-5, 7, 4);
  const shadow = new Mesh(new CircleGeometry(1, 20), new MeshBasicMaterial({
    color: 0x292538, transparent: true, opacity: 0.36, depthWrite: false,
  }));
  shadow.geometry.scale(0.56, 0.25, 1).rotateX(-Math.PI / 2);
  scene.add(park, skater, sun, shadow, new HemisphereLight(0xfff8ed, 0xccc7ca, 1.9));
  const composer = new EffectComposer(renderer);
  const fxaa = new ShaderPass(FXAAShader);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new OutputPass());
  composer.addPass(fxaa);
  let scale = 0.85, sample = 0, frames = 0;
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(scale);
    composer.setPixelRatio(scale);
    composer.setSize(w, h);
    fxaa.uniforms.resolution!.value.set(1 / (w * scale), 1 / (h * scale));
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener('resize', resize);

  const previous = state.position.clone();
  let angle = state.yaw;
  const chase = chaseCamera(world, state);
  const stop = runPark(params, {
    step(frame, _tick, streams) {
      if (enabled) {
        if (frame.pressed & button.pause) return hud?.pause();
        if (state.grounded && options.classic) frame.pressed &= ~button.spinRight;
        state.assisted = options.assisted;
        run.tapThreshold = options.tapTicks;
      }
      previous.copy(state.position);
      angle = state.yaw;
      ride.step(frame, streams.simulation);
      if (enabled) {
        run.step(frame, state);
        state.boosted = run.score.boosted;
        hud?.draw(state);
      }
      chase.step();
      canvas.dataset.motion = state.grounded ? state.speed > 0 ? 'rolling' : 'idle' : 'air';
    },
    render(alpha) {
      const yaw = angle + (state.yaw - angle) * alpha;
      const p = skater.position.lerpVectors(previous, state.position, alpha);
      skater.rotation.set(0, -yaw - (state.grounded ? 0 : state.spin * Math.PI / 180)
        - (state.backwards ? Math.PI : 0), state.backwards ? -state.pitch : state.pitch, 'YXZ');
      skater.scale.y = 1 - state.charge * 0.16;
      if (state.mode === 'manual') skater.rotation.z += state.noseManual ? -0.16 : 0.16;
      if (state.mode === 'grind') skater.rotation.x += state.balance * 0.3;
      if (state.mode === 'wallride') skater.rotation.x += state.wallSide * 1.2;
      low.visible = !state.upright;
      high.visible = state.upright;
      if (state.mode === 'bail') {
        if (board.parent !== scene) scene.add(board);
        board.position.copy(state.boardPosition);
        board.rotation.set(state.boardAngle, -yaw, 0);
      } else if (board.parent === scene) {
        skater.add(board);
        board.position.copy(rest);
        board.quaternion.copy(orientation);
      }
      shadow.position.copy(p);
      shadow.position.y = (state.grounded ? p.y : 0) + 0.016;
      shadow.rotation.copy(skater.rotation);
      chase.render(camera, alpha);
      composer.render(0);
      if (!document.body.dataset.ready) document.body.dataset.ready = 'true';
      if (++frames >= 120) {
        const now = performance.now();
        const elapsed = (now - sample) / frames;
        const next = elapsed > 18 ? 0.7 : elapsed < 16.8 ? 0.85 : scale;
        if (sample && next !== scale) { scale = next; resize(); }
        sample = now;
        frames = 0;
      }
    },
  }, enabled ? options : undefined);
  return () => {
    hud?.dispose();
    stop?.();
    window.removeEventListener('resize', resize);
    scene.traverse(node => {
      if (!(node instanceof Mesh)) return;
      node.geometry.dispose();
      for (const mat of [node.material].flat()) mat.dispose();
    });
    world.bvh.geometry.dispose();
    for (const pass of composer.passes) pass.dispose();
    composer.dispose();
    renderer.dispose();
  };
}
