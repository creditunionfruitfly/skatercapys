# S26 · Finale baseline before redesign

Measured from both exports at `a207290`. See the [P8 ride guide](../p8/heights.md) and [Brasília](../../references/brasilia.md) and [Onsen](../../references/onsen.md) briefs. Preserve IDs and achievable landings when routes move.

## Physical starts

In Free Skate use `?stage=brasilia&spawn=manual` or, after unlocking, `?stage=onsen&spawn=springs`. Each `spawn_` suffix has **X,Y,Z** in metres. Heading defaults to +X. Decimal yaw is in radians towards +Z. Timed modes use `start`.

| Stage | Pause shortcuts | Other named starts |
| --- | --- | --- |
| 11 | start (−34,0,0) · halfpipe (10,0,−13) · west (−32.5,0,1) −Z · vista (−16,5.6,−22.5) +0.55 · pools (−37,0,14) | east (32.5,0,1) −Z · podium (18,5.6,−27) −X · manual (−31,0,8) · transfer (−19,0,−24) · street (−33,0,24) |
| 12 | start (−34,0,0) · halfpipe (−10,0,−14) · springs (−27,0,12) · west (−38,0,−24) +Z · sky (0,9,19.9) | east (38,0,−24) +Z · vista (−20,7.4,25) −0.53 · drop_west (−36.25,7.4,21) −0.52 · drop_east (36.25,7.4,21) −2.62159 · transfer (−1,0,−24) · street (3,0,24) |

## Gap approaches to retest

Follow each [gap ID](../../../data/stages.json) from start → finish X at the listed Z. Ordinary gaps need a forward combo across both markers. Both signatures have [landing checks](../../../src/stages/interactions.ts).

| Points | Brasília | Onsen |
| ---: | --- | --- |
| 1,000 | `saucer-drop-in` −0.14 → 4 at 0, dome acid drop | `cloud-900` −7.73 → 7.74 at 0, launch, 900, revert into manual |
| 500 | `white-arc` −22 → 17 at 8, manual into marble | `hot-stones` −19 → 17 at 12, link the three vents |
| 800 | `reflection` −9.68 → −8.32 at −24, spine transfer | `steam-bath` 8.32 → 9.68 at −24, spine transfer |
| 400 | `plaza-shift` −25.6 → −14.4 at 24, express rail | `citrus-peel` 10.4 → 21.6 at 24, express rail |
| 600 | `twin-towers` 6.8 → 9.2 at 24, box manual | `sage-path` −19.2 → −16.8 at 24, approach boxes from west of street start |
| 700 | `rubber-stamp` −27.6 → 30.14 at 14, four pool edges | `cloud-nine` −3.5 → 10.7 at 18, basalt ledge |

Push ↑, brake ↓, manual ↑ then ↓, spin A/D. Ollie, revert and grind use S/S/W on Smart or Space/E/L on Classic. Retest both 5.6 m gallery edges, the 9 m lantern crossing, missed drops and steam rail exits in all three cameras.

## Progression and saves

- The seven Career goals in 120 seconds include scores of 110/330/660k on 11 and 120/360/720k on 12. Collect CAPYBARA, find Golden Yuzu (X,Z 36,21 or −36,−25), bank the signature and finish the task. Bank a plaza manual into `ledge_marble` on 11. Ride three different geysers in one run on 12.
- Four Amazon Career goals open Brasília. Four Brasília goals unlock [Onsen in every mode](../../../src/ui/tour.ts), including direct links. Bank the four pool rails together to reveal the clerk. The saved Career gag earns Briefcase separately. Equip and reload.
- Choose Competition on the Onsen Career card. Average the best two of three 60-second heats. Bronze/silver/gold start at 60/75/90. First medal rolls credits. Reload keeps the best medal and discards partial heats.
- Peak Chill requires one Career combo worth at least 1,000,000 banked inside the central tub. Expect a two-second pause in movement and alternate credits. Zen Points are cosmetic. Retest reduced-motion credits and Continue.
- Finished Career results merge goals, gaps and gags. Single Session saves scores only. Assisted records are separate. [Version 1 saves](../../../src/save/profile.ts) use the newest revision across IndexedDB and the local backup. Omit `flags`, `debug` and `meter` when testing persistence.

**Local evidence.** 171 tests passed across the existing tier-two, P8 heights, gold, campaign, venue circuits, venue pickups, profile, modes and competition suites. These include two control layouts and three 92-point Onsen heats. Named starts in controller tests do not prove a Career route from spawn. Individual ordinary gaps, browser reloads, device performance and owner rides still need S26 checks.
