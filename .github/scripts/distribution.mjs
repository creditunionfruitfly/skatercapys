import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import product from '../../package.json' with { type: 'json' };
import music from '../../audio/music/tracks.json' with { type: 'json' };

const sha = data => createHash('sha256').update(data).digest('hex');
const read = path => readFileSync(path,'utf8');
export function validate(dir,target) {
  const get = file => read(join(dir,file));
  const stamp = JSON.parse(get('version.json'));
  if (stamp.version !== product.version || stamp.channel !== target || !/^[a-f0-9]{40}$/.test(stamp.commit)) throw Error('Invalid build identity');
  const html = get('index.html');
  const prefix = target === 'itch' ? './bundle/' : '/bundle/';
  if (!html.includes('src="'+prefix) || /(?:src|href)="(?!data:|\.\/bundle\/|\/bundle\/)/.test(html)
    || (target === 'itch' && /(?:src|href)="\//.test(html))) throw Error('Incorrect base');
  const manifest = JSON.parse(get('manifest.json'));
  const keys = Object.keys(manifest);
  if (keys.filter(k=>k.endsWith('/park.glb')).length !== 13 ||
    music.tracks.some(t=>!manifest['audio/music/'+t.file]) || !manifest['art/films/intro.mp4'] ||
    !manifest['art/films/intro-720p.mp4']) throw Error('Incomplete runtime');
  const files = new Set(['index.html','version.json','manifest.json','notices.txt']);
  for (const [name,path] of Object.entries(manifest)) {
    if (!/^pool\/[a-f0-9]{64}\.[a-z0-9]+$/.test(path) || name.includes('..') ||
      !/^(audio|art)\//.test(name)) throw Error('Unexpected pool entry '+name);
    if (sha(readFileSync(join(dir,path))) !== path.slice(5,69)) throw Error('Asset digest mismatch '+name);
    files.add(path);
  }
  let size = 0;
  for (const entry of readdirSync(dir,{recursive:true,withFileTypes:true})) {
    if (entry.isDirectory() && ['pool','bundle'].includes(entry.name)) continue;
    const path = join(entry.parentPath,entry.name).slice(dir.length+1).replaceAll('\\','/');
    if (!entry.isFile() || path.length>240 || (!files.has(path) && !/^bundle\/[\w-]+\.(js|css)$/.test(path)))
      throw Error('Unexpected file '+path);
    const bytes = readFileSync(join(dir,path));
    if (bytes.length>200e6 || !bytes.length || bytes.subarray(0,64).toString().startsWith('version https://git-lfs.'))
      throw Error('Invalid file '+path);
    size += bytes.length;
    files.add(path);
  }
  if (files.size>1000 || size>500e6) throw Error('HTML5 package exceeds budget');
  return { ...stamp, size, assets:keys.length, files:[...files].sort() };
}

async function buildPackage(target) {
  if (!['native','itch'].includes(target)) throw Error('Expected native or itch');
  process.env.SK8_TARGET = target;
  const { build } = await import('vite');
  await build();
  const dir = resolve('candidate',target);
  writeFileSync(join(dir,'notices.txt'), [read('CREDITS.md'),
    ...music.tracks.map(t=>t.title+' — '+t.artist), 'Three.js',read('node_modules/three/LICENSE'),
    'three-mesh-bvh',read('node_modules/three-mesh-bvh/LICENSE')].join('\n'));
  const { files, ...meta } = validate(dir,target);
  console.log(meta);
  if (target !== 'itch') return;
  mkdirSync('itch/builds',{recursive:true});
  const file = 'Sk8rCapys-'+product.version+'-HTML5.zip';
  const out = resolve('itch/builds',file);
  execFileSync('zip',['-XqFS',out,...files],{cwd:dir});
  execFileSync('unzip',['-tq',out]);
  const bytes = readFileSync(out);
  const sha256 = sha(bytes);
  writeFileSync(out+'.sha256',sha256+'  '+file+'\n');
  writeFileSync(out+'.json',JSON.stringify({...meta,sha256,compressed:bytes.length},null,2)+'\n');
  console.log(file,sha256);
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) await buildPackage(process.argv[2]);
