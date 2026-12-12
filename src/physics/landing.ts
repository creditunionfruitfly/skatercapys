import { MathUtils, Vector3 } from 'three';
import rules from '../../data/physics.json' with { type: 'json' };
import spike from '../../data/skater.json' with { type: 'json' };

const up = new Vector3();
export function landing(normal: Vector3, pitch: number, travel: number, spin: number, assisted = false) {
  const heading = travel + MathUtils.degToRad(spin);
  up.set(-Math.sin(pitch) * Math.cos(heading), Math.cos(pitch), -Math.sin(pitch) * Math.sin(heading));
  const tilt = MathUtils.radToDeg(up.angleTo(normal));
  const headingError = Math.abs(spin - 180 * Math.round(spin / 180));
  const allowance = Math.max(0, spike.stats.landing - 5) * rules.landingDegreesPerPointAboveFive
    + (assisted ? rules.assistTolerance : 0);
  const ok = tilt <= rules.landingTiltTolerance + allowance + 1e-8
    && headingError <= rules.landingHeadingTolerance + allowance;
  return { ok, tilt, headingError, fakie: Math.cos(heading - travel) < 0 };
}
