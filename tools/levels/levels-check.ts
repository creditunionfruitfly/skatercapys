import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { checkPark } from './testpark.ts';
import { checkPantanal, loadLevel } from './pantanal.ts';
import { checkVenue } from './tour.ts';
import flags from '../../data/flags.json' with { type: 'json' };
import { extname, join, parse, relative, sep } from 'node:path';
import { ASSET_EXTENSIONS, checkSidecar } from '../provenance/sidecar.ts';

const stages = new Set<string>();
const licenses = new Set(['original','CC0-1.0','CC-BY-4.0']);
const downloads = new Map<string, number>();
for (const root of ['art/stages', 'public/assets/art/stages']) {
  if (!existsSync(root)) continue;
  for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!file.isFile() || !ASSET_EXTENSIONS.has(extname(file.name).toLowerCase())) continue;
    // Sources live in <stage>/ and a built GLB may also be <stage>.glb.
    const folder = relative(root, file.parentPath).split(sep)[0];
    const id = folder || parse(file.name).name;
    stages.add(id);
    const path = join(file.parentPath, file.name);
    const problems = checkSidecar(readFileSync(path + '.prov.yaml', 'utf8'), licenses, path);
    if (problems.length) throw new Error(path + ': ' + problems.join(', '));
    if (root.startsWith('public/')) downloads.set(id, (downloads.get(id) ?? 0) + statSync(path).size);
  }
}

for (const stage of stages) {
  if ((downloads.get(stage) ?? 0) > 25_000_000) throw new Error('Stage exceeds 25 MB ' + stage);
  const dossier = `docs/references/${stage}.md`;
  if (!statSync(dossier, { throwIfNoEntry: false })?.isFile()) {
    console.error(`Stage "${stage}" has art but is missing ${dossier}.`);
    process.exitCode = 1;
  }
}
if (!process.exitCode) console.log(`Stage dossiers OK (${stages.size} stages with art).`);

if (stages.has('testpark')) await checkPark('public/assets/art/stages/testpark/park.glb');
if (stages.has('pantanal')) console.log('Pantanal OK', checkPantanal(await loadLevel()));
for (const item of flags.flags) {
  if (item.enabled && item.id.startsWith('stage-') && !downloads.has(item.id.slice(6))) {
    throw new Error('No runtime assets for enabled '+item.id);
  }
}
for (const id of downloads.keys()) {
  if (id === 'testpark' || id === 'pantanal') continue;
  console.log(id,checkVenue(await loadLevel('public/assets/art/stages/'+id+'/park.glb'),id));
}
