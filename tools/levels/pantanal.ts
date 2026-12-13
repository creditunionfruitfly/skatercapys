import { strict as assert } from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname } from 'node:path';
import { Box3, Mesh, Ray, Vector3, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import stages from '../../data/stages.json' with { type: 'json' };
import { collisionWorld } from '../../src/physics/world.ts';
import { readGaps } from '../../src/stages/gaps.ts';

// CI fetches runtime LFS objects. Measure the actual embedded VP8 images and
// associate each with a credited texture source, which can still be a pointer.
function checkTextures(bytes: Buffer, stage:string) {
  const length = bytes.readUInt32LE(12);
  const { materials, textures, images, bufferViews } = JSON.parse(bytes.toString('utf8', 20, 20 + length));
  const bakes = new Set<number>();
  for (const material of materials) {
    if (material.occlusionTexture) bakes.add(textures[material.occlusionTexture.index].extensions.EXT_texture_webp.source);
  }
  assert(bakes.size > 0 && bakes.size <= 4, 'Expected 1–4 lightmaps');
  for (const [index,image] of images.entries()) {
    const view = bufferViews[image.bufferView];
    const begin = 28 + length + (view.byteOffset ?? 0);
    const webp = bytes.subarray(begin, begin + view.byteLength);
    assert.match(image.name, /^[a-z0-9_-]+$/);
    assert.equal(webp.toString('ascii', 8, 16), 'WEBPVP8 ', image.name);
    const width = webp.readUInt16LE(26) & 0x3fff, height = webp.readUInt16LE(28) & 0x3fff;
    assert(width > 0 && height > 0 && width <= 2048 && height <= 2048, 'Invalid dimensions ' + image.name);
    const bake = bakes.has(index);
    // Sun bakes are specific to the authored layout. The photographic plates
    // come from the two shared source libraries, each with one CC0 sidecar.
    const folders = bake || stage === 'pantanal' ? [stage] : ['pantanal','sao-paulo'];
    const name = image.name + (bake ? '.webp' : '.ktx2');
    const paths = folders.map(id=>'art/stages/'+id+'/textures/'+name);
    assert(paths.some(path=>existsSync(path) && existsSync(path+'.prov.yaml')), 'Missing credited plate ' + name);
  }
}

/** Load the shipping geometry, transforms and extras in Node without a DOM image decoder. */
export async function loadLevel(path = 'public/assets/art/stages/pantanal/park.glb') {
  const bytes = readFileSync(path);
  assert.equal(bytes.toString('ascii', 0, 4), 'glTF', 'Pull stage assets from LFS.');
  assert(bytes.length <= 25_000_000, 'Stage exceeds 25 MB');
  checkTextures(bytes, basename(dirname(path)));
  const loader = new GLTFLoader().register(parser => ({
    name: 'geometry-only',
    beforeRoot() {
      for (const mesh of parser.json.meshes) for (const prim of mesh.primitives) delete prim.material;
      return null;
    },
  }));
  const { scene } = await loader.parseAsync(Uint8Array.from(bytes).buffer, '');
  return scene;
}

export function checkPantanal(scene: Object3D) {
  const data = stages.stages.find(s => s.id === 'pantanal')!;
  const required = (name: string) => {
    const node = scene.getObjectByName(name);
    assert(node, 'Missing ' + name);
    return node;
  };
  const size = (node: Object3D) => {
    assert(node.userData.size?.length === 3 &&
      node.userData.size.every((n: number) => n > 0 && Number.isFinite(n)), 'Invalid volume ' + node.name);
  };
  const world = collisionWorld(scene);
  let collision = 0, visible = 0;
  const walls: Box3[] = [];
  const lines: Object3D[] = [];
  const gaps = readGaps(scene, data.gaps!);
  assert.equal(gaps.length, 6);
  assert.equal(new Set(gaps.map(g => g.id)).size, 6);
  assert(gaps.some(g => g.id === data.signatureGap!.id && g.points === data.signatureGap!.points));
  scene.traverse(node => {
    const { name, userData } = node;
    if (node instanceof Mesh) {
      const { index, attributes } = node.geometry;
      const count = (index?.count ?? attributes.position!.count) / 3;
      assert(count > 0 && Number.isInteger(count), name);
      if (name.startsWith('col_')) collision += count;
      else visible += count;
      if (name.startsWith('col_wall')) walls.push(new Box3().setFromObject(node).expandByScalar(.2));
      if (/^(col|surface)_/.test(name)) assert(userData.material, 'Missing surface material ' + name);
    }
    if (name.startsWith('gap_')) {
      size(node);
      assert(gaps.some(gap => name === 'gap_'+gap.id+'_start' || name === 'gap_'+gap.id+'_end'), 'Unpaired gap ' + name);
    }
    if (/^(rail|ledge|coping)_/.test(name)) lines.push(node);
    if (name.startsWith('spawn_')) {
      assert(Number.isFinite(userData.yaw), name);
      assert(Math.abs(world.ground(node.position, userData.yaw).height - node.position.y) < .05, 'Unsafe ' + name);
    }
    if (name.startsWith('col_ramp_')) {
      const { x, z, dir, width, height } = userData;
      const { points } = required(name.replace('col_ramp_', 'coping_')).userData;
      assert([x,z,height,width].every(Number.isFinite) && width > 0 && height > 0 && Math.abs(dir) === 1, name);
      assert.equal(new Box3().setFromObject(node).max.y, height, name);
      assert.equal(points[0], x + height * dir, name);
      assert.equal(points[1], height, name);
    }
  });
  assert(collision > 0 && collision <= 30_000 && visible > 0 && visible <= 120_000 && collision + visible <= 250_000,
    'Stage geometry exceeds budgets');
  const rail = required('rail_caiman');
  assert(rail.userData.ferrySpeed > 0 && rail.userData.boardingLength > 0);
  for (const line of lines) {
    const { points, material } = line.userData;
    assert(['metal','concrete','marble','wood','cable'].includes(material), line.name);
    assert(points?.length >= 6 && points.length % 3 === 0 && points.every(Number.isFinite), line.name);
    for (let i = 3; i < points.length; i += 3) {
      const a = new Vector3().fromArray(points, i-3), b = new Vector3().fromArray(points, i);
      assert(a.distanceTo(b) > 0, line.name);
      const ray = new Ray(a, b.clone().sub(a).normalize());
      for (const wall of walls) {
        const hit = ray.intersectBox(wall, new Vector3());
        assert(!wall.containsPoint(a) && (!hit || a.distanceTo(hit) > a.distanceTo(b)), 'Rail near wall ' + line.name);
      }
    }
  }
  for (const id of ['start','rails','halfpipe','airboat','dock','wetland','warehouse']) required('spawn_' + id);
  for (const letter of data.letters) required('letter_' + letter + '_1');
  for (let i = 1; i <= 3; i++) required('ledge_yuzu_' + i);
  required('yuzu_golden');
  size(required('hazard_water'));
  world.bvh.geometry.dispose();
  return { collision, visible, lines: lines.length, gaps: gaps.length };
}
