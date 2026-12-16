# 09 · Sugarloaf rock clearance

Local repair, 15 December 2026. This keeps the [existing layout](../p8/heights.md) as a baseline for the later redesign. The practice line described as “Mid Crossing” matches **High crossing** (`spawn_vista`) in this build.

## Playtest routes

In Free Skate, pause and choose **Try a line**. **Restart Free Skate** repeats the last selected line. These samples use standard speed and default bindings. One simulation tick is 1/60 second.

- **Rollback into the former rock.** Choose **High crossing**. Hold ↑ for 1.8 seconds, switch to ↓ for 1.3 seconds, then release both. Spike turns and rolls back down. As the deck levels out, brake again to stop in the former rock footprint. Try the same ride with each Tab view. With no second brake, continuing off the edge still triggers the ordinary water recovery.
- **Skywalk.** Choose **High crossing**. Push straight to the middle of the first orange landing ring. Nudge right just enough to point the nose parallel to the teal edges, then let go of steering. Keep pushing over the crest. Switch to ↓ as you cross the far orange ring, before the final descent. Hold it to a stop on the lower promenade.
- **Gondola.** Choose **Main approach**, then **Restart Free Skate**. Start pushing immediately and keep ↑ held. The cabin clock runs even while standing still. Let the kicker launch Spike. Hold S (Classic Space) as the board descends over the cabin, then release just after the wheels touch the roof. Ride through the far landing ring. If you miss the cabin, restart the approach to reset its phase. A late miss and recovery alone are expected.

| 60 Hz input replay | Result in the repaired GLB |
| --- | --- |
| ↑ 108, ↓ 78, coast 309, ↓ 170 | Stopped at x −37.58, z 21.35 without a bail. |
| ↑ 108, ↓ 78, coast 479 | Grounded at x −41.99 on tick 566. Water recovery starts on 568, then the rider returns to the deck. |
| ↑ 60, ↑ + → 4, ↑ 275, ↓ 180 | Crossed the 6.6 m crown and stopped at x 38.22 without a bail. Switching to brake at the far ring centre on tick 324 also worked. |
| No idle, ↑ 315, ↑ + S 22, ↑ 68 | Roof signature on tick 330, moving with the cabin on tick 337, grounded beyond the far ring at x 11.77 on tick 405. |

In a timing sweep with no initial idle and S held from tick 316, releasing after ticks 330 through 344 all reached the far deck. A separate repeat with 30 idle ticks before pushing worked. At 35 idle ticks the same inputs missed. Count from restart when comparing recordings.

## What the checks established

The western granite dome occupied part of the playable deck. It belonged to the visible `sky_horizon` mesh, outside the collision mesh. The west, east and north domes now leave at least six metres beyond the deck for camera travel. The [reference study](../../references/sugarloaf.md) and summit silhouettes still guide the scenery.

- **Rider.** On the original unbraked replay an upward ray from 0.4 m above the board first entered the rendered rock on tick 517 while Spike was grounded. With the second brake this happened on tick 520. The collision world reported no buried board. Both repaired runs stay clear. An independent box test also excludes the horizon mesh from the full deck footprint between 0.01 and 1.10 m.
- **Camera.** A separate sightline from the board to the eye hit the rock in all three views on tick 516. A 0.10 m eye probe touched it on ticks 552, 541 and 532 for default, medium and close-up. The repaired run had no hits through tick 665, sampling both half and full ticks. These timings come from a deterministic reproduction, not the original sparse recording.
- **Export.** Only the horizon position buffer and bounds changed. The stage stayed at 2,892,992 bytes, 26,803 visible triangles, 3,714 collision triangles, 24 lines and six gaps. The rebaked lightmap matched byte for byte. Physics, controller, progression, gondola motion and scoring data are unchanged.
- **Repeat.** Run `node_modules/.bin/vitest run tests/physics/sugarloaf-rock.test.ts` against a later candidate. Inspect changed routes before revising any timing anchors. The six relevant suites passed 168 tests. Local `npm run levels:check` and `npm run check` passed, including 722 tests. These are automated results. On-screen owner review and physical-device performance checks remain open.
