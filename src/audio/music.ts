import catalog from '../../audio/music/tracks.json' with { type: 'json' };
import { assetUrl } from '../core/assets.ts';

/** Keep this player alive when moving between the intro and title. */
export function createMusic(onChange: () => void) {
  const track = catalog.tracks.find(song => song.id === catalog.titleScreenTrackId);
  if (!track) throw new Error('Missing title track in the soundtrack catalog.');
  const path = `audio/music/${track.file}`;
  const audio = new Audio();
  audio.preload = 'none';
  audio.loop = true;

  let context: AudioContext | undefined;
  let bus: GainNode | undefined;
  let volume = 0.65;
  let muted = false;
  let failed = false;
  let automatic = true;
  let attempt = 0;
  const listeners = new AbortController();
  const { signal } = listeners;

  function mix() {
    if (bus) bus.gain.value = muted ? 0 : volume;
    onChange();
  }

  function fail(error: unknown) {
    // A gamepad action or touch-down may precede browser user activation.
    automatic = error instanceof DOMException && error.name === 'NotAllowedError';
    failed = !automatic;
    audio.pause();
    onChange();
  }

  function play() {
    if (signal.aborted) return;
    const request = ++attempt;
    automatic = false;
    try {
      if (!context) {
        context = new AudioContext();
        bus = context.createGain();
        context.createMediaElementSource(audio).connect(bus);
        bus.connect(context.destination);
        bus.gain.value = muted ? 0 : volume;
      }
      if (!audio.src || failed) audio.src = assetUrl(path);
      failed = false;
      // Both calls must happen synchronously inside the user gesture.
      void Promise.all([context.resume(), audio.play()]).catch(error => {
        if (attempt === request) fail(error);
      });
      onChange();
    } catch (error) {
      fail(error);
    }
  }

  function pause() {
    ++attempt;
    automatic = false;
    audio.pause();
    onChange();
  }

  function interact() {
    if (automatic) play();
    else if (context?.state === 'suspended' && !audio.paused) void context.resume().catch(fail);
  }

  function gesture(event: Event) {
    const activate = !(event instanceof KeyboardEvent) || event.key === 'Enter' || event.key === ' ';
    if (activate && event.target instanceof Element && event.target.closest('[data-toggle-music]')) return;
    interact();
  }

  for (const event of ['pointerdown', 'keydown', 'click']) {
    window.addEventListener(event, gesture, { capture: true, signal });
  }
  audio.addEventListener('error', fail, { signal });
  audio.addEventListener('playing', onChange, { signal });
  audio.addEventListener('pause', onChange, { signal });

  return {
    track, audio, play, pause, interact,
    get playing() { return !audio.paused; },
    get failed() { return failed; },
    get volume() { return volume; },
    set volume(level: number) {
      volume = Math.max(0, Math.min(1, level));
      mix();
    },
    get muted() { return muted; },
    set muted(value: boolean) {
      muted = value;
      mix();
    },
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
