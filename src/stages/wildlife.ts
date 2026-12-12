import {
  CircleGeometry, DoubleSide, Mesh, MeshBasicMaterial, MeshStandardMaterial, ShaderMaterial,
  Vector3, type Object3D,
} from 'three';

const atmosphere = /* glsl */ `
  varying vec3 pos;
  uniform float phase;
  uniform bool sunrise;
  float hash(vec2 p) {
    vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float field(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i + vec2(1.,0.)), f.x),
               mix(hash(i + vec2(0.,1.)),hash(i + vec2(1.)),f.x), f.y);
  }
`;

const sky = /* glsl */ `
  void main() {
    vec3 d = normalize(pos);
    vec3 sun = normalize(sunrise ? vec3(-1.,.19,0.) : vec3(-.52,.82,.54));
    float h = max(0.,d.y);
    vec3 blue = mix(vec3(.43,.83,.93),vec3(.027,.27,.63),smoothstep(.04,.88,h));
    vec2 q = 1.8*d.xz/(h+.065) + vec2(.004*phase,0.);
    float n = field(q) + .41*field(2.41*q) + .18*field(5.1*q) + .065*field(13.*q);
    vec3 clouds = mix(vec3(.68,.83,.91),vec3(1.,.973,.877),smoothstep(.78,1.22,n));
    blue = mix(blue, clouds, smoothstep(.866,1.025,n) * smoothstep(.02,.2,h));
    vec3 c = mix(vec3(1.,.816,.53),blue,smoothstep(0.,.214,h));
    if (sunrise) {
      vec3 rose = mix(vec3(1.,.42,.16),vec3(.46,.24,.48),smoothstep(.09,.57,h));
      c = mix(rose,c,smoothstep(.02,.64,h)*.7+.26);
    }
    float r = length(d-sun);
    if (sunrise) c += vec3(1.,.56,.18)*.53*exp(-r*2.75);
    c += vec3(1.,.77,.46)*(.63*exp(-r*5.) + 1.-smoothstep(.06,.064,r));
    gl_FragColor = vec4(c,1.);
    #include <colorspace_fragment>
  }
`;

const water = /* glsl */ `
  uniform vec3 ferry;
  void main() {
    vec3 dir = normalize(cameraPosition - pos);
    vec2 uv = pos.xz;
    vec2 w = uv*vec2(.95,2.85);
    float wind = field(w*.55 + vec2(-.25,.25)*phase);
    float ripples = field(w + wind + vec2(.45,.14)*phase);
    float fine = field(3.81*w + .72*phase + 1.3*wind);
    float wave = .29*wind + .54*ripples + .17*fine;
    float edge = 1. - max(0.,dir.y);
    vec3 deep = mix(vec3(.019,.15,.142),vec3(.069,.399,.33),wave);
    vec3 sheen = mix(vec3(.035,.24,.189),vec3(.482,.796,.818),smoothstep(.34,.93,wave));
    vec3 c = mix(deep,sheen,edge);
    // Soft dock shade, high glints and a small bow wave as the taxi crosses.
    if (sunrise) {
      float streak = exp(-abs(dir.z + .13*(wind-.5))*8.)*max(dir.x,0.);
      c = mix(c,vec3(.64,.31,.16),.24+streak*.55);
      c += vec3(1.,.54,.11)*streak*smoothstep(.36,.73,wave);
    }
    float channel = min(abs(uv.y-10.),abs(uv.y-16.));
    c *= mix(.51,1.,smoothstep(.05,1.42,channel + .21*wave));
    float rim = length((uv-vec2(-4.,13.5))*vec2(1.,1.15));
    float ring = smoothstep(.77,.97,cos(39.*rim-3.5*phase+1.9*fine));
    c *= mix(.45,1.,smoothstep(.06,.48,rim));
    c += .145*ring*(1.-smoothstep(.18,.72,rim));
    float highlight = smoothstep(.752,.847,wave) * (.48+.52*edge);
    c += vec3(.81,.76,.5)*highlight;
    vec2 v = uv-ferry.xz;
    float bow = abs(abs(v.x)+.29*v.y-.52);
    float wake = (1.-smoothstep(.025,.14,bow))*smoothstep(-3.,.3,v.y)*(1.-smoothstep(1.,1.6,v.y));
    c += wake*vec3(.71,.89,.72)*smoothstep(.24,.78,wave);
    c = mix(c,vec3(1.,.816,.53),smoothstep(32.,90.,distance(pos,cameraPosition)));
    gl_FragColor = vec4(c,1.);
    #include <colorspace_fragment>
  }
`;

const smooth = (t: number) => {
  const u = Math.min(1, Math.max(0,t));
  return u*u*(3-2*u);
};

