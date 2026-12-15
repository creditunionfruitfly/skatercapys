import {
  BackSide, BoxGeometry, CanvasTexture, Color, Fog, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry,
  ShaderMaterial, SphereGeometry, SRGBColorSpace,
  type DirectionalLight, type HemisphereLight, type Object3D, type PerspectiveCamera, type Scene,
} from 'three';

// Horizon, zenith, sunlight, bounce, key strength and direction of the sun.
const palettes:Record<string,[number,number,number,number,number,number]> = {
  'sao-paulo':[0xffe6cd,0x68a4d3,0xffe7be,0xd6afa4,2.2,-.45],
  copacabana:[0xfff2d9,0x1696d9,0xfff3d2,0xeab77c,2.4,.32],
  morro:[0xffab69,0x745897,0xffb565,0x976b7c,2.6,.12],
  itaipu:[0xc4e5eb,0x4784ac,0xf5ffff,0x90c5cf,1.85,-.35],
  capivarao:[0xd19cae,0x1e2653,0xffffff,0xa6b38c,2.4,.2],
  'rio-airport':[0xffdfae,0x4a83b9,0xffe2a9,0x9ea4b2,2.45,-.2],
  'neon-lounge':[0x622857,0x110f32,0xff9bd0,0x8d62c0,1.75,-.42],
  sugarloaf:[0xcde7ff,0x2a76cf,0xffead7,0x95b4c0,2.1,.45],
  amazon:[0xbcd89f,0x5aabc7,0xffec9a,0x579762,2.2,-.24],
  brasilia:[0xffe2bb,0x388adc,0xffe8bf,0xacc0c7,2.2,.5],
  onsen:[0xffd0af,0x9a79ce,0xffdaa8,0xf4b5b7,1.85,.15],
};

function dressBoard(skater:Object3D, deck:string) {
  const board = skater.getObjectByName('Board');
  if (!board || !['tray','briefcase'].includes(deck)) return;
  const metal = new MeshStandardMaterial({color:0xe9ae53,metalness:.3});
  const outer = new MeshStandardMaterial({color:deck==='tray'?0x33bec3:0x693321});
  const inset = new MeshStandardMaterial({color:deck==='tray'?0xbaf7ed:0x281b18});
  function trim(x:number,y:number,z:number,w:number,h:number,d:number,material:MeshStandardMaterial) {
    const part = new Mesh(new BoxGeometry(w,h,d),material);
    part.position.set(x,y,z);
    board!.add(part);
  }
  trim(0,0,0,.8,.034,.292,outer);
  trim(0,.018,0,.74,.005,.25,inset);
  for (const sign of [-1,1]) {
    if (deck==='tray') {
      trim(.39*sign,.022,0,.025,.02,.29,outer);
      trim(0,.022,.138*sign,.78,.02,.019,outer);
      trim(.15*sign,.022,0,.02,.012,.26,outer);
    } else {
      trim(.227*sign,.002,0,.034,.042,.297,metal);
      trim(0,.003,.158*sign,.12,.018,.04,metal);
    }
  }
}

function billboard(text:string,x:number,y:number,z:number,angle:number,width:number,ink:string) {
  const surface=document.createElement('canvas');
  surface.width=1024;
  surface.height=192;
  const ctx=surface.getContext('2d')!;
  ctx.fillStyle=ink;
  ctx.fillRect(0,0,1024,192);
  ctx.fillStyle='#fff7dd';
  for(let i=0;i<6;i++) for(let row=0;row<2;row++) {
    ctx.fillRect(i*32,32*((i+row)%2)+row*64,32,32);
    ctx.fillRect(992-i*32,32*((i+row)%2)+row*64,32,32);
  }
  ctx.fillRect(0,177,1024,8);
  ctx.font='italic 1000 106px Impact, system-ui';
  ctx.textAlign='center';
  ctx.fillText(text,512,132,598);
  const map=new CanvasTexture(surface);
  map.colorSpace=SRGBColorSpace;
  const sign=new Mesh(new PlaneGeometry(width,width*192/1024),new MeshBasicMaterial({map}));
  sign.position.set(x,y,z);
  sign.rotation.y=angle;
  return sign;
}

