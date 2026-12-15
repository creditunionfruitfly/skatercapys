import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { makeAssetUrl } from '../../src/core/asset-url.ts';
import { hashAssets } from '../../tools/engine/vite-asset-manifest.ts';
// @ts-expect-error The Pages assembler runs as standalone JavaScript.
import { assemble, newestSnapshotTags } from '../../.github/scripts/assemble-site.mjs';

const scratch: string[] = [];
function directory() {
  const root = mkdtempSync(join(tmpdir(), 'pool-test-'));
  scratch.push(root);
  return root;
}
afterEach(() => {
  for (const dir of scratch.splice(0)) rmSync(dir, { recursive: true, force: true });
});

function fixture(channel: string, art: string) {
  const dir = directory();
  const assets = directory();
  writeFileSync(join(assets, 'board.svg'), art);
  writeFileSync(join(assets, 'music.mp3'), 'same song');
  writeFileSync(join(assets, 'music.mp3.prov.yaml'), 'excluded');
  const manifest = hashAssets(assets);
  mkdirSync(join(dir, 'pool'));
  for (const [name, path] of Object.entries(manifest)) writeFileSync(join(dir, path), readFileSync(join(assets, name)));
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify(manifest));
  writeFileSync(join(dir, 'version.json'), JSON.stringify({ channel }));
  writeFileSync(join(dir, 'index.html'), '<html lang="en"></html>');
  return { dir, manifest };
}

describe('pool URLs and deployment', () => {
  it('uses the full digest at main, decoy and isolated release bases', () => {
    const { manifest } = fixture('main', 'abc');
    expect(Object.keys(manifest)).toEqual(['board.svg', 'music.mp3']);
    for (const base of ['/', '/game/', '/game/m3/', '/game/base-check/']) {
      expect(makeAssetUrl(base, manifest, './board.svg')).toBe(
        base + 'pool/ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad.svg');
    }
    expect(makeAssetUrl('/game', manifest, '/music.mp3')).toBe('/game/' + manifest['music.mp3']);
    for (const bad of ['missing.glb', 'toString']) expect(() => makeAssetUrl('/', manifest, bad)).toThrow(/Unknown asset/);
  });

  it('selects a numbered revision without replacing the base release or promoting a new gate', () => {
    const tags = ['v0.3.9+rev.1', 'v0.3.9', 'v0.3.8+rev.10', 'v0.3.9+rev.0', 'v0.4.0-rc1', 'v0.2.0'];
    const gate = (tag: string) => [{ milestone: 2, tag: 'v0.2.0' }, { milestone: 3, tag }];
    expect(newestSnapshotTags(tags)).toEqual(gate('v0.3.9+rev.1'));
    expect(newestSnapshotTags([...tags, 'v0.3.9+rev.10', 'v0.3.9+rev.2'])).toEqual(gate('v0.3.9+rev.10'));
    expect(newestSnapshotTags(['v0.3.10', ...tags])).toEqual(gate('v0.3.10'));
    expect(newestSnapshotTags(['v0.3.9+rev.0', 'v0.3.9+rev.01', 'v0.3.9+unknown'])).toEqual([]);
  });

  it('combines the newest two numeric gates with main and rebuilds cleanly on rollback', () => {
    const out = directory();
    const main = fixture('main', 'fresh');
    const gates = new Map([['v0.10.11', fixture('m10', 'prior')], ['v0.2.1', fixture('m2', 'prior')]]);
    const tags = ['v0.0.0', 'v0.2.1', 'v0.10.11', 'v0.10.3', 'v0.1.0', 'preview'];
    const { builds, bytes } = assemble(main.dir, out, tags, (tag: string) => gates.get(tag)!.dir);
    expect(builds.map((b: {path: string}) => b.path)).toEqual(['./', 'm2/', 'm10/']);
    expect(readdirSync(join(out, 'pool'))).toHaveLength(3);
    for (const [tag, gate] of gates) {
      const channel = 'm' + tag.split('.')[1];
      expect(existsSync(join(out, channel, 'pool'))).toBe(false);
      expect(readFileSync(join(out, channel, 'index.html'), 'utf8')).toContain('data-shared-pool');
      expect(readFileSync(join(gate.dir, 'index.html'), 'utf8')).not.toContain('data-shared-pool');
      const path = makeAssetUrl('/game/' + channel, gate.manifest, 'board.svg', true);
      expect(readFileSync(join(out, path.slice('/game/'.length)), 'utf8')).toBe('prior');
    }
    const rollback = assemble(fixture('main', 'prior').dir, out, []);
    expect(rollback.assets).toBe(2);
    expect(existsSync(join(out, 'm10'))).toBe(false);
    expect(existsSync(join(out, main.manifest['board.svg']!))).toBe(false);
    console.log(`Two gates plus main: ${bytes} bytes, rollback: ${rollback.bytes} bytes`);
  });

  it('rejects missing, corrupt or unfetched files, including a missing duplicate in a selected gate', () => {
    const { dir } = fixture('main', 'a');
    const out = directory();
    const gate = fixture('m0', 'a');
    const file = join(gate.dir, gate.manifest['music.mp3']!);
    const run = () => assemble(dir, out, ['v0.0.0'], () => gate.dir);
    writeFileSync(file, 'bad');
    expect(run).toThrow(/digest/);
    rmSync(file);
    expect(run).toThrow(/ENOENT/);
    writeFileSync(join(dir, 'index.html'), 'version https://git-lfs.github.com/spec/v1\n');
    expect(() => assemble(dir, out, [])).toThrow(/LFS pointer/);
    expect(() => hashAssets(dir)).toThrow(/LFS pointer/);
  });
});
