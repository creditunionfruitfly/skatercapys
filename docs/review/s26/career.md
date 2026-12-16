# S26 · Career from Main

Run `node_modules/.bin/vitest run tests/physics/finale-career.test.ts` from the checkout. The [replay](../../../tests/physics/finale-career.test.ts) opens Brasília from a fresh profile by playing the first ten stages, including Capivarão’s three heats. It then plays both finales on Smart and Classic, each at normal speed and after three customs rail scans at Rio Airport. Runs start at Main on all fours with an empty meter and the stage’s default seed. The test uses the ordinary game clock and keyboard actions. It never places the rider or grants points or goals.

## Play the routes

Start a fresh 120-second Career run for each row. Use End Run after banking. The numbers below count 60 Hz ticks from Main at normal speed and with the airport bonus. For timing in seconds divide by 60. [Exact button sequences](../../../tools/engine/finale-career.ts) and [pickup waypoints](../../../tests/physics/venue-pilot.ts) use the same routes on both layouts.

Use ↑ to push, ↓ to brake, ← and → to steer, D to spin right and ↑ then ↓ for a manual. On Smart, S handles ollies and the landing action, and W handles grinds and tricks. On Classic, use Space for an ollie, E for a revert or acid drop, L to grind, J to flip and K to grab.

| Run | Approach | Normal / airport |
| --- | --- | --- |
| Both · High, Pro, Sick | Build Special with three spinning ollies at rest, push on the fourth and link twelve airs with manuals. See the sequence below. | Same at either speed |
| 11 · Rubber Stamp | Turn right at rest for half a second. Push toward the pools, straighten out with a left turn, then grind all four rails. Ollie between rails and tap grind on descent. Roll off the last to reveal the clerk. | 780 / 700 |
| 11 · Saucer Drop-In | Push straight over the dome. On descent, tap the landing action at 372 / 356 and hold the line. | 378 / 362 |
| 11 · White Arc | Take the shorter right-hand approach on the dry side of the pools. Start a manual across the plaza, engage the marble ledge and balance until the far end. | 641 / 580 |
| 11 · CAPYBARA | Follow the dome toward the inner plaza, circle the far end of the pools, head west along the apron, then ride east along the pools. Grind the opposite gallery west toward the halfpipe. | 2,520 / 2,333 |
| 11 · Golden Yuzu | Turn right and take the dry lane at Z = 21 to the fruit at X = 36. | 713 / 652 |
| 12 · Cloud 900 | Push straight for 267 / 255 ticks. Spin right for 75, coast for 15, revert into a manual, then ollie out and land. | 410 / 398 |
| 12 · Hot Stones | Turn right for 18 ticks and push toward the first vent. Straighten with a left turn. Queue a manual before each of the first two landings. The third vent counts at 485 / 479. Stay on the line to bank. | 559 / 553 |
| 12 · CAPYBARA | Cross the cloud launch toward B. Brake on the way to Y, turn out to the dry lane at Z = 19 and head west to P. Circle the outer apron and return via the halfpipe. Cutting inside Y can catch the middle geyser at higher speed. | 2,445 / 2,337 |
| 12 · Golden Yuzu | Turn left and ride past Z = −20 toward the fruit at X = −36, Z = −25. | 262 / 251 |

**Million-point line.** During each warm-up air hold D and tap the flip button with ↑, →, ←, ↓ in order. For each linked air, spin right and enter ← →, → ←, ↑ ↑. Tap the trick button on the second direction each time, using K, J, J on Classic. Follow Yuzu 900, Swoop Flip and Frontflip with a manual and a short ollie. Let the final landing settle. This is a precise scripted challenge. The [baseline](baseline.md) lists the lower score targets required for ordinary play.

Brasília scores 1,159,536 with a best combo of 1,148,736. The run reaches the horn at 7,200 ticks. At Onsen the cloud carries the line into the central tub. The 1,148,640-point combo banks on tick 914 for 1,159,440 total. Peak Chill holds the rider still even while pushing and ends the run at 1,034. The identical Single Session inputs save the scores separately and leave Career goals and reveals untouched.

## Progression and limits

The clerk awards Briefcase. Equipping it and reloading still leaves Onsen locked with three goals. Saucer Drop-In earns the fourth and opens Career, Competition, Single Session and Free Skate. Disabling the stage gates all four again. Disabling competitions gates the judged event. Both stages finish with all seven Career goals and their secret rewards recorded.

Choose Competition on Onsen’s Career card. The [judged sequence](../../../tests/physics/gold-input.ts) uses two opening airs, then five linked airs. All three 60-second heats score 92. Gold appears after heat three. The saved medal, both scores, goals, secrets and equipped deck survive reload.

These are deterministic controller and save checks. The test reopens the production profile store against an isolated in-memory local storage backup. Browser persistence, credit screens, touch timing, device performance and hands-on difficulty need separate review.
