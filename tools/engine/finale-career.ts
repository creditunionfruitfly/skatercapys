import { button } from '../../src/input/layouts.ts';

export type Hold = (ticks:number, mask?:number)=>void;
const { push, brake, left, right, spinRight, ollie, trick, grind, flip, grab, revert } = button;

function manual(hold:Hold) {
  hold(1);
  hold(1,push);
  hold(1,brake);
}

/** From Main, turn in place before taking the inside lane or the four
 * reflecting pools. The default Brasília seed drifts left on these grinds. */
export function civicLine(classic:boolean,hold:Hold,clerk=false,airport=false) {
  const grip=classic ? grind : trick;
  function balance(ticks:number,axis=right) {
    while (ticks>=30) {
      hold(10);
      hold(4,axis);
      hold(16);
      ticks-=30;
    }
    if (ticks) hold(ticks);
  }
  const [straight,turn,settle]:[number,number,number]=clerk ? (airport ? [154,39,10] : [156,38,15]) : [110,37,47];
  hold(30,right);
  hold(straight,push);
  hold(turn,push|left);
  hold(settle,push);
  if (clerk) {
    hold(1,push|grip);
    for (const rail of airport ? [80,84,91] : [90,99,110]) {
      balance(rail);
      hold(1,ollie);
      hold(29);
      hold(1,grip);
    }
    balance(airport?118:148);
  } else {
    manual(hold);
    balance(airport?140:163,brake);
    hold(1,grip);
    balance(airport?228:267);
  }
}

/** Ride all three vents. Two manuals keep the first takeoff in the combo. */
export function steamLine(hold:Hold,airport=false) {
  hold(18,right);
  hold(176,push);
  hold(23,push|left);
  hold(airport?90:95,push);
  manual(hold);
  hold(117);
  manual(hold);
  hold(128);
}

export function signatureLine(stage:'brasilia'|'onsen',classic:boolean,hold:Hold,airport=false) {
  const drop=classic ? revert : ollie;
  if (stage==='brasilia') {
    hold(airport?355:371,push);
    hold(1,push|drop);
    hold(18,push);
  } else {
    hold(airport?255:267,push);
    hold(75,spinRight);
    hold(15);
    hold(1,drop);
    hold(2);
    manual(hold);
    hold(5);
    hold(1,ollie);
    hold(41);
  }
}

/** Extend the original Peak Chill inputs to the Classic split bindings.
 * Three warm-up airs earn Special. Twelve linked airs over the flat lead
 * into the final landing, on the dome or in the central hot spring. */
export function millionLine(classic:boolean,hold:Hold) {
  const tap=classic ? flip : trick;
  hold(35,ollie);
  for (let i=0;i<3;i++) {
    hold(1,spinRight);
    for (const dir of [push,right,left,brake]) {
      hold(1,dir|spinRight|tap);
      hold(9,spinRight);
    }
    hold(4,spinRight);
    hold(8);
    hold(25,ollie);
  }
  hold(28,push|ollie);
  for (let hop=0;hop<12;hop++) {
    hold(2,spinRight);
    for (const [first,second,key] of [[left,right,classic ? grab : trick],[right,left,tap],[push,push,tap]] as const) {
      hold(2,spinRight|first);
      hold(3,spinRight);
      hold(2,spinRight|second|key);
      hold(3,spinRight);
    }
    hold(2,push);
    hold(2,brake);
    hold(hop===0?15:6);
    hold(1,ollie);
  }
  hold(93);
}
