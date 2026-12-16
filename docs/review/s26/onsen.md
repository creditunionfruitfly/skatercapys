# S26 · The Golden Yuzu Onsen

The spring sits at the foot of a five-level course. Climb past the paper lanterns to a giant ribbed yuzu, cross the 26 m crown and choose between a sheltered descent and a transfer in the open air. The original cedar horseshoe, two halfpipes and all six gaps remain accessible without visiting the summit. See the [art and rights ledger](../../references/onsen.md) and the [Career evidence](career.md).

## Play from Main

Earn four goals in Brasília. Select the unlocked Onsen in Free Skate, then use Pause → Try a line for the practice starts. Timed modes still start on the spring. The heated pool and stone capy are straight ahead. Left leads to the original horseshoe, right toward the express rail. In Competition, try three lines in the same arena.

1. **Spring.** Push straight over the arrows at X −8.14. Spin above the stone capy, revert into a manual and pop out on the far apron. For a wheel-only lap turn right before the launch, aim at X −25, Z 10, turn toward the basalt ledge at Z 18 and cut back through Z 5 above the spring.
2. **Lanterns.** Turn left at Main and pass the Golden Yuzu near X −36, Z −25. Swing back onto the west incline at X −38, Z −21. Stay on its painted center through the curve and ride the old bridge at Z 25. Duck into the raised halfpipe at Z 19.9, or follow either descending gold rail. The west rail feeds the launch. The east rail coasts through the low saddle in the pool lip toward the stone bowl.
3. **Crown.** From the west curve, take the right turn at X −24 toward COROA. Climb to Z 69, turn left toward X −10, then left again up the second incline. Carry speed past the central opening or cross the chisel-shaped deck at Z 16 toward X 10. Follow FONTE down to the amber terrace. Brake before Z −72, turn toward X −49 and take CEDRO through the lantern shelter to the lower deck. The outer turns have room to brake. Both descents have open ends above the cloud sea.

For the alternate return, stay at X −10 across the crown and take the same western exit. Turn east at PONTE, Z −39. Hold ollie while approaching the first table, release around X −6 and aim for the opposite tabletop. Straight wheels also cross both banks. The strip along Z −43 is flat. Turn at X 49, descend to Z 44 and follow the POMAR line west under the inn to X −49. The lower tables have catch decks on both sides. For a shorter connection from Main, follow the spring route to X −24, Z 18 and head directly to X −32, Z 44.

## Practice starts

X, Y and Z are metres. +X is the heading from Main. Push ticks give a straight ↑ sample. The six connecting lanes were tested with and without the airport speed reward. Use the base-speed gap inputs below for Sage and Basalt. Release or steer before the next edge.

| Marker | X, Y, Z | Heading | Push ticks | Destination |
| --- | --- | --- | ---: | --- |
| `lantern` | −24, 7.4, 25 | +Z | 409 | Inn turn, 14.3 m |
| `crown` | −16, 26, 16 | +X | 324 | Far wedge, 26 m |
| `peel` | 10, 26, −18 | −Z | 344 | Amber terrace, 13.5 m |
| `cascade` | −49, 13.5, −68 | +Z | 472 | Base of the covered descent |
| `switchback` | −49, 6.75, −39 | +X | 609 | Across the two mist tables, 6.75 m |
| `orchard` | −34, 0, 44 | +X | 565 | Far side of the paired orchard tables |
| `sage` | −33, 0, 24 | +X | 152 | Approach to the boxes |
| `basalt` | −15, 0, 18 | +X | 148 | Approach to the basalt ledge |

The old `vista` start now faces +X along the deck. Other earlier starts keep their [baseline positions](baseline.md). To try shoulder recovery at the orchard, push for 236 ticks, add left or right for 10, replace the turn with ollie for 13, push for 60 and add the opposite turn for eight. Both sides land on a receiving deck. The unguarded outer edges and long falls can still cause a bail or water reset.

## Six controller replays

Each count is a 60 Hz tick span from rest at base speed. Release the previous keys before the next span. O is S on Smart or Space on Classic. R is S or E. G is W or L. D spins right. A dash means no keys. Balance uses a short opposing correction beyond 15% on the meter, left/right on rails and up/down in a manual. Points include the whole bank.

| Start and gap | Input spans | Bank tick | Points |
| --- | --- | ---: | ---: |
| `start` · Cloud 900 | ↑267, D75, –15, R1, –3, ↑1, ↓1, –5, O1, –56 | 410 | 4,965 |
| `springs` · Hot Stones | ↑184, –4, ↑1, ↓1, balance 118, –2, ↑1, ↓1, balance 133 | 440 | 1,968 |
| `transfer` · Steam Bath | ↑155, ↑+O1, ↑159 | 189 | 2,200 |
| `street` · Citrus Peel | ↑116, ↑+G1, balance 191 | 256 | 1,256 |
| `sage` · Sage Path | ↑152, ↑+O24, ↑100 | 230 | 600 |
| `basalt` · Cloud Nine | ↑148, ↑+G1, balance 189 | 279 | 1,858 |

The geyser task alone takes ↑366 from `springs`. The extra manual inputs connect the flights for Hot Stones. A held ↑+G for 118 ticks on `street` or 153 on `basalt` followed by balance 173 also banks the corresponding gap. For either steam rail push for 44, add G for one, balance 211 west or 207 east, then coast for 118.

## Verification and limits

The [66 stage tests](../../../tests/physics/onsen.test.ts) cover Smart and Classic, idle at all 19 starts, steering and speed variants, the six banks, both shortcuts and the full letter and fruit routes. Each replay samples the riding body, sightline, camera eye and framing in all three views. The four return circuits reached Main within 35 cm at ticks 818, 3,005, 3,763 and 5,103. Only the last uses an ollie. Its takeoff at tick 2,721 reached the opposite mist table at tick 2,770. The [Career suite](../../../tests/physics/finale-career.test.ts) and 25 Onsen-filtered legacy cases also passed.

The local GLB measures 9,743,688 bytes, 117,122 visible triangles, 7,870 collision triangles, 42 marked lines and six gap pairs. The accelerated browser clock exposed a blank frame during adaptive resizing. With the [resize fix](../../../src/stages/testpark.ts) in place, a fresh local Low replay showed Spike and the course at tick 126 on all eight new starts, including all three cameras on Cascade. The [browser regression](../../../tests/e2e/resize.spec.ts) passed on desktop and landscape phone emulation. Physical-device timing, owner rides and Brazilian Portuguese review remain open.
