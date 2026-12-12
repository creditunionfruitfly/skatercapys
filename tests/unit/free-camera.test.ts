import { PerspectiveCamera, Vector3 } from 'three';
import { expect, it, vi } from 'vitest';
import { freeCamera } from '../../src/stages/free-camera.ts';

it('keeps the camera tracking when the browser denies gamepad access', () => {
  const root = new EventTarget();
  const canvas = Object.assign(new EventTarget(), { getRootNode: () => root, ownerDocument: root, style: {} });
  const camera = new PerspectiveCamera(75);
  camera.position.set(-4,2,0);
  const orbit = freeCamera(camera, canvas as unknown as HTMLCanvasElement);
  const getGamepads = vi.fn(() => { throw new DOMException('Access denied', 'SecurityError'); });
  vi.stubGlobal('navigator', { getGamepads });
  vi.stubGlobal('document', { hasFocus: () => true });
  try {
    orbit.enable(true, new Vector3());
    expect(() => orbit.step()).not.toThrow();
    expect(getGamepads).toHaveBeenCalledOnce();
    expect(orbit.render(new Vector3(5,0,0), false)).toBe(true);
    expect(camera.position.x).toBeCloseTo(1);
    orbit.enable(false, new Vector3());
    expect(orbit.render(new Vector3(), false)).toBe(false);
  } finally {
    orbit.dispose();
    vi.unstubAllGlobals();
  }
});
