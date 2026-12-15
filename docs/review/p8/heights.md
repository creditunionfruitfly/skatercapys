# From the summit to the hot springs

Free Skate → Pause → **Try a line** starts a fresh run at a chosen spot. Restart repeats that route. You can also use the named marker in a local link, for example `?stage=amazon&spawn=roots`. The timed modes always start on the normal approach. Open **Route guide** for a tip without moving the skater.

Hold ↑ to push. Tap ↓ before turning off a steep downhill. Hold S and release to ollie. On Smart, tap W to lock onto a rail and make short corrections against the diamond. Classic uses Space for ollie and L for grind. A landing revert uses S on Smart and E on Classic.

## 09 · Sugarloaf Summit

- **Gondola Roof Transfer.** Start pushing right away. Stay on the arrows up the central 4.08 m kicker. The lip sends the board onto the moving 3.2 m roof. Pop again as the far deck comes alongside, look for the orange landing rings and roll down the long bank. In the replay the roof registers on tick 330. Waiting two seconds before the approach misses that car. The fall recovers to riding ground without a gap award.
- **Cross low or high.** The cable on the right runs 40 m between peaks. The walkway beside it crosses the water on wheels. For the longer loop take a wide right turn from spawn, turn left to pick up the orange-striped climb and follow the long ridge. Two shorter suspended grind lines leave from the landings just inside that ridge. Brake at the bottom of the descent and turn left twice to ride back across the lower causeway.
- **Granite.** Behind the starting peak, follow the quarter-pipe lane around the halfpipe. A paired bank and curved lookout lead to the eastern vert wall. Turn back along the arc or drop to the street line.

## 10 · Amazon Canopy Labs

- **Piranha Pit.** Hold ↑ through the first timber portal without popping early. The arrows supply the speed to clear 18 m of water. Aim through the opposite portal and roll past the landing ring. This earns the gap on tick 349. An early release into the river triggered the piranha recovery. The replay checks that this miss earns nothing.
- **Trunk to crown.** From the entry go left past the hollow log. Turn right at the striped ramp, follow its right-hand spiral for a full revolution and cross above the start of the climb. The lab bridge leads to the treetop halfpipe. Stay on the outer stripe to bypass the wall, then turn right onto the long descent. Brake before the lower corner and ride the perimeter home.
- **Waterline.** At Vine crossing, push into the green line and grind toward the high ring over the river. The second vine leads to the east bank. Below, follow three spring leaves from the small pier. The third releases Spike toward the amber wall in the cavern. The bridge between the short parallel vines returns under the higher deck.

## 11 · Brasília Concrete Utopia

- **Saucer Drop-In.** Roll off the flat top of the dome without an ollie. Press the landing button on the way down into the target rings. The test presses on tick 372, awards the acid drop on 378 and continues up the opposite wall. Without the input the run can continue, but the gap stays open.
- **Two galleries.** Take the left bank from spawn. Follow the curling outer edge of the west saucer, then turn right at the opening for the diagonal ramp back to the dome. Brake on the long descent. Alternately stay high across the gallery to the second saucer. The stair handrail descends along the outside of the bridge.
- **Poolside.** Opposite the dome, take the marked manual strip into the long marble ledge. The four pool edges have separate approach and exit lanes. Jump the spaces between rails for the clerk reveal or cut to the short return ledges.

## 12 · The Golden Yuzu Onsen

Career opens this secret venue after four Brasília goals. Enter **Competition** from its Career card to skate three one-minute heats. The best two scores count. A first medal leads to the credits. Free Skate also requires the unlock.

- **Cloud 900.** Keep pushing to the gold chevrons. Spin two and a half turns over the stone guardian, release, revert at touchdown and immediately tap ↑ then ↓ to manual. Pop out and land to bank it. The replay uses 267 ticks pushing, 75 spinning, 15 coasting, one revert, three coasting, one push and one brake, five balancing, one ollie and 41 coasting. The award comes on tick 410. Straight flight without the spin earns no gap.
- **Lantern loop.** Turn left between the outer wall and west ramp, circle back at the bottom ring and climb the lantern bank. Follow the sweeping right-hand bend, then stay outside the raised halfpipe to cross at 9 m. Follow the second curve down and brake before the perimeter. The two gold rails descend through the bowl gates. The western one feeds another cloud jump.
- **Low route.** Ride the three vents in succession past the outside of the turquoise bowl. Carve the inside lips, grind the gold edges, or use the openings to return to the launch. A basalt ledge runs beyond the steam.

## Replay evidence

[Upper laps](../../../tests/physics/p8-heights.test.ts) use steering, braking and pushing from the normal start. They reject bails, resets, splashes and grinds, and require a moving upright finish within 35 cm facing forward. Both layouts pass. Shortcuts have separate grind checks.

| Stage | Highest board position in the lap | Return tick | Grindable lines including coping |
| --- | ---: | ---: | ---: |
| 09 | 6.6 m | 1,765 | 24 |
| 10 | 9.7 m | 2,263 | 19 |
| 11 | 5.6 m | 914 | 31 |
| 12 | 9.0 m | 2,772 | 21 |

[The campaign](../../../tests/physics/campaign.test.ts) starts clean, earns goals, reloads between venues and completes both contests. [The browser check](../../../tools/engine/p8-playtest.mjs) starts with a three-goal Brasília profile, earns the fourth in play, reloads, judges all three Onsen heats and verifies the medal after saving. It drives keyboard events on both viewports using a controlled display clock. Frame-rate measurements use an independent real-time run.
