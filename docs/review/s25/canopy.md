# 10 · Amazon Canopy Labs

Local S25 review, 15 December 2026. The hollow trunk now leads to a ridge across the original river, a greenhouse at 8.4 m and a second field station on stilts. Two ramps and a vine link that route to the docks. Three new crossings run between the trees, under the station and through the flower gates. The [Amazon dossier](../../references/amazon.md) covers the setting and wildlife. The lab and branching skate routes are fictional.

## First rides

Choose **Free Skate → Pause → Try a line**. Restart repeats that start. A local URL can also end in `?stage=amazon&spawn=loop&flags=loops`. The [track notes](loops.md) describe how the review build enables the inverted rides.

- **Main approach.** Keep ↑ held between the dark borders. The RIO arches lead across 18 m of open water. Let the first portal launch Spike. To add the flip, hold S just before the first arch, release it after the board leaves the arrows and tap W in the air. Aim for the second arch. Braking on the far side gives space to turn.
- **Lily pads** (`lilies`). Push straight over all three leaves. Ride through the amber doors marked GRUTA, then brake and turn on the apron. Look left for the fossil. A dry route runs between the short vines below the elevated bridge.
- **Spiral climb** (`roots`). Turn right around the hollow log, staying near the orange centre. Hold the turn for a full revolution. Straighten at the high ring, 8.4 m above the entry. **Canopy bridge** (`crown`) skips to this point. Push along the green borders, past the high halfpipe and toward the far halo. Brake at the halo. Turn right into the open greenhouse or take the earlier ramp down beside the cave.
- **Observatory** (`fieldlab`). Ride between the specimen bays and follow the descending boards to the tree junction. Turn right to cross the green lane. Turn left at the far end and descend the west bank to the river. **Vine crossing** (`vine`) grinds from the spiral to the middle deck at 4.4 m. The second vine leads toward the east descent.
- **Under the roots** (`rootsway`). Follow the blue rails to BASE. Turn left into the low passage and left again to return on the other bank. Both ramps to TRILHA are 12 m wide with a 4.8 m climb over 24 m.
- **Forest loop** (`loop`) and **Fern corkscrew** (`corkscrew`). Keep ↑ held straight through ANEL or GIRO. Leave the steering neutral while the board follows the centre stripe. The approach is 15 m level, 2 m down over 10 m, then 1 m to settle before the 8 m entry. Brake beyond the uphill stripes. **Sprint lane** (`sprint`) is a level 7 m crossing between the two gates with paired grinds. Approach the reverse lines along the offset stripes.

### The tree crossing

At the top of either ramp, paired triangles border orange TRILHA at Z 60. The DESVIO lane at Z 70 has green boards and continuous pale borders. Both go through in both directions at Y 4.8. The animal crossing is centred at X 0. There is open space to change lanes before the two trunks. The [crossing tests](../../../tests/physics/canopy-crossing.test.ts) check both directions, a stop before the jump, an early lane change, the unobstructed route, the airport speed reward and all three chase distances.

From **Monkey crossing** (`grove`) or its return (`grove_reverse`), push up to the warning. Stay on the stripe and yield, or turn toward DESVIO on the right when outbound and on the left in reverse. From **Striped bypass** (`detour` or `detour_reverse`), a straight push stays on green. The fictional interaction has no scoring reward. Use the silhouettes, painted boundaries and signs alongside the colours.

## Recorded controls

One tick is 1/60 second. Numbers count consecutive ticks with the indicated controls. A dash means release everything. Smart uses S to ollie and W to grind or flip. Classic uses Space, L and J respectively. Balance from the diamond with ←/→ during grinds and ↑/↓ during manuals. The scores below include tricks and multipliers.

