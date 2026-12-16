# Through the school and industrial tour · local playtest

The [playbook](http://127.0.0.1:4791/Review/) covers S22, S23 and an early Stage 09 scenery repair. It is frozen at 917645e, including the separate storage origin. The [stadium follow-up](http://127.0.0.1:4793/Review/) uses 86de652 for an isolated outer grind fix. Both use the rc-review channel. The app still shows its development version derived from 0.3.9. Neither snapshot is a release candidate. No push, deployment or public distribution.

## Reopen and reproduce

Each local folder sits beside the checkout. Double-click Open Game.command inside Sk8r Capys S22-23 Review or Sk8r Capys S23b Review on this Mac. Alternatively run `node Serve.mjs` there and visit the appropriate playbook. Stopping that process ends serving. Keep older snapshots and saves in place. To roll back, reopen the earlier snapshot at [4781](http://127.0.0.1:4781/Review/).

Rebuild from the named commit with the project's existing dependencies and LFS files in a clean checkout. Run `npm run check`, `npm run levels:check`, `npm run audio:check` and `VITE_CHANNEL=rc-review npm run build`. Copy dist to skatercapys in a separate package. Serve that folder with its Review sibling using the packaged loopback server. Use a fresh destination for any capture. Do not overwrite the review snapshots. Use the scripts at the review documentation revision for the final captures. Keep the game revision pinned.

```sh
PREVIEW_PORT=4792 VITE_CHANNEL=rc-review npm run test:e2e -- --workers=1
node tools/engine/venue-review.mjs dist test-results/frames \
  itaipu:start:348,394,615 itaipu:gantry:276,500 itaipu:crossover:132,160 itaipu:gallery:309 itaipu:trilho:172:146 \
  sao-paulo:relay:118,300,488 sao-paulo:books:145:101 sao-paulo:skywalk:222,364 sao-paulo:gallery:200 \
  sao-paulo:gym:155 sao-paulo:locker:185 sao-paulo:cafeteria:155 capivarao:start:155 capivarao:victory:158,265 \
  capivarao:medal:190 capivarao:dip:165 capivarao:drums:184 capivarao:parade:195 sugarloaf:vista:110
node tools/engine/venue-rides.mjs 4791 test-results/frames
node tools/engine/venue-access.mjs 4791 test-results/frames
node tools/engine/s21b-career.mjs test-results/frames --venues
node tools/engine/s21b-low.mjs --venues
node tools/engine/venue-rides.mjs 4793 test-results/rail
```

Copy index.html and results.html beside the first set of frames. For the separate rail retest copy rail.html as index.html beside the rail frames. The earlier captures supply normal-route stills. The timed ride script uses the ordinary restart button and keys and the same visible balance meter a player uses.

## What passed

- Main snapshot · 724 tests, 59 files. Typecheck, lint, stage checks, Spike, audio, 352 assets and production build passed. Browser suite on the exact same dist ran 55 successful tests in 6.9 minutes, 27 desktop and 28 landscape, 7 platform skips, no failures. The earlier flaky Portuguese HUD check passed in this run. Both languages at 150% selected 20 linked starts by simulated touch. Independent normal Career and Low results are in [the local checks](http://127.0.0.1:4791/Review/results.html).
- School · [17 route and reaction tests](../../../tests/physics/school-wing.test.ts). The first implementation changed speed at the older express table below the suspended walkway. The upper lane now checks deck elevation. The existing Smart and Classic express replays are green without any change to their route. The new circuit runs at 0, 3.6 and 4.1 m. The four staff actors make space on their own storey. The lower relay crosses all three rooms. The six original gap pairs remain.
- [Itaipu](../../references/itaipu.md) · Seven returns per layout, three banked grinds, 90 release timings per layout, a tested miss with water recovery and a straight +500 Mist-Wall Vert on tick 379. Full-browser key sequences also passed the crane turn, valve landing and SALTO.
- [Capivarão](../../references/capivarao.md) · 539 instanced fans, both bridges each way, floor and stairs routes, medal rail, missed drop and reduced-motion tests. The combined estimated geometry is 109,591 triangles with all occupied seats. The first export contained 33 scoring lines, including three separate sections of one visually continuous rail. Only 4793 joins those three, for 31 paths. That follow-up passed 726 tests, asset, audio, level and production build checks. A targeted Chromium ride held a single grind across both joins and banked 393. Both layouts rode over 40 m in simulation. The full browser suite applies to 4791.
- [Sugarloaf](../s25/rock.md) · The west rock was decorative geometry that overlapped the deck. Three outer silhouettes were set back. Separate body and chase tests verified clearance, including recovery after a deliberate fall into the water. The controlled cabin replay visibly awarded +1,000 and landed through the far ring on both snapshots. Reapply these checks to the later redesign.

## Gate still open

Recheck the crane turn, rooftop approaches, grind timing, staff and spectators with the owner. Continue to separate touch emulation from hands-on phone input and sustained measurements. Vite warns about the minified 700.77 kB Three.js chunk. Keep owner, community, Portuguese, cultural and final rights reviews pending. [Airport measurements](../s24/airport.md) and [Lounge research](../s24/lounge.md) are preproduction. All planned airport rides and body and camera checks are open. S25–S27 still require development and review before any candidate.

## Owner observations · 4791

The original Mist-Wall launch banked +500, the quarterpipe returned Spike upright and the gantry approach read clearly through both cranes. The turn over-rotated under variable input latency. The owner's gallery and missed-turn recovery are still open. A separate 60 Hz trace with push through tick 615 and no further input showed a splash at 722 and recovery onto the downhill start. The next crossing banked again at 975. The owner accepts repeat scores and asked to leave scoring alone. No scoring or recovery rule changed.
