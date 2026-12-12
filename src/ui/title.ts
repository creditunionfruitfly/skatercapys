import { effects, sounds } from '../audio/effects.ts';
import { foley } from '../audio/foley.ts';
import { applySettings } from '../save/preferences.ts';
import { optionsPanel } from './options.ts';
import type { StageControls, StageHooks } from '../stages/session.ts';
import stages from '../../data/stages.json' with { type: 'json' };
import flags from '../../data/flags.json' with { type: 'json' };
import en from '../../data/strings/en.json' with { type: 'json' };
import pt from '../../data/strings/pt-BR.json' with { type: 'json' };
import { createMusic, tracks } from '../audio/music.ts';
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

export function mountTitle(params: URLSearchParams, park: HTMLElement) {
  applySettings();
  const portuguese = params.get('lang') === 'pt-BR';
  document.documentElement.lang = portuguese ? 'pt-BR' : 'en';
  const labels = portuguese ? pt : en;
  const { menu:m, run:r } = labels;
  const enabled = (id:string) => flags.flags.some(f => f.id === id && f.enabled) || params.get('flags')?.split(',').includes(id);
  const playable = enabled('free-skate') && enabled('stage-pantanal');
  const stage = stages.stages.find(s => s.id === 'pantanal')!;
  const music = createMusic(update);
  const fx = effects(music);
  const sticker = (id: string) => assetUrl('art/characters/'+id+'.svg');
  const root = document.createElement('div');
  root.innerHTML = `
    <main id="title">
      <h1><img src="${sticker('wordmark')}" alt="${document.title}" /></h1>
      <nav>
        <img src="${sticker('board')}" alt="" />
        ${playable ? `<button id="play">${icon('play')}<span>${m.play}<small>${m.freeSkate} · Pantanal</small></span></button>` : ''}
        <button id="controls">${icon('controls')}<span>${m.controls}</span></button>
        <button id="options">${icon('sound')}<span>${m.options}</span></button>
        <button id="credits">${icon('credits')}<span>${m.credits}</span></button>
      </nav>
      <section id="player" aria-label="${m.soundtrack}">
        <div class="record" aria-hidden="true"></div>
        <div class="label">
          <small></small><strong></strong><span></span><progress value="0" max="1"></progress>
          <div role="status"></div>
        </div>
        <button id="previous" aria-label="${m.previous}">❮</button>
        <button data-toggle-music></button>
        <button id="next" aria-label="${m.next}">❯</button>
        <button id="playlist" aria-label="${m.playlist}">☷</button>
        <button id="sound"></button>
        <input type="range" min="0" max="100" aria-label="${m.volume}" />
      </section>
    </main>`;
  const dialog = document.createElement('dialog');
  dialog.id = 'panel';
  dialog.setAttribute('aria-labelledby','heading');
  dialog.innerHTML = `<button id="close" aria-label="${m.close}">×</button><h2 id="heading"></h2><article></article>`;
  const notice = document.createElement('aside');
  notice.id = 'now-playing';
  const loading = document.createElement('div');
  loading.id = 'boarding';
  loading.hidden = true;
  document.body.append(root,dialog,notice,loading,music.audio);
  const get = <T extends HTMLElement = HTMLElement>(selector:string) => document.querySelector<T>(selector)!;
  const title = get('#title'), player = get('#player'), article = get('article');
  const panel = optionsPanel(article,labels,music,params);
  const toggle = get('[data-toggle-music]'), mute = get('#sound');
  const volume = get<HTMLInputElement>('#player input');
  const progress = get<HTMLProgressElement>('#player progress');
  let paused = false, camera = false, best = 0, toast = 0, generation = 0;
  let found = new Set<string>();
  let controls: StageControls | undefined, dispose: (()=>void) | undefined;
  let parent: (()=>void) | undefined;
  function update() {
    const track = music.track;
    const available = music.enabled(track.id);
    get('.label small').textContent = m.track+' '+String(track.id).padStart(2,'0');
    get('.label strong').textContent = track.title;
    get('.label span').textContent = track.artist;
    toggle.ariaLabel = music.playing ? m.pauseMusic : m.playMusic;
    toggle.innerHTML = icon(music.playing ? 'pause' : 'play');
    mute.ariaLabel = music.muted ? m.unmute : m.mute;
    mute.innerHTML = icon(music.muted ? 'muted' : 'sound');
    volume.value = String(music.volume * 100);
    volume.style.setProperty('--level', volume.value + '%');
    const slider = article.querySelector<HTMLInputElement>('[data-bus=music]');
    if (slider) slider.value = volume.value;
    player.classList.toggle('playing', music.playing);
    for (const b of player.querySelectorAll<HTMLButtonElement>('#previous,#next,[data-toggle-music]')) b.disabled = !available;
    for (const b of article.querySelectorAll<HTMLButtonElement>('[data-song]')) b.ariaCurrent = String(Number(b.dataset.song) === track.id);
    get('#player [role=status]').textContent = !available ? m.off : music.failed ? m.unavailable : '';
  }
  update();
  music.audio.ontimeupdate = () => { progress.value = music.audio.currentTime / music.track.seconds; };
  function nowPlaying() {
    if (!controls || paused) return;
    notice.replaceChildren(m.now+' · '+music.track.artist);
    const name = document.createElement('strong');
    name.textContent = music.track.title;
    notice.append(name);
    clearTimeout(toast);
    toast = window.setTimeout(() => notice.replaceChildren(),3000);
  }
  music.audio.addEventListener('nowplaying', nowPlaying);
  toggle.onclick = () => music.toggle();
  mute.onclick = () => { music.muted = !music.muted; };
  volume.oninput = () => { music.volume = volume.valueAsNumber / 100; };
  get('#previous').onclick = music.previous;
  get('#next').onclick = () => music.next();
  get('#playlist').onclick = () => show(m.playlist,panel.playlist);
  function item(label:string, fn:()=>void, container:HTMLElement = article) {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = fn;
    container.append(b);
    return b;
  }
  function show(label:string, render:()=>void, back?:()=>void) {
    parent = back ?? (paused ? pauseMenu : undefined);
    panel.clear();
    get('#heading').textContent = label;
    article.classList.toggle('pause-actions',label === m.pause);
    article.replaceChildren();
    render();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    (article.querySelector<HTMLElement>('button:enabled,select,input') ?? get('#close')).focus({preventScroll:true});
  }
  function back() {
    panel.clear();
    if (parent) parent();
    else dialog.close();
  }
  dialog.oncancel = e => { e.preventDefault(); back(); };
  get('#close').onclick = back;
  function options() {
    show(m.options,() => {
      item(m.soundOptions,() => show(m.soundOptions,panel.sound,options));
      item(m.video,() => show(m.video,panel.video,options));
      item(m.accessibility,() => show(m.accessibility,panel.accessibility,options));
    });
  }
  get('#controls').onclick = () => show(m.controls,panel.controls);
  get('#options').onclick = options;
  get('#credits').onclick = () => show(m.credits,() => {
    article.innerHTML = `<p>${m.creditLine}</p><p>${m.originalAudio}</p><h3>${m.musicBy}</h3>`;
    for (const t of tracks) {
      const line = document.createElement('div');
      line.textContent = t.title+' — '+t.artist;
      article.append(line);
    }
  });
  function pauseMenu() {
    show(m.pause,() => {
      const stats = document.createElement('small');
      stats.textContent = stage.name+' · '+r.best+' '+best;
      article.append(stats);
      item(m.continue,() => controls?.resume());
      item(m.restart,() => { best = 0; found = new Set(); controls?.restart(); });
      item(m.gapList+'  '+found.size+'/'+stage.gaps!.length,() => show(m.gapList,() => {
        for (const g of stage.gaps!) {
          const line = document.createElement('p');
          line.textContent = (found.has(g.id) ? '✓ ' : '○ ')+(portuguese ? g.ptBR : g.name)+'   +'+g.points;
          article.append(line);
        }
      }));
      const cameraButton = item(m.freeCamera+(camera ? ' ✓' : ''),() => {
        camera = !camera;
        controls?.freeCamera(camera);
        controls?.resume();
      });
      cameraButton.ariaPressed = String(camera);
      cameraButton.title = m.cameraHelp;
      item(m.soundOptions,() => show(m.soundOptions,panel.sound));
      item(m.controls,() => { dialog.close(); controls?.showControls(); });
      item(m.video,() => show(m.video,panel.video));
      item(m.accessibility,() => show(m.accessibility,panel.accessibility));
      item(m.returnTitle,quit);
    },() => controls?.resume());
  }
  function pause(value:boolean) {
    paused = value;
    if (value) {
      fx.silence();
      notice.replaceChildren();
      dialog.append(player);
      pauseMenu();
    } else {
      title.append(player);
      dialog.close();
    }
  }
  function route(stage:boolean) {
    const url = new URL(location.href);
    if (stage) url.searchParams.set('stage','pantanal');
    else url.searchParams.delete('stage');
    if (location.href !== url.href) history.pushState(null,'',url);
  }
  function quit() {
    ++generation;
    fx.silence();
    dispose?.();
    dispose = controls = undefined;
    pause(false);
    camera = false;
    best = 0;
    found = new Set();
    park.remove();
    loading.hidden = true;
    notice.replaceChildren();
    route(false);
    root.hidden = false;
    document.body.dataset.ready = 'true';
    get('#play').focus();
  }
  async function launch() {
    const token = ++generation;
    root.hidden = true;
    route(true);
    loading.hidden = false;
    loading.innerHTML = '<small>'+m.stageLabel+' / '+m.freeSkate+'</small><strong>'+stage.name+'</strong><progress></progress>'+m.loading;
    document.body.dataset.ready = 'loading';
    park.hidden = false;
    document.body.append(park);
    const canvas = get<HTMLCanvasElement>('#view');
    canvas.ariaLabel = stage.name;
    get('#build-stamp').hidden = get('#hud').hidden = true;
    const tick = foley(fx);
    fx.prime();
    const hooks: StageHooks = {
      onReady(value) { if (generation === token) controls = value; },
      onPause:pause,
      onTick(state,run,frame,surface,events) {
        found = run.discovered;
        best = run.score.best;
        tick(state,run,frame,surface,events);
      },
    };
    try {
      if (!canvas.getContext('webgl2')) throw new Error('WebGL 2 unavailable');
      const { mountPantanal } = await import('../stages/pantanal.ts');
      if (generation !== token) return;
      const cleanup = await mountPantanal(canvas, new URLSearchParams(location.search),hooks);
      if (generation !== token) return cleanup();
      dispose = cleanup;
      if (music.playing) nowPlaying();
      loading.hidden = true;
      document.body.dataset.ready = 'true';
    } catch {
      if (generation !== token) return;
      document.body.dataset.ready = 'error';
      loading.textContent = canvas.getContext('webgl2') ? m.loadError : get('#unsupported').textContent;
      item(m.retry,launch,loading).focus();
      item(m.returnTitle,quit,loading);
    }
  }
  if (playable) get('#play').onclick = launch;
  window.addEventListener('popstate',() => {
    if (new URLSearchParams(location.search).get('stage') === 'pantanal' && playable) void launch();
    else if (root.hidden && !document.getElementById('intro')) quit();
  });
  root.addEventListener('focusin', () => { if (music.context) void fx.fire('ui_move',.4); });
  document.addEventListener('click',e => {
    if (e.target instanceof Element && e.target.closest('button') && !document.querySelector('#intro'))
      void fx.fire(e.target.closest('#close') ? 'ui_back' : 'ui_select',.6);
  });
  const audition = import.meta.env.DEV && params.has('listen');
  if (hasIntro) {
    const replay = item('',() => showIntro(root,music,m.skip,true),get('nav'));
    replay.id = 'replay';
    replay.innerHTML = `${icon('play')}<span>${m.replayIntro}</span>`;
  }
  if (params.get('stage') === 'pantanal' && playable) void launch();
  else if (audition) {
    show('Sound check',() => {
      for (const sound of sounds) sound.files.forEach((file,i) => item(file.split('/').pop()!,() => {
        fx.silence();
        void fx.fire(sound.stem.slice(4),1,1,0,undefined,i);
      }));
    });
  } else {
    if (playable) get('#play').focus();
    showIntro(root,music,m.skip);
  }
  menuInput(dialog,() => music.interact(),panel,back);
}
