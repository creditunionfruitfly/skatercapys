import type {CrossingCue} from '../stages/canopy-crossing.ts';
import type {Fireflies} from '../stages/fireflies.ts';
import type { ModeState } from '../modes/index.ts';
import { modeHud } from './mode-hud.ts';
import { remember } from '../save/preferences.ts';
import en from '../../data/strings/en.json' with { type: 'json' };
import pt from '../../data/strings/pt-BR.json' with { type: 'json' };
import { bindings, button, rebind, type Settings } from '../input/layouts.ts';
import type { createRun, Motion } from '../tricks/run.ts';
import type { Gap } from '../tricks/gaps.ts';
import './run.css';

export function runHud(run: ReturnType<typeof createRun>, options: Settings, gaps: Gap[], portuguese: boolean,
  onPause?: (paused:boolean) => void, play?:ModeState, jam?:Fireflies) {
  const {menu:m, run:t, touch, crossing} = portuguese ? pt : en;
  document.documentElement.lang = portuguese ? 'pt-BR' : 'en';
  const label = (gap: Gap) => portuguese ? gap.ptBR : gap.name;
  const names = new Map(gaps.map(gap => ['gap:'+gap.id, label(gap)]));
  const root = document.createElement('div');
  root.id = 'session';
  root.innerHTML = `
    <div class="tally">${t.score} <strong>0</strong>
      <label>${t.special}<progress max="100" value="0"></progress></label>
    </div>
    <time>0:00</time><button class="break" aria-label="${m.pause}">Ⅱ</button>
    <div class="balance" role="meter" aria-label="${t.balance}" aria-valuemin="-100" aria-valuemax="100" hidden><i></i></div>
    <div class="feed" role="status"><small></small><b></b><span></span></div>
    <dialog aria-label="${m.pause}">
      <button class="resume">${m.continue}</button><h2>${m.pause}</h2>
      <p></p>
      <p>${document.body.dataset.touch ? touch.chaseHelp : m.chaseHelp}</p>
      <label>${m.controls} <select><option>${t.smart}</option><option>${t.classic}</option></select></label>
      <label><input type="checkbox"> ${t.assist}</label>
      <label>${t.threshold} <input type="range" min="6" max="30"><output></output></label>
      <details><summary>${t.rebind}</summary><section></section>
        <button class="reset">${t.reset}</button>
      </details>
    </dialog>`;
  document.body.append(root);
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const pause = get<HTMLDialogElement>('dialog');
  const layout = get<HTMLSelectElement>('select');
  const assist = get<HTMLInputElement>('[type=checkbox]');
  const tap = get<HTMLInputElement>('[type=range]');
  const progress = get<HTMLProgressElement>('progress');
  const balance = get('.balance'), total = get('strong'), time = get('time'), feed = get('.feed');
  const gapName = get('small'), line = get('b'), amount = get('span');
  const old = document.getElementById('hud');
  if (old) old.hidden = true;
  let capture: { pad: boolean; code: string } | undefined;
  const padNames = ['A','B','X','Y','LB','RB','LT','RT','◀',m.start,'L3','R3','↑','↓','←','→'];
  const controls: Record<number,string> = {
    [button.push]:m.push,[button.brake]:m.brake,[button.left]:m.steer+' ←',[button.right]:m.steer+' →',
    [button.spinLeft]:m.spin+' ←',[button.spinRight]:m.spin+' →',[button.pause]:m.pause,[button.trick]:m.smartTrick,
    [button.ollie]:m.ollie,[button.flip]:t.flip,[button.grab]:t.grab,[button.grind]:t.grind,
    [button.revert]:t.revert,[button.nollie]:t.nollie,
  };
  function showBindings() {
    capture = undefined;
    const list = get('section');
    list.replaceChildren();
    for (const [maskText,title] of Object.entries(controls)) {
      const mask = Number(maskText);
      const key = Object.keys(options.keys).find(k => options.keys[k] === mask);
      if (!key) continue;
      const pad = Object.keys(options.pad).find(k => options.pad[k] === mask);
      const name = document.createElement('span');
      name.textContent = title;
      list.append(name);
      for (const [isPad,code] of [[false,key],[true,pad]] as const) {
        const change = document.createElement('button');
        change.textContent = isPad ? padNames[Number(code)] ?? String(code) : key.replace(/^Key/,'');
        change.ariaLabel = [controls[mask], isPad ? m.gamepad : m.keyboard, change.textContent].join(' ');
        change.onclick = () => {
          if (capture) showBindings();
          else if (code) {
            capture = {pad:isPad,code};
            change.textContent = t.press;
          }
        };
        list.append(change);
      }
    }
  }
  function showControls() {
    options.paused = true;
    get('dialog p').textContent = t.best+' '+run.score.best+' · '+t.gaps+' '+
      gaps.map(gap => (run.discovered.has(gap.id) ? '✓ ' : '○ ')+label(gap)).join(' / ');
    showBindings();
    pause.showModal();
  }
  function toggle() {
    options.paused = true;
    if (onPause) onPause(true);
    else showControls();
  }
  get('.break').onclick = toggle;
  function resume() {
    if (onPause && pause.open) remember(options);
    options.paused = false;
    pause.close();
    onPause?.(false);
  }
  function back() {
    if (onPause) remember(options);
    pause.close();
    if (onPause) onPause(true);
    else resume();
  }
  get('.resume').onclick = resume;
  pause.oncancel = back;
  pause.onkeydown = event => {
    if (!capture) return;
    event.preventDefault();
    if (event.key === 'Escape') showBindings();
    else if (!capture.pad && event.code) {
      rebind(options.keys,capture.code,event.code);
      showBindings();
    }
  };
  options.padInput = index => {
    if (!pause.open) return;
    if (capture?.pad) {
      rebind(options.pad,capture.code,String(index));
      showBindings();
    } else if (index === 9) resume();
    else if (index === 1) back();
    else if (index === 0 && document.activeElement instanceof HTMLElement) document.activeElement.click();
    else if (index === 12 || index === 13) {
      const items = [...pause.querySelectorAll<HTMLElement>('button,summary,select,input')].filter(node => node.offsetWidth);
      const at = items.findIndex(node => node === document.activeElement);
      items[(at + (index === 12 ? -1 : 1) + items.length) % items.length]?.focus();
    } else if (index === 14 || index === 15) {
      if (layout === document.activeElement) { layout.selectedIndex = index - 14; reset(); }
      if (tap === document.activeElement) { tap.valueAsNumber += index === 14 ? -1 : 1; threshold(); }
    }
  };
  layout.selectedIndex = Number(options.classic);
  assist.checked = options.assisted;
  tap.valueAsNumber = options.tapTicks;
  function reset() {
    Object.assign(options,bindings(!!layout.selectedIndex));
    showBindings();
  }
  function threshold() {
    options.tapTicks = run.tapThreshold = tap.valueAsNumber;
    get('output').textContent = ' '+Math.round(options.tapTicks*1000/60)+' ms';
  }
  layout.onchange = get('.reset').onclick = reset;
  assist.onchange = () => { options.assisted = assist.checked; };
  tap.oninput = threshold;
  threshold();

  const updateMode = play && modeHud(root,play,options,portuguese ? pt : en,jam);
  const sign = play?.stage==='amazon' ? document.createElement('div') : undefined;
  if (sign) {
    sign.className = 'grove';
    sign.setAttribute('role','status');
    root.append(sign);
  }
  let shown:CrossingCue|undefined;
  let last = run.score, ticks = 0, vanish = 0, bonusUntil = 0, bonus = '';
  function draw(state: Motion & {balance:number;rail?:string}, award = '', cue?:CrossingCue) {
    if (sign && shown!==cue) {
      shown=cue;
      sign.dataset.phase=cue??'';
      sign.textContent=cue ? crossing[cue] : '';
    }
    const { score } = run;
    ticks++;
    if (updateMode) updateMode(ticks);
    else if (ticks % 60 === 0) time.textContent = Math.floor(ticks/3600)+':'+String(ticks/60%60).padStart(2,'0');
    const show = (state.mode === 'grind' && state.rail !== 'rail_caiman') || state.mode === 'manual' || state.mode === 'lip';
    if (balance.hidden === show) balance.hidden = !show;
    if (show) {
      balance.classList.toggle('vertical',state.mode !== 'grind');
      balance.style.setProperty('--needle', (50+state.balance*45)+'%');
      balance.setAttribute('aria-valuenow',String(Math.round(state.balance*100)));
    }
    if (ticks === vanish) { line.textContent = amount.textContent = ''; }
    if (award) { bonus = award; bonusUntil = ticks + 120; }
    const gap = bonusUntil > ticks ? bonus : run.gap ? label(run.gap) : '';
    if (gapName.textContent !== gap) gapName.textContent = gap;
    if (score === last) return;
    if (last.points !== score.points) total.textContent = String(score.points);
    if (last.meter !== score.meter) progress.value = score.meter;
    if (score.combo.length && score.combo !== last.combo) {
      feed.className = 'feed';
      vanish = 0;
      line.textContent = score.combo.slice(-6).map(({id,turns}) =>
        (turns ? turns*180+'° ' : '')+(names.get(id) ?? id.replace(/([a-z])-/g,'$1 '))).join(' + ');
      amount.textContent = score.subtotal+' × '+score.combo.length;
    } else if (!score.combo.length && (last.combo.length || last.points !== score.points)) {
      if (!last.combo.length) line.textContent = run.active?.id.replaceAll('-', ' ') ?? '';
      feed.className = 'feed '+(score.bailed ? 'lost' : 'bank');
      amount.textContent = score.bailed ? t.bail : '+'+score.latest;
      vanish = ticks + 90;
    }
    last = score;
  }
  return {draw, pause:toggle, resume, showControls, dispose() { root.remove(); if (old) old.hidden = false; }};
}
