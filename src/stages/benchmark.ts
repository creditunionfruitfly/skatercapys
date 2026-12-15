import { DirectionalLight, HemisphereLight, Mesh, PerspectiveCamera, Scene, Texture, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { assetUrl } from '../core/assets.ts';
import { fromSample, type Quality } from './quality.ts';

// An idle title-screen sample. Never compete with the movie, delay a launch
// or run a second animation loop while the skater is on screen.
export async function samplePark(active:()=>boolean):Promise<Quality | undefined> {
  if (!active()) return;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2',{antialias:true,powerPreference:'low-power'});
  if (!context) return 'low';
  let renderer: WebGLRenderer | undefined;
  const scene = new Scene();
  try {
    const samples = context.getParameter(context.MAX_SAMPLES) as number;
    if (samples < 4 || context.getParameter(context.MAX_TEXTURE_SIZE)<2048) return 'low';
    const level = await new GLTFLoader().loadAsync(assetUrl('art/stages/testpark/park.glb'));
    scene.add(level.scene,new HemisphereLight(0xffffff,0xddddff,2),new DirectionalLight(0xffffff,2));
    if (!active()) return;
    renderer = new WebGLRenderer({canvas,context,antialias:true});
    renderer.setSize(innerWidth,innerHeight,false);
    const camera=new PerspectiveCamera(65,innerWidth/innerHeight,.1,150);
    const frame=()=>new Promise<number>(resolve=>requestAnimationFrame(resolve));
    let start=0, now=0, count=0;
    for (let i=0; i<8 || now-start<2000; i++) {
      now=await frame();
      if (!active() || context.isContextLost()) return;
      camera.position.set(16*Math.sin(i*.02),10,16*Math.cos(i*.02));
      camera.lookAt(0,0,0);
      renderer.render(scene,camera);
      if (i===7) start=now;
      else if (i>7) count++;
    }
    return fromSample((now-start)/count,samples);
  } finally {
    scene.traverse(o=>{
      if (!(o instanceof Mesh)) return;
      o.geometry.dispose();
      for (const m of [o.material].flat()) {
        for (const t of Object.values(m)) if (t instanceof Texture) t.dispose();
        m.dispose();
      }
    });
    renderer?.dispose();
    context.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
