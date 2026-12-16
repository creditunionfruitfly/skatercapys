# S25 · Vertical loops and corkscrews

## S25 local ride

Add `flags=loops` to a local Sugarloaf or Amazon URL. Free Skate also accepts `spawn=loop` or `spawn=corkscrew` for a direct approach. Initial development used an opt-in flag. Integrated review enables the same routes by default in [flags.json](../../../data/flags.json). With the project flag off and no opt-in, ordinary ground remains, the ribbons are hidden and their guards stay inactive. The QA canvas exposes `data-loop` only during a guided pass. There are no new save fields, scoring events or special buttons.

Hold push from either practice start. Follow the striped lane on the descent. The first 8 m of level strip align the wheels, the turn carries Spike through an inversion, and the last 8 m feed back onto the adjacent line. Both ends accept riders. Switch the chase distance as usual. Reduced motion locks the world-up shot throughout the turn.

- Approach upright, grounded and within 20° of travel. The 1.40 m lane allows 0.575 m of offset after allowing for the board. The controller rejects a correction that would take the board centre outside that margin. A smooth horizontal curve preserves the incoming heading and charges for the actual distance travelled.
- Below 4.8 m/s, on the brake, in the air or while charging a jump, ordinary controls continue. A slow accepted pass turns back below vertical and rolls out fakie. Coast through the gate after releasing push at tick 250 from either start to see it.
- Brake, jump or steer on the flat to leave the guide. The final 2 m before the curved section, the turn and the first 2 m after it commit to the wheels' path. Leaving early cancels the unused pump work. Pausing, changing camera, restarting and the active run clock keep their usual behavior.
- A separate collision tree checks the curved strips. An ordinary passing rider can use the opening under a crown. A side hit or low ceiling contacts the actual guard. The load check samples both strip edges, the centre, the rotated standing capsule and the approaches against the exported static geometry. Keep moving objects, hazards and score triggers outside the corridor.

The [Blender helper](../../../art/stages/sao-paulo/loop_ribbon.py) and [solver](../../../src/physics/loop-track.ts) use the same contact frame and [tuning](../../../data/loop-track.json). The [world adapter](../../../src/physics/loop-world.ts) reads `track_<name>`, `ribbon_<name>` and `col_ribbon_<name>`. The author supplies the level deck for both flats. The helper samples 256 curved intervals for collision and 128 for the timber strips.

### Measured runs

Run `node_modules/.bin/vitest run tests/physics/loop-track.test.ts tests/physics/loop-ride.test.ts`. The [live replays](../../../tests/physics/loop-ride.test.ts) start at rest on the exported levels. Smart keyboard and assisted Classic gamepad produce identical x, y, z, yaw and speed on every tick. A touch ollie works immediately after exit. Reverse tests start on the opposite approach, using the deck height at the X shown and the exit stripe's Z.

| Stage | Track | Entry / exit ticks | Reverse X (m) | Reverse entry / exit ticks |
| --- | --- | ---: | ---: | ---: |
| Sugarloaf | Stone loop | 256 / 403 | 70 | 380 / 520 |
| Sugarloaf | Sky corkscrew | 256 / 408 | −12 | 175 / 324 |
| Amazon | Pollinator loop | 256 / 403 | 38 | 275 / 422 |
| Amazon | Fern corkscrew | 256 / 408 | −38 | 260 / 412 |

Both directions across the four routes cover 1,186 guided ticks. Each tick checks three points on Spike in six cameras against the visible exported meshes. All 21,348 rays clear the geometry. The reverse Fern shot originally brushed the green crossing. A 20° bearing and shorter helix boom clear that edge. Both character models follow the deck through the crown and roll back without a half-turn on a missed attempt. Separate tests cover a premature ollie, an interrupted pass, off-angle entry, blocked shoulder, roof contact, control after a miss and an ordinary crossing below the crown.

