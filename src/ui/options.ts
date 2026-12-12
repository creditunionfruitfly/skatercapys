import { prefs, applySettings, save, remember, type Bus } from '../save/preferences.ts';
import { bindings, button, rebind, settings } from '../input/layouts.ts';
import { tracks, type Player } from '../audio/music.ts';
import type english from '../../data/strings/en.json';

export function optionsPanel(article: HTMLElement, labels: typeof english, music: Player, params: URLSearchParams) {
  const { menu:m, run:r } = labels;
  let capture: ((code:string, pad:boolean) => void) | undefined;
  function row(title: string, control: HTMLElement) {
    const label = document.createElement('label');
    label.append(title, control);
    article.append(label);
  }
  function check(label: string, initial: boolean, apply:(value:boolean)=>void) {
    const field = document.createElement('input');
    field.type = 'checkbox';
    field.checked = initial;
    field.onchange = () => { apply(field.checked); applySettings(); save(); };
    row(label,field);
  }
  function choose(label:string, values:string[], current:number, change:(i:number)=>void) {
    const select = document.createElement('select');
    for (const value of values) select.add(new Option(value));
    select.selectedIndex = current;
    select.onchange = () => { change(select.selectedIndex); applySettings(); save(); };
    row(label,select);
  }
  function sound() {
    for (const id of Object.keys(prefs.volumes) as Bus[]) {
      const field = document.createElement('input');
      field.type = 'range';
      field.dataset.bus = id;
      field.valueAsNumber = Math.round(prefs.volumes[id] * 100);
      field.oninput = () => {
        const level = field.valueAsNumber / 100;
        if (id === 'music') music.volume = level;
        else {
          prefs.volumes[id] = level;
          if (music.context) music.bus(id).gain.value = level;
          save();
        }
      };
      row(m[id],field);
    }
    check(m.captions,prefs.captions,value => { prefs.captions = value; });
  }
  function playlist() {
    for (const song of tracks) {
      const line = document.createElement('div');
      line.className = 'song';
      const play = document.createElement('button');
      const enabled = document.createElement('input');
      enabled.type = 'checkbox';
      enabled.checked = music.enabled(song.id);
      enabled.ariaLabel = m.enabled+' · '+song.title;
      play.disabled = !enabled.checked;
      play.dataset.song = String(song.id);
      play.ariaCurrent = String(song.id === music.track.id);
      play.textContent = String(song.id).padStart(2,'0')+'  '+song.title;
      const artist = document.createElement('small');
      artist.textContent = song.artist;
      play.append(artist);
      play.onclick = () => music.select(song.id);
      enabled.onchange = () => {
        music.setEnabled(song.id,enabled.checked);
        play.disabled = !enabled.checked;
      };
      line.append(play,enabled);
      article.append(line);
    }
  }
  function video() {
    const values = ['auto','low','high'];
    choose(m.quality,[m.auto,m.low,m.high],values.indexOf(prefs.quality),i => { prefs.quality = values[i]!; });
    if (document.fullscreenEnabled) {
      const full = document.createElement('button');
      full.textContent = document.fullscreenElement ? m.window : m.full;
      full.onclick = async () => {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
        full.textContent = document.fullscreenElement ? m.window : m.full;
      };
      article.append(full);
    }
  }
  function accessibility() {
    check(m.captions,prefs.captions,v => { prefs.captions = v; });
    check(m.reduce,prefs.reduce,v => { prefs.reduce = v; });
    choose(m.textSize,['100%','125%','150%'],(prefs.size-100)/25,i => { prefs.size = 100+i*25; });
  }
  function controls() {
    const hint = document.createElement('p');
    hint.textContent = document.body.dataset.touch ? labels.touch.chaseHelp : m.chaseHelp;
    article.append(hint);
    if (document.body.dataset.touch) {
      const moves = document.createElement('p');
      moves.textContent = labels.touch.help;
      article.append(moves);
    }
    const current = settings(params, prefs.bindings);
    const names: Record<number,string> = {
      [button.push]:m.push,[button.brake]:m.brake,[button.left]:m.steer+' ←',[button.right]:m.steer+' →',
      [button.ollie]:m.ollie,[button.trick]:m.smartTrick,[button.spinLeft]:m.spin+' ←',[button.spinRight]:m.spin+' →',
      [button.flip]:r.flip,[button.grab]:r.grab,[button.grind]:r.grind,[button.nollie]:r.nollie,
      [button.revert]:r.revert,[button.pause]:m.pause,
    };
    const pads = ['A','B','X','Y','LB','RB','LT','RT','◀',m.start,'L3','R3','↑','↓','←','→'];
    const table = document.createElement('table');
    function render() {
      table.innerHTML = '<thead><tr><th></th><th>'+m.keyboard+'</th><th>'+m.gamepad+'</th></tr></thead>';
      const rows = table.createTBody();
      for (const [key,mask] of Object.entries(current.keys)) {
        if (key === 'Enter' && mask === button.pause) continue;
        const tr = rows.insertRow();
        tr.insertCell().textContent = names[mask]!;
        const pad = Object.keys(current.pad).find(k => current.pad[k] === mask);
        for (const [isPad,code] of [[false,key],[true,pad]] as const) {
          const td = tr.insertCell();
          if (!code) continue;
          const b = document.createElement('button');
          b.textContent = isPad ? pads[Number(code)] ?? code : code.replace(/^Key/,'');
          b.onclick = () => {
            b.textContent = r.press;
            capture = (value,padInput) => {
              if (value !== 'Escape' && isPad !== padInput) return;
              if (value !== 'Escape') {
                rebind(isPad ? current.pad : current.keys,code,value);
                remember(current);
              }
              capture = undefined;
              render();
            };
          };
          td.append(b);
        }
      }
    }
    function reset(classic: boolean) {
      Object.assign(current, bindings(classic));
      remember(current);
      render();
    }
    choose(m.controls,[r.smart,r.classic],Number(current.classic),i => reset(i===1));
    check(r.assist,current.assisted,v => { current.assisted=v; remember(current); });
    const tap = document.createElement('input');
    tap.type='range'; tap.min='6'; tap.max='30'; tap.valueAsNumber=current.tapTicks;
    tap.oninput = () => { current.tapTicks=tap.valueAsNumber; remember(current); };
    row(r.threshold,tap);
    const restore = document.createElement('button');
    restore.textContent = r.reset;
    restore.onclick = () => reset(current.classic);
    article.append(table,restore);
    render();
  }
  return { sound, video, playlist, accessibility, controls,
    clear() { capture = undefined; },
    capturing() { return !!capture; },
    input(code: string, pad = false) { capture?.(code,pad); },
  };
}
