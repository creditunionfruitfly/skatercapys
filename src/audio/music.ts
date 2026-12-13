import catalog from '../../audio/music/tracks.built.json' with { type: 'json' };
import { assetUrl } from '../core/assets.ts';
import { createRng } from '../core/rng.ts';
import { prefs, save, type Bus } from '../save/preferences.ts';

export const tracks = catalog.tracks;
export type Player = ReturnType<typeof createMusic>;

/** A single browser stream survives the film, menus and stage transitions. */
export function createMusic(onChange: () => void) {
  const audio = new Audio();
  audio.preload = 'none';
  audio.loop = false;
  let context: AudioContext | undefined;
  const buses = new Map<Bus,GainNode>();
  let failed = false, attempt = 0, automatic = true, announced = 0;
  const listeners = new AbortController();
  const { signal } = listeners;
  const rng = createRng(globalThis.crypto.getRandomValues(new Uint32Array(1))[0]!).fork('playlist');
  const enabled = (id: number) => tracks.some(t => t.id === id) && !prefs.disabled.includes(id);
  let track = tracks.find(t => enabled(t.id)) ?? tracks[0]!;
  const played = new Set([track.id]);
  const history: number[] = [];
  let advance = false, ducked = false;
  const broken = new Set<number>();

  function bus(id: Bus) {
    if (!context) throw new Error('Audio requires user activation');
    let node = buses.get(id);
    if (!node) {
      node = context.createGain();
      node.gain.value = prefs.volumes[id];
      node.connect(context.destination);
      buses.set(id, node);
    }
    return node;
  }
  function mix() {
    if (context) bus('music').gain.value = prefs.muted || ducked ? 0 : prefs.volumes.music * track.gain;
    onChange();
  }
  function activate() {
    if (!context) {
      context = new AudioContext();
      context.createMediaElementSource(audio).connect(bus('music'));
      mix();
    }
    return context;
  }
  function fail(error: unknown) {
    // Media errors can also reject the pending play() promise.
    ++attempt;
    automatic = error instanceof DOMException && error.name === 'NotAllowedError';
    failed = !automatic;
    audio.pause();
    if (failed && advance) {
      broken.add(track.id);
      if (next(true)) return;
    }
    advance = false;
    onChange();
  }
  function play(auto = false) {
    if (signal.aborted || !enabled(track.id)) return;
    advance = auto;
    if (!auto) broken.clear();
    const request = ++attempt;
    automatic = false;
    try {
      const ctx = activate();
      if (!audio.src || failed) audio.src = assetUrl(track.path);
      failed = false;
      void Promise.all([ctx.resume(), audio.play()]).catch(error => {
        if (attempt === request) fail(error);
      });
    } catch (error) { fail(error); }
  }
  function pause() {
    ++attempt;
    advance = automatic = false;
    audio.pause();
    onChange();
  }
  function select(id: number, auto = false, remember = true, start = true) {
    const song = tracks.find(t => t.id === id);
    if (!song || !enabled(id) || signal.aborted) return;
    ++attempt;
    advance = false;
    if (track !== song || failed) {
      if (remember && track !== song) history.push(track.id);
      if (history.length > 100) history.shift();
      track = song;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    } else if (audio.currentTime) audio.currentTime = 0;
    played.add(id);
    failed = false;
    announced = 0;
    mix();
    if (start) play(auto);
  }
  function next(auto = false, start = true) {
    const pool = tracks.filter(t => enabled(t.id) && !(auto && broken.has(t.id)));
    if (!pool.length) return false;
    if (pool.every(t => played.has(t.id))) played.clear();
    const candidates = pool.filter(t => !played.has(t.id) && (pool.length === 1 || t.id !== track.id));
    const choice = candidates.length ? rng.pick(candidates) : pool[0]!;
    select(choice.id, auto, true, start);
    return true;
  }
  function previous() {
    while (history.length) {
      const id = history.pop()!;
      if (enabled(id)) return select(id, false, false);
    }
    select(track.id);
  }
  function setEnabled(id: number, value: boolean) {
    if (!tracks.some(t => t.id === id) || enabled(id) === value) return;
    prefs.disabled = value ? prefs.disabled.filter(n => n !== id) : [...prefs.disabled,id];
    played.delete(id);
    if (!enabled(track.id)) {
      if (!next(false, !audio.paused)) pause();
    } else if (value && track.id === id) played.add(id);
    save();
    onChange();
  }
  function interact() {
    if (signal.aborted) return;
    if (automatic && enabled(track.id) && (!documentIntro() || track.id === 1)) play();
    else {
      try {
        const ctx = activate();
        if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
      } catch { /* Effects may be unavailable. */ }
    }
  }
  function documentIntro() { return typeof document !== 'undefined' && document.getElementById('intro'); }
  function gesture(event: Event) {
    const activate = !(event instanceof KeyboardEvent) || event.key === 'Enter' || event.key === ' ';
    if (activate && event.target instanceof Element && event.target.closest('[data-toggle-music]')) return;
    interact();
  }
  for (const event of ['pointerdown', 'keydown', 'click']) {
    window.addEventListener(event, gesture, { capture: true, signal });
  }
  audio.addEventListener('error', fail, { signal });
  audio.addEventListener('playing', () => {
    if (audio.paused || !enabled(track.id)) return;
    advance = false;
    broken.clear();
    if (announced !== track.id) {
      announced = track.id;
      audio.dispatchEvent(new Event('nowplaying'));
    }
    onChange();
  }, { signal });
  audio.addEventListener('pause', onChange, { signal });
  audio.addEventListener('ended', () => next(true), { signal });

  return {
    audio, play, pause, interact, next, previous, select, enabled, setEnabled, bus,
    duck(value:boolean) {
      if (value === ducked) return;
      ducked = value;
      if (context) bus('music').gain.setTargetAtTime(value || prefs.muted ? 0 : prefs.volumes.music*track.gain,context.currentTime,.08);
    },
    get context() { return context; },
    get track() { return track; },
    get playing() { return !audio.paused; },
    get failed() { return failed; },
    get volume() { return prefs.volumes.music; },
    set volume(level: number) { prefs.volumes.music = Math.max(0, Math.min(1, level)); save(); mix(); },
    get muted() { return prefs.muted; },
    set muted(value: boolean) { prefs.muted = value; save(); mix(); },
    toggle() { if (audio.paused) play(); else pause(); },
    dispose() {
      ++attempt;
      listeners.abort();
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      void context?.close();
    },
  };
}
