import { effects, sounds } from '../audio/effects.ts';
import { foley } from '../audio/foley.ts';
import { loadProfile, saveProfile } from '../save/profile.ts';
import { applyResult, type Mode, type Result } from '../modes/index.ts';
import { settings } from '../input/layouts.ts';
import { canPlay, tourPanels, venues, type StageRow } from './tour.ts';
import { decks, earned, progressFor, prizes, saveJam } from '../modes/rewards.ts';
import { deckPreview } from '../stages/deck-art.ts';
import { Hz } from '../core/loop.ts';
import challenge from '../../data/fireflies.json' with {type:'json'};
import type {Fireflies} from '../stages/fireflies.ts';
import build from 'virtual:build-info';
import { formatStamp } from '../core/build-info.ts';
import { prefs, save, applySettings } from '../save/preferences.ts';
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

export async function mountTitle(params: URLSearchParams, park: HTMLElement) {
  applySettings();
  const portuguese = params.get('lang') === 'pt-BR';
  document.documentElement.lang = portuguese ? 'pt-BR' : 'en';
  const labels = portuguese ? pt : en;
  const { menu:m, run:r, game:g, extras:x } = labels;
  const namesOf = {default:g.standard, tray:g.tray, briefcase:g.briefcase, ...x};
  let fireflies = false;
  let profile = await loadProfile();
  const practice = ['flags','meter','debug'].some(key => params.has(key));
  let pending = Promise.resolve(true);
  function persist() {
    const snapshot = profile;
    if (!practice) pending = pending.then(()=>saveProfile(snapshot)).catch(()=>false);
    return pending;
  }
  const enabled = (id:string) => flags.flags.some(f => f.id === id && f.enabled) || params.get('flags')?.split(',').includes(id);
  const playable = enabled('free-skate') && enabled('stage-pantanal');
  let stage = venues[0]!;
  let mode: Mode = 'free', heats:number[] = [];
  const names = {free:m.freeSkate, career:m.career, single:m.singleSession, school:m.skateSchool, competition:g.event};
  const first = enabled('career') ? '#career' : '#play';
  const enabledFlag = (id:string) => !!enabled(id);
  const music = createMusic(update);
  const native = build.channel === 'native' && (window as Window & {
    __TAURI_INTERNALS__?: {invoke(command:string, args?: Record<string,string>):Promise<void>}
  }).__TAURI_INTERNALS__;
  if (native) window.addEventListener('keydown',event => {
    if (event.key !== 'F11') return;
    event.preventDefault();
    if (!event.repeat) void native.invoke('fullscreen');
  });
  const fx = effects(music);
  const sticker = (id: string) => assetUrl('art/characters/'+id+'.svg');
  const root = document.createElement('div');
  root.innerHTML = `
    <main id="title">
      <h1><img src="${sticker('wordmark')}" alt="${document.title}" /></h1>
      <nav>
        <img src="${sticker('board')}" alt="" />
        ${enabled('career') ? `<button id="career">${icon('credits')}<span>${m.career}</span></button>` : ''}
        ${enabled('single-session') ? `<button id="single">${icon('play')}<span>${m.singleSession}</span></button>` : ''}
        ${playable ? `<button id="play">${icon('play')}<span>${m.freeSkate}</span></button>` : ''}
        ${enabled('skate-school') ? `<button id="school">${icon('controls')}<span>${m.skateSchool}</span></button>` : ''}
        <button id="controls">${icon('controls')}<span>${m.controls}</span></button>
        <button id="options">${icon('sound')}<span>${m.options}</span></button>
        <button id="extras">${icon('credits')}<span>${m.extras}</span></button>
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
  const tour = tourPanels(article,labels,item);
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
      item(m.controls,() => show(m.controls,panel.controls,options));
      item(m.video,() => show(m.video,panel.video,options));
      item(g.language+' · '+(portuguese ? g.portuguese : g.english),()=>{
        prefs.language = portuguese ? 'en' : 'pt-BR';
        save();
        const url = new URL(location.href);
        url.searchParams.set('lang',prefs.language);
        location.replace(url);
      });
      item(m.accessibility,() => show(m.accessibility,panel.accessibility,options));
      const report = new URL('https://github.com/creditunionfruitfly/skatercapys/issues/new');
      report.search = new URLSearchParams({
        template:'playtest.yml',commit:build.commit,build:build.version,channel:build.channel,tier:prefs.quality,
      }).toString();
      const link = document.createElement('a');
      link.id = 'report';
      link.href = report.href;
      if (native) link.onclick = event => {
        event.preventDefault();
        void native.invoke('feedback',{url:report.href}).catch(() => { link.textContent = report.href; });
      };
      link.rel = 'noopener noreferrer';
      link.target = '_blank';
      link.textContent = g.feedback+' ↗';
      const stamp = tour.line(formatStamp(build),'hint');
      stamp.append('  ·  ',link);
    });
  }
  get('#controls').onclick = () => show(m.controls,panel.controls);
  get('#options').onclick = options;
  function credits(backTo:()=>void, ending?:Result) {
    const zen = ending?.gag;
    const rolling = ending && !prefs.reduce && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    show(ending ? (zen ? labels.secrets[11]! : g.done) : m.credits,() => {
      const text = document.createElement('section');
      text.innerHTML = `<p>${m.creditLine}</p><p>${m.originalAudio}</p><h3>${m.musicBy}</h3>`;
      for (const t of tracks) {
        const line = document.createElement('div');
        line.textContent = t.title+' — '+t.artist;
        text.append(line);
      }
      if (!ending) {
        item(m.back,backTo);
        article.append(text);
        return;
      }
      const points = zen ? tour.line(g.extra+'   0','won') : undefined;
      const viewport = document.createElement('div');
      viewport.className = 'final-roll';
      viewport.tabIndex = 0;
      viewport.append(text);
      article.append(viewport);
      item(rolling ? m.skip : m.continue,backTo);
      // Presentation only. Zen Points never touch a banked score or the save.
      const start = performance.now();
      const format = new Intl.NumberFormat(document.documentElement.lang);
      function roll(now:number) {
        if (!dialog.open || !viewport.isConnected) return;
        const elapsed = Math.min(24_000,Math.max(0,now-start));
        if (points) points.textContent = g.extra+'   '+format.format(Math.floor(elapsed/50)*25);
        if (rolling) viewport.scrollTop = (viewport.scrollHeight-viewport.clientHeight)*
          Math.min(1,Math.max(0,(elapsed-2000)/20_000));
        if (elapsed < 24_000) requestAnimationFrame(roll);
        else if (rolling) backTo();
      }
      if (points || rolling) requestAnimationFrame(roll);
    },backTo);
  }
  function boardRack() {
    show(m.decks,()=>{
      const choices = new Map<string,HTMLButtonElement>();
      function refresh() {
        for(const [id,b] of choices) {
          const active = profile.equipped===id;
          b.ariaPressed = String(active);
          if(!b.disabled) b.querySelector('small')!.textContent=active?'✓ '+x.equipped:x.available;
        }
      }
      for (const id of decks) {
        const locked = !earned(profile,id);
        const choice = item(namesOf[id],()=>{
          if(!earned(profile,id) || profile.equipped===id) return;
          profile = {...profile,equipped:id};
          refresh();
          void persist().then(ok=>{
            if(!ok && choice.isConnected) tour.line(g.saveError,'won');
          });
        });
        choice.dataset.deck=id;
        choice.disabled=locked;
        choices.set(id,choice);
        const detail=document.createElement('small');
        if(locked && id!=='default') {
          const {count,total}=progressFor(profile,id);
          detail.textContent = (total>1 ? count+' / '+total : x.locked)+' · '+x.hints[id];
        }
        choice.prepend(deckPreview(id));
        choice.append(detail);
      }
      refresh();
      if (practice) tour.line(g.diagnostic,'hint');
    },extras);
  }
  const formatTime = (ticks:number)=>(ticks/Hz).toLocaleString(document.documentElement.lang,
    {minimumFractionDigits:2,maximumFractionDigits:2})+' s';
  function jamGuide() {
    show(x.fireflies,()=>{
      tour.line(challenge.heights.map(h=>h+' m').join('   ✦   '),'ribbon');
      tour.line(x.targets.replace('{s}',String(challenge.seconds)));
      tour.line(x.how,'hint');
      item(x.start,()=>begin(venues[0]!,'free',[],true)).dataset.jamStart='';
      if (profile.fireflyBest) tour.line(g.record+' · '+formatTime(profile.fireflyBest),'earned');
      if (profile.fireflyAssist) tour.line(r.assist+' · '+formatTime(profile.fireflyAssist),'earned');
      if (practice) tour.line(g.diagnostic,'hint');
    },extras);
  }
  function extras() {
    show(m.extras,()=>{
      const owned = decks.filter(id=>earned(profile,id)).length;
      const boards = item(m.decks,boardRack);
      boards.dataset.decks='';
      const count = document.createElement('span');
      count.ariaHidden='true';
      count.textContent=owned+' / '+decks.length;
      boards.append(count);
      const jam = item(x.fireflies,jamGuide);
      jam.dataset.fireflies='';
      jam.disabled=!earned(profile,'fireflies') || !playable;
      if (jam.disabled) tour.line(x.hints.fireflies,'hint');
      item(m.unlocks,()=>show(m.unlocks,()=>{
        for (const s of venues.filter(s=>s.number<=profile.unlocked && enabled('stage-'+s.id))) {
          const row = profile.stages[s.id]!;
          tour.line(s.name+' · '+row.goals.length+'/7'+(row.medal?' ★ '+g[row.medal]:''),'ribbon');
          tour.line(row.gag ? labels.secrets[s.number-1]! : '???');
          if (row.gag && s.id==='rio-airport') tour.line(g.speed,'won');
        }
      },extras));
      item(m.credits,()=>credits(extras));
    });
  }
  get('#extras').onclick = extras;
  function permitted(row:StageRow, selected:Mode) {
    return canPlay(row,selected,profile,enabledFlag);
  }
  function begin(row:StageRow, selected:Mode, prior:number[] = [], challengeRun=false) {
    if (!permitted(row,selected)) return;
    if (challengeRun && (row.id!=='pantanal' || selected!=='free' || !earned(profile,'fireflies'))) return;
    if (controls || dispose) leave();
    dialog.close();
    stage = row;
    fireflies = challengeRun;
    mode = selected;
    heats = prior;
    void launch();
  }
  function openStage(row:StageRow, selected:Mode) {
    if (selected !== 'career') return begin(row,selected);
    show(row.name,()=>{
      item(g.start+' · '+m.goals,()=>begin(row,'career'));
      if (row.competition && enabled('competitions')) {
        item(g.event,()=>begin(row,'competition'));
        tour.line(g.eventHelp,'hint');
        const medals = row.medalThresholds!;
        tour.line(g.bronze+' '+medals.bronze+' · '+g.silver+' '+medals.silver+' · '+g.gold+' '+medals.gold);
      }
      tour.list(row,profile);
    },()=>selectStage('career'));
  }
  function selectStage(selected:Mode) {
    if (controls) quit();
    show(names[selected]+' / '+g.select,()=>{
      if (selected === 'career' && !enabled('stage-sao-paulo')) tour.line(g.preview,'hint');
      if (practice) tour.line(g.diagnostic,'hint');
      tour.select(selected,profile,settings(params,prefs.bindings).assisted,enabledFlag,row=>openStage(row,selected));
    });
  }
  let finished = false;
  function finishJam(jam:Fireflies, assisted:boolean) {
    if(finished) return;
    finished = paused = true;
    fx.silence();
    music.duck(false);
    notice.replaceChildren();
    title.append(player);
    const previous=profile;
    if(jam.won) profile=saveJam(profile,jam.elapsed,assisted);
    const fresh=profile!==previous;
    const record=assisted?profile.fireflyAssist:profile.fireflyBest;
    void fx.fire(jam.won?'ui_medal':'ui_horn');
    const returnToExtras=()=>{quit();extras();};
    show(x.fireflies,()=>{
      tour.line(jam.won?x.won:x.missed,'won').dataset.jamResult=jam.won?'won':'timeout';
      tour.line(x.lit+'  '+jam.count+' / '+challenge.heights.length+' · '+x.time+'  '+formatTime(jam.elapsed),'ribbon');
      if(assisted) tour.line(r.assist,'hint');
      if(record) tour.line((fresh?g.fresh:g.record)+' · '+formatTime(record),'earned');
      if(practice) tour.line(g.diagnostic,'hint');
      const retry=item(m.retry,()=>begin(stage,'free',[],true));
      item(x.return,returnToExtras);
      if(fresh) void persist().then(ok=>{
        if(!ok && retry.isConnected) tour.line(g.saveError,'won');
      });
    },returnToExtras);
  }
  function finish(result:Result, exit=false) {
    if (finished) return;
    finished = paused = true;
    fx.silence();
    music.duck(false);
    notice.replaceChildren();
    title.append(player);
    const previous = profile;
    const token = generation;
    profile = applyResult(previous,result);
    const newRewards=prizes(previous,profile);
    const saved = persist();
    const finalHeat = result.heats.length === 3;
    const creditsEarned = stage.id==='onsen' && ((result.medal && !previous.stages.onsen?.medal) || result.gag);
    if (exit && !creditsEarned && !newRewards.length) {
      void saved.then(ok=>{
        if (generation !== token) return;
        if (ok) quit();
        else show(g.saveError,()=>item(m.returnTitle,quit),quit);
      });
      return;
    }
    void fx.fire(result.medal?'ui_medal':newRewards.length || profile.unlocked>previous.unlocked?'ui_unlock':'ui_horn');
    function results() {
      show(stage.name+' / '+(result.school ? m.skateSchool : g.final),()=>{
        const actions = document.createElement('div');
        actions.className = 'result-actions';
        article.append(actions);
        if (mode==='competition' && !finalHeat) {
          item(g.again,()=>begin(stage,mode,result.heats),actions);
        }
        item(mode==='competition'?g.retryEvent:m.retry,()=>begin(stage,mode),actions);
        const next = venues[stage.number];
        const selected = mode==='competition'?'career':mode;
        if (selected!=='school') {
          if (next && selected==='career' && permitted(next,selected) && (mode!=='competition' || finalHeat)) {
            item(m.nextStage,()=>{quit();openStage(next,selected);},actions);
          }
          item(g.select,()=>selectStage(selected),actions);
        }
        item(m.quit,quit,actions);
        if (practice) tour.line(g.diagnostic,'hint');
        void saved.then(ok=>{
          if (!ok && generation===token && actions.isConnected) tour.line(g.saveError,'won');
        });
        for(const id of newRewards) {
          const prize = item(g.unlocked+' · '+namesOf[id],()=>{
            quit();
            if(id==='fireflies') jamGuide();
            else boardRack();
          });
          prize.dataset.reward=id;
          if (id!=='fireflies') prize.prepend(deckPreview(id));
        }
        tour.summary(stage,previous,profile,result,enabledFlag);
      },quit);
    }
    if (creditsEarned) credits(results,result);
    else results();
  }
  function leavePrompt() {
    if (mode==='free' || mode==='school') return quit();
    const competition = mode==='competition';
    show(competition ? g.leaveEvent : g.ask,()=>{
      if (!competition) item(g.save,()=>finish(controls!.finish(),true));
      item(g.discard,quit);
      item(g.cancel,()=>controls?.resume());
    },pauseMenu);
  }
  function lineGuide() {
    const guide = labels.routes[stage.id as keyof typeof labels.routes];
    if (!guide || mode === 'school') return;
    const title = mode === 'free' ? g.tryLine : g.lineGuide;
    item(title, () => show(title, () => {
      const gap = stage.gaps?.find(gap => gap.id === stage.signatureGap?.id);
      if (gap) tour.line(portuguese ? gap.ptBR : gap.name, 'ribbon');
      tour.line(guide.hint);
      if (mode !== 'free') return;
      tour.line(g.lineHelp, 'hint');
      function entry(key:string, label:string) {
        item(label, () => {
          best = 0;
          found.clear();
          camera = false;
          controls?.freeCamera(false);
          controls?.restart(key);
          const url = new URL(location.href);
          if (key === 'start') url.searchParams.delete('spawn');
          else url.searchParams.set('spawn',key);
          history.replaceState(null,'',url);
        }).dataset.spot = key;
      }
      entry('start',g.mainLine);
      entry('halfpipe',g.halfpipe);
      for (const [key,label] of Object.entries(guide.spots)) entry(key,label);
    },pauseMenu));
  }
  function pauseMenu() {
    show(m.pause,() => {
      const stats = document.createElement('small');
      stats.textContent = stage.name+' · '+r.best+' '+best;
      article.append(stats);
      item(m.continue,() => controls?.resume());
      item(mode==='free' ? m.restart : mode==='competition' ? g.retryEvent : m.retry,() => {
        if (mode==='competition') return begin(stage,mode);
        best = 0; found = new Set(); controls?.restart();
      });
      if (mode==='career') item(m.goals,()=>show(m.goals,()=>{
        const run = controls!.progress;
        tour.line([...stage.letters].map((letter,i)=>run.letters[i]?letter:'_').join('  '),'ribbon');
        if (stage.id==='pantanal') tour.line(labels.stageTasks[0]+'  '+run.crates+'/3');
        tour.list(stage,profile,[...run.goals]);
      }));
      if (mode!=='free' && mode!=='school') {
        item(mode==='competition'?g.continueEvent:m.endRun,()=>finish(controls!.finish()));
      }
      if(!fireflies) lineGuide();
      else tour.line(x.how,'hint');
      const discovered = new Set(mode==='career' ? profile.stages[stage.id]!.gaps : []);
      for (const id of found) discovered.add(id);
      const count = stage.gaps!.filter(gap=>discovered.has(gap.id)).length;
      item(m.gapList+'  '+count+'/'+stage.gaps!.length,() => show(m.gapList,() => {
        for (const g of stage.gaps!) {
          const line = document.createElement('p');
          line.textContent = (discovered.has(g.id) ? '✓ ' : '○ ')+(portuguese ? g.ptBR : g.name)+'   +'+g.points;
          article.append(line);
        }
      }));
      if (mode==='free' && !fireflies) {
        const cameraButton = item(m.freeCamera+(camera ? ' ✓' : ''),() => {
          camera = !camera;
          controls?.freeCamera(camera);
          controls?.resume();
        });
        cameraButton.ariaPressed = String(camera);
        cameraButton.title = m.cameraHelp;
      }
      item(m.soundOptions,() => show(m.soundOptions,panel.sound));
      item(m.controls,() => { dialog.close(); controls?.showControls(); });
      item(m.video,() => show(m.video,panel.video));
      item(m.accessibility,() => show(m.accessibility,panel.accessibility));
      item(m.returnTitle,leavePrompt);
    },() => controls?.resume());
  }
  // Resume only by explicit action, even if several focus events arrive together.
  let interruptedLoad = false;
  function interrupt() {
    if (!controls && !loading.hidden) interruptedLoad = true;
    if (!paused && !document.querySelector('dialog[open]')) controls?.pause();
  }
  window.addEventListener('blur',interrupt);
  window.addEventListener('gamepaddisconnected',interrupt);
  let away = false, restartMusic = false, restartContext = false;
  function background() {
    if (away) return;
    away = true;
    interrupt();
    restartMusic = music.playing;
    if (restartMusic) music.pause();
    restartContext = music.context?.state === 'running';
    if (restartContext) void music.context?.suspend().catch(()=>{});
  }
  function foreground() {
    if (!away || document.hidden) return;
    away = false;
    if (restartContext) void music.context?.resume().catch(()=>{});
    if (restartMusic) music.play();
  }
  window.addEventListener('pagehide',background);
  window.addEventListener('pageshow',foreground);
  document.addEventListener('visibilitychange',() => document.hidden ? background() : foreground());
  function pause(value:boolean) {
    paused = value;
    if (value) {
      fx.silence();
      music.duck(false);
      notice.replaceChildren();
      dialog.append(player);
      pauseMenu();
    } else {
      title.append(player);
      dialog.close();
    }
  }
  function route(playing:boolean) {
    const url = new URL(location.href);
    url.searchParams.delete('mode');
    url.searchParams.delete('extra');
    if(playing && fireflies) {
      url.searchParams.set('extra','fireflies');
      url.searchParams.delete('spawn');
    }
    if (!playing || mode !== 'free' || url.searchParams.get('stage') !== stage.id) url.searchParams.delete('spawn');
    if (playing) {
      url.searchParams.set('stage',stage.id);
      if (mode!=='free') url.searchParams.set('mode',mode);
    } else url.searchParams.delete('stage');
    if (location.href !== url.href) history.pushState(null,'',url);
  }
  function leave() {
    ++generation;
    fx.silence();
    music.duck(false);
    dispose?.();
    dispose = controls = undefined;
    pause(false);
    camera = false;
    fireflies = false;
    best = 0;
    found = new Set();
    park.remove();
    loading.hidden = true;
    notice.replaceChildren();
    root.hidden = false;
    document.body.dataset.ready = 'true';
    get(first).focus();
  }
  function quit() {
    leave();
    route(false);
  }
  async function launch() {
    const token = ++generation;
    interruptedLoad = document.hidden;
    finished = false;
    root.hidden = true;
    route(true);
    loading.hidden = false;
    const badge = fireflies ? x.fireflies : mode==='competition' ? g.heat+' '+(heats.length+1)+'/3' : g.stage+' '+String(stage.number).padStart(2,'0');
    loading.innerHTML = '<small>'+badge+' / '+names[mode]+'</small><strong>'+stage.name+'</strong><progress></progress>'+g.loading;
    document.body.dataset.ready = 'loading';
    park.hidden = false;
    document.body.append(park);
    const canvas = get<HTMLCanvasElement>('#view');
    canvas.ariaLabel = stage.name;
    get('#build-stamp').hidden = get('#hud').hidden = true;
    const tick = foley(fx,stage.id);
    let clock=0, pickups=0, goals=0, lesson=0, bossa=false;
    fx.prime();
    const hooks: StageHooks = {
      onReady(value) {
        if (generation !== token) return;
        controls = value;
        if (interruptedLoad || document.hidden) controls.pause();
      },
      play:{mode,heats,deck:profile.equipped,speed:mode==='career' && !!profile.stages['rio-airport']?.gag},
      onResult:finish,
      onFireflies:fireflies?finishJam:undefined,
      onPause:pause,
      onTick(state,run,frame,surface,events) {
        found = run.discovered;
        best = run.score.best;
        tick(state,run,frame,surface,events);
        const progress = controls?.progress;
        if (!progress) return;
        if (events.tick===1) {
          clock=pickups=goals=lesson=0;
          bossa=false;
        }
        if (stage.id==='copacabana' && events.gag) bossa=true;
        if (bossa && music.playing && !paused && !music.muted) {
          fx.loop('busker','extra_bossa',music.volume);
          music.duck(true);
        } else if (bossa) {
          music.duck(false);
          fx.loop('busker');
        }
        if (progress.seconds && progress.seconds<=10 && clock!==progress.seconds) void fx.fire('ui_tick');
        if (pickups<progress.pickups.size) void fx.fire('ui_letter',1,2**(pickups/12));
        if (events.lit || goals<progress.goals.size || lesson<progress.lesson) void fx.fire('ui_goal');
        clock=progress.seconds;
        pickups=progress.pickups.size;
        goals=progress.goals.size;
        lesson=progress.lesson;
      },
    };
    try {
      if (!canvas.getContext('webgl2')) throw new Error('WebGL 2 unavailable');
      const { mountStage } = await import('../stages/testpark.ts');
      const wildlife = stage.id==='pantanal' ? (await import('../stages/wildlife.ts')).wildlife : undefined;
      if (generation !== token) return;
      const launchParams = new URLSearchParams(location.search);
      if (portuguese) launchParams.set('lang','pt-BR');
      const cleanup = await mountStage(stage.id,canvas,launchParams,hooks,wildlife);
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
  if (playable) get('#play').onclick = () => selectStage('free');
  if (enabled('career')) get('#career').onclick = () => selectStage('career');
  if (enabled('single-session')) get('#single').onclick = () => selectStage('single');
  if (enabled('skate-school')) get('#school').onclick = () => begin(stages.stages[0]!,'school');
  function direct() {
    const query = new URLSearchParams(location.search);
    const row = stages.stages.find(s=>s.id===query.get('stage'));
    const selected = query.get('mode') ?? 'free';
    if (!row || !Object.hasOwn(names,selected) || !permitted(row,selected as Mode)) return false;
    const jam = query.get('extra')==='fireflies';
    if(jam && (row.id!=='pantanal' || selected!=='free' || !earned(profile,'fireflies'))) return false;
    begin(row,selected as Mode,[],jam);
    return true;
  }
  window.addEventListener('popstate',() => {
    if (!document.getElementById('intro') && !direct() && root.hidden) leave();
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
  if (direct()) return menuInput(dialog,() => music.interact(),panel,back);
  else if (audition) {
    show('Sound check',() => {
      for (const sound of sounds) sound.files.forEach((file,i) => item(file.split('/').pop()!,() => {
        fx.silence();
        void fx.fire(sound.stem.slice(4),1,1,0,undefined,i);
      }));
    });
  } else {
    if (playable) get(first).focus();
    showIntro(root,music,m.skip);
    // Wait until the intro is gone. Direct links go straight to the stage.
    if (prefs.quality === 'auto') {
      const idle = () => !root.hidden && !document.hidden && !document.getElementById('intro') &&
        prefs.quality === 'auto' && !generation;
      function schedule() {
        if (!idle()) return;
        observer.disconnect();
        window.setTimeout(async()=>{
          if (!idle()) return;
          try {
            const {samplePark}=await import('../stages/benchmark.ts');
            const tier=await samplePark(idle);
            if (tier && idle()) document.body.dataset.benchmark=tier;
          } catch { /* A skipped or unsupported probe uses the in-game frame budget. */ }
        },350);
      }
      const observer = new MutationObserver(schedule);
      observer.observe(root,{attributes:true,attributeFilter:['hidden']});
      schedule();
    }
  }
  menuInput(dialog,() => music.interact(),panel,back);
}
