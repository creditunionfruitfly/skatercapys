import { InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Quaternion, TorusGeometry, Vector3, type Object3D } from 'three';
import rig from '../../art/characters/rig/skeleton.json' with { type: 'json' };
import spec from '../../data/skater.json' with { type: 'json' };
import { strand } from './springs.ts';

export function accessories(model: Object3D, reduced: boolean) {
  function node(name: string) {
    const child = model.getObjectByName(name);
    if (!child) throw new Error(`Missing rig attachment ${name}`);
    return child;
  }

  const head = node('Head');
  const hair = node(spec.hair.mesh);
  const time = { value: 0 }, flutter = { value: 0 };
  hair.traverse(mesh => {
    if (!(mesh instanceof Mesh) || !mesh.geometry.hasAttribute('_flutter')) return;
    mesh.material = mesh.material.clone();
    const material: MeshStandardMaterial = mesh.material;
    material.onBeforeCompile = shader => {
      shader.uniforms.tick = time;
      shader.uniforms.wind = flutter;
      shader.vertexShader = 'attribute float _flutter; uniform float tick, wind;\n' + shader.vertexShader
        .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed.z += _flutter * wind * sin(tick * 0.75 + position.y * 36.0);`);
    };
  });
  const skull = new Vector3(), nose = new Vector3();
  const face = [{ a: skull, b: skull, radius: 0.14 }, { a: nose, b: nose, radius: 0.076 }];
  const clusters = rig.hair.roots.map(name => {
    const bones = Array.from({ length: spec.hair.jointsPerChain }, (_, i) => node(name.slice(0, -1) + (i + 1)));
    const rest = bones.map(b => b.position.clone());
    const pose = bones.map(b => b.getWorldPosition(new Vector3()));
    return { bones, rest, pose, solver: strand(pose, spec.hair) };
  });

  const belt = node('BeltPin'), pocket = node('PocketPin');
  const hip = node('Thigh_R'), knee = node('Shin_R');
  const a = new Vector3(), b = new Vector3();
  const leg = [{ a, b, radius: 0.117 }];
  const count = spec.chain.links;
  const pins = Array.from({ length: count + 1 }, () => new Vector3());
  const start = pins[0]!, end = pins[count]!;
  function pin() {
    belt.getWorldPosition(start);
    pocket.getWorldPosition(end);
    hip.getWorldPosition(a);
    knee.getWorldPosition(b);
    for (let i = 1; i < count; ++i) {
      pins[i]!.lerpVectors(start, end, i / count).y -= Math.sin(Math.PI * i / count) * 0.107;
    }
  }
  pin();
  const rope = strand(pins, spec.chain, true, 0.031);
  const link = new TorusGeometry(0.013, 0.0038, 5, 10);
  link.scale(1.47, 0.85, 1);
  const chain = new InstancedMesh(link, new MeshStandardMaterial({
    color: 0xdddddb, metalness: 0.35, roughness: 0.24, flatShading: true,
  }), count);
  chain.name = spec.chain.mesh;
  chain.frustumCulled = false;
  model.add(chain);
  const matrix = new Matrix4(), inverse = new Matrix4();
  const unit = new Vector3(1, 1, 1), along = new Vector3(1, 0, 0), up = new Vector3(0, 1, 0);
  const cross = new Quaternion().setFromAxisAngle(along, Math.PI / 2), rotation = new Quaternion();
  const p = new Vector3(), d = new Vector3(), wind = new Vector3();

  // The pose mixer supplies the next target. Never feed last tick's strand offsets back into it.
  function resetBones() {
    for (const { bones, rest } of clusters) bones.forEach((bone, i) => bone.position.copy(rest[i]!));
  }

  function step(velocity: Vector3, flop: number, swoop: number, reset = false) {
    time.value = reset ? 1 : time.value + 1;
    flutter.value = reduced ? 0 : Math.min(velocity.length(), 14) * 0.00032;
    head.getWorldPosition(skull);
    nose.set(0.13, -0.025, 0.05).applyMatrix4(head.matrixWorld);
    wind.copy(velocity).multiplyScalar(-1.6);
    wind.y -= flop * 32;
    for (const { bones, solver, pose } of clusters) {
      bones.forEach((bone, i) => {
        const target = bone.getWorldPosition(pose[i]!);
        if (!reduced && swoop && i) target.sub(skull).applyAxisAngle(up, Math.PI * 2 * swoop).add(skull);
      });
      if (reset || reduced) solver.reset();
      else solver.step(wind, face, swoop ? 0.7 : flop ? 0.04 : 0.165);
      bones.forEach((bone, i) => {
        if (i) bone.position.copy(bone.parent!.worldToLocal(p.copy(solver.particles[i]!)));
      });
    }
    pin();
    if (reset) rope.reset();
    wind.setScalar(0);
    rope.step(wind, leg, 0.004);
    inverse.copy(model.matrixWorld).invert();
    for (let i = 0; i < count; ++i) {
      const left = rope.particles[i]!, right = rope.particles[i + 1]!;
      p.lerpVectors(left, right, 0.5);
      rotation.setFromUnitVectors(along, d.subVectors(right, left).normalize());
      if (i % 2) rotation.multiply(cross);
      chain.setMatrixAt(i, matrix.compose(p, rotation, unit).premultiply(inverse));
    }
    chain.instanceMatrix.needsUpdate = true;
  }
  return { step, resetBones, set reducedMotion(value: boolean) { reduced = value; } };
}
