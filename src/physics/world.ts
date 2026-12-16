import { Box3, DoubleSide, Line3, Mesh, Ray, Vector3, type Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshBVH } from 'three-mesh-bvh';
import { loopWorld } from './loop-world.ts';
import flags from '../../data/flags.json' with { type: 'json' };
import rules from '../../data/physics.json' with { type: 'json' };
import rig from '../../art/characters/rig/skeleton.json' with { type: 'json' };

export interface Ramp {
  x: number; z: number; width: number; height: number; dir: number; material: string; halfpipe: boolean;
  y?: number;
}

/** Authored translation, in world metres, at an exact simulation tick. */
export function displacement(node: Object3D, tick: number, out: Vector3) {
  const { travel, period, phase = 0 } = node.userData;
  if (!travel || !period) return out.setScalar(0);
  return out.fromArray(travel).multiplyScalar(Math.sin(2 * Math.PI * (tick + phase) / period));
}

const loopsEnabled=flags.flags.some(f=>f.id==='loops' && f.enabled);

/** Build in world coordinates, independently of the visible geometry and its materials. */
export function collisionWorld(scene: Object3D, enableLoops=loopsEnabled) {
  const colliders: Mesh[] = [];
  let ribbons=false;
  scene.updateMatrixWorld();
  scene.traverse(node => {
    if (node instanceof Mesh && node.name.startsWith('col_')) {
      node.visible = false;
      if (node.name.startsWith('col_ribbon_')) ribbons=true;
      else colliders.push(node);
    }
  });
  // The BVH reorders indices, but the vertex order is stable. Keep a surface tag per triangle.
  const surfaces: string[] = [];
  const rails: boolean[] = [];
  const owners:number[] = [];
  const shallow = Math.cos(rules.bankSeamMaxAngle * Math.PI / 180);
  const chunks = colliders.map((mesh,owner) => {
    const part = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    const rail = mesh.name.startsWith('col_rail_');
    for (let i = 0; i < part.getAttribute("position").count; i += 3) {
      surfaces.push(mesh.userData.material);
      rails.push(rail);
      owners.push(owner);
    }
    for (const name of Object.keys(part.attributes)) if (name !== 'position') part.deleteAttribute(name);
    return part.applyMatrix4(mesh.matrixWorld);
  });
  const geometry = mergeGeometries(chunks);
  const bvh = new MeshBVH(geometry);
  const loops = ribbons ? loopWorld(scene,bvh,enableLoops) : undefined;
  const ray = new Ray(new Vector3(), new Vector3(0, -1, 0));
  const underside = new Ray(new Vector3(), new Vector3(0, 1, 0));
  const ceiling = bvh.getBoundingBox(new Box3()).max.y + 1;
  const before = new Vector3(), faceNormal = new Vector3();
  const bounds = new Box3();
  const segment = new Line3();
  const standing = new Line3();
  const axis = new Vector3(), surface = new Vector3();
  const delta = new Vector3(), shift = new Vector3(), normal = new Vector3();
  const up = new Vector3(0, 1, 0);

  // Look down from above to reject the floor hidden inside a solid ramp.
  // The first face above the board distinguishes the inside of a ramp from
  // the open space below a bridge, including several layers of skywalks.
  function top(position: Vector3) {
    ray.origin.set(position.x, ceiling, position.z);
    const highest = bvh.raycastFirst(ray, DoubleSide, 0, ceiling);
    if (!highest || highest.point.y <= position.y + .18) return highest;
    // During the sweep gravity can place the board just below its support.
    // Start the upwards test beyond the ordinary step-up tolerance.
    underside.origin.copy(position).y += .18;
    const roof = bvh.raycastFirst(underside, DoubleSide, 0, ceiling - position.y);
    if (!roof?.face || roof.face.normal.y >= 0 || roof.distance < .92) return highest;
    ray.origin.copy(position).y += .18;
    return bvh.raycastFirst(ray, DoubleSide, 0, ray.origin.y);
  }
  function buried(position: Vector3) {
    const y = surfaceHeight(position);
    return y > 1e-5 && y - position.y > .18;
  }
  function surfaceHeight(position: Vector3) { return top(position)?.point.y ?? 0; }

  /** At most half a radius per sweep sample, even against a zero-thickness wall. */
  function sweep(position: Vector3, velocity: Vector3, dt: number, yaw: number, upright: boolean, climbing = false) {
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
      // Use the wheel height at the new sample. The old board can still be a
      // substep below the incline when the leading capsule meets the crest.
      const support = climbing ? surfaceHeight(position) : 0;
      const deck = support > position.y && support <= position.y + .18 ? support : position.y;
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
          // On descent an adjacent triangle of a shallow bank can touch
          // the capsule sideways before the wheels settle. Ignore its edge
          // only over continuous support on the same collider. Walls, rails,
          // ledges and the buried-board check still resolve normally.
          if (upright && velocity.y < 0 && delta.y > 0 && triangle.getNormal(faceNormal).y >= shallow) {
            const face = Math.floor(geometry.index!.getX(3 * index) / 3);
            const floorHit = top(position);
            if (!rails[face] && floorHit?.face && floorHit.face.normal.y >= shallow &&
                owners[face] === owners[Math.floor(floorHit.face.a / 3)] &&
                floorHit.point.y <= before.y + rules.bankSeamTolerance &&
                Math.abs(faceNormal.dot(delta.subVectors(surface, floorHit.point))) < rules.bankSeamTolerance) return;
            delta.subVectors(axis, surface).divideScalar(distance);
          }
          // The closest point can sit on a triangle diagonal or the roof edge
          // ahead of the trucks. Let the wheel rays handle step-height contacts
          // on a climb. Rail guards and the buried-board check remain solid.
          if (climbing && delta.y > 0 && !rails[Math.floor(geometry.index!.getX(3 * index) / 3)]) {
            if (surface.y <= deck + .18) return;
            // On all fours, the nose reaches farther up the *same* triangle
            // plane than a single step. Compare that plane at the axle.
            const n = triangle.getNormal(faceNormal);
            if (n.y > .72 && Math.abs(n.x * (surface.x-position.x) +
                n.y * (surface.y-deck) + n.z * (surface.z-position.z)) < 1e-4) return;
          }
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
      if (loops) impact=Math.max(impact,loops.resolve(before,position,velocity,surfaceHeight));
      // A solid lift can rise across the entry while the rider approaches.
      // Stop at its rim until there is headroom or a wheel-height step.
      // Travel away from the rim stays free, even as the lift descends.
      for (const {center:c, half:h, thickness} of lifts) {
        if (c.y <= position.y + .18 || c.y - thickness >= bounds.max.y) continue;
        for (const axis of horizontal) {
          const other = axis === 'x' ? 'z' : 'x';
          if (Math.abs(position[other]-c[other]) >= h[other]+radius) continue;
          const offset = before[axis]-c[axis];
          if (Math.abs(offset) < h[axis] || offset*velocity[axis] > 0 ||
              Math.abs(position[axis]-c[axis]) >= h[axis]+radius) continue;
          // A platform can rise into the last fraction of a radius while
          // the skater is stopped. Ease the board back onto the landing.
          position[axis] = c[axis] + Math.sign(offset)*Math.max(Math.abs(offset), h[axis]+radius);
          velocity[axis] = 0;
        }
      }
      for (const gate of gates) {
        if (!gate.closed || !gate.bounds.containsPoint(position)) continue;
        position.copy(before);
        velocity.setScalar(0);
        break;
      }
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
    for (const platform of platforms) {
      const { center: c, half: h } = platform;
      if (Math.abs(position.x-c.x) <= h.x && Math.abs(position.z-c.z) <= h.z &&
          c.y > height && c.y <= position.y + .18 && c.y >= position.y - .4) {
        height = c.y;
        normal.copy(up);
        material = platform.node.userData.material ?? 'metal';
      }
    }
    return { height, normal: normal.normalize(), material };
  }

  const ramps = colliders.filter(mesh => mesh.name.startsWith('col_ramp_')).map(mesh => ({
    ...mesh.userData as Ramp, halfpipe: mesh.name.startsWith('col_ramp_half_'),
  }));
  const floor = scene.getObjectByName('col_floor')!;
  const area = new Box3().setFromObject(floor);
  const water: Box3[] = [];
  const horizontal = ['x','z'] as const;
  const platforms: { node: Object3D; home: Vector3; center: Vector3; half: Vector3; thickness: number }[] = [];
  const gates: { node: Object3D; bounds: Box3; closed: boolean }[] = [];
  const spawns: Object3D[] = [];
  scene.traverse(node => {
    if (node.name.startsWith('spawn_')) spawns.push(node);
    if (!node.userData.size) return;
    const center = node.getWorldPosition(new Vector3());
    const size = new Vector3().fromArray(node.userData.size);
    if (/^hazard_(water|fall)/.test(node.name)) water.push(new Box3().setFromCenterAndSize(center, size));
    if (node.name.startsWith('moving_gondola')) {
      platforms.push({ node, center, home: center.clone(), half: size.multiplyScalar(.5), thickness: node.userData.thickness ?? 0 });
    }
    if (node.name.startsWith('gate_')) gates.push({
      node, bounds: new Box3().setFromCenterAndSize(center, size).expandByScalar(rig.capsules.Biped.radius), closed:true,
    });
  });
  const lifts = platforms.filter(p => p.thickness > 0);
  const deltaMotion = new Vector3();
  function movePlatforms(tick: number, p: Vector3, riding: boolean) {
    for (const { node, center, home, half } of platforms) {
      center.copy(home).add(displacement(node,tick-1,deltaMotion));
      const onboard = riding && Math.abs(p.y-center.y)<.01 && Math.abs(p.x-center.x)<=half.x && Math.abs(p.z-center.z)<=half.z;
      if (onboard) p.sub(center);
      center.copy(home).add(displacement(node,tick,deltaMotion));
      if (onboard) p.add(center);
      node.position.copy(center);
    }
  }
  const spawn = scene.getObjectByName('spawn_start');
  if (!spawn) throw new Error('Missing spawn_start');
  return { scene, area, loops, water: water[0], hazards: water, gates, platforms, lifts, movePlatforms,
    floor: floor.userData.material as string, spawns, ramps,
    spawn: spawn.getWorldPosition(new Vector3()), yaw: Number(spawn.userData.yaw), bvh, sweep, ground, buried, surfaceHeight };
}

export type World = ReturnType<typeof collisionWorld>;
