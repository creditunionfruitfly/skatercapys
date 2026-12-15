import { action } from '../input/actions.ts';
import { tricks } from '../tricks/score.ts';
import type { StageHooks } from '../stages/session.ts';
import type { Effects } from './effects.ts';

const wheels = new Set(['wood','metal','concrete','stone_mosaic','tile','marble','asphalt']);
const rails = new Set(['metal','concrete','wood','marble','cable']);

export function foley(fx: Effects, venue = 'pantanal'): NonNullable<StageHooks['onTick']> {
  const ambience = venue === 'testpark' ? '' : 'ambience_'+venue.replaceAll('-','_');
  let mode = '', pushes = 0, charge = false, gap = '', best = 0, recovery = '', active = '', combo = 0;
  let wet = false, braking = false, taxi = false, catching = false;
  const { fire, loop } = fx;
  return (s, run, frame, material, events) => {
    const { tick, splash } = events;
    const speed = Math.min(1,s.speed / 10);
    const pan = Math.sin(s.yaw)*.24;
    const wood = material === 'wood';
    const surface = wheels.has(material) ? material : material === 'grass' ? 'asphalt' : 'concrete';
    const rail = rails.has(material) ? material : 'metal';
    const moving = s.speed > .15;
    if (tick === 1) {
      mode = active = recovery = gap = '';
      pushes = best = combo = 0;
      taxi = wet = catching = braking = charge = false;
    }
    const entering = s.mode !== mode;
    const rolling = moving && s.grounded && s.mode === 'grounded';
    const grind = s.mode === 'grind';
    const falling = s.mode === 'bail';
    const trick = run.active;
    const wasTaxi = taxi;
    if (events.taxi === 'start') {
      taxi = true;
      void fire('pantanal_caiman');
      void fire('pantanal_bird',.75,1,.6);
    }
    if (events.taxi === 'complete') {
      void fire('pantanal_unbothered');
      void fire('pantanal_wings',.9,1,-.6);
      void fire('voice_whistle');
    }
    if (!grind || events.taxi === 'complete') taxi = false;
    if (venue==='capivarao') loop('stands','extra_crowd',.32);
    if (events.clap) void fire('extra_applause',.75);
    if (events.nibble) {
      void fire('flip_catch',.85,1.8);
      void fire('voice_grumble',.8,1.4);
    }
    if (events.gag) void fire('ui_unlock');
    loop('environment',ambience,.72);
    loop('contact',taxi ? 'pantanal_taxi' : grind ? 'grind_slide_'+rail :
      s.mode === 'manual' ? 'balance_manual' : s.mode === 'wallride' ? 'balance_wallride' :
      rolling ? 'roll_wheels_'+surface : '',taxi ? .85 : .2+speed*.65, taxi ? 1 : .75+speed*.55,pan);
    loop('chain',moving && !falling ? 'spike_chain' : '',speed*.22,.85+speed*.3,-.2);
    loop('slide',s.recoveryPhase === 'slide' && falling ? 'bail_slide_'+(wood ? 'wood' : 'concrete') : '',.8);
    loop('board',falling && !wet && !splash && s.recoveryPhase === 'slide' ? 'bail_rollaway' : '',.6,1,.65);
    if (s.pushes > pushes) {
      void fire(s.upright ? 'push_upright' : 'push_quad',.85,1,pan);
      if (s.pushes % 5 === 1) void fire('voice_huff',.6);
    }
    const jump = mode === 'grind' || mode === 'lip' ? frame.pressed : frame.released;
    // A queued halfpipe ollie can leave the coping several ticks after release.
    if (s.vertPop || (jump & action.ollie && s.mode === 'air' && entering && !s.wallie)) {
      void fire(s.nollie ? 'pop_nollie' : 'pop_ollie');
    }
    if (s.wallie) void fire('balance_wallie');
    if (entering) {
      if (grind && !taxi) void fire('grind_start');
      if (mode === 'grind' && !wasTaxi) void fire('grind_end');
      if (s.mode === 'lip') void fire('balance_lip');
      if (mode === 'lip') void fire('balance_scrape');
      if (falling) {
        void fire('voice_grumble');
        void fire('bail_thud',.9);
        void fire('bail_clatter',.9,1,.45);
        catching = false;
      }
    }
    if (splash) { wet = true; void fire('bail_splash'); }
    if ((wet && s.respawned) || (s.recoveryPhase === 'shake' && recovery !== 'shake')) {
      void fire(wet ? 'voice_shake' : 'spike_swoop');
      wet = false;
    }
    if (s.flick) void fire('spike_swoop');
    if (s.landed && !falling) {
      void fire(s.flick ? 'pop_heavy' : 'pop_land_'+(wood || surface === 'metal' ? surface : 'concrete'));
      // A clean landing can already have banked and cleared the line this tick.
      if (s.flick || Math.max(combo,run.score.combo.length) >= 3) void fire('voice_chirp',.8);
    }
    const brake = rolling && !!(frame.held & action.brake);
    if (s.reverted || (brake && !braking)) void fire('pop_scrub');
    if (s.reverted || (s.landed && s.backwards)) void fire('spike_shoe',.6);
    if (trick && (active !== trick.id || trick.ticks === 0 && trick.phase === 'single')) {
      const family = tricks.get(trick.id)?.family;
      if (family === 'flip' || family === 'special') {
        void fire('flip_flick');
        catching = true;
      }
      if (family === 'grab') void fire('flip_grab');
    }
    if (catching && (!trick || trick.ticks >= 18 || s.landed)) {
      void fire('flip_catch');
      catching = false;
    }
    if (run.score.boosted && !charge) void fire('ui_special');
    if (run.gap && gap !== run.gap.id) void fire('ui_gap');
    if (run.score.best > best) void fire('ui_score',.65);
    gap = run.gap?.id ?? '';
    best = run.score.best;
    combo = run.score.combo.length;
    charge = run.score.boosted;
    active = trick?.id ?? '';
    recovery = s.recoveryPhase;
    braking = brake;
    pushes = s.pushes;
    mode = s.mode;
  };
}
