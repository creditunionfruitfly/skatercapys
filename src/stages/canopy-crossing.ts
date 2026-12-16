import c from '../../data/canopy-crossing.json' with {type:'json'};
import rules from '../../data/physics.json' with {type:'json'};
import type {Object3D} from 'three';
import type {RideState} from '../physics/ride.ts';
import {canopyArt} from './canopy-art.ts';

export type CrossingCue = 'warning'|'yield'|'clear';
const openAt=c.warningTicks+c.betweenTicks+c.flightTicks;

/** The two opposing authored starts give us the middle of the tree lane.
 * The lower lab, upper rail and striped detour never trigger this crossing. */
export function canopyCrossing(scene:Object3D) {
  const east=scene.getObjectByName('spawn_grove'),west=scene.getObjectByName('spawn_grove_reverse');
  if (!east || !west) return;
  const center=east.position.clone().lerp(west.position,.5);
  const paint=canopyArt(scene,center);
  let began=-1, tick=0, side=1, latched=false, yielding=false;
  let cue:CrossingCue|undefined;
  function update(s:RideState,now:number) {
    tick=now;
    const dx=s.position.x-center.x, distance=Math.abs(dx);
    const onDeck=Math.abs(s.position.y-center.y)<c.deckTolerance;
    const lane=Math.abs(s.position.z-center.z)<=c.laneHalfWidth;
    const toward=dx*s.velocity.x<0;
    cue=undefined;
    if (s.respawned || s.mode==='bail') {
      latched=yielding=false;
      began=-1;
      return;
    }
    if (began<0) {
      if (distance>c.approach || !lane) latched=false;
      if (latched || !lane || !onDeck || !s.grounded || !toward ||
          distance>c.approach || distance<c.minimumLead) return;
      began=tick;
      latched=true;
      yielding=false;
    }
    const age=tick-began;
    if (age>=openAt+c.clearTicks) {
      side*=-1;
      began=-1;
      return;
    }
    if (!lane || distance>c.approach || Math.abs(s.position.y-center.y)>c.perchHeight) return;
    cue=age< c.warningTicks?'warning':age<openAt?'yield':'clear';
    // Give a full warning before using any braking. Fast or late riders
    // without enough stopping distance pass underneath the overhead leap.
    if (age===c.brakeAfterTicks) {
      yielding=onDeck && toward && distance>=c.yieldDistance+s.speed**2/(2*rules.brake);
    }
    if (!yielding || age>=openAt || !onDeck || !toward ||
        (s.mode!=='grounded' && s.mode!=='manual')) return;
    // Follow the normal braking curve, keeping a rolling turn available.
    // Never redirect the player, add speed or alter a jump, spin or score.
    const cap=Math.sqrt(c.rollingSpeed**2+2*rules.brake*Math.max(0,distance-c.yieldDistance));
    if (s.speed>cap) {
      s.velocity.x*=cap/s.speed;
      s.velocity.z*=cap/s.speed;
      s.speed=cap;
    }
  }
  function present(reduced:boolean) { paint(tick,began<0?-1:tick-began,side,reduced); }
  return {update,present,get cue(){return cue;}};
}
