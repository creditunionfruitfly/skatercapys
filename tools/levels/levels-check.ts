import { existsSync, readdirSync, statSync } from 'node:fs';
import { checkPark } from './testpark.ts';
import { extname, parse, relative, sep } from 'node:path';
import { ASSET_EXTENSIONS } from '../provenance/sidecar.ts';

const stages = new Set<string>();
for (const root of ['art/stages', 'public/assets/art/stages']) {
  if (!existsSync(root)) continue;
  for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!file.isFile() || !ASSET_EXTENSIONS.has(extname(file.name).toLowerCase())) continue;
    // Sources live in <stage>/ and a built GLB may also be <stage>.glb.
    const folder = relative(root, file.parentPath).split(sep)[0];
    stages.add(folder || parse(file.name).name);
  }
}

for (const stage of stages) {
  const dossier = `docs/references/${stage}.md`;
  if (!statSync(dossier, { throwIfNoEntry: false })?.isFile()) {
    console.error(`Stage "${stage}" has art but is missing ${dossier}.`);
    process.exitCode = 1;
  }
}
if (!process.exitCode) console.log(`Stage dossiers OK (${stages.size} stages with art).`);

if (stages.has('testpark')) await checkPark('public/assets/art/stages/testpark/park.glb');
