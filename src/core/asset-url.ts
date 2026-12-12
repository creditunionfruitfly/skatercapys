/** Runtime paths relative to the directory containing the shared pool. */
export type AssetManifest = Readonly<Record<string, string>>;

export function makeAssetUrl(base: string, manifest: AssetManifest, path: string, sharedGate = false): string {
  const clean = path.replace(/^(\.\/|\/)+/, '');
  if (!Object.hasOwn(manifest, clean)) {
    throw new Error(`Unknown asset "${clean}". Add it under public/assets/ and rebuild.`);
  }
  const prefix = base.endsWith('/') ? base : `${base}/`;
  const root = sharedGate ? prefix.replace(/m\d+\/$/, '') : prefix;
  return root + manifest[clean];
}
