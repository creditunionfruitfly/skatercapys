# 09 · Sugarloaf Summit

S25 local review, 15 December 2026. The [Gondola Braid](../../references/sugarloaf.md) connects a moving cabin, an inlet, a cable station and an upper circuit around solid granite. Start in **Free Skate → Pause → Try a line**. Restart Free Skate repeats that approach and resets the cabin clock. The [inversion guide](loops.md) covers the review flag, steering and slow returns.

## First rides

**Station and switchback.** At Main approach turn left onto the palm-lined boardwalk. Keep the water on your left and follow the teal chevrons. Turn right before the orange double-ring sign, then ride the broad bank through the opening beneath the teal roof. Turn left under the upward mountain sign. Keep the tall patterned wall to your right. Pass under the high crossing and curve left around the outer rim. Ride beneath the crossing a second time and turn right onto the summit. The dashed gold marks circle the granite tower. The café and benches mark the seaward edge.

**Bowl descent.** Follow the teal down-arrows west of the tower. Keep the board between the teal edges. The ramp drops 10 m in 32 m. To pause in the lower bowl, hold brake before the last joint where the slope meets the deck. Otherwise follow the waterfront south with the water on your right, steering between the bowl and the edge. Turn left into the starting lane. The straight entry from Bowl descent also makes a useful stopping-distance test.

**Basin loop and corkscrew.** Keep pushing past the first teal turn. Bend right under the orange double rings and line up with the white chevrons between the narrowing rails of paint. Stay on ↑ through the loop. Continue up the bank and turn left at the station. Turn left again toward the green ribbon under its own double-ring sign. Stay centred down the slope and through the corkscrew. Follow the rising bridge around the left shoulder of the summit. Near the crest, steer right to circle the rock. Both entries have 15 m of level run, a 2 m drop over 10 m and 1 m to settle before the entry stripe.

**Summit transfer.** Leave the granite on the orange arrows, pass under the downward sign and climb onto the 15 m crossing. Ride straight over the orange centre strip or tap W as the front trucks reach it. Balance until the strip ends. Curve right around the yellow rim, then follow the wide ramp back through the station. Continue along the yellow arrows past the sunshades and turn right down the apron. The low causeway crosses beneath the cables and returns to the far end of the starting deck.

**Inlet shortcut.** Ride through the opening between the lower quarterpipe and the ticket stall north of the basin loop. Turn right onto the short S-shaped bridge with a teal rail. This crosses from the 2 m terrace to the 4 m terrace. The wide lane passes south of the corkscrew. Continue to the station and descend the long bank back to the waterfront. This ride and the switchback circuit both work with the inversion feature disabled.

### Practice links

Append the query to the local build address. Add `&lang=pt-BR` for Portuguese. Free Skate alone accepts the start override. Position columns below are X, Y, Z in metres.

| English / Português | Query | Start and bearing |
| --- | --- | --- |
| Basin loop / Loop da bacia | `?stage=sugarloaf&flags=loops&spawn=loop` | −31, 2, −55 east |
| Corkscrew / Parafuso | `?stage=sugarloaf&flags=loops&spawn=corkscrew` | 58, 6, −86 west |
| Switchback / Curva em S | `?stage=sugarloaf&spawn=switchback` | 68, 6, −70 north |
| Summit transfer / Salto no cume | `?stage=sugarloaf&spawn=summit` | 14, 12, −117 east |
| Bowl descent / Descida da pista | `?stage=sugarloaf&spawn=descent` | −33, 12, −128 south |
| High crossing / Travessia superior | `?stage=sugarloaf&spawn=vista` | −18, 5.4, 18.6 slightly north of east |

## Recorded controls

One tick is 1/60 second. Read ↑315 as 315 consecutive ticks of push. Use S to ollie and W to grind in Smart, Space and L in Classic. For the first three rail gaps hold ↑+W from the start, then release when the balance diamond appears. Tap left or right against its drift until you leave the rail. Tick numbers count from the first simulation frame. Waiting on the deck changes cabin timing.

| Gap or trick | Free Skate start | Replay | Result |
| --- | --- | --- | --- |
| Granite Cut | Peak cable, `cable` | ↑+W145, balance | Cable task and 500 point gap, banked on 516 |
| Sky Walk | Sky Walk rail, `street` | ↑+W118, balance | 400 on 256 |
| Lookout | Glass lookout, `glass` | ↑+W138, balance | 700 on 278 |
| Cloud Bank | Cloud Bank, `cloud` | ↑100, ↑+S22, ↑84 | 600 on 172 |
| Bay Crossing | Bay Crossing, `transfer` | ↑106, ↑+S22, ↑82 | 800 on 178 |
| Gondola Roof Transfer | Main approach, `start` | Restart, no idle, ↑315, ↑+S22, ↑68 | Cabin contact and 1,000 on 330, grounded beyond the far ring |
| Missed cabin | Main approach | Idle 35, ↑315, ↑+S22, release 128 | One water recovery to the landing deck, no signature or banked gap. Push again to ride away |
| Summit grind | Summit transfer | ↑300, ↑+W1, balance, ↑22 | Locks at 301, leaves the rail at 442, passes X 63 on the 15 m deck. ↑464 also rolls through |
| Loop | Basin loop | ↑403 | Enters at 256 and returns upright 3 m to the right |
| Corkscrew | Corkscrew | ↑408 | Enters at 256 and returns upright on the offset lane |

For the original [rollback and skywalk](rock.md) use High crossing. Holding ↑108, ↓78 then releasing ends in water on 568 if unbraked. Applying ↓ again on 496 stops at X −37.58. For the skywalk use ↑60, ↑+→4, ↑275 then ↓180. Aim for the centre of the first orange ring, align with the teal edges and brake over the far ring.

## Checks on the exported model

- [Controller circuits](../../../tests/physics/summit.test.ts) give the precise X, Z waypoints. Starting at Main approach and returning within 0.35 m took 4,255 ticks via the 9 m switchback and bowl descent, 4,956 via both ribbons and the 9.5 m high return, and 2,260 via the 6.4 m inlet bridge. Both layouts completed each circuit without a bail. All three camera distances cleared the visible geometry on these rides. Off-centre braking checks cover 2.3 m of lateral drift on either side at ordinary speed and with the Career speed reward and full meter.
- On 48 radial approaches at 14 m/s the granite collision stopped the rider, the rendered face matched the solid within 0.1 mm at the probe and the board stayed out of the mountain. The separate [rock regression](../../../tests/physics/sugarloaf-rock.test.ts) still probes the distant skyline, rollback, chase eye and boom. The [inversion replays](../../../tests/physics/loop-ride.test.ts) exercise the rotated rider and both directions. The [gap tests](../../../tests/physics/summit-gaps.test.ts) use both controls at the six authored starts.
- The cabin, CAPYBARA letters, golden yuzu, cable task, six gaps, binocular reveal and score thresholds stay on the original lower route. Peak cable now starts four metres farther back for an early held grind. Glass lookout and Cloud Bank have their own starts. No extra scoring triggers were added.
- The GLB is 9,471,628 bytes with 108,589 visible triangles, 9,812 collision triangles and 39 grind lines. Isolated WebGL views of the level drew 9–14 calls and three textures. This excludes Spike and UI. It is a geometry and render-cost check only. Owner rides, real-device performance and Portuguese or local community review remain open.
