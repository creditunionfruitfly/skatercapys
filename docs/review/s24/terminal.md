# 07 · Airport ride guide

The [floorplan and measured sections](airport.md) informed this local playtest build. [References and rights](../../references/rio-airport.md) cover the terminal study and original art. The earlier P8 walkthrough describes the previous layout.

## Where to ride

Choose Free Skate → Rio International Airport → Pause → Try a line. Restart Free Skate repeats the selected start. Hold ↑ to push and ↓ to brake. Grind with W on Smart or L on Classic, then steer against the balance arrow. Hold and release S or Classic Space to ollie. Tab cycles the three chase distances. After a grind latches, release the grind button so a nearby rail does not catch you again.

| Line | Landmarks |
| --- | --- |
| Terminal lap | Roll north through Customs. Turn right before the windows and follow the blue dashes outside Bagagem 01. Climb E1 and ride the moving walk under Portão 07. Turn right before the wing, then right again for E2. Roll past the outside of Bagagem 02. Turn left to the service road and loop round to the starting ring. The eight letter locations spell CAPYBARA in this order. |
| Baggage belt 01 or 02 | Push straight at the orange tangent. Hold grind on approach and balance a full circuit on either rim. Ollie out to the open floor. The two 6 m radius carousels are independent. |
| Baggage bank | Cross the orange spine between belts. Go straight on for the lower return. For Gate Change, pop just before the crest. |
| Concourse rail | Ride the orange inlay past the lift. Let the board settle along the straight before turning right for E2. The inlay also rolls through. |
| Shop arcade | Pass between Café and Livros, collect the Golden Yuzu, turn right past Frutas and follow the pier back to E2. **High gallery** starts on the separate glass crossing. Brake at the foot of its far ramp. |
| Wing launch or Wing roll-down | At the pier take the yellow SALTO strip for Final Call, or stay on the teal PISTA lane to roll. Brake on the flat apron, then turn right down the runway. Turn right again at the white arrows for the ground return. **Service rail** lines up the low grind and box table just outside the main lane. |

For a local checkpoint append `?stage=rio-airport&spawn=e1_up` to the review build URL. Use `e1_down`, `e2_up`, `e2_down`, `carousel`, `carousel_2`, `transfer`, `concourse`, `gallery`, `shops`, `wing_flight`, `apron` or `runway` in place of `e1_up`. Career starts on the main approach. Keep the 23 m scanner grind through the exit stripe for Customs Check. Three full scans trigger Emotional Support Carry-On.

## Automated evidence

- Each escalator climbs east over X 0–20 m to +3.32 m and accepts the reverse line. Tests sample the deck at 0, 2, 10, 18 and 20 m. E2 is centred at Z 18 m. Its side grade ends at Z 32 m. The service lane remains at Y 0 through Z 42 m.
- Both layouts crossed from rest at the comb and on a 16 m approach, with and without Career speed and a full initial special meter, at centre and ±3.4 m offsets. All 96 runs stayed grounded and stopped on the 20 m landing without bails or involuntary rail catches. On the long downhill approach, braking just after the comb stopped at X −13.03 m normally and −14.22 m with the bonuses.
- [Six continuous laps](../../../tests/physics/airport-laps.ts) use steering targets from the ordinary start. The [27 terminal checks](../../../tests/physics/airport-terminal.test.ts) also exercise the inlays, overhead gallery, wing landing and missed approaches. The short jump uses ↑ for 132 ticks, ↑ and ollie for 4, then ↑. The late drift uses the roll-down start, ↑ for 148 ticks, ↑ and left for 8, then ↑. Both roll away without Final Call. The striped flight earns it. Each simulation tick is 1/60 second.
- Separate visible-mesh checks sampled body, eye and sightline on the six circuits in all three views. The initial checks caught a low gallery crossbar, a ramp beside the shop route and a lift behind the concourse start. Those probes ran clear after the changes.
- The exported GLB is 8,723,116 bytes with 97,894 visible triangles, 3,772 collision triangles, 27 lines and six gap definitions. Run `npm run levels:check` and `node_modules/.bin/vitest run tests/physics/airport-terminal.test.ts` to repeat the local stage checks.

Owner navigation and feel, sustained device performance, hardware touch and Brazilian terminology review remain open. The lift and shop windows serve as landmarks. Only the marked moving walk applies automatic travel.
