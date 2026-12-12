import { Box3, DoubleSide, Line3, Mesh, Ray, Vector3, type Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';
import rig from '../../art/characters/rig/skeleton.json' with { type: 'json' };

export interface Ramp { x: number; z: number; width: number; height: number; dir: number }

/** Build in world coordinates, independently of the visible geometry and its materials. */
export function collisionWorld(scene: Object3D) {
  const colliders: Mesh[] = [];
  scene.updateMatrixWorld();
  scene.traverse(node => {
    if (node instanceof Mesh && node.name.startsWith('col_')) {
      node.visible = false;
      colliders.push(node);
    }
  });
  const chunks = colliders.map(mesh => {
    const part = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    for (const name of Object.keys(part.attributes)) if (name !== 'position') part.deleteAttribute(name);
    return part.applyMatrix4(mesh.matrixWorld);
  });
  const geometry = mergeGeometries(chunks);
  const bvh = new MeshBVH(geometry);
  const ray = new Ray(new Vector3(), new Vector3(0, -1, 0));
  const bounds = new Box3();
  const segment = new Line3();
  const axis = new Vector3(), surface = new Vector3();
  const delta = new Vector3(), shift = new Vector3(), normal = new Vector3();
  const up = new Vector3(0, 1, 0);

  /** At most half a radius per sweep sample, even against a zero-thickness wall. */
  function sweep(position: Vector3, velocity: Vector3, dt: number, yaw: number, upright: boolean) {
    const { radius, start, end } = upright ? rig.capsules.Biped : rig.capsules.Quadruped;
    const samples = Math.max(1, Math.ceil(velocity.length() * dt * 2 / radius));
    let impact = 0;
    for (let i = 0; i < samples; i++) {
      position.addScaledVector(velocity, dt / samples);
      segment.start.fromArray(start).applyAxisAngle(up, -yaw).add(position);
      segment.end.fromArray(end).applyAxisAngle(up, -yaw).add(position);
      bounds.makeEmpty().expandByPoint(segment.start).expandByPoint(segment.end).expandByScalar(radius);
      shift.setScalar(0);
      bvh.shapecast({
        intersectsBounds: box => box.intersectsBox(bounds),
        intersectsTriangle(triangle) {
          const distance = triangle.closestPointToSegment(segment, surface, axis);
          if (distance >= radius || distance === 0) return;
          delta.subVectors(axis, surface).divideScalar(distance);
          // Truck rays handle rolling surfaces without raising the capsule off the board.
          if (delta.y > 0.72) return;
          shift.addScaledVector(delta, radius - distance);
          segment.start.addScaledVector(delta, radius - distance);
          segment.end.addScaledVector(delta, radius - distance);
          const speed = Math.max(0, -delta.dot(velocity));
          velocity.addScaledVector(delta, speed);
          impact = Math.max(impact, speed);
        },
      });
      position.add(shift);
    }
    return impact;
  }

  function ground(position: Vector3, yaw: number) {
    let height = 0, count = 0;
    normal.setScalar(0);
    for (const probe of rig.board.probes) {
      ray.origin.fromArray(probe).applyAxisAngle(up, -yaw).add(position).y += 0.32;
      const hit = bvh.raycastFirst(ray, DoubleSide, 0, 0.72);
      if (!hit?.face || hit.face.normal.y < 0.01) continue;
      height += hit.point.y;
      normal.add(hit.face.normal);
      count++;
    }
    return { height: count ? height / count : -Infinity, normal: normal.normalize() };
  }

  const ramps = colliders.filter(mesh => mesh.name.startsWith('col_ramp_')).map(mesh => mesh.userData as Ramp);
  const area = new Box3().setFromObject(scene.getObjectByName('col_floor')!);
  const spawns: Object3D[] = [];
  scene.traverse(node => { if (node.name.startsWith('spawn_')) spawns.push(node); });
  const spawn = scene.getObjectByName('spawn_start');
  if (!spawn) throw new Error('Missing spawn_start');
  return { scene, area, spawns, ramps, spawn: spawn.getWorldPosition(new Vector3()), yaw: Number(spawn.userData.yaw), bvh, sweep, ground };
}

export type World = ReturnType<typeof collisionWorld>;
