import { stageStaff } from './staff.ts';
import { capivaraoFans } from './capivarao-fans.ts';
import {
  Box3, Camera, CanvasTexture, Color, CylinderGeometry, DoubleSide, InstancedMesh, MathUtils, Mesh,
  MeshBasicMaterial, Object3D, PlaneGeometry, SRGBColorSpace, Vector3,
} from 'three';
import { displacement } from '../physics/world.ts';
import type { RideState } from '../physics/ride.ts';

/** A retry keeps the level, not its previous actor poses or scoreboard frame. */
const authored = new WeakMap<Object3D, { position:Vector3; rotation:Object3D['rotation'] }>();
function restore(node: Object3D) {
  let rest = authored.get(node);
  if (!rest) {
    rest = { position:node.position.clone(), rotation:node.rotation.clone() };
    authored.set(node,rest);
  }
  node.position.copy(rest.position);
  node.rotation.copy(rest.rotation);
  node.visible = !node.name.startsWith('reveal_');
  return { node, rest };
}

// A compact recording of the most forceful bail, projected side-on onto the
// stadium LED board. Playback runs at one third speed, independent of render fps.
function scoreboard(screen: Object3D) {
  const frames = Array.from({length:100},()=>({ body:new Vector3(), deck:new Vector3(), angle:0 }));
  const origin = new Vector3(), scratch = new Vector3();
  let best = -1, length = 0, recording = false, rendered = -1;
  function capture(s: RideState) {
    if (s.mode !== 'bail') { recording = false; return; }
    if (s.bailTicks === 0) {
      const force = Math.max(s.speed,s.impact,s.landedSpeed);
      recording = force > best;
      if (recording) {
        best = force;
        origin.copy(s.position);
        length = 0;
      }
    }
    if (!recording || length === frames.length || s.respawned) return;
    const sample = frames[length++]!;
    sample.body.copy(s.position).sub(origin);
    sample.deck.copy(s.boardPosition).sub(origin);
    sample.angle = s.boardAngle;
  }
  let led = screen.getObjectByName('slow-motion') as Mesh<PlaneGeometry,MeshBasicMaterial> | undefined;
  if (led) led.visible = false;
  function play(tick: number) {
    if (!length || tick < 0 || typeof document === 'undefined') return;
    if (!led) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 240;
      const map = new CanvasTexture(canvas);
      map.colorSpace = SRGBColorSpace;
      const [w,h] = screen.userData.size;
      led = new Mesh(new PlaneGeometry(w,h),new MeshBasicMaterial({map,side:DoubleSide}));
      led.position.z = .02;
      led.name = 'slow-motion';
      screen.add(led);
    }
    led.visible = true;
    const i = Math.floor(tick/3)%length;
    if (i === rendered) return;
    rendered = i;
    const { body,deck,angle } = frames[i]!;
    const map = led.material.map!;
    const ctx = (map.image as HTMLCanvasElement).getContext('2d')!;
    ctx.fillStyle = '#162031';
    ctx.fillRect(0,0,512,240);
    ctx.fillStyle = '#4b8e90';
    ctx.fillRect(0,181,512,59);
    ctx.fillStyle = '#fff591';
    ctx.fillRect(12,225,488*(i+1)/length,5);
    ctx.fillStyle = '#ff5050';
    ctx.beginPath(); ctx.arc(28,24,9,0,Math.PI*2); ctx.fill();
    const x = Math.min(360,80+Math.hypot(body.x,body.z)*38);
    const y = MathUtils.clamp(163-body.y*44,55,180);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.min(1.4,i*.09));
    ctx.fillStyle = '#cb3234'; ctx.fillRect(-12,-15,24,31);
    ctx.fillStyle = '#c87b35'; ctx.fillRect(-14,-37,39,24);
    ctx.fillStyle = '#212129'; ctx.fillRect(-16,-40,29,11); ctx.fillRect(9,-30,5,5);
    ctx.restore();
    scratch.copy(deck).sub(body);
    ctx.save();
    ctx.translate(x+Math.min(90,Math.hypot(scratch.x,scratch.z)*45),Math.max(12,y+17-scratch.y*45));
    ctx.rotate(angle);
    ctx.fillStyle = '#ffc62b'; ctx.fillRect(-22,-3,44,6);
    ctx.restore();
    map.needsUpdate = true;
  }
  return { capture, play, ready:()=>length > 0 };
}

