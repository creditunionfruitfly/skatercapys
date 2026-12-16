# Sk8r Capys 0.4.0RC · local playtest

**Review candidate for main.** The owner requested one combined PR, with the merge held for local playtesting. Public 0.3.9 revision 1 at `ec16f48` is the rollback baseline. No release tag or Pages publication is part of this checkpoint. The local Options stamp shows 0.4.0RC, the tested commit and the isolated rc-review channel. The version manifest records the Git description independently.

[Open the local guide](http://127.0.0.1:4821/Review/) · [Start a regular game](http://127.0.0.1:4821/skatercapys/) · [Onsen practice station](http://127.0.0.1:4823/Review/)

## First rides

1. **[High gallery](http://127.0.0.1:4821/skatercapys/?stage=brasilia&spawn=vista)** faces along the raised walk. Hold ↑ 4.92 s and brake 2.25 s. Continue around the shell or cut left for the upper oval. From [Balcony lift](http://127.0.0.1:4821/skatercapys/?stage=brasilia&spawn=lift) restart, push 3.67 s, brake 4.32 s while rising, push 2.83 s and brake below the giant stamp. A late approach lands in the lower hall. [All four circuits and six gaps](../s26/brasilia.md).
2. **[Onsen practice](http://127.0.0.1:4823/Review/)** offers a copy of the profile earned in an automated keyboard tour. On an empty practice origin press **Use earned practice save**, then choose **Citrus crown**. The copy has four Brasília goals, Briefcase equipped and no Onsen results. The launcher declines to replace an existing game profile. The regular station has no shortcut. Play through four Brasília Career goals there to unlock the secret venue in every mode.
3. **[Cedar descent](http://127.0.0.1:4823/skatercapys/?stage=onsen&spawn=cascade)** runs from the 13.5 m terrace through the shelter. Hold ↑ for about 7.9 s and look for the lower springs. At **Steam vents**, push straight over the three rings. At **Lantern climb**, follow the arrows to COROA, then cross the 26 m crown toward FONTE. [Onsen connections, misses and all six gaps](../s26/onsen.md).
4. **[Both endings](../s26/career.md)** use separate Career runs. Medal in three judged heats or land a million-point combo inside the spring. Single Session remains score-only. Try Extras after earning a Pantanal goal for Firefly Jam. Four Pantanal goals unlock Sunbird. Twelve total unlock Moon River. Check equip, reload and separate assisted records.

Smart uses arrows to push, brake and steer, hold/release S to ollie, W to grind, tap W in air to flip, A/D to spin and ↑ then ↓ to manual. Release W at the diamond and correct against drift. Classic uses Space, L, J, K and E for ollie, grind, flip, grab and revert. Tab, R3 or a double-tap away from landscape controls cycles cameras. Pause → Try a line resets the approach. Restart resets moving platforms. Timings assume 60 Hz, normal speed and no Assist. Follow landmarks if display or input lag makes a timed turn difficult.

![Lift approach and the giant civic stamp](screens/brasilia-lift.jpg)
![Lantern route to the crown](screens/onsen-lantern.jpg)

## Release notes and earlier routes

| Stop | What to play | Capture |
| --- | --- | --- |
| 01–03 | [Decks and Firefly Jam](../s21/README.md), [school interiors](../s22/README.md) through the gym, atrium and cafeteria with dodging staff, and the retained beach spine | [Indoor relay](screens/sao-paulo-relay.jpg) |
| 04 | [Bank climbs and three wires](../s21b/README.md), planter clearance and elevated returns. The owner completed the climbs, three grinds and spine transfer. The guided court return is timing-sensitive and remains open hands-on. | [Laundry Day](screens/morro-laundry.jpg) |
| 05–06 | [Industrial and stadium lines](../s22/README.md). Return beneath the cranes or climb past the turbine gallery. Take the medal bridge and replay ramp past bouncing fans. Keep the original Mist-Wall and trophy lines. Repeated scoring remains intentional. | [Gantry](screens/itaipu-gantry.jpg) · [Medal](screens/capivarao-medal.jpg) |
| 07 | [Terminal ride guide](../s24/terminal.md), [layered Krita plan](../s24/07-airport.kra), [schematic](../s24/airport.md) and [sources](../../references/rio-airport.md). Two escalators, two baggage grinds, upper and service returns, shops, pier and runway. | [E1](screens/rio-airport-e1_up.jpg) |
| 08 | [Resort loops](../s24/lounge.md) with dealers, wheel grinds, neon bridge and decorative reels. No wagering. Gate posts and Lounge walls use separated or shared edges. | [Dealer aisle](screens/neon-lounge-patio.jpg) · [Wall comparison video](screens/lounge-compact.mp4) |
| 09 | [Gondola, station and granite](../s25/summit.md), [rock retest](../s25/rock.md), loop and corkscrew. Six counters use one continuous, striped surface. The sample tins now meet the lids cleanly. | [Yellow comparison](screens/booth-yellow.png) · [Teal comparison](screens/booth-vista.png) |
| 10 | [Canopy circuits](../s25/canopy.md), timed and captioned [monkey crossings](../../references/amazon.md), striped bypass and Piranha Pit. The two inverted rides are enabled here and at Sugarloaf. | [Grove](screens/amazon-grove.jpg) |
| 11–12 | [Brasília](../s26/brasilia.md) and the [secret hot springs](../s26/onsen.md). The lift blocks late entries until Spike can board or pass beneath. The chase view follows the rider past its moving rim. | [Verandas](screens/brasilia-tower.jpg) · [Crown](screens/onsen-crown.jpg) |

**Sugarloaf retest.** From [Basin loop](http://127.0.0.1:4821/skatercapys/?stage=sugarloaf&spawn=loop), hold ← at rest for 30 ticks, ↑245 then ↓120. For the teal stand use [Bowl descent](http://127.0.0.1:4821/skatercapys/?stage=sugarloaf&spawn=descent), ←56, ↑177, ↓120. The [yellow](screens/sugarloaf-loop.jpg) and [teal](screens/sugarloaf-descent.jpg) approaches passed all three camera probes. The mesh regression samples both borders and the stripe at 1,152 points on 24 faces. Ordinary fine-edge aliasing remains possible.

**Rendering and controls.** A resolution drop after slow frames used to clear the newly drawn picture. The renderer now resizes before drawing. The browser regression freezes the resize frame and checks the visible image. Five more sloped or moving practice starts wait for input. Clocked runs retain normal physics. The new `loops` feature flag defaults on. Disabling it turns off inverted riding without changing saved progress.

## Reproduce and verify

Use a clean checkout with the project dependencies and runtime LFS objects. The two servers bind to loopback and serve one frozen copy. The optional profile is generated outside dist and served only at the practice station. Use a new output directory. Do not overwrite a previous test station.

```sh
npm run check
npm run levels:check
npm run audio:check
LIFT_SWEEP=1 node_modules/.bin/vitest run tests/physics/lift-clearance.test.ts
VITE_CHANNEL=rc-review npm run build
node tools/engine/rc-career.mjs test-results/rc-career
node tools/engine/rc-package.mjs "../Sk8r Capys 0.4.0RC Review" test-results/rc-career/practice.json
node "../Sk8r Capys 0.4.0RC Review/Serve.mjs"
```

In a second terminal, use a fresh destination for browser evidence. Run timing separately from the software WebGL tests. The CI build additionally exercises the decoy path, PR save channel, LFS check and site assembly.

```sh
node tools/engine/rc-stations.mjs
node tools/engine/venue-access.mjs 4821
node tools/engine/s21b-low.mjs --rc
LIVE_URL=http://127.0.0.1:4821/skatercapys/ npm run test:live -- --workers=1
```

### Evidence and limits

- The candidate passed 1,087 local tests across 78 suites, TypeScript, lint, Spike checks, the level and audio checks and all 352 runtime and source provenance validations. The two rebuilt venues retain six gaps and seven goals each. The lift sweep tested every starting phase over a 720-tick cycle, including camera and body checks against the moving deck. The automated finale suite covers both layouts with and without the earned airport bonus.
- A fresh desktop Chromium tour used menus, recorded keyboard input and an accelerated animation clock. It earned access through all twelve stages, equipped Briefcase, reloaded, completed both seven-goal finales, reached both credit screens, scored 92 in each of six competition heats and reloaded at the crown. This run supplies the optional practice copy. Screenshot and performance fixtures are separate.
- The twelve parks plus test park total 94.56 MB, up 39.10 MB from the reviewed baseline. Parks stream individually. Brasília is 9.73 MB and Onsen 9.74 MB. The Three.js chunk exceeds the 700 kB warning threshold at 703.51 kB minified. PR checks and timing measurements are recorded on the pull request.
- Earlier owner reports covered specific routes in older builds. Actual RC playtesting, physical phone and controller checks, extended heat and memory testing, community difficulty feedback, Brazilian Portuguese and cultural review, and final rights and release approvals remain open. An open outer edge can lead to a normal bail or water recovery. Automated cameras sample defined routes and timings. Record the last landmark, view, device and controls for unexpected resets or obstructions.

### Hold and rollback

Leave the PR unmerged during local playtesting. Switch back locally by stopping the RC server and reopening a retained checkpoint, or rebuild `ec16f4881de118582ecad10b3606286e6b5791f8` separately. Keep each origin and saved profile intact. Before merge, closing the PR leaves Pages unchanged. If a later authorized merge requires rollback, revert that merge through a reviewed PR, rerun CI and smoke-test the restored main build and existing save. Preserve release history. A tag, distribution or deployment needs its own release decision.
