import { prefs } from '../save/preferences.ts';
import flags from '../../data/flags.json' with { type: 'json' };
import manifest from 'virtual:asset-manifest';
import { assetUrl } from '../core/assets.ts';
import type { createMusic } from '../audio/music.ts';

const film = 'art/films/intro.mp4';
const smaller = 'art/films/intro-720p.mp4';
type Connection = { saveData?: boolean; downlink?: number };
export const hasIntro = flags.flags.some(flag => flag.id === 'intro-movie' && flag.enabled)
  && Object.hasOwn(manifest, film);

/** The song sets the pace once unlocked and keeps playing into the title. */
export function showIntro(root: HTMLElement, music: ReturnType<typeof createMusic>, label: string, replay = false) {
  if (!hasIntro || (!replay && (prefs.reduce || matchMedia('(prefers-reduced-motion: reduce)').matches))) return;
  const screen = document.createElement('section');
  screen.id = 'intro';
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  const skip = document.createElement('button');
  skip.textContent = label;
  screen.append(video, skip);
  document.body.prepend(screen);
  root.hidden = true;
  skip.focus({ preventScroll: true });
  const { audio } = music;
  const listeners = new AbortController();
  const { signal } = listeners;
  let timer = 0, stalls = 0;
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  // The full cut needs about 3.33 Mbps plus the song and some headroom.
  const hasSmaller = Object.hasOwn(manifest, smaller);
  let compact = hasSmaller && (connection?.saveData || (connection?.downlink ?? Infinity) < 4);

  let request = 0;
  function playVideo() {
    if (document.hidden) return;
    const token = ++request;
    void video.play().catch(() => {
      // Our own visibility pause or a fallback source may cancel a pending play().
      if (token === request && !document.hidden) finish();
    });
  }
  function start(at = 0) {
    video.src = assetUrl(compact ? smaller : film);
    if (at > 0) video.currentTime = at;
    playVideo();
  }

  // Cue the song once, before it is audible. Never restart it to compensate for a slow frame.
  function cue() {
    if (music.playing && video.currentTime > 0.05) audio.currentTime = video.currentTime;
  }

  function finish() {
    if (signal.aborted) return;
    // Preserve the playhead even when Skip was the first gesture and metadata is still loading.
    if (!audio.readyState) cue();
    listeners.abort();
    clearTimeout(timer);
    video.pause();
    video.removeAttribute('src');
    video.load();
    screen.remove();
    root.hidden = false;
    root.querySelector<HTMLElement>(replay ? '#replay' : '#career, #play')?.focus();
  }

  function sync() {
    if (video.seeking || video.paused) return;
    const time = audio.currentTime;
    const clock = music.playing && !audio.seeking && audio.readyState >= 3 && time < video.duration;
    const drift = clock ? time - video.currentTime : 0;
    // WebKit can settle a few frames off after the song starts. Ease only the silent
    // picture back into step, without another seek or a change in the song's pitch.
    const offset = Math.abs(drift);
    // Start outside two film frames, finish inside half a frame. Decoder jitter
    // near the target should never keep changing the playback rate.
    const correcting = (video.playbackRate - 1) * drift > 0;
    const rate = offset > (correcting ? 1/60 : 2/30) && offset < .25 ? 1 + .04 * Math.sign(drift) : 1;
    if (video.playbackRate !== rate) video.playbackRate = rate;
    if (offset < .25) return;
    // Seeking beyond the buffered range would cancel useful downloads and cause more stalls.
    const ranges = video.buffered;
    for (let i = 0; i < ranges.length; ++i) {
      if (ranges.start(i) <= time && ranges.end(i) >= Math.min(time + 0.35, video.duration)) {
        video.currentTime = time;
        break;
      }
    }
  }

  function progress() {
    clearTimeout(timer);
    if (document.hidden) return;
    timer = window.setTimeout(finish, 9000);
    sync();
  }

  // Some browsers give no connection hint. Switch at most once, at the same point in the edit.
  video.addEventListener('waiting', () => {
    if (compact || !hasSmaller || video.seeking || video.currentTime < 0.1 || ++stalls < 2) return;
    compact = true;
    start(music.playing && audio.readyState >= 3 ? audio.currentTime : video.currentTime);
  }, { signal });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      ++request;
      clearTimeout(timer);
      video.pause();
    } else {
      progress();
      playVideo();
    }
  }, {signal});
  video.addEventListener('ended', finish, { signal });
  video.addEventListener('error', finish, { signal });
  video.addEventListener('timeupdate', progress, { signal });
  if (!audio.readyState) audio.addEventListener('loadedmetadata', cue, { signal, once: true });
  audio.addEventListener('playing', sync, { signal });
  skip.addEventListener('click', finish, { signal });
  window.addEventListener('keydown', event => {
    if (document.body.hasAttribute('data-portrait')) return;
    if (['Escape', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      finish();
    }
  }, { signal, capture: true });
  if (replay) {
    if (music.enabled(1)) music.select(1);
    else music.pause();
  }
  progress();
  start();
}
