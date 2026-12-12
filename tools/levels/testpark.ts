import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { Box3, Mesh, Ray, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function checkPark(path: string): Promise<void> {
  const bytes = readFileSync(path);
  assert(bytes.length <= 25_000_000, 'Test park exceeds 25 MB');
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF', 'Expected GLB. Pull runtime assets from LFS.');
  const { scene } = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '');
  const requireNode = (name: string) => {
    const node = scene.getObjectByName(name);
    assert(node, `Missing ${name}`);
    return node;
  };
  let collision = 0, render = 0;
  scene.traverse(node => {
    const { name, userData } = node;
    if (node instanceof Mesh) {
      const { index, attributes } = node.geometry;
      const triangles = (index?.count ?? attributes.position.count) / 3;
      assert(triangles > 0 && Number.isInteger(triangles), name);
      assert(['metal', 'concrete', 'wood'].includes(userData.material), name);
      if (name.startsWith('col_')) collision += triangles;
      else {
        assert(name.startsWith('surface_') && attributes.color, name);
        render += triangles;
      }
    }
    if (name.startsWith('gap_')) {
      assert.match(name, /^gap_.+_(start|end)$/);
      const pair = name.replace(/_(start|end)$/, name.endsWith('_end') ? '_start' : '_end');
      requireNode(pair);
      assert.equal(userData.size?.length, 3, name);
      assert(userData.size.every((n: number) => n > 0), name);
    }
    if (/^(rail|ledge|coping)_/.test(name)) {
      assert(['metal', 'concrete'].includes(userData.material), name);
      assert.equal(userData.points?.length, 6, name);
      assert(userData.points.every(Number.isFinite), name);
    }
  });
  assert(collision > 0 && collision <= 30_000 && render > 0 && render <= 120_000);
  for (const id of ['floor', 'wall', 'ledge']) assert(requireNode(`col_${id}`) instanceof Mesh);
  assert.deepEqual(requireNode('spawn_start').position.toArray(), [-22, 0, 0]);
  for (const id of ['rails', 'halfpipe']) requireNode(`spawn_${id}`);
  for (const id of ['rail', 'stripe']) requireNode(`gap_${id}_start`);
  requireNode('ledge_east');
  const wall = new Box3().setFromObject(requireNode('col_wall')).expandByScalar(.2);
  for (let i = 1; i <= 5; i++) {
    const rail = requireNode(`rail_${i}`);
    const start = new Vector3().fromArray(rail.userData.points);
    const end = new Vector3().fromArray(rail.userData.points, 3);
    const ray = new Ray(start, end.clone().sub(start).normalize());
    const hit = ray.intersectBox(wall, new Vector3());
    assert(!wall.containsPoint(start) && (!hit || start.distanceTo(hit) > start.distanceTo(end)), rail.name);
    assert(Math.abs(start.y - (.15 + i * .15)) < 1e-5 && start.y === end.y, rail.name);
    assert.equal(requireNode(`col_rail_${i}`).userData.diameter, .05);
  }
  for (const id of ['q1','q2','q3','q4','half_left','half_right','spine_left','spine_right']) {
    const ramp = requireNode(`col_ramp_${id}`);
    const { x, dir, height } = ramp.userData;
    const { points } = requireNode(`coping_${id}`).userData;
    if (id.startsWith('q')) assert.equal(height, Number(id[1]));
    assert.equal(new Box3().setFromObject(ramp).max.y, height);
    assert.equal(points[0], x + dir * height);
    assert.equal(points[1], height);
  }
  console.log(`Test park OK: ${collision} collision triangles, ${render} visible, ${bytes.length} bytes.`);
}
