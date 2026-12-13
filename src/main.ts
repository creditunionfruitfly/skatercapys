import { prefs } from './save/preferences.ts';
import features from '../data/flags.json' with { type: 'json' };
import buildInfo from 'virtual:build-info';
import { siteUrl } from './core/assets.ts';
import { formatStamp, isNewerBuild, parseBuildInfo } from './core/build-info.ts';
const body = document.body;
const params = new URLSearchParams(location.search);
if (!params.has('lang') && prefs.language === 'pt-BR') params.set('lang',prefs.language);

if (features.flags.some(f => f.id === 'touch' && f.enabled) &&
    (matchMedia('(any-pointer:coarse)').matches || navigator.maxTouchPoints > 0)) {
  const { landscapeGuard } = await import('./ui/rotate.ts');
  document.body.dataset.touch = 'true';
  await landscapeGuard(params.get('lang') === 'pt-BR');
}

function supportsWebGL2(): boolean {
  try {
    return document.createElement('canvas').getContext('webgl2') !== null;
  } catch {
    return false;
  }
}

const park = document.querySelector<HTMLElement>('#park')!;
if (params.get('stage') === 'testpark' && params.get('mode')!=='school') {
  park.hidden = false;
  park.querySelector('#build-stamp')!.textContent = formatStamp(buildInfo);
  if (supportsWebGL2()) {
    const { mountPark } = await import('./stages/testpark.ts');
    await mountPark(park.querySelector('canvas')!, params);
  } else {
    park.querySelector('#unsupported')!.removeAttribute('hidden');
    body.dataset.ready = 'unsupported';
  }
} else {
  park.remove();
  const { mountTitle } = await import('./ui/title.ts');
  await mountTitle(params, park);
  body.dataset.ready ??= 'true';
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
