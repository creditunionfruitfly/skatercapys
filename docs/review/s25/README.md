# S25b · Peaks and Canopy

[Play, choose a route or read the control guide](http://127.0.0.1:4813/Review/) · [High footage](http://127.0.0.1:4813/Review/peaks-motion.mp4) · [Checks and limitations](http://127.0.0.1:4813/Review/results.html).

The frozen local copy is next to the checkout in `Sk8r Capys S25b Review`. Use its Open Game.command or run `node Serve.mjs` in that folder. Use 127.0.0.1 consistently. Local browser storage is per origin. No progression fixture, unlock flags or public changes are involved.

| Package | Game revision | Port | Notes |
| --- | --- | ---: | --- |
| S25 | c84a53b | 4811 | Initial combined milestone. Canopy bridge drifts backward and Vine crossing creeps forward on an unattended start. |
| S25b | 3ee9f83 | 4813 | Current retest. Both starts wait for the first gameplay input in Free Skate. |

Use [summit](summit.md), [rock baseline](rock.md), [canopy](canopy.md) and [inversions](loops.md) for detailed controls and route evidence. The [Amazon dossier](../../references/amazon.md) covers the choice of species, location and rights. [Sugarloaf](../../references/sugarloaf.md) covers the stations, rock and scenery.

## Review notes

- The owner reported clipping in Sugarloaf granite and an uncertain gondola miss. In this export the old rollback and second brake finish on clear ground at X −37.58. Coasting to the edge instead triggers water recovery on tick 568. The separate summit cone has matching collision and visual facets. The 48 approaches and the original camera probes passed. Cabin timing still matters. Pause and restart to reset the moving cabin's phase.
- The first cable approach could engage the wire one tick before a push. Moving the practice start four metres back gives full travel on an early held grip. The old tap replay also passes from its original coordinate. The original upper practice and ride remain, with the full lap steering toward the ramp before reaching its outer guard. Glass and cable supports were shifted out of the camera path.
- Amazon has a raised middle crossing with paired triangular markings and an uninterrupted striped bypass. A rider can turn or brake. A late, fast approach without normal braking distance passes beneath the leaps. The rolling yield uses ordinary braking and cannot force a bail, grant points or accelerate the rider. The countdown changes shape and text. Reduced motion retains the two essential jumps. Tests cover retry, the speed reward, timing and early lane changes in either direction.
- The player's earlier Piranha Pit total of 2,300 did not recur from a fresh score. On both control layouts the arrows alone banked 1,000. Release push and ollie after the launch, wait 20 ticks and tap neutral flip for four ticks to bank Kickflip and Piranha Pit together for 2,200. Holding forward during the flip instead yields Impossible for 2,500. The prior total's cause is unknown. No changes to scoring.
- During capture the old Crown start rolled nearly seven metres backward in 500 unattended ticks. The Vine start slid about 0.84 m horizontally. The follow-up postpones the first ride step on these markers while the stage and HUD still run. The first 120 riding ticks now agree exactly with and without ten seconds at rest. Restart repeats the hold. Normal gravity, scored starts, the cabin clock and post-bail recovery remain unchanged.

## Reproduction

With the project toolchain, LFS objects and installed dependencies in a separate checkout of 3ee9f83, use the following commands. Keep the packaged copies untouched. The build retains the development version string and rc-review storage channel. The flags include loops by default. Add no diagnostic query parameters to normal progression tests.

```sh
npm run check
npm run levels:check
npm run audio:check
VITE_CHANNEL=rc-review npm run build
PREVIEW_PORT=4814 VITE_CHANNEL=rc-review npm run test:e2e -- --workers=1
```

With the fixed 4813 server running, these local checks exercise exactly the handoff package. Keep the URL override on the same command as the browser suite. The guide and motion tools live alongside this review document on the integration branch.

```sh
LIVE_URL=http://127.0.0.1:4813/skatercapys/ npm run test:live -- --workers=1
node tools/engine/venue-rides.mjs 4813 /tmp/skater-s25/desktop-b
node tools/engine/venue-access.mjs 4813 /tmp/skater-s25/access-b
node tools/engine/peaks-touch.mjs /tmp/skater-s25/touch-b --followup
node tools/engine/s21b-low.mjs --peaks-b
node tools/engine/peaks-guide.mjs /tmp/skater-s25/guide
node tools/engine/peaks-motion.mjs /tmp/skater-s25/peaks-motion
```

The motion tool accepts an existing FFmpeg executable through FFMPEG. It renders three four-second segments, 30 frames per second, at High on the default chase with ordinary camera movement. It uses the same Free Skate controls as the player. The silent clip covers the orange loop, green corkscrew and tree lane. It omits the first part of each approach. It contains no live desktop capture. The rendered frames and MP4 remain in local evidence storage.

For the illustrated route plates, use the packaged game in the same local environment. The tool temporarily serves that copy via Vite preview at port 4795. The JPEGs in plates-b, desktop-b and touch-b accompany index.html and results.html in the handoff's Review directory.

```sh
node tools/engine/venue-review.mjs '../Sk8r Capys S25b Review/skatercapys' /tmp/skater-s25/plates-b \
  amazon:crown:240,510 amazon:vine:126:23 amazon:lilies:260,400 amazon:rootsway:170 \
  amazon:detour:220 amazon:sprint:290 amazon:grove_reverse:257 sugarloaf:descent:218 \
  sugarloaf:cable:200:10 sugarloaf:summit:292,395 sugarloaf:switchback:275 \
  sugarloaf:glass:200:10 sugarloaf:street:186:10 amazon:fieldlab:155 amazon:roots
```

Keep owner routes, device coverage and community review separate from browser results. No release candidate or deployment decision has been made.
