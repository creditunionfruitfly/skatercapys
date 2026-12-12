import en from '../../data/strings/en.json' with { type: 'json' };
import pt from '../../data/strings/pt-BR.json' with { type: 'json' };
import { createMusic } from '../audio/music.ts';
import { assetUrl } from '../core/assets.ts';
import { menuInput } from './menu-input.ts';
import { hasIntro, showIntro } from './intro.ts';
import './title.css';

const icons = {
  controls: 'M8 5h8Q20 5 21 9l2 8q0 5-4 3l-4-4H9l-4 4q-4 2-4-3l2-8q1-4 5-4M6 8v2H4v2h2v2h2v-2h2v-2H8V8Zm8 3v2h2v-2Zm3-2v2h2V9Z',
  credits: 'M12 1l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z',
  play: 'M6 3l15 9-15 9Z',
  pause: 'M5 4h5v16H5Zm9 0h5v16h-5Z',
  sound: 'M2 9h4l6-6v18l-6-6H2Zm12-1 2-1a7 7 0 0 1 0 10l-2-1a5 5 0 0 0 0-8m3-4 2-1a12 12 0 0 1 0 18l-2-1a10 10 0 0 0 0-16',
  muted: 'M2 9h4l6-6v18l-6-6H2Zm13 0 1-2 3 3 3-3 1 2-3 3 3 3-1 2-3-3-3 3-1-2 3-3Z',
};
const icon = (id: keyof typeof icons) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="${icons[id]}"/></svg>`;

export function mountTitle(params: URLSearchParams) {
  document.documentElement.lang = params.get('lang') === 'pt-BR' ? 'pt-BR' : 'en';
  const { menu: m } = document.documentElement.lang === 'en' ? en : pt;
  const music = createMusic(update);
  const { track } = music;
  const sticker = (id: string) => assetUrl(`art/characters/${id}.svg`);
  const root = document.createElement('div');
  root.innerHTML = `
    <main id="title">
      <h1><img src="${sticker('wordmark')}" alt="${document.title}" /></h1>
      <nav>
        <img src="${sticker('board')}" alt="" />
        <button id="controls">${icon('controls')}<span>${m.controls}</span></button>
        <button id="credits">${icon('credits')}<span>${m.credits}</span></button>
      </nav>
      <section id="player" aria-label="${m.soundtrack}">
        <div class="record" aria-hidden="true"></div>
        <div class="label">
          <small>${m.track} ${String(track.id).padStart(2, '0')}</small>
          <strong></strong><span></span>
          <div role="status"></div>
        </div>
        <button data-toggle-music></button>
        <button id="sound"></button>
        <input type="range" min="0" max="100" aria-label="${m.volume}" />
      </section>
    </main>
    <dialog aria-labelledby="heading">
      <form method="dialog"><button aria-label="${m.close}">×</button></form>
      <h2 id="heading"></h2><article></article>
    </dialog>`;
  document.body.append(root);
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const dialog = find<HTMLDialogElement>('dialog');
  const player = find('#player');
  player.append(music.audio);
  find('strong').textContent = track.title;
  find('.label span').textContent = track.artist;
  const toggle = find('[data-toggle-music]');
  const mute = find('#sound');
  const volume = find<HTMLInputElement>('input');
  function update() {
    toggle.ariaLabel = music.playing ? m.pauseMusic : m.playMusic;
    toggle.innerHTML = icon(music.playing ? 'pause' : 'play');
    mute.ariaLabel = music.muted ? m.unmute : m.mute;
    mute.innerHTML = icon(music.muted ? 'muted' : 'sound');
    volume.value = String(music.volume * 100);
    volume.style.setProperty('--level', volume.value + '%');
    player.classList.toggle('playing', music.playing);
    find('[role=status]').textContent = music.failed ? m.unavailable : '';
  }
  update();
  toggle.onclick = () => music.toggle();
  mute.onclick = () => { music.muted = !music.muted; };
  volume.oninput = () => { music.volume = volume.valueAsNumber / 100; };
  const rows = [
    [m.push, '↑', '↑'], [m.brake, '↓', '↓'], [m.steer, '← →', '← →'],
    [m.ollie, 'S', 'A'], [m.smartTrick, 'W', 'X'], [m.spin, 'A / D', 'LB / RB'], [m.pause, m.escape, m.start],
  ];
  function show(title: string, content: string) {
    find('h2').textContent = title;
    find('article').innerHTML = content;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  find('#controls').onclick = () => show(m.controls, `
    <table><thead><tr><th></th><th>${m.keyboard}</th><th>${m.gamepad}</th></tr></thead>
    <tbody>${rows.map(([move, key, pad]) =>
      `<tr><td>${move}</td><td>${key}</td><td>${pad}</td></tr>`).join('')}</tbody></table>
    <small>↑ ↓ ← → &nbsp; ${m.stick} / ${m.dpad}</small>`);
  find('#credits').onclick = () => show(m.credits,
    `<p>${m.creditLine}</p><p>${m.musicBy} <b>${track.artist}</b></p>`);
  if (hasIntro) {
    const replay = document.createElement('button');
    replay.id = 'replay';
    replay.innerHTML = `${icon('play')}<span>${m.replayIntro}</span>`;
    replay.onclick = () => showIntro(root, music, m.skip, true);
    find('nav').append(replay);
    showIntro(root, music, m.skip);
  }
  menuInput(dialog, () => music.interact());
}
