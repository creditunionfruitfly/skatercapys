import { Vector3, type PerspectiveCamera } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function freeCamera(camera: PerspectiveCamera, canvas: HTMLCanvasElement) {
  let orbit: OrbitControls | undefined;
  const last = new Vector3(), delta = new Vector3();

  function enable(value: boolean, position: Vector3) {
    orbit?.dispose();
    orbit = undefined;
    if (!value) return;
    orbit = new OrbitControls(camera, canvas);
    orbit.target.copy(position).y += 0.6;
    orbit.maxPolarAngle = Math.PI / 2;
    orbit.minDistance = 1;
    orbit.maxDistance = 30;
    last.copy(position);
    orbit.update();
  }

  function step() {
    if (!orbit || !document.hasFocus()) return;
    let pad: Gamepad | null | undefined;
    try {
      pad = Array.from(navigator.getGamepads?.() ?? []).find(p => p?.mapping === 'standard');
    } catch {
      // A permissions policy can deny gamepad access while pointer orbit still works.
      return;
    }
    if (!pad) return;
    const [, , x = 0, y = 0] = pad.axes;
    if (Math.abs(x) > .18) orbit.rotateLeft(x * .05);
    if (Math.abs(y) > .18) orbit.rotateUp(y * .05);
  }

  function render(position: Vector3, paused: boolean) {
    if (!orbit) return false;
    orbit.enabled = !paused;
    delta.subVectors(position, last);
    camera.position.add(delta);
    orbit.target.add(delta);
    last.copy(position);
    orbit.update();
    return true;
  }
  return { get active() { return !!orbit; }, enable, step, render, dispose() { orbit?.dispose(); } };
}
