import {
  CircleGeometry, Color, DirectionalLight, Fog, HemisphereLight, Mesh, MeshBasicMaterial,
  PerspectiveCamera, Scene, Texture, WebGLRenderer, type Object3D,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import en from '../../data/strings/en.json' with { type:'json' };
import pt from '../../data/strings/pt-BR.json' with { type:'json' };
import stages from '../../data/stages.json' with { type:'json' };
import flags from '../../data/flags.json' with { type: 'json' };
import { button, settings } from '../input/layouts.ts';
import { prefs } from '../save/preferences.ts';
import { runHud } from '../ui/run-hud.ts';
import { assetUrl } from '../core/assets.ts';
import { runPark } from '../input/controls.ts';
import { loadSkater } from '../skater/player.ts';
import { chaseCamera, chaseViews } from './chase.ts';
import { stageArt } from './stage-art.ts';
import { createCoach } from './coach.ts';
import { collectibles } from './collectibles.ts';
import { freeCamera } from './free-camera.ts';
import { createSession, type Stage, type StageHooks } from './session.ts';
import { collisionWorld } from '../physics/world.ts';

export function mountPark(canvas: HTMLCanvasElement, params: URLSearchParams, hooks: StageHooks = {}) {
  return mountStage('testpark', canvas, params, hooks);
}

type Wildlife = (park: Object3D, skater: Object3D) => (tick: number, rail: string, reduced: boolean) => void;

export async function mountStage(stage: Stage, canvas: HTMLCanvasElement, params: URLSearchParams,
  hooks: StageHooks, wildlife?: Wildlife) {
  const wetland = stage === 'pantanal';
  const venue = stages.stages.find(s=>s.id===stage)!;
  const loader = new GLTFLoader();
  const [level, actor] = await Promise.all([
    loader.loadAsync(assetUrl(`art/stages/${stage}/park.glb`)), loadSkater(params),
  ]);
  const park = level.scene;
  const skater = actor.model;
  const world = collisionWorld(park);
  const requested = params.get('flags')?.split(',') ?? [];
  const enabled = flags.flags.some(f => f.id === 'tricks' && f.enabled) ||
    requested.some(id => ['tricks','classic','combos','hud','gaps','specials'].includes(id));
  const options = settings(params, hooks.play || wetland ? prefs.bindings : undefined);
  const portuguese = params.get('lang') === 'pt-BR';
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = () => document.body.dataset.motion === 'reduce' || prefersReduced.matches;
  actor.reducedMotion = reducedMotion();
  const update = wildlife?.(park, skater);
  park.traverse(node => {
    if (node.name.startsWith('letter_') || node.name === 'yuzu_golden') node.visible = false;
  });
  const pickups = hooks.play?.mode === 'career' ? collectibles(park) : undefined;
  let view = 0;
  canvas.dataset.camera = chaseViews[view]!.name;
  function start() {
    const session = createSession(world, stage, options, params.get('seed') ?? stage, enabled, 0, hooks.play);
    const hud = enabled ? runHud(session.run, options, session.gaps, portuguese, hooks.onPause, hooks.play ? session.progress : undefined) : undefined;
    return { ...session, hud, chase: chaseCamera(world, session.state, chaseViews[view]) };
  }
  let session = start();
  const renderer = new WebGLRenderer({ canvas, powerPreference: 'low-power' });
  const camera = new PerspectiveCamera(75, 1, 0.05, wetland ? 170 : 110);
  const free = freeCamera(camera, canvas);
  const scene = new Scene();
  scene.background = new Color(wetland ? 0xffe9bf : 0xa7d1dd);
  scene.fog = new Fog(scene.background, wetland ? 32 : 26, wetland ? 90 : 85);
  const sun = new DirectionalLight(0xfff2d8, 2.1);
  sun.position.set(-5, 7, 4);
  const shadow = new Mesh(new CircleGeometry(1, 20), new MeshBasicMaterial({
    color: 0x292538, transparent: true, opacity: 0.36, depthWrite: false,
  }));
  shadow.geometry.scale(0.56, 0.25, 1).rotateX(-Math.PI / 2);
  const fill = new HemisphereLight(0xfff8ed,0xccc7ca,1.9);
  scene.add(park,skater,sun,shadow,fill);
  stageArt(scene,skater,camera,renderer,park,sun,fill,stage,hooks.play?.deck);
  const coach = hooks.play?.mode==='school' ? createCoach(park) : undefined;
  const composer = new EffectComposer(renderer);
  const fxaa = new ShaderPass(FXAAShader);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new OutputPass());
  composer.addPass(fxaa);
  const tier = () => document.body.dataset.quality ?? 'low';
  let scale = 0.85, sample = 0, frames = 0, quality = '';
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
  function configure() {
    quality = tier();
    scale = quality === 'low' ? 0.85 : 1;
    fxaa.enabled = quality === 'low';
    for (const target of [composer.renderTarget1, composer.renderTarget2]) {
      target.dispose();
      target.samples = fxaa.enabled ? 0 : 4;
    }
    frames = sample = 0;
    resize();
  }
  configure();
  window.addEventListener('resize', resize);

  const previous = session.state.position.clone(), current = previous.clone();
  canvas.dataset.clip = actor.step(session.state, 0);
  update?.(0, '', reducedMotion());
  const rotation = skater.quaternion.clone(), prior = rotation.clone();
  let splash = 0;
  hooks.onReady?.({
    get progress() { return session.progress; },
    finish() { return session.progress.end(session.run); },
    resume() { session.hud?.resume(); },
    showControls() { session.hud?.showControls(); },
    freeCamera(value) { free.enable(value, current); },
    restart() {
      session.hud?.dispose();
      session = start();
      pickups?.update(0,session.progress.pickups,true);
      splash = 0;
      actor.restart();
      canvas.dataset.clip = actor.step(session.state, 0);
      canvas.dataset.motion = 'idle';
      update?.(0, '', reducedMotion());
      current.copy(session.state.position);
      previous.copy(current);
      rotation.copy(skater.quaternion);
      prior.copy(rotation);
      session.hud?.resume();
    },
  });
  const stop = runPark(params, {
    cycleCamera() {
      if (free.active) return;
      view = (view + 1) % chaseViews.length;
      const preset = chaseViews[view]!;
      session.chase.setView(preset, reducedMotion());
      canvas.dataset.camera = preset.name;
    },
    step(frame) {
      const { state, run, bonus, chase, hud } = session;
      if (enabled && frame.pressed & button.pause) return hud?.pause();
      previous.copy(current);
      prior.copy(rotation);
      const events = session.step(frame);
      splash = events.splash ? 12 : Math.max(0, splash - 1);
      const award = bonus && events.taxi === 'complete' ? (portuguese ? bonus.ptBR : bonus.name)+' +'+bonus.points : '';
      pickups?.update(events.tick,session.progress.pickups,reducedMotion());
      const secret = events.gag && hooks.play?.mode!=='career' ?
        (portuguese ? pt : en).secrets[venue.number-1] : '';
      hud?.draw(state, award || secret);
      hooks.onTick?.(state, run, frame, state.surface, events);
      if (session.progress.done && session.progress.result && hooks.onResult) {
        options.paused = true;
        hooks.onResult(session.progress.result);
      }
      const reduced = reducedMotion();
      actor.reducedMotion = reduced;
      const clip = actor.step(state, frame.held, enabled ? run.active : undefined);
      update?.(events.tick, state.rail, reduced);
      coach?.(session.progress.lesson,events.tick,reduced);
      session.interactions?.pose(skater,events.tick,reduced);
      if (canvas.dataset.clip !== clip) canvas.dataset.clip = clip;
      current.copy(skater.position);
      rotation.copy(skater.quaternion);
      // A lip return can reverse the reference frame in one tick. Avoid an extra half spin.
      if (state.grounded && rotation.angleTo(prior) > Math.PI / 2) prior.copy(rotation);
      if (state.respawned) { previous.copy(current); prior.copy(rotation); }
      chase.step(state.respawned);
      free.step();
      canvas.dataset.motion = state.grounded ? state.speed > 0 ? 'rolling' : 'idle' : 'air';
    },
    render(alpha) {
      if (quality !== tier()) configure();
      const { state, chase } = session;
      const p = skater.position.lerpVectors(previous, current, alpha);
      skater.quaternion.slerpQuaternions(prior, rotation, alpha);
      shadow.position.copy(p);
      shadow.position.y = (state.grounded ? p.y : 0) + 0.016;
      shadow.rotation.copy(skater.rotation);
      shadow.visible = !wetland || (state.rail !== 'rail_caiman' && p.y >= -.01);
      if (!free.render(p, options.paused)) {
        chase.render(camera, alpha);
        session.interactions?.present(camera,reducedMotion());
        if (splash && !reducedMotion()) camera.position.y += Math.sin((splash-alpha)*1.7) * splash * .004;
      }
      composer.render(0);
      if (!document.body.dataset.ready) document.body.dataset.ready = 'true';
      if (++frames >= 120) {
        const now = performance.now();
        const elapsed = (now - sample) / frames;
        const max = quality === 'low' ? 0.85 : 1;
        const next = quality === 'high' ? 1 : elapsed > 18 ? max - 0.15 : elapsed < 16.8 ? max : scale;
        if (sample && next !== scale) { scale = next; resize(); }
        sample = now;
        frames = 0;
      }
    },
  }, enabled ? options : undefined);
  return () => {
    delete canvas.dataset.camera;
    delete canvas.dataset.motion;
    delete canvas.dataset.clip;
    session.hud?.dispose();
    free.dispose();
    pickups?.dispose();
    coach?.dispose();
    stop?.();
    actor.dispose();
    window.removeEventListener('resize', resize);
    scene.traverse(node => {
      if (!(node instanceof Mesh)) return;
      node.geometry.dispose();
      for (const mat of [node.material].flat()) {
        for (const prop of Object.values(mat)) if (prop instanceof Texture) prop.dispose();
        mat.dispose();
      }
    });
    sun.shadow.dispose();
    world.bvh.geometry.dispose();
    for (const pass of composer.passes) pass.dispose();
    composer.dispose();
    renderer.dispose();
  };
}
