import {
  Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Fog, GridHelper, HemisphereLight,
  Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, Shape, WebGLRenderer,
} from 'three';

// A static 3 m transition for the boot smoke test. S00-4 loads the full park.
export function mountPlaceholderPark(canvas: HTMLCanvasElement, onFirstFrame: () => void) {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;

  const scene = new Scene();
  scene.background = new Color(0xe7d8c0);
  scene.fog = new Fog(scene.background, 15, 21);
  const camera = new PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(-8, 5.5, 8);
  camera.lookAt(0, 1.2, 0);
  const sun = new DirectionalLight(0xfff4e4, 2.4);
  sun.position.set(-6, 9, -4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.015;
  scene.add(sun, new HemisphereLight(0xffffff, 0xaba8a5, 1.6));

  const floor = new Mesh(new PlaneGeometry(100, 100), new MeshStandardMaterial({ color: 0xaba8a5 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const grid = new GridHelper(28, 28, 0x4d463f, 0x4d463f);
  grid.position.y = 0.015;
  grid.material.transparent = true;
  grid.material.opacity = 0.18;
  scene.add(floor, grid);

  // Draw the cross section from the toe to the lip, then extrude across the deck.
  const profile = new Shape();
  profile.absarc(0, 3, 3, -Math.PI / 2, 0, false);
  profile.lineTo(4, 3);
  profile.lineTo(4, 0);
  profile.closePath();
  const ramp = new Mesh(
    new ExtrudeGeometry(profile, { depth: 6, bevelEnabled: false, curveSegments: 16 }),
    new MeshStandardMaterial({ color: 0x918f8d, flatShading: true }),
  );
  ramp.position.set(-2, 0, -3);
  ramp.castShadow = true;
  const coping = new Mesh(
    new CylinderGeometry(0.055, 0.055, 6.04, 16),
    new MeshStandardMaterial({ color: 0xbe564c }),
  );
  coping.rotation.x = Math.PI / 2;
  coping.position.set(1, 3, 0);
  scene.add(ramp, coping);

  const resize = (): void => {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    // Widen the vertical field on narrow screens to keep the entire ramp in view.
    camera.zoom = Math.min(1, camera.aspect / 1.2);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(onFirstFrame);

  return {
    dispose() {
      window.removeEventListener('resize', resize);
      for (const object of [floor, grid, ramp, coping]) {
        object.geometry.dispose();
        object.material.dispose();
      }
      sun.dispose();
      renderer.dispose();
    },
  };
}
