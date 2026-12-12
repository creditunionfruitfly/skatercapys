import buildInfo from 'virtual:build-info';
import { siteUrl } from './core/assets.ts';
import { formatStamp, isNewerBuild, parseBuildInfo } from './core/build-info.ts';
const body = document.body;
const params = new URLSearchParams(location.search);

function supportsWebGL2(): boolean {
  try {
    return document.createElement('canvas').getContext('webgl2') !== null;
  } catch {
    return false;
  }
}

const park = document.querySelector<HTMLElement>('#park')!;
if (params.get('stage') === 'testpark') {
  park.hidden = false;
  park.querySelector('#build-stamp')!.textContent = formatStamp(buildInfo);
  if (supportsWebGL2()) {
    const { mountPlaceholderPark } = await import('./stages/placeholder-park.ts');
    const { runPark } = await import('./input/controls.ts');
    runPark(params);
    mountPlaceholderPark(park.querySelector('canvas')!, () => {
      body.dataset.ready = 'true';
    });
  } else {
    park.querySelector('#unsupported')!.removeAttribute('hidden');
    body.dataset.ready = 'unsupported';
  }
} else {
  park.remove();
  const { mountTitle } = await import('./ui/title.ts');
  mountTitle(params);
  body.dataset.ready = 'true';
}

/** Proves version.json resolves under the base path. */
async function checkLiveBuild(): Promise<void> {
  try {
    const response = await fetch(siteUrl('version.json'), { cache: 'no-store' });
    const live = parseBuildInfo(await response.json());
    if (live === null) body.dataset.liveVersion = 'invalid';
    else body.dataset.liveVersion = isNewerBuild(buildInfo, live) ? 'newer' : 'ok';
  } catch {
    body.dataset.liveVersion = 'unreachable';
  }
}
void checkLiveBuild();
