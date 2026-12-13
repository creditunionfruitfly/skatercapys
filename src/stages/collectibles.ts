import {
  CanvasTexture, Group, Mesh, MeshStandardMaterial, SphereGeometry, Sprite, SpriteMaterial,
  SRGBColorSpace, type Object3D,
} from 'three';

// glTF markers carry the authoritative pickup center. Only the artwork bobs.
function letter(char: string) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.translate(96,96);
  ctx.rotate(-.14);
  ctx.fillStyle = '#1b1714';
  ctx.fillRect(-77,-77,154,154);
  ctx.fillStyle = '#ffca42';
  ctx.fillRect(-71,-71,142,142);
  ctx.fillStyle = '#d62d23';
  ctx.fillRect(-66,-66,132,132);
  ctx.textAlign = 'center';
  ctx.font = 'italic 1000 144px system-ui';
  ctx.fillStyle = '#191511';
  ctx.fillText(char,0,57);
  ctx.fillStyle = '#fff6d9';
  ctx.fillText(char,-6,49);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  const sprite = new Sprite(new SpriteMaterial({map,transparent:true,depthWrite:false}));
  sprite.scale.setScalar(1.6);
  return sprite;
}

function fruit() {
  const group = new Group();
  const gold = new Mesh(new SphereGeometry(.42,16,10),
    new MeshStandardMaterial({color:0xffc30a,roughness:.28,emissive:0x884400}));
  gold.scale.y = .93;
  const leaf = new Mesh(new SphereGeometry(.16,8,6),new MeshStandardMaterial({color:0x65952c}));
  leaf.scale.set(1.4,.48,.62);
  leaf.rotation.z = .48;
  leaf.position.set(.12,.44,0);
  group.add(gold,leaf);
  return group;
}

export function collectibles(park: Object3D) {
  const tokens: {name:string; art:Object3D; y:number}[] = [];
  park.traverse(node => {
    if (!node.name.startsWith('letter_') && node.name !== 'yuzu_golden') return;
    const art = node.name === 'yuzu_golden' ? fruit() : letter(node.name.split('_')[1]!);
    node.getWorldPosition(art.position);
    park.worldToLocal(art.position);
    tokens.push({name:node.name, art, y:art.position.y});
  });
  for (const {art} of tokens) park.add(art);
  return {
    update(tick:number, picked:ReadonlySet<string>, reduced:boolean) {
      for (const {name,art,y} of tokens) {
        art.visible = !picked.has(name);
        art.position.y = y + (reduced ? 0 : .105*Math.sin(tick/24+y));
        if (art instanceof Group) art.rotation.y = reduced ? 0 : tick/44;
      }
    },
    dispose() {
      for (const {art} of tokens) if (art instanceof Sprite) {
        art.material.map?.dispose();
        art.material.dispose();
      }
    },
  };
}
