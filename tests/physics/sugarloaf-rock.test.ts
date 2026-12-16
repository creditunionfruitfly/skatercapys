import { DoubleSide, Matrix4, Mesh, PerspectiveCamera, Ray, Sphere, Vector3 } from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { expect, it } from 'vitest';
import { action } from '../../src/input/actions.ts';
import { chaseCamera, chaseViews } from '../../src/stages/chase.ts';
import { venue } from './venue-replay.ts';

// A visual rock can swallow a rider who never penetrates any col_* mesh.
// Query the same exported art separately from the controller's collision world.
async function crossing() {
  const {world,start} = await venue('sugarloaf',false);
  const mesh = world.scene.getObjectByName('sky_horizon');
  if (!(mesh instanceof Mesh)) throw new Error('Missing Sugarloaf scenery');
  const rock = new MeshBVH(mesh.geometry.clone().applyMatrix4(mesh.matrixWorld));
  const run = start('vista','free');
  const dispose = () => { rock.geometry.dispose(); world.bvh.geometry.dispose(); };
  return {world,run,rock,dispose};
}

// High crossing. Push for 1.8 s, brake for 1.3 s, release and let the bank reverse the board.
const rollback = (tick:number) => tick <= 108 ? action.push : tick <= 186 ? action.brake : 0;

it.each([
  {finish:'coast to the boundary',brakeAt:Infinity,last:566,x:-41.99},
  {finish:'stop inside the former rock footprint',brakeAt:496,last:665,x:-37.58},
])('keeps the rider clear while rolling back to $finish',async({brakeAt,last,x})=>{
  const {world,run,rock,dispose} = await crossing();
  const deck = world.area.clone();
  deck.min.y = .01;
  deck.max.y = 1.1;
  const chest = new Ray(new Vector3(),new Vector3(0,1,0));
  let firstInside = 0, buried = 0;
  for (let t=1;t<=last;t++) {
    run.hold(1,t<brakeAt ? rollback(t) : action.brake);
    const p = run.state.position;
    chest.origin.copy(p).y += .4;
    // An upward ray from inside a closed rock exits through one face.
    if (rock.raycast(chest,DoubleSide).length%2) firstInside ||= t;
    if (world.buried(p)) buried++;
  }
  expect({firstInside,buried,bails:run.bails}).toEqual({firstInside:0,buried:0,bails:0});
  expect(rock.intersectsBox(deck,new Matrix4())).toBe(false);
  expect(run.state.position.x).toBeCloseTo(x,1);
  expect(run.state.grounded).toBe(true);
  if (brakeAt<=last) expect(run.state.speed).toBe(0);
  dispose();
});

it.each(chaseViews)('keeps the $name eye and boom clear through the unbraked rollback',async view=>{
  const {world,run,rock,dispose} = await crossing();
  const chase = chaseCamera(world,run.state,view);
  const camera = new PerspectiveCamera(75,16/9,.05,110);
  const ray = new Ray(), previous = run.state.position.clone();
  const eye = new Sphere(camera.position,.10);
  let firstBlocked = 0, firstContact = 0, splash = 0;
  for (let t=1;t<=665;t++) {
    run.hold(1,rollback(t));
    const s = run.state;
    if (s.splash) splash ||= t;
    if (s.respawned) previous.copy(s.position);
    chase.step(s.respawned);
    for (const alpha of [.5,1]) {
      chase.render(camera,alpha);
      ray.origin.lerpVectors(previous,s.position,alpha).y += .07;
      ray.direction.subVectors(camera.position,ray.origin).normalize();
      if (rock.raycastFirst(ray,DoubleSide,0,ray.origin.distanceTo(camera.position))) firstBlocked ||= t;
      if (rock.intersectsSphere(eye)) firstContact ||= t;
    }
    previous.copy(s.position);
  }
  expect({firstBlocked,firstContact}).toEqual({firstBlocked:0,firstContact:0});
  // The existing fall boundary remains in force if the player never brakes again.
  expect(splash).toBe(568);
  expect(run.bails).toBe(1);
  expect(run.state.mode).toBe('grounded');
  dispose();
});

it('rides the High crossing skywalk to the far promenade using only push, steer and brake',async()=>{
  const {world,start} = await venue('sugarloaf',false);
  const d = start('vista','free');
  d.hold(60,action.push);
  d.hold(4,action.push|action.right);
  d.hold(166,action.push);
  expect(d.state.position.y).toBeCloseTo(6.6);
  d.hold(109,action.push);
  d.hold(180,action.brake);
  expect(d.state.position.x).toBeCloseTo(38.22,1);
  expect(d.state.grounded && d.state.speed===0).toBe(true);
  expect(d.bails).toBe(0);
  world.bvh.geometry.dispose();
});

it('lands on the moving cabin and releases a held ollie into the far ring',async()=>{
  const {world,start} = await venue('sugarloaf',false);
  const d = start('start','free');
  d.hold(315,action.push);
  d.hold(22,action.push|action.ollie);
  expect(d.events.signature).toBe(330);
  expect(d.state.position.z).toBeGreaterThan(.30);
  d.hold(68,action.push);
  expect(d.state.position.x).toBeGreaterThan(9);
  expect(d.state.position.y).toBeCloseTo(3.2);
  expect(d.state.grounded).toBe(true);
  expect(d.bails).toBe(0);
  world.bvh.geometry.dispose();
});
