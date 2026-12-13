import { Box3, DoubleSide, Line3, Mesh, Ray, Vector3, type Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';
import rig from '../../art/characters/rig/skeleton.json' with { type: 'json' };

export interface Ramp {
  x: number; z: number; width: number; height: number; dir: number; material: string; halfpipe: boolean;
}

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
  // The BVH reorders indices, but the vertex order is stable. Keep a surface tag per triangle.
  const surfaces: string[] = [];
  const rails: boolean[] = [];
  const chunks = colliders.map(mesh => {
    const part = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    const rail = mesh.name.startsWith('col_rail_');
    for (let i = 0; i < part.getAttribute("position").count; i += 3) {
      surfaces.push(mesh.userData.material);
      rails.push(rail);
    }
    for (const name of Object.keys(part.attributes)) if (name !== 'position') part.deleteAttribute(name);
    return part.applyMatrix4(mesh.matrixWorld);
  });
  const geometry = mergeGeometries(chunks);
  const bvh = new MeshBVH(geometry);
  const ray = new Ray(new Vector3(), new Vector3(0, -1, 0));
  const ceiling = bvh.getBoundingBox(new Box3()).max.y + 1;
  const before = new Vector3();
  const bounds = new Box3();
  const segment = new Line3();
  const standing = new Line3();
  const axis = new Vector3(), surface = new Vector3();
  const delta = new Vector3(), shift = new Vector3(), normal = new Vector3();
  const up = new Vector3(0, 1, 0);

  // The parks have a continuous floor under the wooden structures. A short
  // truck probe alone can mistake that hidden floor for a rideable surface.
  function top(position: Vector3) {
    ray.origin.set(position.x, ceiling, position.z);
    return bvh.raycastFirst(ray, DoubleSide, 0, ceiling);
  }
  function buried(position: Vector3) {
    const y = surfaceHeight(position);
    return y > 1e-5 && y - position.y > .18;
  }
  function surfaceHeight(position: Vector3) { return top(position)?.point.y ?? 0; }

  /** At most half a radius per sweep sample, even against a zero-thickness wall. */
  function sweep(position: Vector3, velocity: Vector3, dt: number, yaw: number, upright: boolean) {
    const { radius, start, end } = upright ? rig.capsules.Biped : rig.capsules.Quadruped;
    const samples = Math.max(1, Math.ceil(velocity.length() * dt * 2 / radius));
    let impact = 0;
    for (let i = 0; i < samples; i++) {
      before.copy(position);
      position.addScaledVector(velocity, dt / samples);
      segment.start.fromArray(start).applyAxisAngle(up, -yaw).add(position);
      segment.end.fromArray(end).applyAxisAngle(up, -yaw).add(position);
      bounds.makeEmpty().expandByPoint(segment.start).expandByPoint(segment.end);
      // A low skater must have space to stand after remounting. A thin high
      // rail can otherwise pass completely over the all-fours capsule.
      if (!upright) {
        standing.start.fromArray(rig.capsules.Biped.start).add(position);
        standing.end.fromArray(rig.capsules.Biped.end).add(position);
        bounds.expandByPoint(standing.end);
      }
      bounds.expandByScalar(radius);
      shift.setScalar(0);
      bvh.shapecast({
        intersectsBounds: box => box.intersectsBox(bounds),
        intersectsTriangle(triangle, index) {
          let distance = triangle.closestPointToSegment(segment, surface, axis);
          if (!upright && distance >= radius && rails[Math.floor(geometry.index!.getX(3 * index) / 3)]) {
            distance = triangle.closestPointToSegment(standing, surface, axis);
          }
          if (distance >= radius || distance === 0) return;
          delta.subVectors(axis, surface).divideScalar(distance);
          // Truck rays handle rolling surfaces without raising the capsule off the board.
          if (delta.y > 0.72) return;
          shift.addScaledVector(delta, radius - distance);
          segment.start.addScaledVector(delta, radius - distance);
          segment.end.addScaledVector(delta, radius - distance);
          if (!upright) {
            standing.start.addScaledVector(delta, radius - distance);
            standing.end.addScaledVector(delta, radius - distance);
          }
          const speed = Math.max(0, -delta.dot(velocity));
          velocity.addScaledVector(delta, speed);
          impact = Math.max(impact, speed);
        },
      });
      position.add(shift);
      const height = surfaceHeight(position);
      if (height > 1e-5 && height - position.y > .18) {
        // A seam or an opposing contact pushed the board through a solid.
        // Reject this sample before another substep can carry it farther inside.
        position.copy(before);
        impact = Math.max(impact, Math.hypot(velocity.x, velocity.z));
        velocity.setScalar(0);
        break;
      }
      // A glancing hit can redirect the capsule upward before the wheels
      // have cleared the wood. Keep the deck above the surface on that tick.
      if (height > 1e-5 && height > position.y) position.y = height;
    }
    return impact;
  }

  function ground(position: Vector3, yaw: number) {
    let height = 0, count = 0;
    let material = floor.userData.material as string;
    normal.setScalar(0);
    for (const probe of rig.board.probes) {
      ray.origin.fromArray(probe).applyAxisAngle(up, -yaw).add(position).y += 0.32;
      const hit = bvh.raycastFirst(ray, DoubleSide, 0, 0.72);
      if (!hit?.face || hit.face.normal.y < 0.01) continue;
      material = surfaces[Math.floor(hit.face.a / 3)] ?? material;
      height += hit.point.y;
      normal.add(hit.face.normal);
      count++;
    }
    height = count ? height / count : -Infinity;
    const center = top(position);
    if (center?.face && center.point.y > 1e-5 && center.point.y > height + 1e-4 &&
        center.point.y <= position.y + .18 && center.point.y >= position.y - .4) {
      height = center.point.y;
      normal.copy(center.face.normal);
      material = surfaces[Math.floor(center.face.a / 3)] ?? material;
    }
    return { height, normal: normal.normalize(), material };
  }

  const ramps = colliders.filter(mesh => mesh.name.startsWith('col_ramp_')).map(mesh => ({
    ...mesh.userData as Ramp, halfpipe: mesh.name.startsWith('col_ramp_half_'),
  }));
  const floor = scene.getObjectByName('col_floor')!;
  const area = new Box3().setFromObject(floor);
  const hazard = scene.getObjectByName('hazard_water');
  const water = hazard && new Box3().setFromCenterAndSize(hazard.getWorldPosition(new Vector3()),
    new Vector3().fromArray(hazard.userData.size));
  const spawns: Object3D[] = [];
  scene.traverse(node => { if (node.name.startsWith('spawn_')) spawns.push(node); });
  const spawn = scene.getObjectByName('spawn_start');
  if (!spawn) throw new Error('Missing spawn_start');
  return { scene, area, water, floor: floor.userData.material as string, spawns, ramps,
    spawn: spawn.getWorldPosition(new Vector3()), yaw: Number(spawn.userData.yaw), bvh, sweep, ground, buried, surfaceHeight };
}

export type World = ReturnType<typeof collisionWorld>;
