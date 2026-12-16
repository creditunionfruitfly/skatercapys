import {afterAll, expect, it} from 'vitest';
import {DoubleSide, Mesh, PerspectiveCamera, Raycaster, Vector3} from 'three';
import {action} from '../../src/input/actions.ts';
import {chaseCamera, chaseViews} from '../../src/stages/chase.ts';
import {venue} from './venue-replay.ts';

const {world,start} = await venue('morro',false);
afterAll(()=>world.bvh.geometry.dispose());

// The planters don't collide with Spike. Trace against the actual visible
// triangles, including back faces in case the camera is inside a flowerpot.
const scenery:Mesh[] = [];
world.scene.traverseVisible(node=>{
  if (node instanceof Mesh) {
    node.material.side = DoubleSide;
    scenery.push(node);
  }
});

it.each(chaseViews)('keeps Laundry Day visible from rest through the first two pushes in $name',view=>{
  const {state,hold} = start('laundry','free');
  const chase = chaseCamera(world,state,view);
  const camera = new PerspectiveCamera(75,16/9,.05,240);
  const ray = new Raycaster();
  ray.near = camera.near;
  for (let tick=0;tick<=54;tick++) {
    if (tick) {
      hold(1,action.push);
      chase.step();
    }
    if (tick%6) continue;
    chase.render(camera,1);
    for (const height of [.1,.35,.68]) {
      const line = new Vector3().subVectors(state.position,camera.position);
      line.y += height;
      ray.far = line.length();
      ray.set(camera.position,line.normalize());
      const first = ray.intersectObjects(scenery,false)[0];
      expect(first?.object.name,'tick '+tick+', height '+height).toBeUndefined();
    }
  }
});