function particles(scene: Object3D, stage: string) {
  let mesh = scene.getObjectByName('celebration') as InstancedMesh | undefined;
  if (mesh) mesh.visible = false;
  const dummy = new Object3D(), origin = new Vector3();
  let start = -Infinity;
  const coin = stage === 'neon-lounge';
  const steam = stage === 'onsen' || stage === 'itaipu';
  const disco = stage === 'morro';
  const palette = coin ? [0xffbd13,0xffed81] : steam ? [0xcbf2fc,0xfff9e2] :
    [0xffcf26,0xef517e,0x4bede7,0xada0ff,0xfff7d2];
  function burst(p: Vector3,tick: number) { origin.copy(p); start = tick; }
  function display(tick: number, reduced: boolean) {
    const elapsed = tick-start;
    if (reduced || elapsed > (disco ? 300 : 90)) {
      if (mesh) mesh.visible = false;
      return;
    }
    if (!mesh) {
      const geometry = new CylinderGeometry(.075,.075,.024,coin ? 8 : 4);
      const material = new MeshBasicMaterial({transparent:steam,opacity:steam ? .55 : 1});
      mesh = new InstancedMesh(geometry,material,42);
      mesh.name = 'celebration';
      mesh.frustumCulled = false;
      for (let i=0;i<mesh.count;i++) mesh.setColorAt(i,new Color(palette[i%palette.length]!));
      geometry.addEventListener('dispose',()=>mesh?.dispose());
      scene.add(mesh);
    }
    mesh.visible = true;
    mesh.position.copy(origin);
    for (let i=0;i<mesh.count;i++) {
      const t = Math.max(0,(elapsed-i%15)/60);
      const theta = i*2.4+(disco?t*4:0);
      const r = disco ? 2+i%4*.3 : t*(1+i%6*.5);
      const h = disco ? 1.1+Math.sin(t*2+i) : steam ? t*3 : t*(5+i%5*.55-5*t);
      dummy.position.set(Math.cos(theta)*r,h,Math.sin(theta)*r);
      dummy.rotation.set(i+t*6,t*8,theta);
      dummy.scale.setScalar(steam ? 1+2*t : t > 0 ? 1 : 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  return { burst,display };
}

export function performers(scene: Object3D, stage: string) {
  const staff=stage==='sao-paulo'||stage==='neon-lounge'?stageStaff(scene,stage==='neon-lounge'):undefined;
  const fans=stage==='capivarao'?capivaraoFans(scene):undefined;
  const actors: ReturnType<typeof restore>[] = [];
  scene.traverse(node=>{
    if (/^(npc_|reveal_|gag_|task_)/.test(node.name)) actors.push(restore(node));
  });
  const fx = particles(scene,stage);
  const screen = scene.getObjectByName('screen_replay');
  const replay = screen && scoreboard(screen);
  const tipped = new Map<string,number>();
  const target = new Vector3(), delta = new Vector3();
  const skaterAt = new Vector3();
  const portrait = new Vector3();
  const prop = actors.find(a=>a.node.name.startsWith('reveal_'));
  if (prop) new Box3().setFromObject(prop.node).getCenter(target);
  let tick = 0, opened = -Infinity, hitAt = -Infinity;
  function reveal(s: RideState, now: number) {
    opened = now;
    if (stage === 'copacabana') tipped.set('gag_1',now);
    for (const {node} of actors) {
      if (node.name.startsWith('reveal_')) node.visible = true;
      if (node.name === 'gag_1' && ['amazon','sao-paulo','capivarao'].includes(stage)) node.visible = false;
    }
    fx.burst(s.position,now);
  }
  function update(s: RideState, now: number) {
    tick = now;
    staff?.update(s);
    fans?.update(s,now);
    skaterAt.copy(s.position);
    if (!Number.isFinite(opened)) replay?.capture(s);
    for (const {node,rest} of actors) {
      if (!node.visible) continue;
      if (node.userData.travel) node.position.copy(rest.position).add(displacement(node,tick,delta));
      if (node.name === 'npc_toucan') {
        const turn = Math.cos(2*Math.PI*tick/node.userData.period);
        node.rotation.y = rest.rotation.y+(turn < 0 ? Math.PI : 0);
        node.rotation.x = .3*Math.max(0,1-(tick-hitAt)/20);
      }
    }
  }
  function present(camera: Camera,reduced: boolean) {
    const elapsed = tick-opened, active = Number.isFinite(opened);
    fx.display(tick,reduced);
    staff?.present(tick,reduced);
    fans?.present(tick,reduced);
    if (active) replay?.play(reduced ? 30 : elapsed);
    for (const {node,rest} of actors) {
      const tippedAt = tipped.get(node.name);
      if (tippedAt !== undefined) node.rotation.z = rest.rotation.z-1.48*(reduced ? 1 : Math.min(1,(tick-tippedAt)/24)**2);
      const wave = reduced ? 0 : Math.sin(tick/22 + rest.position.x);
      if (node.name.startsWith('npc_fish_')) {
        const t = (tick/90+Number(node.name.at(-1))/3)%1;
        node.position.y = rest.position.y + (reduced ? 0 : 8*t*(1-t));
        node.rotation.z = rest.rotation.z+(reduced ? 0 : Math.atan(1-2*t));
      } else if (node.name.startsWith('npc_kite_')) node.rotation.x = rest.rotation.x+.14*wave;
      else if (node.name.startsWith('npc_') && node.name !== 'npc_toucan') {
        node.rotation.z = rest.rotation.z + (active && elapsed<90 ? .18 : .034)*wave;
      }
      if (!active || !node.name.startsWith('reveal_')) continue;
      const t = reduced ? 1 : Math.min(1,elapsed/38);
      if (stage === 'neon-lounge') node.position.copy(rest.position).addScaledVector(delta.copy(skaterAt).sub(target),t).y += t*.29;
      if (stage === 'brasilia') node.position.y = rest.position.y-(1-t)*1.65;
    }
    if (stage === 'sugarloaf' && prop && elapsed < 160) {
      const t = reduced ? 1 : MathUtils.smoothstep(Math.min(elapsed,160-elapsed),0,30);
      delta.copy(target).sub(camera.position);
      camera.position.addScaledVector(delta,Math.max(0,1-13/delta.length())*t);
      camera.lookAt(target);
    }
    if (stage === 'onsen' && active) {
      const t = reduced ? 1 : MathUtils.smoothstep(elapsed,0,48);
      camera.position.lerp(portrait,t);
      camera.lookAt(delta.copy(skaterAt).setY(skaterAt.y+.83));
      // Reserve the right side of the portrait for the credits on landscape phones.
      camera.translateX(.72*t);
    }
  }
  function pose(skater: Object3D, now: number, reduced: boolean) {
    if (stage !== 'onsen' || !Number.isFinite(opened)) return;
    const t = reduced ? 1 : MathUtils.smoothstep(now-opened,0,42);
    const hips = skater.getObjectByName('Hips');
    // The mixer caches identical channels and can leave the last rendered
    // value untouched. Use a bounded absolute height, never incremental lift.
    if (hips) hips.position.y = .46+t*(.415+(reduced ? 0 : .045*Math.sin(now/29)));
    for (const side of ['L','R']) {
      const sign = side === 'L' ? 1 : -1;
      skater.getObjectByName('Thigh_'+side)?.rotation.set(sign*t*.98,0,1.15*t);
      skater.getObjectByName('Shin_'+side)?.rotation.set(-sign*t*1.35,0,-1.65*t);
      skater.getObjectByName('Arm_'+side)?.rotation.set(sign*t*.69,0,.3*t);
    }
    const head = skater.getObjectByName('Head');
    if (head && prop) {
      head.rotation.z = t*.12;
      prop.node.scale.setScalar(.76);
      prop.node.position.copy(scene.worldToLocal(head.localToWorld(delta.set(.246,.075,.068))));
    }
    portrait.copy(skater.localToWorld(delta.set(1.54,1.12,.76)));
  }
  return { update, reveal, present, pose, burst:fx.burst, hasReplay:()=>!!replay?.ready(),
    tip(name: string,now: number) { tipped.set(name,now); },
    bonk(now: number) { hitAt = now; } };
}
