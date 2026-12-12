import manifest from 'virtual:asset-manifest';
import { makeAssetUrl } from './asset-url.ts';

// A release zip owns its pool. Pages assembly marks only the snapshots sharing main's pool.
const sharedGate = typeof document !== 'undefined' && document.documentElement.hasAttribute('data-shared-pool');

/** The only way game code should name a runtime file (AGENTS rule 12). */
export function assetUrl(path: string): string {
  return makeAssetUrl(import.meta.env.BASE_URL, manifest, path, sharedGate);
}

/** A file next to index.html, such as version.json, under the current base path. */
export function siteUrl(file: string): string {
  return `${import.meta.env.BASE_URL}${file.replace(/^(\.\/|\/)+/, '')}`;
}
