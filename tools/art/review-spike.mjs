/* global document */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import catalog from '../../data/tricks.json' with { type: 'json' };

// Render actual motion.glb pairs at one-third duration on the two production skins.
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1240, height: 2130 } });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.host !== 'review.local') return route.abort();
    if (url.pathname === '/') {
      return route.fulfill({ contentType: 'text/html', body: `<body style="margin:0;background:#f4e7d0">
        <script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js"}}</script>` });
    }
    const file = resolve('.' + url.pathname);
    if (!file.startsWith(resolve('node_modules/three')+'/') && !file.startsWith(resolve('public/assets/art/characters')+'/')) {
      return route.abort();
    }
    return route.fulfill({ body: readFileSync(file), contentType: file.endsWith('.js') ? 'application/javascript' : 'model/gltf-binary' });
  });
  for (const lod of [0, 1]) {
    await page.goto('http://review.local/');
    await page.evaluate(async ({ lod, tricks }) => {
      const three = await import('three');
      const { GLTFLoader } = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js');
      const { MeshoptDecoder } = await import('/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js');
      const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
      const load = name => loader.loadAsync('/public/assets/art/characters/'+name+'.glb');
      const [{ scene }, { animations }] = await Promise.all([load('spike_lod'+lod), load('motion')]);
      const mixer = new three.AnimationMixer(scene);
      const camera = new three.OrthographicCamera(-.67, .67, .56, -.56, .01, 10);
      camera.position.set(3, 1.6, 5);
      camera.lookAt(0, .5, 0);
      camera.updateMatrixWorld();
      const bounds = new three.Box3(), point = new three.Vector3();
      function framePose() {
        scene.updateMatrixWorld();
        bounds.makeEmpty();
        scene.traverse(mesh => {
          if (!mesh.isSkinnedMesh) return;
          for (let i = 0; i < mesh.geometry.attributes.position.count; ++i) {
            mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
            bounds.expandByPoint(point);
          }
        });
        const extent = bounds.getSize(point);
        const h = Math.max(extent.x*204/246, extent.y, .96)*.55;
        const w = h*246/204;
        const c = bounds.getCenter(point);
        camera.left = c.x-w;
        camera.right = c.x+w;
        camera.bottom = c.y-h;
        camera.top = c.y+h;
        camera.updateProjectionMatrix();
      }
      const key = new three.DirectionalLight('#fffaee', 2.9);
      key.position.set(3, 5, 2);
      scene.add(new three.HemisphereLight('#f4faff', '#d5af90', 2), key);
      const renderer = new three.WebGLRenderer({ antialias: true });
      renderer.setSize(1240, 2130);
      renderer.setClearColor('#f4e7d0');
      document.body.append(renderer.domElement);
      function caption(text, x, y, size, color) {
        const label = document.createElement('span');
        label.style.cssText = `position:absolute;left:${x}px;top:${y}px;font:800 ${size}px monospace;color:${color}`;
        label.innerText = text;
        document.body.append(label);
      }
      caption('SK8R CAPYS   /   45 TRICKS      •      LOD '+lod, 20, 12, 24, '#342623');
      renderer.setScissorTest(true);
      for (const [i, trick] of tricks.entries()) {
        const x = (i % 5)*248;
        const y = Math.floor(i / 5)*230 + 48;
        const clip = animations.find(c => c.name === trick.spikeClip);
        mixer.clipAction(clip).play();
        mixer.clipAction(animations.find(c => c.name === trick.boardClip)).play();
        mixer.setTime(clip.duration*.34);
        renderer.setViewport(x, 2130-y-204, 246, 204);
        renderer.setScissor(x, 2130-y-204, 246, 204);
        renderer.setClearColor(i%2 ? '#efe2cb' : '#ecdcc3');
        framePose();
        renderer.render(scene, camera);
        caption(String(i+1).padStart(2, '0'), x+9, y+206, 14, '#ad4136');
        caption(trick.id, x+36, y+206, 14, '#342623');
        mixer.stopAllAction();
      }
    }, { lod, tricks: catalog.tricks });
    await page.screenshot({ path: 'test-results/inspection-lod'+lod+'.png' });
  }
} finally {
  await browser.close();
}
