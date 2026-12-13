import catalog from '../../data/stages.json' with { type: 'json' };
import type english from '../../data/strings/en.json';
import { goals, type Goal, type Mode, type Result, type Profile } from '../modes/index.ts';

export type StageRow = typeof catalog.stages[number];
export type Labels = typeof english;
export const venues = catalog.stages.slice(1);
export const decks = { default: '', tray: 'sao-paulo', briefcase: 'brasilia' };

export function canPlay(stage: StageRow, mode: Mode, profile: Profile, enabled:(id:string)=>boolean) {
  if (mode === 'school') return stage.id === 'testpark' && enabled('skate-school');
  if (!stage.number || !enabled('stage-'+stage.id)) return false;
  if (mode === 'competition' && (!stage.competition || !enabled('competitions'))) return false;
  if (!enabled(mode === 'free' ? 'free-skate' : mode === 'single' ? 'single-session' : 'career')) return false;
  return stage.number <= profile.unlocked || (stage.number !== 12 && (mode === 'single' || mode === 'free'));
}

export function goalName(labels: Labels, stage: StageRow, goal: Goal) {
  const g = labels.game;
  if (goal === 'letters') return g.letters+' '+stage.letters;
  if (goal === 'yuzu') return g.yuzu;
  if (goal === 'task') return labels.stageTasks[stage.number-1]!;
  if (goal === 'signature') {
    const gap = stage.gaps?.find(row => row.id === stage.signatureGap!.id);
    return document.documentElement.lang === 'pt-BR' && gap ? gap.ptBR : stage.signatureGap!.name;
  }
  return g[goal]+' · '+stage.scoreThresholds![goal].toLocaleString(document.documentElement.lang);
}

export function tourPanels(article: HTMLElement, labels: Labels, item:(title:string,click:()=>void)=>HTMLButtonElement) {
  const {menu:m, game:g} = labels;
  function line(text:string, style='') {
    const el = document.createElement('div');
    el.className = 'tour-line '+style;
    el.textContent = text;
    article.append(el);
    return el;
  }
  function list(stage:StageRow, profile:Profile, current:readonly Goal[]=[]) {
    const past = profile.stages[stage.id]!.goals;
    for (const goal of goals) {
      const fresh = current.includes(goal) && !past.includes(goal);
      const complete = fresh || past.includes(goal);
      line((complete ? '✓  ' : '○  ')+goalName(labels,stage,goal),fresh ? 'won' : complete ? 'earned' : '');
    }
    line(stage.competition ? g.medalHelp : g.goalHelp,'hint');
  }
  function select(mode:Mode, profile:Profile, assisted:boolean, enabled:(id:string)=>boolean, open:(s:StageRow)=>void) {
    const rows = venues.filter(s => enabled('stage-'+s.id) && (s.number !== 12 || profile.unlocked >= 12));
    const career = mode === 'career';
    if (career) {
      const total = rows.reduce((n,s)=>n+profile.stages[s.id]!.goals.length,0);
      line(m.goals+'   '+total+' / '+rows.length*7,'ribbon');
    } else if (mode === 'single') line(g.scoreOnly,'hint');
    for (const s of rows) {
      const record = profile.stages[s.id]!;
      const button = item(s.name,()=>open(s));
      button.classList.add('venue');
      button.dataset.stage = s.id;
      button.disabled = !canPlay(s,mode,profile,enabled);
      const badge = document.createElement('b');
      badge.textContent = String(s.number).padStart(2,'0');
      button.prepend(badge);
      const detail = document.createElement('span');
      if (button.disabled) detail.textContent = '—';
      else if (career) detail.textContent = (record.medal ? g[record.medal]+' · ' : '')+record.goals.length+'/7';
      else if (mode === 'single') detail.textContent = String(assisted ? record.singleAssist : record.single);
      else detail.textContent = '›';
      button.append(detail);
    }
  }
  function summary(stage:StageRow, previous:Profile, profile:Profile, result:Result, enabled:(id:string)=>boolean) {
    const saved = profile.stages[stage.id]!;
    const before = previous.stages[stage.id]!;
    const {mode,points,best,assisted,heats,medal} = result;
    const number = (v:number) => v.toLocaleString(document.documentElement.lang);
    if (mode === 'competition') {
      line(heats.map((score,i)=>g.heat+' '+(i+1)+' · '+score.toFixed(2)).join('    /    '));
      if (result.rating !== undefined) {
        line(g.rating+'   '+result.rating.toFixed(2),'ribbon');
        line(medal ? '★ '+g[medal] : g.none,'won');
      }
    }
    if (mode === 'school') {
      line(g.schoolDone,'ribbon');
      return;
    }
    line(labels.run.score+'   '+number(points),'ribbon');
    line(labels.run.best+'   '+number(best));
    if (assisted) line(labels.run.assist,'hint');
    if (mode === 'single' || mode === 'career') {
      const key = assisted ? mode === 'single' ? 'singleAssist' : 'careerAssist' : mode;
      line((points > before[key] ? g.fresh : g.record)+'   '+number(saved[key]),points > before[key] ? 'won' : '');
    }
    if (profile.unlocked > previous.unlocked) {
      const next = venues[profile.unlocked-1]!;
      line(enabled('stage-'+next.id) ? g.unlocked+' · '+next.name : g.pending,'won');
    }
    if (mode === 'career') {
      if (result.gag && !before.gag) {
        const reward = stage.id === 'sao-paulo' ? g.tray : stage.id === 'brasilia' ? g.briefcase :
          stage.id === 'rio-airport' ? g.speed : labels.secrets[stage.number-1]!;
        line(g.unlocked+' · '+reward,'won');
      }
      line(m.goals+'   '+saved.goals.length+'/7','hint');
      list(stage,previous,result.goals);
    }
  }
  return {line,list,select,summary};
}
