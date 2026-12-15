// Builds the Pages site: dist/ at the root, plus the newest snapshots of two
// milestone (its latest v0.<n>.x release) at m<n>/, and builds.json listing them.
// A snapshot that fails to download fails the deploy rather than vanish from it.
//
// Usage: node .github/scripts/assemble-site.mjs <dist> <out> [--no-snapshots]
// Needs the GitHub CLI with GH_TOKEN set, unless --no-snapshots is given.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [dist, out, ...options] = process.argv.slice(2);

const run = (command, args) =>
  execFileSync(command, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

/** An immutable revision keeps the same numbered phase gate and patch. */
export function snapshotVersion(tag) {
  const match = /^v0\.(\d+)\.(\d+)(?:\+rev\.([1-9]\d*))?$/.exec(tag);
  if (!match) return;
  return { milestone: Number(match[1]), patch: Number(match[2]), revision: Number(match[3] ?? 0) };
}

/** Keep the most recent patch and revision of the last two milestones. */
export function newestSnapshotTags(tagNames) {
  const newest = new Map();
  for (const tag of tagNames) {
    const version = snapshotVersion(tag);
    if (!version) continue;
    const { milestone, patch, revision } = version;
    const current = newest.get(milestone);
    if (!current || patch > current.patch || (patch === current.patch && revision > current.revision)) {
      newest.set(milestone, { tag, patch, revision });
    }
  }
  return [...newest].sort(([a], [b]) => a - b).slice(-2).map(([milestone, { tag }]) => ({ milestone, tag }));
}

function download(tag, milestone, work) {
  const zip = `site-m${milestone}.zip`;
  run('gh', ['release', 'download', tag, '--pattern', zip, '--dir', work]);
  const dir = join(work, `m${milestone}`);
  run('unzip', ['-q', join(work, zip), '-d', dir]);
  return dir;
}

function verifySite(dir) {
  let bytes = 0;
  for (const file of readdirSync(dir, { withFileTypes: true, recursive: true })) {
    if (file.isDirectory()) continue;
    const path = join(file.parentPath, file.name);
    if (!file.isFile()) throw new Error(`Unexpected site entry ${path}`);
    const data = readFileSync(path);
    if (data.subarray(0, 64).toString().startsWith('version https://git-lfs.github.com/spec/')) {
      throw new Error(`LFS pointer at ${path}`);
    }
    bytes += data.length;
  }
  if (bytes > 1_000_000_000) throw new Error(`Site exceeds 1 GB (${bytes} bytes)`);
  return bytes;
}

export function assemble(source, destination, tags, getBuild = download) {
  const work = mkdtempSync(join(tmpdir(), 'skater-gates-'));
  const builds = [];
  const seen = new Set();
  function add(dir, gate) {
    const info = readJson(join(dir, 'version.json'));
    const channel = gate ? `m${gate.milestone}` : '';
    if (gate && info.channel !== channel) throw new Error(`Wrong channel for ${gate.tag}`);
    const target = join(destination, channel);
    cpSync(dir, target, { recursive: true, filter: path => path !== join(dir, 'pool') });
    if (gate) {
      const index = join(target, 'index.html');
      const html = readFileSync(index, 'utf8');
      if (!/<html\b/.test(html)) throw new Error(`Invalid gate page for ${channel}`);
      writeFileSync(index, html.replace(/<html\b/, '<html data-shared-pool'));
    }
    const manifest = readJson(join(dir, 'manifest.json'));
    for (const path of new Set(Object.values(manifest))) {
      if (!/^pool\/[a-f0-9]{64}\.[a-z0-9]+$/.test(path)) throw new Error(`Invalid pool path ${path}`);
      const file = join(dir, path);
      const digest = createHash('sha256').update(readFileSync(file)).digest('hex');
      if (!path.startsWith(`pool/${digest}.`)) throw new Error(`Wrong digest for ${file}`);
      if (!seen.has(path)) cpSync(file, join(destination, path));
      seen.add(path);
    }
    builds.push({ ...info, path: gate ? `${channel}/` : './', tag: gate?.tag });
  }
  try {
    rmSync(destination, { recursive: true, force: true });
    mkdirSync(join(destination, 'pool'), { recursive: true });
    add(source);
    for (const gate of newestSnapshotTags(tags)) add(getBuild(gate.tag, gate.milestone, work), gate);
    writeFileSync(join(destination, 'builds.json'), JSON.stringify({ generatedAt: new Date().toISOString(), builds }, null, 2) + '\n');
    return { builds, bytes: verifySite(destination), assets: seen.size };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

function main() {
  if (!dist || !out) throw new Error('Usage: node .github/scripts/assemble-site.mjs <dist> <out> [--no-snapshots]');
  const releases = options.includes('--no-snapshots') ? [] :
    JSON.parse(run('gh', ['release', 'list', '--limit', '1000', '--exclude-drafts', '--json', 'tagName']));
  const { builds, bytes, assets } = assemble(dist, out, releases.map(entry => entry.tagName));
  console.log(`Assembled ${out}: ${builds.map(build => build.path).join(', ')} (${bytes} bytes, ${assets} shared files)`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