| Start and gap | Replay | Result |
| --- | --- | --- |
| Main approach · Piranha Pit | ↑350 | 1,000 on tick 349 |
| Main approach · charged flip | ↑220, ↑+S40, ↑9, ↑+W1, ↑79 | Impossible + Piranha Pit for 2,500 on tick 349 |
| Main approach · early release | ↑+S241, ↑165 | Water recovery on 295 and dry again by 406, zero score |
| Lily pads · Field Notes | ↑450, ↓110 | 500. Three leaves on 246 and the cave opens on 402 |
| Vine Swing · `transfer` | ↑155, ↑+S1, ↑140 | 2,200 over the low spine |
| Tree Line · `street` | ↑116, ↑+W1, balance 150 | 1,256 |
| Amber table · Amber Glow | ↑158, ↑+S24, ↑90 | 600 |
| River mist · `mist` | ↑146, –1, ↑1, ↓1, balance 160, S1, –72 | 1,770 |
| Vine crossing | ↑23, ↑+W1, balance 370, –27 | Lands at Y 4.4 |
| Canopy bridge to the observatory | ↑530, ↓130, –13, →30, ↑530, ↓140 | Stops at X 51.9, Z 62.09 on the middle deck |
| Under the roots | ↑344, ↓125, –13, ←30, ↑340, ↓128, –13, ←30, ↑360, ↓117 | Stops back on the low deck near X 21, Z 28 |
| Forest loop or Fern corkscrew | ↑560, ↓128 | Enters on 256. Exits on 403 or 408. Stops at X 39.88, Z 90 or X −41.53, Z 103.67 |

**Gap adjustments.** Each lily landing ends its own combo. The old Field Notes markers at X −5.51 and 4.5 straddled two such landings. Field Notes now measures the final airborne hop from X 4.5 to 8.8 at Z 8. Its ID and 500-point award remain. The Vine Swing spine moved from X −8 to −3.32 for a full 10 m run-in clear of the spiral. The original Piranha Pit trigger and 18 m water gap remain. A later flip can change the trick and score.

## Connected runs and checks

The [course replays](../../../tests/physics/canopy.test.ts) use ordinary steering, braking and pushing from the main approach. Smart and Classic both return upright and moving within 35 cm of the starting point. Coordinates below are steering targets in metres, expressed as (X,Z). The rider starts turning before each corner.

| Route | Landmarks | Ticks |
| --- | --- | ---: |
| Log | West trunk through the opening in the bark | 490 |
| Low water route | (−20,72) → (20,72) → (20,28) | 2,224 |
| TRILHA | West bank → (−34,60) → (34,60) → east bank | 2,259 |
| DESVIO | West bank → (−34,70) → (34,70) → east bank | 2,296 |
| Sprint | West bank → (−34,97.5) → (34,97.5) → east bank | 2,711 |
| Original upper | Spiral → 9.7 m ridge → ramp beside cave | 2,260 |
| Observatory | Spiral → ridge → (52,−21) → (52,70) → east bank | 3,062 |
| Upper to sprint | Spiral → ridge → (52,−21) → (52,97.5) → west bank | 3,486 |
| Both inversions | West bank → ANEL at Z 87 → GIRO at Z 109 → west bank | 2,955 |
| Both inversions in reverse | DESVIO → reverse ANEL at Z 90 → reverse GIRO at Z 103.67 → east bank | 3,701 |

The two inverted entries occur on ticks 908 and 1,489, or 1,407 and 1,959 in reverse. [Track replays](../../../tests/physics/loop-ride.test.ts) also exercise all three camera distances under normal and reduced motion. Hold a straight line to the gate. Steering off the last stripe can release a rider early. A long unbraked exit can run into a side bank or off the pier. Use the return strips or brake when the ramp levels out.

[Pickup runs](../../../tests/physics/venue-pickups.test.ts) spell CAPYBARA through the pool, halfpipe, cave apron and planks. The golden yuzu route with the airport reward crosses the pool, turns at (32,0), follows the east edge and finishes at (35,−26). The opening through the log, overhead clearances, cave display and portal supports were adjusted around these lines. The [lab](../../../art/stages/amazon/research.py), [palms](../../../art/stages/amazon/forest.py), [flower gates](../../../art/stages/amazon/botany.py) and [boardwalks](../../../art/stages/amazon/station.py) are original geometry. The [asset ledger](../../../public/assets/art/stages/amazon/park.glb.prov.yaml) retains the CC0 timber credits.

The stage export is 9,914,320 bytes with 111,660 visible and 7,652 collision triangles, 30 grind lines, six gap pairs and a 1024² lightmap. The local filtered run at `c84a53b` passed 76 tests across eight files. TypeScript and targeted ESLint passed. Headless Chromium inspection covered the first portal, cave, ridge, observatory, low dock, crossing, both flower approaches and inverted shots. Human rides, physical-device performance, native-language and community review remain open.

```sh
node_modules/.bin/vitest run tests/physics/{canopy,canopy-crossing,loop-ride,p8-heights,venue-circuits,venue-pickups,tier-two,air-camera}.test.ts -t 'Amazon|amazon|pollinator|fern|Saimiri|another level'
```
