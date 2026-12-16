import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  CanvasTexture, DirectionalLight, Group, HemisphereLight, Mesh, PerspectiveCamera, Scene,
  SkinnedMesh, SRGBColorSpace, type MeshStandardMaterial,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { stageArt } from '../../src/stages/stage-art.ts';
import { deckPreview } from '../../src/stages/deck-art.ts';

// Node has no Canvas2D. Record the paint commands so we can compare each
// printed design with its selector, independently of pixel antialiasing.
function canvasStub() {
  vi.stubGlobal('Path2D',class {
    path?: string;
    constructor(path?: string) { this.path = path; }
    roundRect() {}
  });
  vi.stubGlobal('document',{createElement:()=>{
    const paths:string[] = [];
    const context = {
      fillStyle:'', scale(){}, save(){}, restore(){}, translate(){}, clip(){}, beginPath(){},
      arc(){}, fillRect(){}, stroke(){},
      fill(p?:{path?:string}) { if (p?.path) paths.push(context.fillStyle + p.path); },
    };
    return {paths,getContext:()=>context,setAttribute(){}};
  }});
}

afterEach(()=>vi.unstubAllGlobals());

function printPaths(image:unknown) {
  return (image as {paths:string[]}).paths;
}

it('offers the two new prints alongside all three original previews',()=>{
  canvasStub();
  const cards = ['default','tray','briefcase','sunbird','moonriver'].map(deckPreview);
  for (const card of cards) expect([card.width,card.height]).toEqual([320,104]);
  expect(printPaths(cards[3])).not.toEqual(printPaths(cards[4]));
});

describe.each([0,1])('Spike LOD %i',lod=>{
  it.each(['sunbird','moonriver'])('prints both sides of %s without altering the rig or hardware',async deck=>{
    const glb=readFileSync('public/assets/art/characters/spike_lod'+lod+'.glb');
    const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const {scene:actor}=await loader.parseAsync(Uint8Array.from(glb).buffer,'');
    const board=actor.getObjectByName('Board_SM') as SkinnedMesh;
    const body=actor.getObjectByName('Body_SM') as Mesh;
    const material=body.material;
    const geometry=board.geometry;
    const colors=geometry.getAttribute('color').clone();
    const positions=geometry.getAttribute('position').clone();
    const joints=geometry.getAttribute('skinIndex');
    const rig=board.skeleton;
    const count=()=>actor.getObjectsByProperty('isMesh',true).length;
    const before=count();
    canvasStub();
    stageArt(new Scene(),actor,new PerspectiveCamera(),new Group(),
      new DirectionalLight(),new HemisphereLight(),'pantanal',deck);
    expect(count()).toBe(before);
    expect(body.material).toBe(material);
    expect(board.material).not.toBe(material);
    expect(board.skeleton).toBe(rig);
    expect(board.geometry).toBe(geometry);
    expect(geometry.getAttribute('position').array).toEqual(positions.array);

    const uv=geometry.getAttribute('uv'), color=geometry.getAttribute('color');
    let upper = 0, lower = 0;
    for(let i=0;i<positions.count;i++){
      if (uv.getY(i)>.1) {
        expect(rig.bones[joints.getX(i)]!.name).toBe('Board');
        if(geometry.getAttribute('normal').getY(i)>0) upper++;
        else lower++;
      } else if (rig.bones[joints.getX(i)]!.name!=='Board' || Math.abs(positions.getZ(i))<.04) {
        expect([color.getX(i),color.getY(i),color.getZ(i)]).toEqual([colors.getX(i),colors.getY(i),colors.getZ(i)]);
      }
    }
    expect(upper).toBeGreaterThan(0);
    expect(lower).toBe(upper);
    const map=(board.material as MeshStandardMaterial).map!;
    expect(map).toBeInstanceOf(CanvasTexture);
    expect(map.colorSpace).toBe(SRGBColorSpace);
    const preview=deckPreview(deck);
    const design = printPaths(map.image);
    expect(design.length).toBeGreaterThan(4);
    expect(design).toEqual(printPaths(preview));
    map.dispose();
    rig.dispose();
  });
});
