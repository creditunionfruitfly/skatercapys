import buildInfo from 'virtual:build-info';
import { siteUrl } from './core/assets.ts';
import { formatStamp, isNewerBuild, parseBuildInfo } from './core/build-info.ts';
import { mountPlaceholderPark } from './stages/placeholder-park.ts';

// S00-2 adds the fixed-step loop, input and debug HUD.

const body = document.body;

const stamp = document.querySelector<HTMLElement>('#build-stamp');
if (stamp) stamp.textContent = formatStamp(buildInfo);

function supportsWebGL2(): boolean {
  try {
    return document.createElement('canvas').getContext('webgl2') !== null;
  } catch {
    return false;
  }
}

const canvas = document.querySelector<HTMLCanvasElement>('#view');
if (canvas && supportsWebGL2()) {
  mountPlaceholderPark(canvas, () => {
    body.dataset.ready = 'true';
  });
} else {
  document.querySelector<HTMLElement>('#unsupported')?.removeAttribute('hidden');
  body.dataset.ready = 'unsupported';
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
