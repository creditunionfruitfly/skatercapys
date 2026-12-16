# 07 · Rio International Airport

**Floorplan review, 15 December 2026.** This is a proposal for the next blockout. The [reference dossier](../../references/rio-airport.md) records the functional research, rights and owner v2 sketch. Open the [layered plan](07-airport.kra) in Krita or use the [flat preview](07-airport.png) for a quick review. The [grouped SVG](07-airport.svg) is a portable source copy. This drawing predates the playable geometry.

## Trace a line from START

| Mark | Proposed route | Recovery |
| --- | --- | --- |
| Solid blue | Follow the scanner north, ride the top tangent of Bagagem 01, ascend E1 and take the moving walk to Portão 07. Stay high, descend E2, then ride west past Bagagem 02. | Both escalators take riders up **and** down. The small gray arrows show the reverse line. |
| Orange dashes, left | Turn off belt 01 before E1, transfer across the triangular bank and exit on the bottom tangent of belt 02. | The flat crossing between belts feeds E1. Keep both sides of the bank open. |
| Orange dashes, right | Turn right at E1, pass the lift and grind the long bar into the upper return to E2. | A flat parallel lane clears the rail posts. The lift is a landmark. |
| Purple dots | From E1 take the gallery behind Café, pass Livros, collect the Golden Yuzu and wrap around Frutas to the pier. | Leave cross-aisles to the express walk between the shops. |
| Teal dash-dot | Leave the +3.32 m pier for the +2.10 m wing. Launch from the striped side and land on the apron. Take the low rail and box table west to START. | The thin teal strip rolls down beside the launch. The service aisle returns at L0 without climbing E2. |

## Preserve in the blockout

- The blue line spells **CAPYBARA** in travel order on the eight diamonds. Keep High, Pro and Sick at 70,000, 210,000 and 420,000. Preserve all seven goals and the existing gap IDs, points and saved records.
- Keep the full-length X-ray grind for **1 Customs Check**. Three complete scans trigger Emotional Support Carry-On and the one-time +1 Career speed reward. Retain a straight roll-through and a side lane for a missed entry.
- **2 Cabin Crew** marks the belt 01 entry. Preserve the existing full-lap task on that belt and let a full lap of belt 02 also count. A short tangent, two partial laps or switching belts midway must not clear the task. Keep luggage inside the rim and spare the skater a radial landing obstacle.
- **3 Gate Change** uses the bank spine. **4 Air Pocket** spans the low rail. **5 Jet Stream** crosses the box table. **6 Final Call** spans only the striped wing launch to the downslope. Check the roll-down grants no gap.
- Before accepting geometry, ride both escalators each way from ordinary speed, both full grinds, both orange returns and the wing bypass. Test missed transfers, underside clearance, camera recovery, low-tier performance and clean saves. Recheck P8 routes and deterministic replays after any coordinate changes. None of these gameplay checks is established by the diagram.

## Edit and reproduce

In Krita use the shape selection tool to move individual objects or the text tool to edit a label. Layers 01–08 hold the ticket, floors, props, heights, aircraft and trick surfaces. Layers 09–14 separate the routes. Hide 10 or 11 to review just one orange branch. Layers 15–19 hold signs, gap callouts, pickups and keys. Arial and Trebuchet MS are referenced locally. Substitution can alter text spacing.

Run `node docs/review/s24/airport.mjs ../airport-study-copy` from the repo root with Node and the system `zip` command. Use a new destination. Open the generated KRA in Krita, save a native copy and export a PNG once the vector layers have drawn. The legacy sketch is never loaded by the generator.

**File check.** Krita 5.3.5 opened, saved and reopened the 2400 × 1610 document with 19 unlocked vector layers, 447 paths and 93 live text objects. The PNG was exported from the reopened master. Separate hidden-layer proofs changed 15,220 pixels for layer 10 and 17,862 for layer 11, in disjoint regions. The KRA archive and SVG XML passed integrity checks. Owner route review and Brazilian terminology review remain open.

## Section A · revised after the owner's schematic review

The owner traced the lap, toggled the two shortcuts and distinguished the upper and ground returns. The apparent E2 / service overlap in the diagram needs actual separation. The following **proposed game metres** replace pictorial distances at those junctions. These are minimum clear dimensions to try at blockout. No airport geometry or playtest is implied.

Use local X east from baggage to the pier, Y up, Z south. Both escalators climb east and are traversable in reverse. E1 is centred at Z −18 and E2 at Z +18. Give each a continuous 8 m clear floor, with tread markings on the surface and outer handrails beyond both edges. Keep the central 6 m outside grind attraction. There is no forced push, one-way belt or raised comb. Taper the incline over the first and last 2 m.

| X, metres | −20 to 0 | 2 | 18 | 20 to 40 |
| --- | --- | --- | --- | --- |
| Both tracks, deck Y | 0.00 flat | 0.18 | 3.14 | 3.32 flat |
| E1 and E2 | L0, 20 × 20 clear landing | Lower ease | Upper ease | L1, 20 × 20 clear landing |

The longest slope is 18.5%. A 14 m/s rider at 110°/s takes a turn of radius about 7.3 m. Braking from 14 m/s on the flat at 7 m/s² takes 14 m. Keep the first 20 m at each end free of cross traffic, pillars, props, boosts, overhangs and rail ends. Show both direction arrows and the destination before the crest. Provide 6 m of headroom above each deck and unobstructed views 20 m down each approach. Keep end rails low and set back posts outside the clear width. These estimates come from [physics tuning](../../../data/physics.json). Check faster boosted entries separately.

### Section B · across E2, looking east

| Southward Z band | Space | Y at X 10 m |
| --- | --- | --- |
| 8 to 28 | E2, landings widen here only at the ends. Tread spans 14 to 22. | 1.66 at centre |
| 28 to 32 | 4 m clear visual buffer outside the landing, low edge stripe, no props | Grade to 0 |
| 32 to 42 | 10 m low runway service aisle, continuous to START | 0 flat |

Run the aisle **alongside** E2. No underpass or shared ramp. Carry it straight to the west past the carousel approach. Leave an 8 m clear ride-around beside both carousels and the scanner. The orange bank joins the lower lane west of X −20. The concourse rail ends east of X 40. After each trick leave 12 m of parallel runway to recover before a shallow merge, with a visible continuous straight line through the junction. Keep moving-walk effects outside all landing and merge areas.

The pier stays at +3.32 m. A 10 m downslope reaches the wing at +2.10 m. Split 12 m ahead of the launch into a 4 m striped launch and a separate 6 m rolling lane with 2 m of neutral paint between them. The latter drops 2.10 m over 16 m to a flat apron. Extend the receiving slope under the missed-jump path, then give both lanes 20 m flat before a broad bend to the service aisle. Only a clean flight through both Final Call gates scores.

### Required local rides before accepting the layout

From rest and at normal speed take E1 up, E2 down, then E2 up and E1 down. Repeat off-centre without a trick button and brake at each landing. Ride the rail-free baggage loop, each orange merge, shop return, high pier circuit and ground runway loop. Test the wing roll, a short jump, late drift and a full transfer. Compare camera rays and body clearance separately at landings and merges, with all three cameras, both layouts and touch. Confirm no accidental gap, trapped board, forced rail or camera cut. Supply checkpoint links, landmark directions and visual evidence for owner review. All of these rides remain pending.

The owner reviewed sections A and B as a starting point for blockout. Keep every ride above open until the local implementation has been exercised. The drawing and measurements carry no layout acceptance.
