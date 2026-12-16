import {
  CircleGeometry, Color, DirectionalLight, Fog, HemisphereLight, InstancedMesh, Mesh, MeshBasicMaterial,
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
import { frameBudget, selectTier, type Request, type Quality } from './quality.ts';
import { createFireflies } from './fireflies.ts';
import { fireflyArt } from './firefly-art.ts';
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
  const request = () => (document.body.dataset.quality ?? 'low') as Request;
  const preferred = () => selectTier(request(),document.body.dataset.benchmark as Quality | undefined,
    !!document.body.dataset.touch);
  const model = new URLSearchParams(params);
  if (!model.has('lod') && preferred() === 'low') model.set('lod','1');
  const [level, actor] = await Promise.all([
    loader.loadAsync(assetUrl(`art/stages/${stage}/park.glb`)), loadSkater(model),
  ]);
  const park = level.scene;
  const skater = actor.model;
  const requestedFlags = params.get('flags')?.split(',') ?? [];
  const loops = (stage==='sugarloaf' || stage==='amazon') &&
    (requestedFlags.includes('loops') || flags.flags.some(f=>f.id==='loops' && f.enabled));
  const world = collisionWorld(park,loops);
  // A route guide may point Free Skate at a named, authored recovery marker.
  // Career, heats, lessons and score runs always keep the normal approach.
  function chooseStart(name: string | null) {
    if (!name || hooks.play?.mode !== 'free') return;
    const entry = world.spawns.find(s => s.name === 'spawn_'+name);
    if (entry) {
      world.spawn.copy(entry.position);
      world.yaw = Number(entry.userData.yaw);
      canvas.dataset.start = name;
    }
  }
  const bonusGame = wetland && hooks.play?.mode==='free' && !!hooks.onFireflies;
  chooseStart(bonusGame ? 'halfpipe' : params.get('spawn'));
  const enabled = flags.flags.some(f => f.id === 'tricks' && f.enabled) ||
    requestedFlags.some(id => ['tricks','classic','combos','hud','gaps','specials'].includes(id));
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
    const jam = bonusGame ? createFireflies() : undefined;
    const hud = enabled ? runHud(session.run, options, session.gaps, portuguese, hooks.onPause, hooks.play ? session.progress : undefined,jam) : undefined;
    return { ...session, hud, jam, assisted:false, chase: chaseCamera(world, session.state, chaseViews[view]) };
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
  stageArt(scene,skater,camera,park,sun,fill,stage,hooks.play?.deck);
  const lights = bonusGame ? fireflyArt(scene,world) : undefined;
  if (session.jam) lights?.(session.jam,reducedMotion());
  const coach = hooks.play?.mode==='school' ? createCoach(park) : undefined;
  const composer = new EffectComposer(renderer);
  const fxaa = new ShaderPass(FXAAShader);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new OutputPass());
  composer.addPass(fxaa);
  let requested = request();
  let budget = frameBudget(preferred(),requested==='auto');
  let previousFrame = 0;
  function resize() {
    const { scale } = budget;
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
    const low = budget.tier === 'low';
    canvas.dataset.tier = budget.tier;
    fxaa.enabled = low;
    sun.castShadow = renderer.shadowMap.enabled = !low;
    renderer.shadowMap.autoUpdate = !low;
    renderer.shadowMap.needsUpdate = !low;
    for (const target of [composer.renderTarget1, composer.renderTarget2]) {
      target.dispose();
      target.samples = fxaa.enabled ? 0 : 4;
    }
    previousFrame = 0;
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
    pause() { if (!options.paused) session.hud?.pause(); },
    resume() { session.hud?.resume(); },
    showControls() { session.hud?.showControls(); },
    freeCamera(value) { free.enable(value, current); },
    restart(marker) {
      if (marker) chooseStart(marker);
      session.hud?.dispose();
      session = start();
      if (session.jam) lights?.(session.jam,reducedMotion());
      pickups?.update(0,session.progress.pickups,true);
      splash = 0;
      actor.restart();
      canvas.dataset.clip = actor.step(session.state, 0);
      canvas.dataset.motion = 'idle';
      delete canvas.dataset.loop;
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
      const {jam} = session;
      if (jam && (jam.elapsed || frame.held || frame.pressed)) {
        session.assisted ||= options.assisted;
        const count = jam.count;
        jam.step(state);
        events.lit = jam.count > count && !jam.done;
        lights?.(jam,reducedMotion());
      }
      splash = events.splash ? 12 : Math.max(0, splash - 1);
      const award = bonus && events.taxi === 'complete' ? (portuguese ? bonus.ptBR : bonus.name)+' +'+bonus.points : '';
      pickups?.update(events.tick,session.progress.pickups,reducedMotion());
      const secret = events.gag && hooks.play?.mode!=='career' ?
        (portuguese ? pt : en).secrets[venue.number-1] : '';
      hud?.draw(state, award || secret, events.crossing);
      hooks.onTick?.(state, run, frame, state.surface, events);
      if (jam?.done) {
        options.paused = true;
        hooks.onFireflies?.(jam,session.assisted);
      } else if (session.progress.done && session.progress.result && hooks.onResult) {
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
      if (loops && canvas.dataset.loop!==state.loop?.name) {
        if (state.loop) canvas.dataset.loop=state.loop.name;
        else delete canvas.dataset.loop;
      }
      chase.step(state.respawned,reduced);
      free.step();
      canvas.dataset.motion = state.grounded ? state.speed > 0 ? 'rolling' : 'idle' : 'air';
    },
    render(alpha) {
      if (requested !== request()) {
        requested = request();
        budget = frameBudget(preferred(),requested==='auto');
        configure();
      }
      const { state, chase } = session;
      const p = skater.position.lerpVectors(previous, current, alpha);
      skater.quaternion.slerpQuaternions(prior, rotation, alpha);
      shadow.position.copy(p);
      // Keep the contact patch on the landing deck, including stacked roofs.
      const floor = state.grounded ? p.y : world.surfaceHeight(p);
      shadow.position.y = floor + 0.016;
      shadow.rotation.copy(skater.rotation);
      shadow.visible = !state.loop && floor <= p.y+.05 && (!wetland || (state.rail !== 'rail_caiman' && p.y >= -.01));
      if (!free.render(p, options.paused)) {
        chase.render(camera, alpha);
        session.interactions?.present(camera,reducedMotion());
        if (splash && !reducedMotion()) camera.position.y += Math.sin((splash-alpha)*1.7) * splash * .004;
      }
      // Resizing clears the WebGL drawing buffer. Change the resolution
      // before drawing so the budget transition never presents an empty frame.
      const now = performance.now();
      if (document.hidden || options.paused) {
        previousFrame = 0;
        budget.reset();
      } else {
        if (previousFrame && budget.observe(now-previousFrame)) {
          if (canvas.dataset.tier === budget.tier) resize();
          else configure();
        }
        previousFrame = now;
      }
      composer.render(0);
      if (!document.body.dataset.ready) document.body.dataset.ready = 'true';
    },
  }, enabled ? options : undefined);
  return () => {
    delete canvas.dataset.tier;
    delete canvas.dataset.start;
    delete canvas.dataset.camera;
    delete canvas.dataset.motion;
    delete canvas.dataset.loop;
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
      if (node instanceof InstancedMesh) node.dispose();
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