A local Node 26.14 microbenchmark alternated 15 warm constructions per setting per stage. Median collision setup with the flag off / on took 1.54 / 4.34 ms on Sugarloaf and 1.29 / 3.38 ms on Amazon. On the straight push from `spawn_corkscrew`, the 95th percentile of active physics and chase updates was below 0.004 ms on both. These figures cover CPU simulation and camera placement only. Browser rendering, devices, the final scenery pass and owner playtesting require independent review.

## Original feasibility study

The following notes describe the isolated prototype and its initial design targets.

## Recommended first build

Use a **3.70 m diameter** on both optional branches. Give Sugarloaf an open granite arch with a vertical loop that shifts 3 m sideways. Let the canopy route advance 6 m along a horizontal axis while circling a trunk. Keep the centre of the corkscrew clear of the camera and the rider. Put the trunk outside the sightline if necessary. Test the loop silhouette against open sky and the helix against a contrasting clearing.

Paint a downhill approach and a pair of narrowing chevrons on the final level stretch. Aim the ordinary straight lane toward an open, level bypass. Offer a deliberate turn into the launch lane, with space to coast back down or brake away before commitment. Keep the existing basin, gondola transfer and Piranha Pit lines independent. The optional ride needs no launch pad or new button.

### Entry budget

The table uses a 1.40 m strip. Values are the slowest accepted gate speeds in a 0.01 m/s sweep, rounded up to include both shapes. The gate is 8 m before the curve. The speed cap remains 14 m/s.

| Diameter | Push held at gate | Coast at gate | Open diameter between opposing 1.10 m capsules |
| --- | ---: | ---: | ---: |
| 2.80 m | 7.32 m/s | 11.99 m/s | 0.60 m |
| 2.84 m | 7.44 m/s | 12.06 m/s | 0.64 m |
| 3.00 m | 7.87 m/s | 12.33 m/s | 0.80 m |
| 3.40 m | 8.89 m/s | 13.00 m/s | 1.20 m |
| 3.70 m | 9.59 m/s | 13.49 m/s | 1.50 m |
| 3.80 m | 9.81 m/s | 13.65 m/s | 1.60 m |
| 4.00 m | 10.24 m/s | 13.96 m/s | 1.80 m |

- **Compact.** A 2.84 m diameter accepts a full push on level ground. A 3 m diameter leaves little margin below the usual 8 m/s. The study floor of 2.80 m reserves a 0.30 m radius beyond the standing capsule. This is a design allowance. Hair, limbs and scenery still need in-game clearance checks.
- **Downhill.** Prefer a 3.60–3.80 m diameter. Give Spike 15 m of level pushing, 2 m of descent over 10 m, 1 m of flat for both trucks to settle, then the 8 m marked approach. The unmodified rider reached **11.418 m/s**. Holding push through the gate was sufficient.
- **Upper limit.** A 4 m descent over 20 m after the same run-in delivered **13.991 m/s**. Both 4 m turns completed coasting, with little contact reserve. Even a modest detour or extra drag could lose the crown. Reject dimensions whose required energy exceeds the ordinary cap. Retest after any change to span or grade.

## Authoring and handoff

