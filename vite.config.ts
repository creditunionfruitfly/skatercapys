import { defineConfig } from 'vite';
import { assetManifest } from './tools/engine/vite-asset-manifest.ts';
import { buildInfo } from './tools/engine/vite-build-info.ts';

// Dev, preview and Pages all serve under the same base path, so path bugs show
// up locally. CI sets VITE_BASE for the whole job: `vite preview` reads it too.
const target = process.env.SK8_TARGET;
if (target && !['itch','native'].includes(target)) throw Error('Unknown distribution');
const base = target === 'itch' ? './' : target === 'native' ? '/' : process.env.VITE_BASE ?? '/skatercapys/';
const channel = target ?? process.env.VITE_CHANNEL ?? 'dev';

export default defineConfig({
  base,
  // Pages has no rewrites, so dev and preview 404 on unknown paths too.
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/itch/**', '**/candidate/**', '**/src-tauri/**'] } },
  appType: 'mpa',
  plugins: [buildInfo({ base, channel }), assetManifest({ dir: 'public/assets' })],
  build: {
    outDir: target ? 'candidate/' + target : 'dist',
    // Only ship files explicitly emitted by the pool plugin.
    copyPublicDir: false,
    assetsDir: 'bundle',
    // No sourcemaps: the playtest site is public even if the repository isn't.
    sourcemap: false,
    // three.js alone is about 530 kB minified (130 kB gzipped).
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        // three.js gets its own chunk, so playtesters re-download it only when it changes.
        codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]/ }] },
      },
    },
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
});
