# 08 · Capy Neon Lounge

**S24 · 15 December 2026.** The [P8 course](https://github.com/creditunionfruitfly/skatercapys/blob/ec16f4881de118582ecad10b3606286e6b5791f8/art/stages/neon-lounge/course.py) now connects to a new salon, wheel and balcony. The [owner comparison and direct grant](../../references/neon-lounge.md#s24-rights-check-before-redesign) cover the owner's own work. No Casino assets were imported. See [local routes and controls](#local-routes-and-controls) for the implemented layout.

## Floor and rights ledger

Inspected Capy Casino at `34eec586`. Its [public README](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/README.md#L798-L812) leaves code and asset licensing TBD. The owner separately authorized this crossover. Use the relationships below and author the lounge in the skating kit. Keep game rules, names on cabinets, bet grids, odds, currency, payouts, ads and external links out of play.

| Evidence from the checkout | Use in the lounge |
| --- | --- |
| [Runtime layout](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/public/assets/art/resort/layout.json) and [lobby construction](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/tools/art/resort/build-floor.mjs#L98-L139). The 100 × 52 m resort has a 32 m nave. From (0,22) facing −Z, the medallion at Z 18.8 leads past a left-hand wheel to the arch at 13 and Main Pit at 9. [Entry view](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/art/review/resort/entry.jpg). | Rotate the progression to +X. Keep spawn (−34,0). Inlay a citrus compass on cream stone, frame the left wheel with palms, then reveal the coin rail through a ribbed arch. |
| [Pit and side doors](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/tools/art/resort/build-floor.mjs#L163-L218), [pit view](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/art/review/resort/pit.jpg). Thirteen staggered tables, a left side room and three rear portals separate the salon, citrus counter and spa. | Break up the purple walls with inset teal panels, stepped brass trim, warm sconces, open doorways and burgundy patterned floor borders. Hang a large destination sign above smaller route pictograms. Keep the rooftop spring visible through the arches. |
| [Gallery placement](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/tools/art/resort/build-floor.mjs#L259-L305), [reel banks](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/art/review/resort/slots.jpg), [spa](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/art/review/resort/cast-spa-low.jpg). Two 34 m galleries each have three staggered rows of five islands. | Use shorter groups of sculpted reel cabinets, clustered stools and suited capys behind the skating lanes. Oversized, fixed citrus reels and a giant roulette funbox are scenery and trick surfaces only. |
| Original sidecars for [layout](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/public/assets/art/resort/layout.json.prov.yaml), [floor](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/public/assets/art/resort/floor.glb.prov.yaml), [spa](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/public/assets/art/resort/cast-environment.glb.prov.yaml), [dealer concept](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/art/concepts/capy-dealer-concept.jpg.prov.yaml), [crew](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/public/assets/art/cast/capy_crew-plum_lod2.glb.prov.yaml) and [cabinet source](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/art/machines/sources/hot-spring-riches.png.prov.yaml). | Reference only for this design. Record source, tool and rights separately for each future output. |
| Of 472 tracked Casino sidecars, 471 declare original. The [FreePats Upright Piano KW](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/public/assets/audio/banks/placeholder-piano.sf3.prov.yaml) records Gonzalo and Roberto, CC0-1.0. The [lobby render](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/public/assets/audio/music/grand_lobby.webm.prov.yaml) cites a [different synthesized bank](https://github.com/creditunionfruitfly/capycasino/blob/34eec586b73568e6a5eac5bb53e93ee26b9c85ff/public/assets/audio/banks/yuzu-house-band.sf3.prov.yaml). | Leave Casino audio out. Preserve the [current export credits](https://github.com/creditunionfruitfly/skatercapys/blob/ec16f4881de118582ecad10b3606286e6b5791f8/public/assets/art/stages/neon-lounge/park.glb.prov.yaml) for Poly Haven CC0-1.0 [concrete](https://github.com/creditunionfruitfly/skatercapys/blob/ec16f4881de118582ecad10b3606286e6b5791f8/art/stages/sao-paulo/textures/concrete.ktx2.prov.yaml) and [plywood](https://github.com/creditunionfruitfly/skatercapys/blob/ec16f4881de118582ecad10b3606286e6b5791f8/art/stages/pantanal/textures/ply.ktx2.prov.yaml), plus [original baked light](https://github.com/creditunionfruitfly/skatercapys/blob/ec16f4881de118582ecad10b3606286e6b5791f8/art/stages/neon-lounge/textures/sun.webp.prov.yaml). Recheck third-party terms before adding dependencies. |

## Before blockout · measured routes and proposed extension

Coordinates are (X,Z) in metres, Y up. The following lengths sum the straight segments between waypoints. Actual carved paths vary.

- **Existing.** The [lower jackpot circuit](../../../tests/physics/venue-circuits.test.ts) is 156 m via (30,0), (30,9), (−39,9), (−39,0). The [upper circuit](../../../tests/physics/p8-city.test.ts) is 247 m via stairs at X 14.21, the 3.82 m spring deck, bank at X 35.32 and felt at Z 14. Local Smart and Classic replays returned within 0.35 m of spawn in 1,222 and 2,015 ticks respectively.
- **Proposed side hall.** From the felt take (−32,14) → (−32,38) → (30,38) → (30,14) → felt start for 172 m. Move decorative columns off both entrances. Keep 8 m clear through each portal, with 16 m turning squares. Stagger table groups outside the lanes. Place a 16 m wheel centred at (0,55) with a flush crossing, an optional rim grind and a bank down to either side. A near-side landing must roll out.
- **Proposed balcony.** Continue the same two aisles to Z 74. Climb 3.6 m over Z 46–66 on either side, cross above the hall and descend the other bank. About 245 m including grades. Allow a 14 m braking run into the felt. Use paired chevrons for upstairs, a continuous border for the lower return and contrasting bands at every takeoff.

## Original acceptance checklist

1. **Approach.** On the unchanged export with local `917645e`, holding ↑ alone or ↑ plus grind from spawn hit the first post at tick 232, X −13.30. A fresh one-tick grind press on any tick 221–232 followed by balance corrections banked the signature on both layouts. Show the current binding before the near ring and mark a flat bypass. Compare a held-input approach with fresh taps, low speed, both ends, airborne grabs and failed exits. Preserve manual and plant priority. Keep the [12-tick celebratory cue](../../../src/stages/interactions.ts#L198-L204) separate from scoring the banked combo.
2. **Sightlines.** Keep signs and lamps at least 6 m above riding surfaces and away from vert arcs. The [grind camera](../../../src/stages/chase.ts) offsets 2 m sideways at full distance. Check actual visible mesh clearance beside the reels, rim and sign from all three views on desktop and landscape touch. Capture approach, turn, fall, bail orbit and recovery. The reported orange obstruction and short wheel jump remain unconfirmed.
3. **People.** Group seated guests in booths. Give two or more bow-tied dealers a glance, raised paw and step into a marked refuge. Adapt [school staff](../../../src/stages/staff.ts) with data-driven, same-storey detection, extra lead on grinds, a clear-lane wait and a quiet reduced-motion pose. Check reverse approaches, simultaneous actors, crossings above and below, pause and retry. No collision shove or score effect. Keep Mr. Marlowe still for **Unfazed Pit Boss**, the ten-second felt manual.
4. **Progress.** Preserve [all seven goals and six gap IDs](../../../data/stages.json#L230-L255), existing saves and routes. High, Pro and Sick are 80,000 / 240,000 / 480,000. Collect CAPYBARA and the golden yuzu under the balcony, bank High-Roller Jackpot and link both velvet ropes in one combo. Bank and verify each gap separately — High-Roller Jackpot 1,000 (coin rail), Velvet Drop 500 (ropes), Night Swim 800 (spine), Gold Leaf 400 (express rail), Last Dance 600 (tabletop) and After Hours 700 (felt). Check the [signature, ropes and manual replays](../../../tests/physics/tier-two.test.ts), hairpins, both wheel approaches, [letters](../../../tests/physics/venue-pickups.test.ts), save/reload and missed jumps. Verify Low performance with all guests visible.

## Local routes and controls

The [course](../../../art/stages/neon-lounge/course.py), [new skating surfaces](../../../art/stages/neon-lounge/lounge.py) and [furnishings](../../../art/stages/neon-lounge/parlor.py) share an 84 × 114 m footprint. The gold rail rises from a bevel at each end. Hold ↑ alone to roll over the old post position at full speed. Hold ↑ and W (Classic L) to grind, release both at the balance diamond and correct with ←/→. If you miss it, continue past the far arch, brake, turn round and approach from the other end. Both directions bank the signature. From a standing start it banks on tick 459 with held grind or 460 with a fresh press at 230.

Use **Free Skate** for the named starts. For a full lap hold ↑ and grind from the marker, release both when caught, balance, then tap S (Classic Space) and coast to land. A fresh ↑ in the air can catch the rim again. Times below are simulation ticks at 60 Hz.

| Start | Mount | Full circle | Exit |
| --- | ---: | ---: | --- |
| West wheel, East wheel | 141 | 373 | Pop on 374. The two circles have 4.12 m radii and sloping edges. |
| Wheel rim, Reverse wheel rim | 182 | 693 | Pop on 694. The 8 m radius brass ring has a flat crossing and a 2 m apron. |
| Spa rim | 126 | 344 | Carry on to the white arrow and pop on 397 back onto the spa deck. Popping immediately after the lap can send Spike over the rear edge. |

**Wheel transfer.** Follow the arrows on the west kicker. Push for 172 ticks, hold push and ollie for 24, then release ollie at the gold stripe. Land at tick 252 on the wheel. A missed takeoff rolls down the taper and up the near bank. The landing is sensitive to lateral position and exit angle. The 40 cm offsets in the wheel tests verify the catch only.

**Linked routes.** From the compass turn toward the green felt, then go through RODA at X −32. Turn left along the dealer aisle at Z 38 or climb the 10 m wide ramp straight on. The upper path rises 3.6 m over 20 m. Cross at Z 74 and use the other ramp at X 30 to descend through PONTE. Turn west on the felt and loop past its end back to the compass. For the reverse trip, grind the jackpot first and turn at the far arch. The middle PISTA portal leads toward the wheel. The old spa route through TERMAS still passes above the hidden yuzu.

The [seven continuous replays](../../../tests/physics/lounge.test.ts) finish upright within 35 cm of the original start. The dealer aisle takes 1,731 / 1,726 ticks eastbound / westbound, the balcony 2,439 / 2,440. Going out and back over the centre takes 2,062 ticks. The side kickers via X ±24 take 1,894, the underpass via Z 73 takes 2,204. Every tick includes rider and camera probes in Default, Medium and Close-up. A separate tighter turn via X −26 grazed the west ramp with the Medium camera probe for two ticks. Retest that turn on screen.

### Six gap replays

Use the [recorded controls](../../../tests/physics/lounge.test.ts) with default speed. Each number counts ticks. Push is ↑, grind is W or L and pop is S or Space. Balance the indicated grind or manual from its meter. Scores include the combo.

| Gap and practice start | Input sequence | Bank |
| --- | --- | ---: |
| High-Roller Jackpot · start | Push 229, push + grind 1, balance 241 | 2,610 |
| Night Swim · Night Swim | Push 155, push + pop 1, push 164 | 2,200 |
| Last Dance · Last Dance | Push 148, push + pop 24, push 78 | 600 |
| Velvet Drop · Velvet ropes | Push 128, push + grind 1, balance 169, pop 1, coast 29, grind 1, balance 290 | 3,144 |
| Gold Leaf · Gold Leaf | Push 116, push + grind 1, balance 191 | 1,256 |
| After Hours · Felt manual | Push 168, coast 1, push 1, brake 1, balance 605, pop 1, coast 60 | 2,510 |

Velvet Drop completes the linked-rope task at tick 569. The longer manual above also triggers Mr. Marlowe at tick 770. [Dealer tests](../../../tests/physics/dealers.test.ts) cover all five moving capys, including turns, reduced motion and retry. Watch two along the jackpot, two from Dealer aisle and one from Neon bridge. Each steps aside, signals and returns after the lane clears. Reduced motion keeps the step and omits the signal and bounce. Twenty-four seated guests occupy nine table groups.

### Local evidence

The first S24 GLB contained 102,352 visible triangles, 4,512 collision triangles, 28 grind lines and six gaps in 8,328,188 bytes. The lightmap is 1024². The focused run below passed 80 tests across nine files. TypeScript and targeted ESLint passed. This is automated coverage. Human on-screen feedback, native signage review, legal review and physical-device performance remain separate gates.

```sh
node_modules/.bin/vitest run tests/physics/{p8-city,venue-circuits,venue-pickups,tier-two,air-camera,lounge,dealers,venue-clearance,terminal-grips}.test.ts -t 'dealers|Neon|neon|lounge|velvet'
```
