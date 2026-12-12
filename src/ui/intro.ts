import flags from '../../data/flags.json' with { type: 'json' };
import manifest from 'virtual:asset-manifest';
import { assetUrl } from '../core/assets.ts';
import type { createMusic } from '../audio/music.ts';

const film = 'art/films/intro.mp4';
export const hasIntro = flags.flags.some(flag => flag.id === 'intro-movie' && flag.enabled)
  && Object.hasOwn(manifest, film);

/** The muted video is the clock. The same streaming audio element continues on the title. */
export function showIntro(root: HTMLElement, music: ReturnType<typeof createMusic>, label: string, replay = false) {
  if (!hasIntro || (!replay && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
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
  let timer = 0;

  function finish() {
    if (signal.aborted) return;
    // Preserve the playhead even when Skip was the first gesture and metadata is still loading.
    if (music.playing && !audio.readyState && video.currentTime) audio.currentTime = video.currentTime;
    listeners.abort();
    clearTimeout(timer);
    video.pause();
    video.removeAttribute('src');
    video.load();
    screen.remove();
    root.hidden = false;
    if (replay) root.querySelector<HTMLElement>('#replay')?.focus();
  }

  function sync() {
    if (signal.aborted || !music.playing || !audio.readyState || audio.seeking) return;
    if (Math.abs(video.currentTime - audio.currentTime) > 0.18) audio.currentTime = video.currentTime;
  }

  function progress() {
    clearTimeout(timer);
    timer = window.setTimeout(finish, 9000);
    sync();
  }

  video.addEventListener('ended', finish, { signal });
  video.addEventListener('error', finish, { signal });
  video.addEventListener('timeupdate', progress, { signal });
  audio.addEventListener('playing', sync, { signal });
  skip.addEventListener('click', finish, { signal });
  window.addEventListener('keydown', event => {
    if (['Escape', 'Enter', ' '].includes(event.key)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      finish();
    }
  }, { signal, capture: true });
  if (replay) music.play();
  progress();
  video.src = assetUrl(film);
  void video.play().catch(finish);
}
