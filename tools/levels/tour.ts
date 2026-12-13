import { strict as assert } from 'node:assert';
import { Box3, Mesh, Vector3, type Object3D } from 'three';
import stages from '../../data/stages.json' with { type: 'json' };
import { collisionWorld } from '../../src/physics/world.ts';
import { readGaps } from '../../src/stages/gaps.ts';
import { createInteractions } from '../../src/stages/interactions.ts';

const actors: Record<string,string[]> = {
  'sao-paulo':['task_1','task_2','npc_toucan','launch_gym','gag_1','reveal_cook'],
  copacabana:['task_1','task_2','task_3','task_4','task_5','gate_spine','npc_busker','gag_1'],
  morro:['rail_wire_1','rail_wire_2','npc_kite_1','npc_kite_2','gag_1'],
  itaipu:['rail_catwalk_1','rail_catwalk_2','launch_mist','npc_fish_1','npc_fish_2','npc_fish_3','gag_1'],
  capivarao:['task_1','coping_goal','screen_replay','gag_1'],
  'rio-airport':['rail_carousel','rail_xray','walkway_1','npc_customs','reveal_scan'],
  'neon-lounge':['rail_rope_1','rail_rope_2','rail_jackpot','npc_marlowe','gag_1','reveal_stack'],
  sugarloaf:['rail_cable','launch_tower','moving_gondola','gag_1','reveal_statue'],
  amazon:['task_1','task_2','task_3','launch_pit','gag_1','reveal_fossil'],
  brasilia:['task_1','ledge_marble','rail_pool_1','rail_pool_2','rail_pool_3','rail_pool_4','reveal_clerk'],
  onsen:['task_1','task_2','task_3','launch_cloud','gag_1','reveal_yuzu'],
};
function triple(data:unknown): data is number[] {
  return Array.isArray(data) && data.length === 3 && data.every(Number.isFinite);
}

export function checkVenue(scene:Object3D, id:string) {
  const row = stages.stages.find(stage=>stage.id===id);
  assert(row && row.gaps && row.signatureGap && actors[id], 'Missing playable venue '+id);
  function required(name:string) {
    const node = scene.getObjectByName(name);
    assert(node,id+' missing '+name);
    return node;
  }
  for (const name of actors[id]) required(name);
  for (const lane of ['start','halfpipe','street','transfer']) required('spawn_'+lane);
  for (const half of ['left','right']) required('col_ramp_half_'+half);
  const count = new Map<string,number>();
  for (const letter of row.letters) {
    const n = (count.get(letter) ?? 0)+1;
    count.set(letter,n);
    required('letter_'+letter+'_'+n);
  }
  required('yuzu_golden');
  required('hazard_water');
  const definitions = readGaps(scene,row.gaps);
  assert.equal(definitions.length,6,id+' needs six gaps');
  assert.equal(new Set(definitions.map(g=>g.id)).size,6,id+' duplicate gap');
  assert(definitions.some(g=>g.id===row.signatureGap!.id && g.points===row.signatureGap!.points));
  for (const gap of definitions) {
    assert(gap.name && gap.ptBR && gap.points > 0, gap.id);
    assert(new Vector3().copy(gap.start.center).distanceTo(gap.end.center) > .1, gap.id);
  }
  const world = collisionWorld(scene);
  let visible = 0, collision = 0, lines = 0;
  const start = new Vector3(), end = new Vector3();
  scene.traverse(node=>{
    const {name,userData:d} = node;
    const info = id+' '+name;
    if (node instanceof Mesh) {
      const {index,attributes} = node.geometry;
      const n = (index?.count ?? attributes.position!.count)/3;
      assert(n > 0 && Number.isInteger(n),info);
      if (name.startsWith('col_')) {
        assert(d.material,info+' has no surface material');
        collision += n;
      } else visible += n;
    }
    if (/^(task_|gap_|hazard_|launch_|gag_|screen_|moving_|walkway_|gate_|npc_(kite|toucan))/.test(name)) {
      assert(triple(d.size) && d.size.every(v=>v>0),info+' invalid size');
    }
    if (name.startsWith('gap_')) {
      assert(definitions.some(g=>name==='gap_'+g.id+'_start' || name==='gap_'+g.id+'_end'),info+' unpaired trigger');
    }
    if (/^(moving_|npc_(toucan|kite|fish))/.test(name)) {
      assert(triple(d.travel) && d.travel.some(Boolean) && Number.isFinite(d.period) && d.period>0,info+' invalid travel');
    }
    if (name.startsWith('walkway_')) assert(triple(d.travel) && d.travel.some(Boolean),info);
    if (name.startsWith('launch_') || (name.startsWith('task_') && ['amazon','onsen'].includes(id))) {
      assert(triple(d.boost) && d.boost[1]!>0,info+' invalid boost');
    }
    if (name.startsWith('spawn_')) {
      assert(Number.isFinite(d.yaw) && !world.buried(node.position),info+' unsafe spawn');
      assert(Math.abs(world.ground(node.position,d.yaw).height-node.position.y)<.05,info+' unsupported spawn');
    }
    if (name.startsWith('col_ramp_')) {
      const {x,y=0,z,width,height,dir} = d;
      assert([x,y,z,width,height].every(Number.isFinite) && width>0 && height>0 && Math.abs(dir)===1,info);
      const {points} = required(name.replace('col_ramp_','coping_')).userData;
      const bounds = new Box3().setFromObject(node);
      assert(Math.abs(bounds.max.y-y-height)<.01 && Math.abs(bounds.max.z-bounds.min.z-width)<.01,info+' geometry mismatch');
      assert(Math.abs(points[0]-x-height*dir)<.01 && Math.abs(points[1]-height-y)<.01,info+' coping mismatch');
    }
    if (/^(rail|ledge|coping)_/.test(name)) {
      const {points, material} = d;
      assert(material && points?.length>=6 && points.length%3===0 && points.every(Number.isFinite),info);
      for (let i=3;i<points.length;i+=3) {
        start.fromArray(points,i-3);
        end.fromArray(points,i);
        assert(start.distanceTo(end)>.001,info+' degenerate rail segment');
      }
      if (name==='rail_carousel') assert(end.distanceTo(start.fromArray(points))<.01,info+' open loop');
      lines++;
    }
  });
  assert(collision>0 && collision<=30000 && visible>0 && visible<=120000 && collision+visible<=250000,
    id+' exceeds geometry budget ('+collision+' collision, '+visible+' visible)');
  createInteractions(world,id);
  world.bvh.geometry.dispose();
  return {visible,collision,lines,gaps:definitions.length};
}
