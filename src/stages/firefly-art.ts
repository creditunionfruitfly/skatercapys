import {
  Color, DirectionalLight, HemisphereLight, InstancedBufferAttribute, InstancedBufferGeometry,
  Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, ShaderMaterial, type Scene,
} from 'three';
import { dt } from '../core/loop.ts';
import type { Ramp, World } from '../physics/world.ts';
import type { Fireflies } from './fireflies.ts';

// Reuse the marsh sky dome. A crescent above the trees, a line of fading
// sunset and a spray of stars distinguish the bonus from daytime practice.
const dusk = /* glsl */ `
  varying vec3 pos;
  void main() {
    vec3 d = normalize(pos);
    float horizon = max(0., d.y + .03);
    vec3 c = mix(vec3(.16,.054,.21), vec3(.006,.017,.096), smoothstep(.06,.46,horizon));
    c += vec3(.72,.17,.039)*exp(-horizon*12.);
    vec2 uv = d.xz/(1.+abs(d.y))*74.;
    vec2 cell = floor(uv);
    vec2 noise = fract(sin(mat2(32.68,67.17,18.31,54.3)*cell)*6732.7);
    float star = length(fract(uv)-.8*noise-.1);
    c += vec3(1.,.83,.52) * (1.-smoothstep(.005,.065,star)) * noise.x * smoothstep(.06,.25,d.y);
    float r = distance(d, normalize(vec3(1.,.34,-.87)));
    float cut = distance(d, normalize(vec3(1.,.37,-.81)));
    c += vec3(1.,.89,.59) * (.22*exp(-r*10.) + (1.-smoothstep(.069,.072,r))*smoothstep(.062,.065,cut));
    gl_FragColor = vec4(c,1.);
    #include <colorspace_fragment>
  }
`;

// Each ramp is one mesh. The beads sit at the exact goal height, while
// scouts mark the start of the transition and the two swarms trace citrus.
function swarm(ramp: Ramp) {
  const positions: number[] = [], details: number[] = [];
  const { width, dir, height } = ramp;
  const rim = height + (ramp.y ?? 0);
  function light(x:number, y:number, z:number, radius:number, kind:number, elevated=true) {
    positions.push(ramp.x + dir*x, rim + y, ramp.z + z);
    details.push(radius, kind, elevated ? 1 : 0, positions.length * 1.147);
  }
  const edge = height + .38;
  for (let i=-16; i<=16; i++) {
    light(edge, 0, i*width/34, i%4===0 ? .31 : .18, 0);
  }
  for (const sign of [-1,1]) {
    const mid = sign*width*.238;
    for (let i=0; i<28; i++) {
      const angle = i*Math.PI/14;
      light(edge,.98*Math.sin(angle),mid+1.03*Math.cos(angle),i%7===0 ? .46 : .24,1);
    }
    for (let i=1; i<8; i++) {
      const t=i/8;
      light(edge, .99+.47*t+.14*Math.sin(t*Math.PI), mid+sign*.73*t, .27, 2);
    }
    light(edge,.06,mid,1.12,3);
    // An ascending trail along either side leaves the centre of the pipe clear.
    for (let i=0; i<16; i++) {
      const a = i*Math.PI/30;
      light((height-.17)*Math.sin(a),-(height-.17)*Math.cos(a),sign*width*.36,.21,2,false);
    }
    for (let i=0; i<29; i++) {
      const a = i*2.4+sign;
      light(Math.sin(a)*1.9, Math.cos(a*1.17)*2.28+.36, sign*width*(.18+.28*(i%13)/13),
        .13+.093*(i%5),4,false);
    }
  }
  const plane = new PlaneGeometry(2,2);
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex(plane.index);
  geometry.setAttribute('position',plane.attributes.position!);
  geometry.setAttribute('anchor',new InstancedBufferAttribute(new Float32Array(positions),3));
  geometry.setAttribute('detail',new InstancedBufferAttribute(new Float32Array(details),4));
  geometry.instanceCount = positions.length/3;
  const uniforms = { time:{value:0}, goal:{value:0} };
  const material = new ShaderMaterial({
    uniforms, transparent:true, depthWrite:false,
    vertexShader: /* glsl */ `
      attribute vec3 anchor;
      attribute vec4 detail;
      uniform float time, goal;
      varying vec2 q;
      varying float kind, beat, pulse;
      void main(){
        q = position.xy;
        kind = detail.y;
        beat = sin(time*8.+detail.w);
        pulse = .89+.11*sin(time*2.7+detail.w);
        vec3 p = anchor;
        p.y += goal*detail.z;
        if (kind > 3.5) {
          p += vec3(cos(time+detail.w),sin(1.21*time+detail.w),sin(.76*time+detail.w))*.38;
        }
        vec4 eye = modelViewMatrix*vec4(p,1.);
        float size = detail.x * pulse;
        // Keep a clear view of Spike when the camera swings through a swarm.
        if (kind > 3.5) size *= smoothstep(1.,4.,-eye.z);
        eye.xy += q * size;
        gl_Position = projectionMatrix*eye;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 q;
      varying float kind, beat, pulse;
      void main(){
        float r = length(q);
        float glow = max(0.,1.-r);
        float core = 1.-smoothstep(.13,.24,r);
        vec3 amber = vec3(1.,.46,.012);
        vec3 ink = kind==2. ? vec3(.19,1.,.66) : amber;
        if (kind>2.5) {
          vec2 wing = vec2(abs(q.x),q.y);
          wing -= vec2(.31,.21+.07*beat);
          wing.y -= wing.x*.61;
          float blade = 1.-smoothstep(.86,1.,length(wing*vec2(4.,7.)));
          core = max(core,blade*.84);
        }
        gl_FragColor = vec4(mix(ink,vec3(1.,1.,.62),core),max(core,glow*glow*pulse));
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new Mesh(geometry,material);
  mesh.name = 'fireflies_'+dir;
  mesh.frustumCulled = false;
  return { mesh, dir, uniforms };
}

/** Attach once to the bonus scene. The regular stage disposer owns the meshes. */
export function fireflyArt(scene: Scene, world: World) {
  const violet = new Color(0x807dba);
  scene.fog?.color.setHex(0x866591);
  scene.traverse(node => {
    if (node instanceof HemisphereLight) node.color.setHex(0x9fc2ff);
    if (node instanceof DirectionalLight) node.color.setHex(0xffbc89);
  });
  const tinted = new Set<MeshBasicMaterial | MeshStandardMaterial>();
  world.scene.traverse(node => {
    if (!(node instanceof Mesh) || !node.visible) return;
    const mat = node.material;
    if (mat instanceof ShaderMaterial && node.name === 'sky_cerrado') {
      mat.fragmentShader = dusk;
      mat.needsUpdate = true;
    }
    if ((mat instanceof MeshBasicMaterial || mat instanceof MeshStandardMaterial) && !tinted.has(mat)) {
      mat.color.multiply(violet);
      tinted.add(mat);
    }
  });
  const swarms = world.ramps.filter(r=>r.halfpipe).map(swarm);
  for (const {mesh} of swarms) scene.add(mesh);
  return (jam:Fireflies, reduced:boolean) => {
    for (const {mesh,dir,uniforms} of swarms) {
      mesh.visible = !jam.side || jam.side === dir || jam.won;
      uniforms.time.value = reduced ? 0 : jam.elapsed*dt;
      uniforms.goal.value = jam.target;
    }
  };
}
