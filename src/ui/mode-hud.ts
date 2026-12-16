import type {Fireflies} from '../stages/fireflies.ts';
import challenge from '../../data/fireflies.json' with {type:'json'};
import {button,type Settings} from '../input/layouts.ts';
import type {ModeState} from '../modes/index.ts';
import {goalName,venues,type Labels} from './tour.ts';

function schoolHint(lesson:number, options:Settings, labels:Labels) {
  const key = (mask:number) => {
    const entry = Object.keys(options.keys).find(code=>options.keys[code]===mask);
    return entry?.replace('Key','').replace('ArrowUp','↑').replace('ArrowDown','↓') ?? '';
  };
  const pad = (mask:number) => ['A','B','X','Y','LB','RB','LT','RT'][Number(Object.keys(options.pad).find(k=>options.pad[k]===mask))];
  const {push,brake,ollie,flip,trick,grind} = button;
  const action = [push,ollie,options.classic?flip:trick,options.classic?grind:trick,push,push,ollie][lesson]!;
  const keys = key(action)+(lesson===4 ? ' → '+key(brake) : '');
  const controller = pad(action) ?? (lesson===4 ? '↑ → ↓' : '↑');
  const command = document.body.dataset.touch ? ['↑','S','W','W','↑ → ↓','↑','S + W'][lesson] : keys+'  /  '+controller;
  return labels.game.lesson+' '+(lesson+1)+' / 7   ·   '+command+'\n'+labels.school[lesson];
}

export function modeHud(root:HTMLElement, play:ModeState, options:Settings, labels:Labels, jam?:Fireflies) {
  const {mode} = play;
  const time = root.querySelector('time')!;
  if (jam) {
    const badge = document.createElement('div');
    badge.className = 'firefly-goal';
    badge.setAttribute('role','status');
    root.append(badge);
    time.className = 'timed';
    let shown = -1, last = '';
    const drawJam = () => {
      if (shown!==jam.remaining) {
        shown=jam.remaining;
        time.textContent = '0:'+String(shown).padStart(2,'0');
        time.classList.toggle('urgent',shown<=10);
      }
      const cue = !jam.elapsed ? labels.menu.push : jam.count+1 >= challenge.ollieFrom ? 'Ollie' : labels.extras.aim;
      const message = jam.count+' / '+challenge.heights.length+'   ·   '+cue+'  '+jam.target+' m';
      if (message!==last) badge.textContent = last = message;
    };
    drawJam();
    return drawJam;
  }
  if (mode==='free') return;
  const school = mode==='school';
  const banner = document.createElement('div');
  banner.className = 'mission';
  banner.setAttribute('role','status');
  const strip = document.createElement('div');
  strip.className = 'letters';
  root.append(strip,banner);
  const stage = venues.find(s => s.id===play.stage);
  if (!school) time.className = 'timed';
  if (mode==='career' && stage) {
    for (const char of stage.letters) {
      const tile = document.createElement('i');
      tile.textContent = char;
      strip.append(tile);
    }
  }
  let shown = -1, collected = -1, complete = 0, hide = 0, lesson = -1, gag = false;
  function draw(tick:number) {
    if (school) {
      if (lesson !== play.lesson && play.lesson < labels.school.length) {
        lesson = play.lesson;
        banner.textContent = schoolHint(lesson,options,labels);
      }
      return;
    }
    const seconds = play.seconds;
    if (shown !== seconds) {
      shown = seconds;
      time.textContent = seconds===0 ? labels.game.over : Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
      time.classList.toggle('urgent',seconds<=10);
    }
    if (collected !== play.pickups.size) {
      collected = play.pickups.size;
      play.letters.forEach((taken,i)=>strip.children[i]?.classList.toggle('picked',taken));
    }
    if (stage && (play.goals.size > complete || play.gag && !gag)) {
      const fresh = [...play.goals].slice(complete).map(id=>goalName(labels,stage,id));
      if (!gag && play.gag) fresh.push(labels.secrets[stage.number-1]!);
      banner.textContent = play.stage==='onsen' && play.gag ? labels.secrets[11]! : '✓  '+fresh.join('   ·   ');
      complete = play.goals.size;
      gag = play.gag;
      hide = tick+150;
    } else if (tick===hide) banner.textContent = '';
  }
  draw(0);
  return draw;
}