function signs(scene:Scene,stage:string) {
  const board = (label:string,x:number,y:number,z:number,angle:number,width:number,ink:string)=>{
    scene.add(billboard(label,x,y,z,angle,width,ink));
  };
  if (stage==='sao-paulo') {
    board('COLÉGIO IPÊ',-8,5.5,-31.23,0,13,'#007c76');
    board('CANTINA',0,4.4,31.22,Math.PI,10,'#c9442d');
    board('GINÁSIO',16,8.5,31.22,Math.PI,12,'#174b85');
  }
  if (stage==='capivarao') {
    for (const sign of [-1,1]) {
      board('CAPIVARÃO',sign*42.6,9,0,-sign*Math.PI/2,22,'#136247');
      board('VAI, SPIKE!',0,10,sign*30.3,sign<0?0:Math.PI,21,'#db492c');
    }
  }
}

export function stageArt(scene:Scene,skater:Object3D,camera:PerspectiveCamera,park:Object3D,
  key:DirectionalLight,fill:HemisphereLight,stage:string,deck='default') {
  dressBoard(skater,deck);
  const palette = palettes[stage];
  skater.traverse(node=>{ if (node instanceof Mesh) node.castShadow = true; });
  park.traverse(node=>{
    if (!(node instanceof Mesh) || !node.visible) return;
    node.receiveShadow=true;
    node.castShadow=/^(architecture|vegetation|surface_metal|surface_wood)/.test(node.name);
  });
  if (!palette) {
    key.position.normalize().multiplyScalar(80);
    key.shadow.mapSize.setScalar(2048);
    key.shadow.normalBias = .043;
    key.shadow.intensity = .52;
    Object.assign(key.shadow.camera,{left:-50,right:50,top:50,bottom:-50,near:2,far:170});
    key.shadow.camera.updateProjectionMatrix();
    return;
  }
  signs(scene,stage);
  const [horizon,zenith,light,ground,strength,offset] = palette;
  camera.far = 240;
  camera.updateProjectionMatrix();
  key.color.setHex(light);
  key.intensity = strength;
  key.position.set(.85,stage==='morro'?.26:.74,offset).normalize();
  const sunDirection = key.position.clone();
  // Park light points down toward the bowl, independently of the sky disc.
  key.position.set(.85,stage==='morro'?.65:1.3,offset).normalize().multiplyScalar(90);
  key.shadow.normalBias=.043;
  key.shadow.bias=-.00023;
  key.shadow.intensity=.52;
  key.shadow.mapSize.setScalar(2048);
  Object.assign(key.shadow.camera,{left:-55,right:55,top:55,bottom:-55,near:2,far:180});
  key.shadow.camera.updateProjectionMatrix();
  fill.color.setHex(0xfff6ec);
  fill.groundColor.setHex(ground);
  fill.intensity = 1.65;
  scene.fog = new Fog(horizon,45,116);
  const sky = new Mesh(new SphereGeometry(178,32,20),new ShaderMaterial({
    side:BackSide,depthWrite:false,
    uniforms:{low:{value:new Color(horizon)},high:{value:new Color(zenith)},sun:{value:sunDirection},
      disc:{value:stage!=='neon-lounge' && stage!=='capivarao'}},
    vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
    fragmentShader:`varying vec3 dir;uniform vec3 low,high,sun;uniform bool disc;
      float noise2(vec2 p) {
        vec2 a=floor(p),u=fract(p);
        u=u*u*(3.-2.*u);
        vec4 n=dot(a,vec2(31.1,73.9))+vec4(0.,31.1,73.9,105.);
        vec4 v=fract(sin(n)*43758.545);
        return mix(mix(v.x,v.y,u.x),mix(v.z,v.w,u.x),u.y);
      }
      void main(){
        vec3 d=normalize(dir); float h=smoothstep(-.07,.79,d.y);
        vec3 color=mix(low,high,pow(h,.55));
        if(disc){
          float r=length(d-sun);
          color+=vec3(1.,.79,.47)*(.22*exp(-3.*r)+.74*exp(-13.*r)+1.-smoothstep(.061,.064,r));
          vec2 uv=d.xz/(.19+max(0.,d.y));
          float l=noise2(uv*2.5)+.47*noise2(uv*5.)+.19*noise2(uv*13.)+.075*noise2(uv*31.);
          color=mix(color,vec3(1.,.95,.9),.74*smoothstep(.87,1.4,l)*smoothstep(.025,.19,d.y));
        }
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  }));
  sky.frustumCulled = false;
  sky.renderOrder = 99;
  scene.add(sky);
}
