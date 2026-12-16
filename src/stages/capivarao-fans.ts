import {
  DataTexture, DoubleSide, InstancedBufferAttribute, InstancedMesh, Mesh, MeshBasicMaterial, Object3D,
} from 'three';
import type { RideState } from '../physics/ride.ts';

// Each section shares a single 8-bit displacement atlas. Bake once from the
// authored local positions so paws, scarves and poles move with their owner.
const frames = 32;
function movement(template: Mesh) {
  const p = template.geometry.getAttribute('position');
  const pixels = new Uint8Array(p.count * frames * 3 * 4);
  for (let mood=0; mood<3; mood++) {
    for (let frame=0; frame<frames; frame++) {
      const angle = frame * 2*Math.PI / frames;
      const pulse = .5 - .5*Math.cos(angle);
      const jump = Math.max(0,1 - ((frame/frames-.5)/.32)**2);
      for (let i=0; i<p.count; i++) {
        const x = p.getX(i), y = p.getY(i);
        const height = Math.min(y,1.4);
        const paw = Math.min(1,Math.max(0,(Math.abs(x)-.27)*8)) * Math.min(1,y);
        const at = ((mood*frames+frame)*p.count+i)*4;
        const side = (.032*height + .045*paw)*Math.sin(angle);
        const up = mood===1 ? .44*jump + .12*paw*pulse - .033*height*(1-jump) :
          mood===2 ? -.19*height*pulse : .16*jump + .024*paw*pulse;
        const bow = mood===2 ? height*.12*pulse : 0;
        pixels[at] = 128+Math.round(208*side);
        pixels[at+1] = 128+Math.round(208*up);
        pixels[at+2] = 128+Math.round(208*bow);
      }
    }
  }
  const atlas = new DataTexture(pixels,p.count,3*frames);
  atlas.needsUpdate = true;
  return atlas;
}

function section(template: Mesh) {
  const seats: number[] = template.userData.seats;
  const material = new MeshBasicMaterial({vertexColors:true,side:DoubleSide});
  const mesh = new InstancedMesh(template.geometry,material,seats.length/6);
  const phase = new Float32Array(mesh.count);
  const pose = new Object3D();
  for (let i=0; i<mesh.count; i++) {
    pose.position.fromArray(seats,i*6);
    pose.rotation.y = seats[i*6+3]!;
    pose.scale.setScalar(seats[i*6+4]!);
    pose.updateMatrix();
    mesh.setMatrixAt(i,pose.matrix);
    phase[i] = seats[i*6+5]!;
  }
  mesh.geometry.setAttribute('seatPhase',new InstancedBufferAttribute(phase,1));
  const atlas = movement(template);
  const time = {value:-1}, reaction = {value:0};
  material.onBeforeCompile = shader=>{
    shader.uniforms.waveTime = time;
    shader.uniforms.reaction = reaction;
    shader.uniforms.atlas = {value:atlas};
    shader.vertexShader = `
      uniform float waveTime, reaction;
      uniform sampler2D atlas;
      attribute float seatPhase;
      vec3 pose(int row) {
        vec3 delta = texelFetch(atlas,ivec2(gl_VertexID,row),0).xyz;
        return (delta * 255.0 - 128.0) / 208.0;
      }
    ` + shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed = position;
      if (waveTime >= 0.0) {
        int idle = int(mod(waveTime*.49+seatPhase, ${frames}.));
        int beat = int(mod(waveTime*.87+seatPhase, ${frames}.));
        int base = reaction > 0.0 ? ${frames} : ${2*frames};
        transformed += mix(pose(idle),pose(base+beat),abs(reaction));
      }
    `);
  };
  material.addEventListener('dispose',()=>{ atlas.dispose(); mesh.dispose(); });
  mesh.name = template.name;
  template.parent!.add(mesh);
  template.removeFromParent();
  return {time,reaction};
}

const stands = new WeakMap<Object3D,ReturnType<typeof section>[]>();
export function capivaraoFans(scene: Object3D) {
  let sections = stands.get(scene);
  if (!sections) {
    const models: Mesh[] = [];
    scene.traverse(node=>{
      if (node instanceof Mesh && node.name.startsWith('torcida_')) models.push(node);
    });
    sections = models.map(section);
    stands.set(scene,sections);
  }
  let since = -Infinity, sign = 0;
  let previous: RideState['mode'] = 'grounded';
  const present = (tick: number, reduced: boolean)=>{
    const age = tick-since;
    const mix = Math.max(0,Math.min(1,age/9,(125-age)/30));
    for (const group of sections) {
      group.time.value = reduced ? -1 : tick;
      group.reaction.value = reduced ? 0 : sign*mix;
    }
  };
  present(0,true);
  function update(s: RideState,now: number) {
    const caught = previous !== s.mode && (s.mode==='grind' || s.mode==='lip');
    if (s.mode==='bail') {
      if (previous!=='bail') { since = now; sign = -1; }
    } else if (s.landed || caught) { since = now; sign = 1; }
    previous = s.mode;
  }
  return {update,present};
}
