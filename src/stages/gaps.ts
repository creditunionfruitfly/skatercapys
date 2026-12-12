import { Vector3, type Object3D } from 'three';
import type { Gap, Volume } from '../tricks/gaps.ts';

export function readGaps(scene: Object3D, definitions: Omit<Gap,'start'|'end'>[]): Gap[] {
  function read(name: string): Volume {
    const node = scene.getObjectByName(name);
    if (!node) throw new Error('Missing gap volume ' + name);
    const center = node.getWorldPosition(new Vector3());
    const half = new Vector3().fromArray(node.userData.size).multiplyScalar(.5);
    return { center, half };
  }
  return definitions.map(gap => ({
    ...gap,
    start: read(`gap_${gap.id}_start`),
    end: read(`gap_${gap.id}_end`),
  }));
}
