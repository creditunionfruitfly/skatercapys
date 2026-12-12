import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import type { Plugin } from 'vite';
import type { AssetManifest } from '../../src/core/asset-url.ts';

const VIRTUAL_ID = 'virtual:asset-manifest';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

/** A content-addressed pool path for every file under `dir`, skipping dotfiles and sidecars. */
export function hashAssets(dir: string): AssetManifest {
  const found: [string, string][] = [];
  const walk = (folder: string): void => {
    for (const name of readdirSync(folder)) {
      if (name.startsWith('.')) continue;
      const path = join(folder, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (!name.endsWith('.prov.yaml')) {
        const bytes = readFileSync(path);
        if (bytes.subarray(0, 64).toString().startsWith('version https://git-lfs.github.com/spec/')) {
          throw new Error(`Unfetched Git LFS pointer at ${path}`);
        }
        const hash = createHash('sha256').update(bytes).digest('hex');
        found.push([relative(dir, path).split(sep).join('/'), `pool/${hash}${extname(name).toLowerCase()}`]);
      }
    }
  };
  if (existsSync(dir)) walk(dir);
  found.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return Object.fromEntries(found);
}

/** Emit each blob once and use the same manifest in code and release validation. */
export function assetManifest(options: { dir: string }): Plugin {
  const dir = resolve(options.dir);
  let manifest = hashAssets(dir);
  const virtual = () => `export default ${JSON.stringify(manifest)};`;
  return {
    name: 'capy:asset-manifest',
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      return id === RESOLVED_ID ? virtual() : undefined;
    },
    buildStart() {
      manifest = hashAssets(dir);
    },
    generateBundle() {
      const emitted = new Set<string>();
      for (const [path, fileName] of Object.entries(manifest)) {
        if (emitted.has(fileName)) continue;
        emitted.add(fileName);
        this.emitFile({ type: 'asset', fileName, source: readFileSync(join(dir, path)) });
      }
      this.emitFile({ type: 'asset', fileName: 'manifest.json', source: JSON.stringify(manifest, null, 2) });
    },
    configureServer(server) {
      // Let Vite serve the original file, including range requests for streaming.
      const base = server.config.base;
      server.middlewares.use((request, _response, next) => {
        const url = request.url?.split('?')[0];
        if (url?.startsWith(base + 'pool/')) {
          const path = Object.keys(manifest).find(key => base + manifest[key] === url);
          if (path) request.url = base + 'assets/' + path;
        }
        next();
      });
      server.watcher.add(dir);
      const invalidate = (file: string): void => {
        if (!resolve(file).startsWith(dir + sep)) return;
        manifest = hashAssets(dir);
        const graph = server.environments.client.moduleGraph;
        const mod = graph.getModuleById(RESOLVED_ID);
        if (mod) {
          graph.invalidateModule(mod);
          server.ws.send({ type: 'full-reload' });
        }
      };
      server.watcher.on('add', invalidate);
      server.watcher.on('change', invalidate);
      server.watcher.on('unlink', invalidate);
    },
  };
}
