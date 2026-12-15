# Telhados do Morro and Itaipu Spillway

These routes use the exported parks and 60 Hz simulation. Directions start from the normal entry view. Hold ↑ to push. The Smart keyboard uses W to grind and S to ollie. Classic uses L and Space. Release a charged ollie at the edge. On a cable, use short left or right corrections against the balance indicator. The short replays start at authored markers where noted. The complete laps all start at the normal entry.

## 04 · Telhados do Morro

**Find the roofs.** Take the broad bank beside the stairs. At its first flat turn left onto the next incline. The blue-green hub sits 5.4 m above the street. Continue uphill between the side rails to the 8.5 m laundry roof. Across the bridge on the right, the tank roof reaches 11.5 m.

**Ride Clothesline.** On the laundry roof, arc right of the tiled sun, then swing left through the striped gateway toward the lower water tank. Catch the cable at the white ring and balance until both trucks drop to the west deck. Slow down before the end of the roof. Turn left across the short footbridge to the hub. Continue along the descending bridge to the court, ride down its wide bank, then brake and loop home on the street between the pool and the long rail.

**Skip the grind.** Turn left immediately from the start and climb the long west alley. Cross right to the hub, turn left up the laundry roof ramp, then right to the tank roof. Pass the big tank and turn right before the elevated quarter. The long bank runs down to the court. From there, turn onto the return slope, or take the bridge back to the hub. A third cable from the laundry roof crosses above the bridge and bends to land parallel to the court parapet.

**Transfer between ramps.** In the halfpipe beside the entry terrace, approach the right coping, rise into vert and tap ollie. Keep pushing past the receiving wall. A flared bank carries the exit up the side of the court return. In the replay from `transfer`, pressing ollie on tick 161 reaches the return bank without a second jump.

| Named gap | Approach and landing |
| --- | --- |
| Brick Alley Transfer | Keep straight from spawn. Charge on the first roof, release by the white chevrons and land between the edge stripes. The lower bank catches a missed jump without awarding the gap. |
| Clothesline | Grind from the 8.5 m roof to the west deck through the gateway with red, yellow, blue and pink shirts. |
| Kite Run | On the low lane to the right of the entry route, wait for the moving kite, grind the first wire, pop off its end and catch the second. This line also earns Kite-String Chaos. |
| Water Tank | Stay on the street beyond the pool party, past the low box. Catch the straight rail alongside the tank and ride off the end. |
| Laundry Day | Use the diagonal pointing back from the high tank roof toward the hub. Balance through the crossing and roll out on the hub. |
| Hill View | From the bridge onto the highest roof, angle left to the straight rail below the parapet. Dismount before the rooftop quarter. |

The former straight approach struck the Brick Alley wall at tick 345. In the revised park, holding ↑ reaches the far roof with no bail or award. Charging from tick 211 through 305 and releasing on 306 banks the 500-point gap at tick 356. Ending the charge on ticks 298 or 321 also works. The low wire chain now awards the 400-point Kite Run. The separate high Clothesline is worth 250 points. The exact score for the recorded low-wire combo changes from 2,436 to 2,886.

## 05 · Itaipu Spillway

**Take the high catwalk.** Climb the starting bank and turn left through the opening on its flat. At the crest turn left over the short inclined bridge to the west tower. Turn right toward the water curtain and right again before the quarter. Follow the 50 m steel inspection walk. Its long outer rail has a clear landing before the next slope. Descend onto the spill deck and turn right down the turbine-side banks through the mist quarter deck. Slow before the service lane and take the outside return.

**Ride the basin.** From the crest turn right, then take the broad downhill flume through the middle of the halfpipe. Bend left around the basin, then left again up the turbine chute. The upper spine returns to the same deck on a successful transfer. A missed transfer can run back down the sloped apron into the bowl. From the lower spine, roll through the flared bank to join the mist exit. The mist quarter itself has a cross-bank return toward the turbines.

**Come back from overflow.** Stay straight over Mist-Wall Vert. Ride the overflow quarter back toward the launch lane. Turn right before the cut, then left along the flat lane beside the cut. Head right through the drainage halfpipe, keep pushing up the flume to the crest and take the west descent. Brake before the turbine island and circle back to the start.

| Named gap | Approach and landing |
| --- | --- |
| Mist-Wall Vert | Keep pushing along the striped entry, cross the launch band through the spray and land between the dotted bands. |
| Turbine Turn | Grind both lower service catwalks in one combo. Ollie off the first rail and catch the second above the painted deck seams. |
| Cross Current | Take the low spine in the turbine lane. Tap ollie in vert to clear both copings and ride out toward the mist exit. |
| Floodgate | Catch the first long rail along the outside service lane. The landing leads to the River Bend box. |
| River Bend | Charge on the low ramp and ollie across the tabletop. The flat runoff leaves room to turn back. |
| Drainage Run | Take the long blue ledge parallel to the service rails. Drop off its end before the fish and pipe outlets. |

The straight Mist-Wall run awards the signature on tick 379. The early-jump replay deliberately releases on tick 293 and splashes on 350. The retry point puts Spike back on the approach. Continuing to push earns the signature on 572. This recovery costs one bail.

## Local evidence

The [52 focused replay checks](../../../tests/physics/p8-roofs.test.ts) exercise both keyboard layouts. They cover all twelve gaps, the three high clotheslines, two turbine transfers, the mist quarter, missed attempts and four complete circuits. The [venue circuits](../../../tests/physics/venue-circuits.test.ts) include the shorter hub route and overflow-to-basin return. The [pickup checks](../../../tests/physics/venue-pickups.test.ts) ride the CAPY routes and golden fruit approaches.

| Complete route from the start | Returned on tick | Required result |
| --- | ---: | --- |
| Morro via Clothesline, footbridge and court | 2,249 | Bank the high gap and ride home |
| Morro via the west alley and tank roof | 2,423 | Reach 11.5 m without grinding |
| Itaipu via the inspection walk | 2,752 | Reach at least 8.2 m without grinding |
| Itaipu via the flume and turbine chute | 2,431 | Return to the crest level without grinding |
| Itaipu via Mist-Wall Vert, overflow and the basin | 1,687 | Score the signature and return uphill |

All five laps finish upright within 35 cm of the entry, facing down the starting lane. Any splash, bail or respawn fails a lap. Run `npx vitest run tests/physics/p8-roofs.test.ts` and `npm run levels:check` to repeat the focused checks and validate exported geometry. Brazilian Portuguese and neighborhood review by local playtesters remains open.
