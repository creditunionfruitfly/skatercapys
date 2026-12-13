import build from 'virtual:build-info';
import type { Settings } from '../input/layouts.ts';

export const defaults = { music: .65, sfx: .85, voice: .8, ambience: .55, ui: .7 };
export type Bus = keyof typeof defaults;
const key = 'skatercapys-' + build.channel;
type Controls = Pick<Settings, 'classic' | 'keys' | 'pad' | 'assisted' | 'tapTicks'>;

function read() {
  const settings = {
    version: 1, language: 'en', volumes: { ...defaults }, muted: false, disabled: [] as number[],
    captions: false, reduce: false, size: 100, quality: 'auto', bindings: undefined as Controls | undefined,
  };
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}').settings;
    if (saved?.version !== 1) return settings;
    if (saved.language === 'pt-BR') settings.language = saved.language;
    for (const bus of Object.keys(defaults) as Bus[]) {
      const value = saved.volumes?.[bus];
      if (Number.isFinite(value)) settings.volumes[bus] = Math.min(1, Math.max(0, value));
    }
    for (const k of ['captions','reduce','muted'] as const) settings[k] = saved[k] === true;
    if (['auto','low','high'].includes(saved.quality)) settings.quality = saved.quality;
    if ([100,125,150].includes(saved.size)) settings.size = saved.size;
    if (Array.isArray(saved.disabled)) settings.disabled = saved.disabled.filter((i: number) => Number.isInteger(i) && i >= 1 && i <= 12);
    const b = saved.bindings;
    if (b && typeof b.classic === 'boolean' && typeof b.assisted === 'boolean' &&
      Number.isInteger(b.tapTicks) && b.tapTicks >= 6 && b.tapTicks <= 30 &&
      [b.keys,b.pad].every(map => map && typeof map === 'object' && Object.values(map).every(Number.isInteger))) settings.bindings = b;
  } catch { /* Keep the game playable when storage is blocked. */ }
  return settings;
}

export const prefs = read();
export function applySettings() {
  document.body.dataset.motion = prefs.reduce ? 'reduce' : 'auto';
  document.body.dataset.quality = prefs.quality;
  document.documentElement.style.setProperty('--text-scale', String(prefs.size / 100));
}
export function save() {
  try {
    const other = JSON.parse(localStorage.getItem(key) ?? '{}');
    localStorage.setItem(key, JSON.stringify({ ...other, settings: prefs }));
  } catch { /* Changes still apply in memory. */ }
}
export function remember({ classic, keys, pad, assisted, tapTicks }: Settings) {
  prefs.bindings = { classic, keys: { ...keys }, pad: { ...pad }, assisted, tapTicks };
  save();
}