1. Author the first curved contact as a world-space marker in metres. Pass its position as `origin`, heading as `yaw` in radians from +X toward +Z, `kind` as `loop` or `corkscrew`, and `radius`, `span`, `width` to `loopTrack`. Use span +3 or −3 for a loop. A positive shift goes right. Use +6 or −6 for a corkscrew. A positive span puts the advancing axis left of the entry bearing. Reverse the sign to mirror. Both exits are level, parallel to entry.
2. Sample `track.sample(s)` at 256 equal distance intervals from 0 to `track.length`. Join `center ± side * width / 2` to the next pair. Add the straight strip from `track.entry` to the first contact and from the last contact to `track.exit`. Each is 8 m. Leave a clear turn or continuation beyond each end. The 1.40 m strip allows 0.40 m on each side of the centred 0.30 m radius capsule.
3. Reserve a dedicated contact surface. The ordinary world casts vertical rays and resolves an upright capsule. Inserting an inverted strip as an ordinary floor risks false ground and buried-board recovery. Keep ordinary ground on both approaches. Before integrating, validate the full swept, rotated capsule and all camera rays against the venue BVH and rendered scenery. Keep cross traffic, rails, hazards, trees and score triggers outside that volume. Give other riders a solid, readable boundary or bypass.
4. Behind an off-by-default integration flag, accept a grounded upright rider only when crossing the centred gate forward on the level approach. Align the approach physically before the gate. Do not warp in from a neighbouring line. Call `track.start(speed, frame, overshoot)` once. Overshoot is the signed forward travel beyond the gate on that tick, at most 14/60 m. Braking, insufficient speed below the existing 4.8 m/s pump threshold, invalid values or a speed above the tested cap leave ordinary movement in control. Retain the bypass for these cases.
5. Advance the returned ride once per 60 Hz simulation tick. Keep the existing input and session clocks. The solver evaluates two contact poses above 10 m/s. Use `state.center`, `velocity`, `speed` and `up` for simulation. Use `model` and `rotation` for the visible root, with the standing coast stance, normal local facing and quaternion interpolation. Avoid a second yaw or pitch rotation. State vectors are reused, so copy samples needed for interpolation.
6. Feed the selected chase distance and height to `ride.chase(reduced,distance,height)`. Copy its eye and target. Use world +Y as camera up and the standard 75° field of view. Reduced motion fixes the shot during the turn and blends along the flats. The ordinary shot follows part of the rider motion. Both clear the study ribbon. Stage scenery can still obstruct either shot.
7. When `state.done` is true, continue from the actual position and velocity, including fractional travel past the marker. A weak accepted entry scrubs speed before vertical, rolls back and leaves in the opposite direction. For that case add π to travel yaw and toggle fakie so the model does not flip. The board is level on either exit. Clear session-local state on respawn or restart. Keep pending trick, score, timing, assist and control-layout behavior under separate integration tests.

## Motion and evidence

The centreline combines a vertical circle with axial travel. For angle θ the radial displacement is r sin θ and height is r(1 − cos θ). Axial travel is |span| (θ − sin θ) / 2π on the loop and |span| θ / 2π on the corkscrew. The latter rotates the basis so the tangent starts and ends on the authored heading. The axial displacement prevents overlapping entrances and exits.

At each station the normal support acceleration is v²r / (r² + a²) + g cos θ, where a is the derivative of axial travel. The solver checks for 0.5 m/s² of reserve, pays for height and rolling drag, and borrows at most the existing halfpipe pump work on a committed push. The speed cap bounds the work and the runout absorbs it. A shortfall leads to a controlled return below vertical using no more than normal brake strength. Wheel alignment follows the chord between the two truck positions. The rigid deck approximates small twists across the four probes.

Run `node_modules/.bin/vitest run tests/physics/loop-track.test.ts`. The in-memory downhill replay starts on all fours using the ordinary controller, with no injected speed. The loop and helix both replay exact per-tick positions. Golden anchors lock the approach, the position and speed after 60 track ticks, and the exit.

| Diameter | Ordinary push ticks | Loop / helix ticks | Lowest measured support | Worst probe distance |
| --- | ---: | ---: | ---: | ---: |
| 2.84 m, level | 227 | 159 / 166 | 4.54 m/s² | 13.8 mm |
| 3.70 m, 2 m drop | 256 | 147 / 152 | 6.59 m/s² | 10.2 mm |
| 4.00 m, 4 m drop | 302 | 149 / 153 | 0.90 m/s² | 9.3 mm |

Six successful runs cover three camera distances, ordinary and reduced motion and three points on the rider. All 16,668 sightlines cleared the opaque test ribbon. This is a geometry test. An isolated Chromium inspection also showed the standing Low model riding the two 3.70 m prototypes upside down. These samples exclude venue geometry, moving objects, device performance and player feedback. The test harness has no general collision response while attached. Gate alignment, transition input, off-track contact and hands-on review are still required before enabling the route.
