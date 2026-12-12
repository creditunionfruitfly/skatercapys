import { describe, expect, it } from 'vitest';
import { makeAssetUrl } from '../../src/core/asset-url.ts';

const manifest = { 'art/characters/spike_lod0.glb': '3f9c1a2b7d0e' };

describe('makeAssetUrl', () => {
  it('prefixes the base path and appends the content hash', () => {
    expect(makeAssetUrl('/skatercapys/', manifest, 'art/characters/spike_lod0.glb')).toBe(
      '/skatercapys/assets/art/characters/spike_lod0.glb?v=3f9c1a2b7d0e',
    );
  });

  it('works under a snapshot or decoy base', () => {
    expect(makeAssetUrl('/skatercapys/m3/', manifest, 'art/characters/spike_lod0.glb')).toMatch(/^\/skatercapys\/m3\/assets\//);
    expect(makeAssetUrl('/skatercapys/base-check', manifest, 'art/characters/spike_lod0.glb')).toMatch(
      /^\/skatercapys\/base-check\/assets\//,
    );
  });

  it('ignores a leading slash or ./ in the asset path', () => {
    expect(makeAssetUrl('/', manifest, '/art/characters/spike_lod0.glb')).toBe(makeAssetUrl('/', manifest, './art/characters/spike_lod0.glb'));
  });

  it('throws on a file that is not in public/assets/', () => {
    expect(() => makeAssetUrl('/skatercapys/', manifest, 'art/missing.glb')).toThrow(/Unknown asset/);
  });
});