/** Update after the paired clips. Only the rendered model dips to meet the channel. */
export function wildlife(park: Object3D, skater: Object3D, sunrise = false) {
  const caiman = park.getObjectByName('animal_caiman')!;
  const neck = park.getObjectByName('animal_head')!;
  const tail = park.getObjectByName('animal_tail')!;
  const egret = park.getObjectByName('animal_egret')!;
  const head = skater.getObjectByName('Head')!;
  const perches: Object3D[] = [], boats: Object3D[] = [], fans: Object3D[] = [], tokens: Object3D[] = [];
  const phase = { value: 0 }, ferry = { value: new Vector3(0,0,-200) };
  park.traverse(node => {
    if (!(node instanceof Mesh)) return;
    const name = node.name;
    if (name.startsWith('animal_jabiru_')) perches.push(node);
    if (name.startsWith('surface_boat_')) boats.push(node);
    if (name.startsWith('fan_')) fans.push(node);
    if (name.startsWith('token_')) tokens.push(node);
    if (name === 'water_marsh' || name === 'sky_cerrado') {
      const backdrop = name === 'sky_cerrado';
      node.frustumCulled = false;
      node.renderOrder = backdrop ? 20 : 10;
      node.material = new ShaderMaterial({
        uniforms: { phase, ferry, sunrise: { value: sunrise } },
        side: DoubleSide, depthWrite: !backdrop,
        vertexShader: `varying vec3 pos;
          void main() {
            pos = (modelMatrix*vec4(position,1.)).xyz;
            gl_Position = projectionMatrix*viewMatrix*vec4(pos${backdrop ? ' + cameraPosition' : ''},1.);
          }`,
        fragmentShader: atmosphere + (backdrop ? sky : water),
      });
    }
    const mat = node.material;
    // GLTFLoader exposes the UV1 bake as linear occlusion. MeshBasicMaterial can use all three channels.
    if (mat instanceof MeshStandardMaterial && mat.aoMap) {
      node.material = new MeshBasicMaterial({
        map: mat.map, vertexColors: true, side: mat.side, lightMap: mat.aoMap, lightMapIntensity: Math.PI,
      });
      mat.dispose();
    }
    if (node.material.map) node.material.map.anisotropy = 4;
  });
  const shadow = new Mesh(new CircleGeometry(1,22),new MeshBasicMaterial({
    color: 0x281914, transparent: true, opacity: .36, depthWrite: false,
  }));
  shadow.geometry.scale(.42,1.63,1).rotateX(-Math.PI/2);
  shadow.position.set(.046,.014,-.015);
  caiman.add(shadow);
  const skull = new Vector3();
  const start = new Vector3();
  const landing = new Vector3();
  let riding = false, changed = -240, lastZ = 0;
  return (tick: number, rail: string, reduced = false) => {
    const t = phase.value = reduced ? 0 : tick/60;
    const active = rail === 'rail_caiman';
    if (tick <= 1) { riding = false; changed = -240; lastZ = 0; }
    if (active !== riding) {
      riding = active;
      changed = tick;
      start.copy(egret.position);
      lastZ = caiman.position.z;
    }
    const elapsed = tick-changed;
    const z = riding ? skater.position.z : lastZ*(1-smooth((elapsed-15)/132));
    const dip = -.64*smooth((z-10)/1.55)*smooth((16-z)/1.55);
    const moving = riding || z > .05;
    if (riding) skater.position.y += dip;
    caiman.position.set(-16,dip,z);
    caiman.rotation.y = !riding && lastZ > 0 ? Math.PI*smooth(elapsed/15)*(1-smooth((elapsed-125)/22)) : 0;
    tail.rotation.y = Math.sin(t*(moving ? 9 : 2.1))*(moving ? .31 : .099);
    neck.rotation.x = -.041+.034*Math.sin(t*3.2);
    neck.rotation.y = .085*Math.sin(t*1.7);
    shadow.visible = dip === 0;
    if (dip < 0) ferry.value.copy(caiman.position);
    else ferry.value.set(0,0,-200);
    if (riding) {
      head.getWorldPosition(skull);
      landing.copy(skull).y += .177;
    } else {
      landing.set(0,.397,.696);
      caiman.localToWorld(landing);
    }
    const u = reduced ? 1 : smooth(elapsed/21);
    egret.position.lerpVectors(start,landing,u).y += Math.sin(Math.PI*u)*.41;
    egret.rotation.y = caiman.rotation.y + .22*Math.sin(t*3.15);
    egret.scale.y = 1+.045*Math.sin(t*8.1);
    for (const [i,bird] of perches.entries()) {
      const heading = sunrise && bird.name === 'animal_jabiru_3' ? .16 : i*1.71;
      bird.rotation.y = heading+.25*Math.sin(t*1.23+i*.2);
    }
    for (const [i,boat] of boats.entries()) {
      boat.position.y = -.55+.036*Math.sin(t*1.65+i);
      boat.rotation.x = .039*Math.sin(t*1.21+2*i);
    }
    for (const [i,fan] of fans.entries()) fan.rotation.x = t*(i ? -.8 : .69);
    for (const item of tokens) {
      item.position.y = .07*Math.sin(3.26*t);
      item.rotation.y = t*1.07;
    }
  };
}
