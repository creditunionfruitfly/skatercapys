# Stage 5 — Itaipu Spillway

Environment Artist, 2026-12-15. Itaipu Dam. References stay linked only. The supplied Stage 05 Krita drawing informed route connections and relative heights.

## Sources to study

- [Wikipedia](https://en.wikipedia.org/wiki/Itaipu_Dam) for context and the site’s broad profile.
- [Wikimedia Commons](https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Itaipu%20Dam) for material and color studies. No Commons photographs shipped.
- [Maps](https://www.google.com/maps/search/?api=1&query=Itaipu%20Dam), [Earth](https://earth.google.com/web/search/Itaipu%20Dam) and [street-level study](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-25.408,-54.589) are viewing links for scale and approach only. Interactive views were unavailable in the build environment. No tracing, reconstruction or generator inputs.

## Keep

Repeat concrete buttresses at monumental scale with dark water below, cool metal access walks and sunlit spray. Use the Brazil–Paraguay spillway as the massing reference.

## Change for skating

Turn off the entry ramp to reach a 5.9 m crest. The high steel catwalk, drainage bowl and spill deck form three branches. The 8.2 m inspection walk crosses the course above a second rail. The spill deck spine and the lower Cross Current spine both feed inclined recovery lanes. The mist quarter returns across the turbines. Mist-Wall Vert launches straight down the entry lane. A striped approach, spray posts, landing band and retry marker guide the jump.

The lower service rails, Piracema and the CAPY route use the original entry lane and the repositioned halfpipe. The overflow wall turns players back toward the bowl. The centre flume provides a rideable return from the basin to the crest.

## Leave out

Fictional plant. No utility marks or recreation of operating equipment. Keep real people, brands and logos out of the course.

## Textures

| Surface | Source | License | Sidecar under art/stages |
| --- | --- | --- | --- |
| Main deck | Poly Haven | CC0-1.0 | sao-paulo/textures/concrete.ktx2.prov.yaml |
| Transitions | Poly Haven | CC0-1.0 | pantanal/textures/ply.ktx2.prov.yaml |
| Metal | Poly Haven | CC0-1.0 | pantanal/textures/hull.ktx2.prov.yaml |
| Baked light | Blender Cycles | original | itaipu/textures/sun.webp.prov.yaml |

## Signage and checks

Original stencil signs identify the crest, catwalk, channel, turbine and return. Portuguese labels await Brazilian playtester review. [P8 route notes](../review/p8/roofs.md) cover all named gaps and alternate returns.

## S23 route to preserve

On public 0.3.9 revision 1, the owner rode straight from the Free Skate start over the striped catwalk and central mist-wall boost. The landing awarded MIST-WALL VERT +500. A partial climb of the far quarterpipe rolled back onto the apron without an observed bail. This observation covers one approach. After the industrial redesign, replay it with normal inputs and check the award, return and clearance again. Test the apron, side banks, pipes, new transfers and missed landings separately.

## S23 design before blockout

Use the original headrace, damp concrete, steel handrails, river spray and repeated buttresses as landmarks. Keep the six named gaps, CAPY route, golden fruit, Piracema, lower rail chain and inspection lap. A straight Free Skate push on the previous export landed at X 7.45 on tick 379 for 500 points. It returned to the flat apron at X 19.49 on tick 615 with no bail. Recheck those numbers with the new export.

Extend the west end of the inspection pier to a crane gantry above a lower blue channel. Split an intermediate landing into a steep drop and a lateral crossing above the channel. Make the same crossing accessible on wheels and by grind. Turn the south edge into a turbine hall with high and low eastbound lines, a marked jump, a catch lane and a return to the pipe outlets. Repeat the crane colours, valve wheels and work lights on the existing decks to carry the industrial theme through the whole park. Use the existing cleared plates above, original Portuguese stencils and fictional machinery. No new photographic references or transferred equipment layouts.

## S23 playtest routes

In Free Skate, hold ↑ to push and steer with ← and →. Hold S to charge an ollie, release to pop and tap W approaching a rail. Use Space and L for those actions in Classic. Correct a grind with ← or → toward the centre of the balance meter. The following timings count simulation ticks at 60 Hz from a fresh start. Each route also has visual cues for playing without a timer.

- **Main start.** Keep pushing straight for Mist-Wall Vert. To reach the new hall instead, turn left on the first plateau. Follow the crest uphill, turn left again at the head of the long incline and cross the pier to the highest crane. Follow the yellow arrows. The old upper catwalk under the pipe rack still connects to the far spill deck.
- **Crane descent.** Keep pushing beneath both cranes and up the opposite bank. Turn left as the front wheels reach the top, aiming for the centre of the first round opening. The replay pushes for 505 ticks, holds ↑ and ← for 45 ticks, then pushes straight. The unassisted drop at SALTO feeds the lower catch bank. For a lower line, turn left at the first flat steel crossing between the cranes.
- **Pipe transfer.** Push through the aqua arrows and release an ollie just onto the downhill slope. Turn right on landing to coast down to the street. The replay pushes for 138 ticks, charges for 24, then pushes through tick 232. It holds ↑ and → for 40 ticks and pushes for 118 more. Steering left before the crossing puts the aqua grind in reach. At ground level follow the paired blue stripes under the same crossing, then circle around the end of the pump bank to ride back over it.
- **Turbine gallery.** Charge as the black and yellow takeoff strip approaches. Release at its far edge to land on the high deck beyond the catch bank. The replay pushes for 339 ticks, charges for 24 and lands at tick 414. Continue to the flywheel quarterpipe, or turn left at the aqua arrows on the landing deck and roll down the service bank. The rail on the right crosses the jump. The low piston table and parallel rail are accessible from the street below.
- **Return.** From the flywheel turn toward the pipe outlets. Ride west on the open strip between the drainage ledge and the long street rail. Pass the golden fruit, turn right around the west end of the starter bank and right again to line up with the mist.

## S23 local checks and limits

The rebuilt stage has 92,818 visible triangles, 4,654 collision triangles, 52 grind lines, all six named gaps and one 1024² lightmap. The GLB is 7,926,980 bytes. The stage changes use the existing wheel, gravity and rail rules. The machinery is stationary scenery. Narrow supports and rail ends require steering. Continuing straight past the turn at the top of the south bank can still lead to a water bail.

Run `node_modules/.bin/vitest run tests/physics/itaipu-works.test.ts tests/physics/p8-roofs.test.ts tests/physics/venue-circuits.test.ts tests/physics/venue-pickups.test.ts tests/physics/tier-one.test.ts -t 'Itaipu|itaipu|Piracema'`. This selected 72 passing tests. Both input layouts returned to the original spawn on seven continuous routes. The crane, valve and jump rails banked grinds. Charged releases on ticks 325–374 in the gallery and 138–177 at the crossing finished upright. A missed south turn recovered to the gallery after one water bail. The original push still awarded 500 at tick 379 (X 7.45) and returned to the apron at tick 615 (X 19.49).

Local headless Chromium checks inspected the chase view at the crest, new transfers, crane descent, inspection bridge, channel and mist approach. The isolated stage with Spike used up to 19 draw calls in the sampled views. This excludes menu and HUD work. Owner playtesting, physical-device frame rates and Brazilian Portuguese signage review remain open.
