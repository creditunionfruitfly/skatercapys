# Sk8r Capys

**An arcade skateboarding game for the browser, set in Brazil, starring Spike, an emo skater capybara.**

Skate twelve Brazilian stages, from a Pantanal boatyard halfpipe to the domes of Brasília, chaining flips, grabs, grinds and manuals into combos inside two-minute runs. Spike starts every run on all fours like a real capybara, stands up once he's rolling, and wipes out flat on his belly with his hair over his snout.

> **[0.4.0RC local review](docs/review/rc/README.md)** · [Finale controls](docs/review/s26/career.md) · [Stage 11](docs/review/s26/brasilia.md) · [Stage 12](docs/review/s26/onsen.md). The twelve-stage revision is on main. [Loadingzone](docs/sprints/S27.md) prepares 0.4.0 for browser, desktop and mobile.
>
> **[The twelve-stage tour](docs/sprints/P7-S17.md)** builds on the [Pantanal prototype](docs/sprints/SS-S06.md) and [Tier 1](docs/sprints/P7-S11.md). Choose Career for goals, unlocks and the two competitions. Single Session gives you two minutes to set a score. Free Skate has no timer. Both open the first eleven venues immediately. Unlock the secret finale in Career to skate it in any mode.
>
> **[v0.3.9 playtest guide](docs/sprints/Integration-039.md)** · [Frozen first playable](https://creditunionfruitfly.github.io/skatercapys/m3/) · [Latest main](https://creditunionfruitfly.github.io/skatercapys/). Check the stamp in Options and use its feedback link to report a finding.
>
> **Repository:** <https://github.com/creditunionfruitfly/skatercapys>
>
> **Engine:** the capybara line's TypeScript engine on three.js `WebGLRenderer` (WebGL 2), seeded from the tuxedocafe baseline
>
> **Platforms:** desktop browsers with keyboard or gamepad, phones and tablets in landscape
>
> **Look:** low-poly, flat-shaded capybaras in photo-textured environments with an early-2000s feel
>
> **Soundtrack:** 12 owner-supplied songs, `01.mp3` to `12.mp3`, named in `tracks.json`
>
> **Planning:** phases by feature, one-week sprints, a playtest build every day

Sk8r Capys is the second game in the capybara line, after Capy Casino. It is an homage to *Tony Hawk's Pro Skater 3* (Neversoft and Activision, 2001): it borrows the genre's conventions, never its names, levels, art or music (see [Legal](#legal)).

## Contents

- [The game](#the-game)
- [Spike](#spike)
- [Controls](#controls)
- [Skate physics spec](#skate-physics-spec)
- [Tricks, combos and scoring](#tricks-combos-and-scoring)
- [Animation inventory](#animation-inventory)
- [Stages](#stages)
- [Environment art and references](#environment-art-and-references)
- [Sound inventory](#sound-inventory)
- [HUD and menus](#hud-and-menus)
- [Platforms and budgets](#platforms-and-budgets)
- [Technical decisions](#technical-decisions)
- [Architecture](#architecture)
- [Repository layout](#repository-layout)
- [Getting started](#getting-started)
- [Playtest builds and CI/CD](#playtest-builds-and-cicd)
- [Phases and sprints](#phases-and-sprints)
- [Working with agents](#working-with-agents)
- [References](#references)
- [Legal](#legal)

## The game

**Modes.**

| Mode | What it is | When it lands |
| --- | --- | --- |
| Free Skate | No timer, no goals; learn a stage | Sprint 1 (test park), Sprint 6 (Stage 1) |
| Single Session | One two-minute run for a high score | Sprint 6 |
| Career | Twelve stages of goals, letters and unlocks; two competitions | Sprint 7 onward |
| Two-player split screen | Trick Attack and HORSE on one screen | Backlog, after release candidate |

Online play, a create-a-skater and a park editor are out of scope for this plan.

**A run.** Two minutes on the clock. Skate lines, chain tricks into combos, bank points by landing clean, and chase the stage's goals. When the clock runs out you finish your current combo, then see the results. Competitions replace the run with three judged one-minute heats; *Tony Hawk's Pro Skater 3* also scored its competition stages on one-minute runs ([GameSpot](https://www.gamespot.com/reviews/tony-hawks-pro-skater-3-review/1900-2853588/)).

**Career goals.** Complete four of a stage’s seven goals across as many runs as you like to unlock the next stage. At Capivarão and the final venue you can enter the competition on arrival. Any medal clears the event. The goals run remains available separately. The judges average your two best heats, rewarding points and variety and deducting for repeats and bails. [Judging values](data/judging.json) and [medal thresholds](data/stages.json) are configurable.

Records for assisted runs and standard runs are separate. Progress saves locally in the current browser and channel. Keep playing on the same channel to retain it. Use Options to change languages and Extras to equip earned decks or review discoveries.

| Goal | Example |
| --- | --- |
| High score, pro score, sick score | Three point thresholds per stage, in `data/stages.json` |
| Letters | C-A-P-Y in Stages 1–6; C-A-P-Y-B-A-R-A in Stages 7–12 |
| The Golden Yuzu | One hidden collectible per stage |
| The signature gap | Each stage's named hard gap, such as the Marshmallow Hop |
| The stage task | Each stage's own job, such as knocking over five beach umbrellas |

Each stage also hides one gag, an easter egg that awards a bonus or an unlockable deck but never counts as a goal.

**Game flow.**

```mermaid
flowchart LR
  MM["Main menu"] --> MODES["Career, Single Session, Free Skate"]
  MM --> SETUP["Options, controls, sound, tutorial, extras"]
  MODES --> PICK["Pick a stage"]
  PICK --> RUN["Skate the run<br/>2 min, or 3 heats of 1 min"]
  RUN --> END["End of run<br/>goals, medals, unlocks"]
  END -->|"retry or next"| PICK
  RUN -->|"pause"| PAUSE["Pause<br/>continue, retry, end run, sound, quit"]
  PAUSE --> RUN
```

**Pillars.**

- **Flow first:** tight, readable arcade physics, where every line can chain into a combo.
- **Spike is a capybara:** four legs when slow, two when rolling, belly-down when he bails.
- **Real places, photo textures:** named Brazilian locations, built from real references with photographic textures.
- **Homage, not copy:** the genre's grammar in an original world.
- **Browser-native:** a stage loads in seconds and holds 60 fps on a laptop.

## Spike

The concept sheet in `art/concepts/spike-concept.jpg` is canon: the capybara line's low-poly, faceted look, jet-black emo hair swooped sideways over one eye, a sleeveless dark zip hoodie over a striped tee, black baggy cargo shorts with a silver wallet chain, and black-and-white skate shoes on a board with red wheels. The sheet shows him pushing on all fours, standing to ride, in a head close-up, a shoe close-up, and mid-wipeout beside his board.

**Palette** (median-cut samples from the concept sheet; starting values for `art/palette.json`)

| Use | Hex |
| --- | --- |
| Fur, lit facet | `#C99A6A` |
| Fur, mid facet | `#966747` |
| Fur, shadow facet | `#6C4E3C` |
| Muzzle | `#4F3D35` |
| Hair | `#2B211D` |
| Hair highlight | `#52433D` |
| Hoodie | `#4D463F` |
| Tee stripes | `#705745` and `#2C211A` |
| Shorts | `#2F2E2B` |
| Wallet chain | `#ABA8A5` |
| Shoes | `#2D2723` with `#E7D8C0` |
| Wheels | `#BE564C` |
| Deck wood | `#B48F6B` |
| Grip tape | `#2F2E2B` |

**Model.** One rig that bends both ways: a capybara's barrel body and short legs on all fours, and an upright skater's stance on two. Four toes on the front feet and three on the back, as in the rest of the line. About 2,500 triangles for the body, 1,000 for the clothes and shoes, 400 for the hair and 600 for the board, with a 2,000-triangle second LOD for replays and menus. The shorts sit around the hips and haunches so they deform cleanly in both stances. A hoodie-off variant ships as a material toggle.

**Stances.** Velocity drives a state machine; `maxPush` is the top speed you can reach by pushing.

| State | Enters when | What Spike does |
| --- | --- | --- |
| Quadruped | A run starts, after every bail, or after standing still for two seconds | All fours, front paws by the nose bolts, hind feet in skate shoes pushing off. The idle is pure capybara: long blinks, ear flicks, chewing |
| Pop-up | Speed passes 35% of `maxPush` after at least two pushes | A 0.4-second blend up onto the hind legs into a knees-bent stance, arms out for balance |
| Biped | After the pop-up | Fully anthropomorphized for every trick, grind, manual and grab |
| Bail | A failed landing or a hard collision | Drops straight to all fours into a belly-flop slide beside the tumbling board, hair draped over his snout, then a wet-capybara shake-off and a remount on all fours |

Pressing ollie while still on all fours fires the pop-up and the ollie together, so the player is never blocked.

**The hair swoop.** `Hair_EmoSwoop_SM` is a separate mesh with three strand clusters (the long bang, a side lock and the back), each skinned to a four-joint chain on the `Head` bone.

- **Simulation:** each chain is a Verlet spring chain stepped with the physics at 60 Hz, with stiffness, damping and gravity in `data/skater.json`. World velocity acts as wind, so carves, speed and spins drag the bangs across his face. Collision spheres on the skull and snout keep strands out of the head.
- **Shader:** a vertex-shader flutter adds high-frequency drift at the strand tips, weighted by a vertex-color channel and scaled by speed. Reduced motion turns the flutter off.
- **Heavy landings** flop the bangs over both eyes. A moment later Spike plays the signature head flick, which drives the chains' target pose and swoops the hair back into place. He also flicks it at idle every 6 to 10 seconds and after every special.

**The wallet chain.** `Chain_Sim` is a ten-link Verlet rope pinned at both ends, a belt loop and the right back pocket, so it hangs in a U. It swings out in spins and hard carves, collides with a thigh capsule, and jingles in proportion to its speed.

**Stats.** Spike carries the genre's ten stats from 1 to 10 in `data/skater.json`: air, hang time, ollie, speed, spin, landing, switch, rail balance, lip balance and manual balance. The prototype uses fixed values; stat points hidden in stages are a backlog item.

## Controls

**Smart layout** (the default). Two hands: the arrow keys move and balance, and W, A, S and D do tricks. W is the only trick button; the game reads what Spike is doing and picks the trick.

| Key | On the ground | In the air | On a rail, coping or in a manual |
| --- | --- | --- | --- |
| ↑ | Push and lean forward | Tap again to catch a rail or coping, or use as a trick direction | Balance toward the nose |
| ↓ | Brake | Trick direction | Balance toward the tail |
| ← → | Steer | Trick direction | Balance left or right |
| W | Smart grind or lip, if a rail or coping is in reach | Smart trick: flip, grab, grind or wallride, by context | Trick out of the grind; W plus an arrow switches grinds |
| S | Ollie: hold to crouch and charge, release to pop | Revert on a vert landing; spine transfer at a coping | Ollie out |
| A | Tap: switch stance | Hold: spin left | Spin left on the way out |
| D | Tap: nollie stance | Hold: spin right | Spin right on the way out |
| Esc or Enter | Pause | Pause | Pause |
| Tab | Cycle the chase camera | Cycle the chase camera | Cycle the chase camera |

**How W picks a trick**, in priority order:

1. **Near a rail, ledge or coping** Spike grinds or plants according to the approach and arrow.
2. **Airborne beside a near-vertical wall with W held:** wallride. S off a wallride is a wallie.
3. **W tapped and released within 0.25 s:** a flip trick. Neutral is a kickflip, ← a heelflip, → a varial kickflip, ↑ an impossible and ↓ a pop shove-it. A double tap doubles the flip; a triple tap triples it.
4. **W held past 0.25 s:** a grab. ← is a melon, → an indy, ↑ a nosegrab and ↓ a tailgrab; points build while it's held.
5. **Manuals:** ↑ then ↓ (manual), or ↓ then ↑ (nose manual), within 0.3 s before landing or on flat ground.
6. **Specials:** with a full special meter, two arrows and then W.

**Catching a line.** Aim along a rail or ledge and ollie. In the air, tap W or tap ↑ as you approach. If you held ↑ for speed, let go and press it again. Holding it through takeoff lets you jump over the line. The game remembers a tap for 0.30 s in the air and allows up to 1.3 m of sideways error. The usual 0.15 s buffer and 1 m reach apply on the ground. The caiman still requires the grind button.

**At the halfpipe lip.** Tap ↑ in vert air near the coping to grind along it. Steer left or right to choose a side. For a head-on plant, tap W on the way up or use ↑ + W for a nose stall. Tap W alone on the way down to grind. You can still link ↑ then ↓ or ↓ then ↑ into a manual on landing.

**Air tricks.** The [original pitch](docs/reference/pitch/) also used ↑ and ↓ to tilt Spike. In play, use the arrows to direct tricks or catch a line. Body flips are specials with a full meter. Press ↑ twice then W for a frontflip, or ↓ twice then W for a backflip.

**Classic layout** (Settings → Controls). Space ollies, J flips, K grabs and L grinds. W also grinds while L has its default binding and W is free. The arrows give direction, A and D spin, Q nollies and E reverts.

**Gamepads** use the standard mapping. Smart layout: the left stick or d-pad acts as the arrows, A as S (ollie), X as W (smart trick), the bumpers as A and D, and Start pauses. Classic layout: A ollies, X flips, B grabs, Y grinds, the bumpers spin, the left trigger nollies and the right trigger reverts.

**Options:** full rebinding, the tap-versus-hold threshold, and an assist mode with wider landing tolerance, slower balance drift and an 80% game speed.

## Skate physics spec

**The model.** A custom kinematic arcade controller, not a rigid-body simulation. Spike and his board move as one body: a capsule (0.3 m radius and 1.1 m tall on two legs; lower and longer on all fours) plus four probes at the truck positions that find the ground and tilt the board to it.

**Collision.** Each stage ships a simplified collision mesh of 30,000 triangles or fewer, indexed with three-mesh-bvh for raycasts and shapecasts (its README demonstrates 500 rays against an 80,000-polygon model at 60 fps). Rails, ledges and coping are never inferred from the mesh: the Environment Artist draws them as curves in Blender (`rail_*`, `ledge_*`, `coping_*`), and they're exported as splines.

**States:** grounded, air, vert air, grind, lip, manual, wallride and bail. Each 60 Hz step reads input, changes state, integrates, sweeps the capsule against the world, resolves contacts, and hands animation its parameters.

- **Pushing.** Holding ↑ adds 1.2 m/s on all fours or 1.5 m/s standing every 0.45 s up to `maxPush`. Slopes and halfpipe pumping can carry Spike faster.
- **Slopes and carving.** Gravity acts along the surface. Rolling friction and the brake slow Spike down. Turn rate falls with speed.
- **Ollie.** Hold S to crouch for up to 0.4 s (+25% launch speed), then release to pop.
- **Halfpipe.** Build speed across the flat. On the Pantanal halfpipe practice line, a straight push clears the lip by about 4 m. For more air, charge an ollie and release in the last 0.32 s before the curve or while climbing it. A full charge clears the same lip by about 7 m. Steer left or right in the air to shift the landing along the coping. Use the spin controls to turn the board. The pump applies once per wall and the extra speed comes off on the way down.
- **Landing.** Spike lands if the board's up vector is within 35° of the surface normal and his heading is within 30° of his travel, forward or fakie. Anything else is a bail.
- **Vert.** Leaving a surface steeper than 70° with upward velocity enters vert air: velocity is projected onto the ramp's plane, so Spike comes back down the same ramp, the genre's signature behavior, while spins and tricks still work.
- **Reverts, spine transfers and acid drops.** S within 0.15 s of a vert landing reverts into the next line. S at a coping with a second, opposite-facing coping within 2 m behind is a spine transfer. S while airborne within 1.5 m above a downward transition drops into it.
- **Grinds.** At 2 m/s or faster, tap W or press ↑ in the air to catch a nearby line ahead. Speed decays along the rail and slopes still pull. Use the arrows to keep the balance needle centered. Spike bails if it reaches the edge and rolls off the end with his exit velocity otherwise.
- **Lips and manuals** use the same balance needle: vertical for lips, nose and tail for manuals.
- **Wallrides.** Airborne beside a wall between 75° and 105°, at 4 m/s or faster, with W held: gravity drops to 35% for up to 1.2 s.
- **Bails.** A failed landing, an impact at 6 m/s or faster, a lost balance needle, or a stage hazard such as deep water. Spike slides belly-down with friction while the board tumbles as a simple spinning body with bounce. Once the slide stops, he shakes off and remounts. Out of bounds, he respawns at the nearest safe point.
- **Determinism.** Fixed 60 Hz, with two collision substeps above 10 m/s, and a seeded RNG for anything random. Golden replays, recorded inputs played back in tests, must reproduce positions exactly.

**Tuning seeds** (`data/physics.json`)

| Value | Start | Notes |
| --- | --- | --- |
| Gravity | 18 m/s² | Arcade weight; snappier than Earth's 9.81 |
| `maxPush` | 8 m/s | Top speed from pushing |
| `maxSpeed` | 14 m/s | Top speed downhill |
| Pop-up | 35% of `maxPush`, after two pushes | Quadruped to biped |
| Ollie | 6 m/s up, +25% when charged | About 1 m of pop, 1.6 m charged |
| Turn rate | 180°/s slow, 110°/s at top speed | Carving |
| Air spin | 720°/s | Scaled by the spin stat |
| Landing tolerance | 35° of tilt, 30° of heading | +2° per landing-stat point above 5 |
| Rail snap radius | 1 m | Airborne side reach extends to 1.3 m |
| Grind input window | 0.15 s ground / 0.30 s air | 9 or 18 simulation ticks |
| Balance drift growth | 15% a second | Slowed by the balance stats |
| Wallride | 75°–105° walls, 4 m/s, 1.2 s, gravity × 0.35 | |
| Bail impact | 6 m/s | Into a wall or a ledge face |

**Physics tests** (`tests/physics/`): ollie height within 5% of target; the vert apex off a 3 m quarter-pipe at 10 m/s; a rail snap at 0.9 m that succeeds and one at 1.1 m that doesn't; both edges of the landing tolerance; replay determinism; and no tunneling through a 5 cm rail at 14 m/s.

**Camera.** During play, press Tab, click the right stick (R3) when unbound or double-tap an open part of the playfield with one finger to cycle Default → Medium → Close-up → Default. The three views sit 4 m, 2.8 m and 1.85 m behind Spike at heights of 1.8 m, 1.27 m and 0.83 m respectively. Close-up brings the camera down toward his eye level. Restart and Free Camera preserve the selection. Returning to the title resets it to Default.

The chase camera has a 75° field of view and looks ahead along Spike’s velocity. It tilts up on vert, slides to the side on grinds and slowly orbits after a bail. Raycasts keep walls out of the way.

## Tricks, combos and scoring

**The trick table** lives in `data/tricks.json`: for each trick, its id, family, Smart and Classic inputs, base points, Spike's clip and the board's clip.

| Family | Tricks and inputs (with W unless noted) | Base points |
| --- | --- | --- |
| Flips (tap) | Kickflip (neutral), Heelflip (←), Varial Kickflip (→), Impossible (↑), Pop Shove-It (↓); double and triple versions | 100 to 250; doubles × 2, triples × 3 |
| Grabs (hold) | Melon (←), Indy (→), Nosegrab (↑), Tailgrab (↓) | 150, plus 100 a second held |
| Grinds | 50-50, 5-0, Nosegrind, Crooked, Feeble, Smith, Boardslide, Lipslide | 100 to 200, plus 50 a second |
| Lips | Rock to Fakie (neutral), Axle Stall (↓), Nose Stall (↑), Disaster (←), Blunt Stall (→) | 150, plus 75 a second |
| Manuals | Manual (↑ then ↓), Nose Manual (↓ then ↑) | 50, plus 50 a second |
| Wall | Wallride (hold), Wallie (S off a wallride) | 200 and 250 |
| Transitions | Revert, Spine Transfer, Acid Drop | 100, 300 and 200 |
| Specials (full meter; two arrows, then W) | Yuzu 900 (←,→), Swoop Flip (→,←), Hot Spring Darkslide (↑,↓ on a rail), Lily Pad Hop (↓,↑ in a manual), Frontflip (↑,↑), Backflip (↓,↓) | 1,500 to 3,000 |

**Picking a grind.** Within 30° of parallel to the rail, the 50-50 family: neutral is a 50-50, ↓ a 5-0, ↑ a nosegrind, and the diagonals a crooked, feeble or smith. Beyond 60°, a slide: boardslide or lipslide, by which way Spike faces. In between, the nearest of the two.

**The Swoop Flip** is Spike's own: a kickflip in which the hair swoop whips all the way around his head and settles exactly as he lands.

**Combo math**

- Each trick scores its base points, plus 100 for every 180° of spin attached to it.
- Repeating a trick in the same combo degrades it: 100%, 75%, 50%, 25%, then 10%.
- The combo total is the sum of its tricks' scores times the number of tricks linked.
- A named gap adds its points and counts as a trick.
- A clean landing banks the combo. A bail loses it and empties the special meter.
- Manuals, reverts and grinds keep a combo alive between airs.

**The special meter** fills with banked points (1% per 100), drains at 3% a second while Spike isn't tricking, and glows gold when full. A full meter unlocks specials and adds 10% to top speed until the next bail.

**Gaps.** A gap is a pair of trigger volumes in the stage file (`gap_<id>_start` and `gap_<id>_end`) with a name and points (50 to 2,500) in `data/stages.json`. Crossing both in order during a combo pops the gap's name at the bottom of the screen. The pause menu lists every gap found in the stage.

**Competitions.** Three one-minute heats. Judges score each heat on points, variety (repeats count against you) and bails, and the final score averages the best two heats. Each competition has gold, silver and bronze thresholds.

## Animation inventory

Spike's clips are named `spike.<group>.<name>`; the board's are `board.<group>.<name>`. Keyframed in Blender at 30 fps. Locomotion is authored in place with `extras.authoredSpeed`; flips and grabs pair a Spike clip with a board clip of the same length.

| Group | Clips | Count |
| --- | --- | --- |
| Quadruped | idle, push (loop), coast, turn left, turn right, brake, pop-up, sit-down (biped back to all fours), pop-up ollie | 9 |
| Riding | stance idle, push, carve left, carve right, crouch (charging), brake, switch, nollie stance, fakie | 9 |
| Air and landing | ollie, nollie, air idle, spin left and right (additive), land clean, land heavy (flops the hair), land sketchy (arm windmill), revert, wallie, spine transfer, acid drop | 12 |
| Flips | kickflip, heelflip, varial kickflip, impossible, pop shove-it, double kickflip, double heelflip, triple kickflip | 8 |
| Grabs | melon, indy, nosegrab, tailgrab: an enter, hold loop and exit each | 12 |
| Grinds | 50-50, 5-0, nosegrind, crooked, feeble, smith, boardslide, lipslide: an enter and loop each, plus lean-left and lean-right additives shared by all | 18 |
| Lips | rock to fakie, axle stall, nose stall, disaster, blunt stall: an enter and hold each | 10 |
| Manuals and walls | manual, nose manual (loops with balance leans), wallride left, wallride right | 4 |
| Specials | Yuzu 900, Swoop Flip, Hot Spring Darkslide, Lily Pad Hop, frontflip, backflip | 6 |
| Bails | forward faceplant, backward slam, side fall, rail straddle, water splash, piranha nibble: each ends in the belly-flop slide loop | 7 |
| Recovery and character | shake-off (a wet-capybara shake with hair over the snout), remount on all fours, head flick (the hair swoop), idle hair swoop, celebrate, taunt, blink and ear flick (additive) | 8 |
| Board | flip rotations matching every flip and special, grab holds, grind and lip locks, the bail tumble (procedural) | about 40 |

That is about 103 Spike clips plus about 40 board clips. **Non-player characters** add about 35 more: the yacare caiman (bask, swim, ferry), the hall-monitor toucan in its golf cart (patrol, bonk), the lunch-lady capybara, the bossa busker, the customs capybaras, the casino pit boss, the sleepy clerk, soaking and meditating capybaras, birds (land, hop, fly off) and crowd capybaras baked as vertex animation textures (idle, cheer, groan).

## Stages

Twelve stages remix the genre's classic locations into Brazil. They come from the pitch's stage list (`docs/reference/pitch/stages.md`), with the changes noted under each stage; where the two disagree, this README wins. Stages 6 and 12 host competitions. Each venue keeps its score goals, letters, Golden Yuzu, signature gap and task outside competition heats. Its hidden gag is an extra discovery.

### Tier 1: collect C-A-P-Y (Stages 1–6)

**1. Pantanal Halfpipe.** A sun-bleached wetland boatyard and bamboo warehouse in Mato Grosso do Sul: a big wooden halfpipe over shallow water, rusted airboat quarter-pipes, stacked crates of yuzu.

- **Real place:** the Pantanal lies mostly in Mato Grosso do Sul, and capybaras and yacare caimans are among its common species ([Wikipedia](https://en.wikipedia.org/wiki/Pantanal)). Spike is skating his home turf.
- **Signature gap:** *The Marshmallow Hop*, over a sunbathing caiman blocking the main roll-in.
- **Gag:** *The Friend-Shaped Taxi.* Grind the caiman's back and it doesn't bail you: it ferries Spike across the water while a bird hops onto his head, for +500 *Unbothered*.
- **Change:** the pitch's alligator is a yacare caiman (*jacaré*), the reptile that actually lives there.
- **The prototype stage**, built in Sprints 5 and 6.

**2. São Paulo High School.** A brutalist secondary school on summer break: tiled courtyards, steep stair sets, rooftop soccer cages, granite lunch tables, yellow-curbed bus loops and a gym-roof transfer.

- **Hazard:** the hall-monitor toucan, patrolling the courtyard in a tiny golf cart and trying to bonk your board.
- **Gag:** *Mystery Meat Canteen.* Wallride through the cafeteria's frosted serving window to find a lunch-lady capybara ladling glowing green algae onto trays; it unlocks the *Cafeteria Tray* deck.
- **Change:** the pitch's "toucan or pelican" is a toco toucan.

**3. Copacabana Boardwalk.** Kiosks, concrete planters, endless wavy mosaic ledges and a DIY bowl in the sand beside the surf.

- **Real place:** the promenade's waves are Portuguese pavement in black basalt and white limestone. The wave design came from Lisbon's Rossio Square and was laid in 1919; Roberto Burle Marx redesigned the four-kilometer promenade in 1970 ([NEH](https://www.neh.gov/article/making-promenade-modern-0), [MAM Rio](https://mam.rio/?p=30717)). Build the mosaic as an original tiling texture, not a photo.
- **Stage task:** *Umbrella Sweep.* Knock over five unattended beach umbrellas to open a secret lifeguard-tower spine.
- **Gag:** *The Bossa Busker.* Knock over the busker's boombox and the soundtrack gives way to a smooth bossa nova version of the game's theme while tourists clap politely at every kickflip. The theme and its bossa version are original compositions.
- **Change:** the pitch's *Caipirinha Spill* becomes the *Umbrella Sweep*, keeping alcohol out of the game.

**4. Telhados do Morro** (the pitch's *Favela Rooftops*). A colorful hillside neighborhood over Rio, where corrugated roofs, rooftop terraces, laundry lines and blue water tanks make one long downhill flow: rooftop transfers, telephone-wire mega-grinds and brick-alley stair gaps.

- **Hazard:** *Kite-String Chaos.* Grind sagging wires while dodging low-flying kites.
- **Gag:** *Rooftop Hot Tub Party.* Acid-drop into one blue water tank to find four capybaras soaking in yuzu-slice hats; splash in for a disco light show and +1,000 *Vibe Check*.
- **Care:** show a lived-in community, not a backdrop. No crime, weapons, police raids or poverty played for laughs; signage in correct Brazilian Portuguese; Brazilian playtesters review the stage. The owner chose *Telhados do Morro* for both languages.

**5. Itaipu Spillway** (the pitch's *Iguaçu Hydro-Dam*). A colossal concrete spillway: steep speed runs, catwalk rail transfers, a quarter-pipe built into the overflow wall, misty drainage bowls.

- **Real place:** Itaipu Dam stands on the Paraná River at the Brazil–Paraguay border near Foz do Iguaçu ([Wikipedia](https://en.wikipedia.org/wiki/Itaipu_Dam)). Its spillway's maximum discharge is about 40 times the average flow of the Iguaçu Falls ([Itaipu](https://turismoitaipu.com.br/en/the-itaipu-plant/)).
- **Signature gap:** *Mist-Wall Vert.* Launch through the spray at the spillway's foot onto a hidden floating platform.
- **Gag:** *Piracema.* Behind the main turbine pipe, a row of capybaras stand motionless under a waterfall jet while fish leap upstream past them; they ignore Spike even if he crashes into them. The *piracema* is Brazil's real upstream spawning run, October to March in the Paraguay basin ([Wikipedia](https://en.wikipedia.org/wiki/Piracema)).
- **Changes:** the falls are on the Iguaçu River and the great dam is Itaipu, so the stage is named for the dam and borrows the falls' mist and rainbows as a fantasy touch. *Salmon-Run Confusion* became *Piracema*, since there are no salmon runs in Brazil.

**6. Capivarão Bowl** (competition; the pitch's *Maracanã Bowl*). A legendary stadium's pitch turned into a street-and-vert championship arena: stadium-seat staircases, a giant golden trophy halfpipe and jumbotron spine transfers.

- **Real place:** Rio's Maracanã, opened in 1950 to host the World Cup ([Wikipedia](https://en.wikipedia.org/wiki/Maracan%C3%A3_Stadium)).
- **Signature gap:** *Goalie Lip-Stall.* Hold a five-second lip trick on the goal's crossbar.
- **Gag:** smash the control box behind the bleachers and the jumbotron replays your worst bail of the run in slow motion while the crowd applauds politely.
- **Changes:** a fictional name, *Capivarão* ("big capybara", in the style of stadium nicknames like the Mineirão), keeps the real stadium's name and marks out of the game. The pitch's 7–1 scoreboard gag is cut: that match was played at the Mineirão in Belo Horizonte ([Wikipedia](https://en.wikipedia.org/wiki/Brazil_v_Germany_(2014_FIFA_World_Cup))), and it's a sore memory for the Brazilian players this game celebrates.

### Tier 2: collect C-A-P-Y-B-A-R-A (Stages 7–12)

**7. Rio International Airport.** A terminal like Rio's Galeão: moving walkways, spiral luggage carousels, glass skybridges and a tarmac of parked retro jets; escalator gaps, carousel rail loops and boarding-ramp launches onto the wings.

- **Signature gap:** *Customs Check.* Grind the X-ray conveyor belt without getting flagged for carrying yuzus.
- **Gag:** *Emotional Support Carry-On.* Grind the X-ray belt three times: the screen shows Spike is 95% watermelon and 5% tiny skateboard, and the customs capybaras stamp his board APPROVED for +1 speed for the rest of the career.
- **Changes:** the jets wear a fictional retro airline livery rather than VARIG's, and the pitch's TSA agents (an American agency) become customs capybaras.

**8. Capy Neon Lounge**, a crossover with Capy Casino. The line's resort casino: a neon atrium and a rooftop hot-spring deck, velvet-rope rails, felt-table manual pads and roulette-wheel funboxes.

- **Signature gap:** *High-Roller Jackpot.* Grind the rim of the giant golden slot machine's jackpot for a shower of gold tokens.
- **Gag:** *Unfazed Pit Boss.* Hold a ten-second manual across the central felt table and Capy Casino's night pit boss, Mr. Marlowe, slides a stack of golden yuzus onto your board without blinking.
- **Note:** casino decor only. Nothing in the stage takes a wager.

**9. Sugarloaf Summit** (the pitch's *Sugarloaf Cable Car*). Granite peaks above Guanabara Bay strung with gondola cables: vert bowls carved into the summit, observation-deck glass rails and cable grinds between peaks.

- **Real place:** the cable car opened in 1912 and climbs in two stages, to Morro da Urca at 220 m and on to Sugarloaf's 396 m summit ([Wikipedia](https://en.wikipedia.org/wiki/Sugarloaf_Cable_Car)).
- **Signature gap:** *Gondola Roof Transfer.* Time a jump off the cliffside kicker onto the roof of a passing gondola.
- **Gag:** the coin-operated binoculars zoom in on a distant peak where a giant low-poly capybara statue, still under construction beside a crane, stands in a stiff default T-pose.
- **Changes:** the gag no longer parodies Christ the Redeemer. The Archdiocese of Rio holds the statue's rights ([Santuário Cristo Redentor](https://en.santuariocristoredentor.com.br/produtos-licenciados)) and has objected to unlicensed uses, including Columbia Pictures' *2012* ([FindLaw](https://archive.findlaw.com/?p=36186)), so Corcovado's summit stays in cloud on the skyline. The cable car's operator is a [registered brand](https://www.bondinho.com.br/institucional), so the gondolas get original styling and no operator name.

**10. Amazon Canopy Labs.** A secret treetop research station: suspension bridges, lily-pad bounce pads, hollow logs, spiral treehouse vert ramps, vine-swing transfers and glowing caverns.

- **Signature gap:** *Piranha Pit.* Clear an 18 m (60-foot) gap over a piranha river; a bail plays a cartoon nibble.
- **Gag:** *The Megafauna Cousin.* Smash a false cavern wall to find a woolly, low-poly *Josephoartigasia* frozen in glowing amber, holding a stone-wheeled skateboard.
- **Change:** *Josephoartigasia* was a giant relative of the pacarana, not a capybara ancestor, with size estimates from about 480 kg to over a ton ([Wikipedia](https://en.wikipedia.org/wiki/Josephoartigasia), [IFLScience](https://www.iflscience.com/the-biggest-rodent-ever-may-have-weighed-nearly-500-kilograms-and-had-an-impressively-powerful-bite-83176)). Call it the giant cousin, or swap in *Neochoerus*, an extinct capybara relative whose *N. pinckneyi* was about 40% bigger than today's capybara ([Wikipedia](https://en.wikipedia.org/wiki/Neochoerus_pinckneyi)).

**11. Brasília Concrete Utopia.** Oscar Niemeyer's capital: white-concrete plazas, saucer-shaped buildings, endless marble ledges, long reflecting-pool rails and technical manual-to-grind lines.

- **Real place:** the National Congress pairs the Senate's dome with the Chamber of Deputies' upturned bowl, beside twin towers and reflecting pools ([Chamber of Deputies](https://www2.camara.leg.br/english/visiting-the-chamber)). The upturned bowl is a skate bowl in all but name.
- **Signature gap:** *Saucer Drop-In.* Acid-drop from the top of the Senate's dome into the Chamber's bowl.
- **Gag:** *Bureaucratic Stamp Rally.* Grind all four reflecting-pool rails in one combo: a sleepy clerk capybara in a tie pops out of a podium and stamps FORM 42-B: RADICAL across the screen, unlocking the *Briefcase* deck.

**12. The Golden Yuzu Onsen** (final competition; secret). A steam-shrouded volcanic hot spring floating above the clouds, ringed with giant carved stone capybaras and floating citrus: lava-stone mega-ramps, steam-geyser vert boosts and a circular hot-spring bowl.

- **Signature gap:** *Cloud 900.* Launch out of the central yuzu tub, clear the giant stone capybara sage's head, and land in a revert to manual.
- **Gag:** *Peak Chill.* Land a 1,000,000-point combo in the central tub: Spike drops his board and floats above the water in a lotus pose with a yuzu balanced on his snout, racking up *Zen Points* while the credits roll.
- **Changes:** the pitch's stone Buddha becomes a capybara sage, and *Nirvana 900* becomes *Cloud 900*, keeping religious figures out of the jokes.

**The test park** (`?stage=testpark`) is a grey-box park with every feature at known sizes: quarter-pipes from 1 to 4 m, a halfpipe, rails at five heights, a ledge, a wall, a spine and measured gaps, lit flat. It's the physics lab from Sprint 0 and stays in every build.

## Environment art and references

**The look.** Stages aim for the early-2000s skate-game look at modern resolution: simple, readable geometry wearing photographic textures, with baked lighting and distance fog. Characters stay low-poly and flat-shaded, so Spike pops against the photo textures the way he does on his concept sheet.

**Photoreal textures come from these sources only.**

| Source | Use | License key |
| --- | --- | --- |
| [Poly Haven](https://polyhaven.com/license) | Photoscanned materials (asphalt, concrete, wood, metal, stone) and HDRI skies; every asset is CC0, commercial use included | `CC0-1.0` |
| [ambientCG](https://www.patreon.com/ambientcg) | More public-domain materials | `CC0-1.0` |
| The owner's own photos | Signature surfaces, shot on location or supplied by the owner | `original` |
| Original `image_gen` textures | Environment Artist agents may generate tileable, photographic surfaces informed by locality references in the stage dossier | `original` |
| [Wikimedia Commons](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia) | Only files marked CC0, public domain or CC BY, credited in `CREDITS.md`. Each file carries its own license; CC BY-SA files are reference only | `CC0-1.0` or `CC-BY-4.0` |

Never ship Google Maps, Google Earth or Street View imagery, stock photos without a license, or textures taken from other games.

For a generated texture, describe the local materials, color and weathering in the prompt. Record the dossier link, tool (`image_gen`), prompt, date and `author_role: environment` in the texture's `.prov.yaml`. Use `license: original` for the newly generated surface. Keep licenses and credits for third-party sources. Google imagery is for visual research only and must stay out of generation inputs.

**Texture workflow.** De-light the photo (remove baked shadows and highlights), make it tile, scale it to 1024² (2048² for hero surfaces on desktop), match it to the stage's color grade and compress it to KTX2. Lighting is then baked in Blender (Cycles) into lightmaps on the second UV set: photo diffuse plus baked light is the look. Normal maps are optional, on desktop, for close-up surfaces.

**Signage and text.** Every sign, ad, label and piece of graffiti is original and written in correct Brazilian Portuguese. No real brands, logos, airline liveries, team crests, political symbols or religious figures; logos in reference photos get painted out.

**References for named places.** Before any blockout, the Environment Artist writes a dossier, `docs/references/<stage>.md`, from the template in `docs/references/_template.md`:

1. Wikipedia and Wikimedia Commons pages: history, dimensions, materials and photos to study.
2. Public Google Maps, Google Earth and Street View links: layout, scale, materials and sightlines.
3. Notes on what to keep (silhouette, materials, scale cues), what to change (the layout, for skating) and what to leave out (brands, religious icons, real people).

**Look, never copy.** Google's guidelines forbid "creating data from Street View images, such as digitizing or tracing information from the imagery" and using Google Earth output "to reconstruct 3D models or create similar content" ([Google](https://about.google/brand-resource-center/products-and-services/geo-guidelines/)), and Google Earth's terms forbid copying its content ([terms](https://www.google.com/help/terms_maps-earth/)). So: no screenshots in the repository, no traced layouts, no photogrammetry from Google imagery. Links live in the dossier; the images don't.

**From blockout to final.** Block the stage out in Blender with the test park's metric kit, skate it on the live build, run the art pass, bake the lighting, then pass `npm run levels:check`.

**Export conventions** (glTF node names and extras):

| Node | Meaning |
| --- | --- |
| `col_*` | Collision meshes |
| `rail_*`, `ledge_*`, `coping_*` | Grindable curves, with `extras.material` (metal, concrete, marble, wood, cable) for sound |
| `gap_<id>_start`, `gap_<id>_end` | Gap trigger volumes |
| `letter_<letter>_<n>` | Letter positions; repeated letters number from 1, as in `letter_A_1` and `letter_A_2` |
| `yuzu_golden` | The hidden Golden Yuzu |
| `spawn_*` | Start points and respawn points |
| `hazard_water` | Volumes that bail Spike into a splash |
| `surface_*` | Material tags for rolling sounds: concrete, wood, metal, stone mosaic, tile, marble, asphalt, grass |

**`npm run levels:check`** fails a stage that breaks its budgets, ships a texture without a sidecar or an allowed license, has a rail closer than 20 cm to a wall, an unpaired gap, a missing letter, no collision mesh, or (for a named place) no reference dossier.

**Budgets per stage:** 250,000 triangles in all and 120,000 visible at once; 30,000 collision triangles; a 25 MB download; four 2048² lightmaps at most.

## Sound inventory

**The soundtrack.** Twelve songs from the owner, `audio/music/01.mp3` to `audio/music/12.mp3`, with their titles and in-game artist names in `audio/music/tracks.json`:

```json
{
  "tracks": [
    { "id": 1, "file": "01.mp3", "title": "Song title", "artist": "In-game artist name" },
    { "id": 2, "file": "02.mp3", "title": "Song title", "artist": "In-game artist name", "explicit": true },
    { "id": 3, "file": "03.mp3", "title": "Song title", "artist": "In-game artist name", "enabled": false }
  ]
}
```

`id`, `file`, `title` and `artist` are required; `explicit` (lyrics that could raise the age rating) and `enabled` (on in the playlist by default) are optional. The repository ships a template with all twelve entries.

- **Import:** `tools/audio/import-music.ts` checks that all twelve files and entries match, reads each song's length, measures its loudness and writes `tracks.built.json` with hashed URLs and a per-song gain that evens out loudness. The MP3s themselves are never re-encoded.
- **Playback:** songs stream through an `HTMLAudioElement` into the music bus and are never decoded whole into memory: a four-minute stereo song decodes to about 85 MB.
- **The playlist** shuffles the enabled songs without repeats. Each song opens with a "Now playing: artist – title" card in the bottom-left corner for three seconds.
- **Sound options** (pause menu and main menu): change track, turn individual songs on or off, music volume and effects volume, saved with the player's settings.
- **Rights:** the songs ship on a public website, so each MP3 needs a `.prov.yaml` sidecar under a new allowlist key, `owner-licensed`: music the owner has the right to stream publicly. Lyrics can add an ESRB descriptor ("Lyrics" covers mild references to profanity, sexuality, violence, alcohol or drug use in music, per the [Xbox ratings guide](https://xbox.com/games/gameratings)).

**Effects** (Sound Designer), named `sfx_<group>_<name>[_<surface>][_loop]_<nn>.wav`:

| Group | Sounds | Files |
| --- | --- | --- |
| Rolling | Loops on concrete, wood, metal, stone mosaic, tile, marble and asphalt; pitch and volume follow speed | 7 |
| Pushes | Standing foot pushes and quadruped paw pushes, three takes each | 6 |
| Pops and landings | Ollie pops (4), nollie pops (2), clean landings on hard ground, wood and metal (3 each), heavy landings (3), sketchy wheel scrubs (2) | 20 |
| Grinds | Loops on metal rail, concrete ledge, marble ledge, wood coping and steel cable; start clacks (3) and ends (2) | 10 |
| Lips, manuals and walls | Lip clack and scrape (2), manual wheel loop, wallride scrape loop, wallie pops (2) | 6 |
| Flips and grabs | Flick whooshes (3), catches (3), grab rustles (2) | 8 |
| Bails | Body thuds (4), board clatters (4), belly-slide loops on concrete and wood, splashes (2), board roll-away loop | 13 |
| Spike | Hair-swoop whooshes (2), wallet-chain jingle loop driven by speed, shoe squeaks (2) | 5 |
| UI | Menu move, select and back; a letter-pickup chime, pitched up a step per letter so a full C-A-P-Y plays a rising phrase; gap pop-up; goal complete; special ready; high score; last-ten-seconds ticks; run-over horn; medal; unlock | 12 |
| Stage ambience | One loop per stage: Pantanal birds and insects; school bell and whistles; surf and wordless beach chatter; hillside kites, dogs and distant music; dam roar and turbine hum; stadium crowd and surdo drums; airport chimes and rolling cases; Capy Casino's slot chorus; summit wind and cable hum; rainforest canopy and howler monkeys; plaza echo and fountains; onsen steam and water | 12 |
| Extras | The bossa busker loop (an original arrangement), competition crowd walla and applause | 3 |

That's about 102 files. **Spike's voice** uses new nonverbal performances made for Sk8r Capys on the owner’s paid ElevenLabs account (huffs for effort, happy chirps for big landings, a grumble on bails, a whistle taunt, the wet shake), pitched by `voicePitch` in `data/skater.json`, so the line's capybaras all sound like one species.

**Mix.** Buses for music, effects, voice, ambience and UI, each with a volume. World sounds pan with their source (HRTF on desktop). Effects are leveled like the rest of the line (−20 LUFS maximum momentary, true peak at most −1 dBTP). Every gameplay-relevant sound has a caption, such as "[caiman snaps]" or "[toucan honks]".

## HUD and menus

The pitch's breakdown of *Tony Hawk's Pro Skater 3*'s screens is kept in `docs/reference/thps3/` as genre reference. Sk8r Capys keeps the same grouping with its own layout and art.

| When | What shows |
| --- | --- |
| Always | Run score (top left), timer (top center), special meter under the score, gold when full |
| During a combo | The trick string across the bottom, with pending points × multiplier; on a bail it shakes and drops away |
| On a rail, lip or manual | A balance needle by Spike: horizontal for grinds, vertical for lips and manuals |
| Pop-ups | Gap names at the bottom; collected letters flash at the top; goal-complete banners; the "Now playing" card bottom left |
| Pause | Letters collected and the stage's goal and gap lists |

The P5 Play shortcut opened Pantanal in Free Skate. The tour now begins with mode and stage selection. The title also offers Controls, Options, Credits, Replay Intro and the twelve-song player. Pause offers Continue, Restart, Gap List, Free Camera, settings, music and Quit. The development park remains accessible directly and hosts Skate School. The [filming sequence](docs/sprints/P05.md#filming-sequence) uses the same song across both cuts.

**Main menu:** Career, Single Session, Free Skate, Skate School (the tutorial, in the test park with a capybara coach), Options (sound, controls, video, accessibility) and Extras (decks, unlocks, credits).

**Pause menu.** Career includes Goals and End Run. Single Session shows End Run. Competitions offer Finish Heat or Restart Competition. Free Skate includes a free camera and **Try a line**. Pick Halfpipe to work on airtime or Clothesline in Telhados do Morro to start on the laundry roof. Restart repeats the chosen line. Timed modes have a **Route guide** with the same tips and always start at the normal entrance. See the [P8 ride guides](docs/review/p8/README.md) for full routes and recovery options. Timed runs ask whether to save or discard when leaving for the title.

**End of run:** score, best combo, goals completed, new unlocks and, in competitions, the medal; then Retry, Next Stage or Quit.

**Style: sticker-bomb grip tape.** Black grip-tape panels, hand-cut sticker labels, a heavy condensed display face (OFL-licensed) in the spirit of the concept sheet's title, and accents from Spike's palette: wheel red, chain silver and cream.

**Languages:** English and Brazilian Portuguese from Sprint 8; every string lives in `data/strings/en.json` and `data/strings/pt-BR.json`.

**Accessibility:** captions, reduced motion (no camera shake or hair flutter), meters that read by shape as well as color, the assist mode, full rebinding and text from 100% to 150%.

## Platforms and budgets

On a phone or tablet, rotate to landscape. Drag the left stick up to push, down to brake and sideways to steer. On the right, hold **S** and release to ollie. Slide from **S** to **W** to jump into a trick. Tap **W** to flip, hold it for a grab, and spin with **A** or **D**. In the air near a rail, tap **W** or flick the stick up from neutral to grind. Double-tap away from the controls with one finger to cycle the camera. Tap **Ⅱ** to pause. Turning the device upright pauses an active run. Turn it back and tap Continue to resume.

| Setting | Desktop high | Desktop default | Low (integrated graphics) |
| --- | --- | --- | --- |
| Render scale | 100% | Dynamic, 85–100% | Dynamic, 70–85% |
| Anti-aliasing | MSAA 4× | MSAA 4× | FXAA |
| Spike's shadow | Shadow-mapped key light plus contact decal | Same | Contact decal |
| Hero textures | 2048² | 1024² | 1024² |
| Frame target | 60 fps or higher | 60 fps | 60 fps |

| Budget | Target |
| --- | --- |
| Frame time | 16.7 ms; physics, tricks and scoring at most 1 ms of it |
| Draw calls | 300 or fewer (150 on Low) |
| Visible triangles | 120,000 for the stage, plus Spike |
| Tab memory | 1 GB or less |
| First playable download | 30 MB or less: menus, the test park, Spike and Stage 1, without music |
| Each later stage | 25 MB or less |
| Music | Streamed one song at a time, never preloaded |

Auto probes WebGL 2 and samples the test park for two seconds while the title is idle after the intro. Jump straight into a stage and it starts at desktop default or Low on touch. The active camera continues to measure frames. Sustained misses step down the render scale and then the tier. The simulation stays at 60 Hz. Manual High locks full scale and manual Low uses FXAA and a contact shadow. WebGL 2 is required.

## Technical decisions

Changing one needs an ADR in `docs/decisions/`.

| # | Area | Decision | Why |
| --- | --- | --- | --- |
| D1 | Starting point | Clone the tuxedocafe M0 baseline (commit `bf99bd6`, history kept) and rename it, as Capy Casino does | The line's toolchain and pipeline from day one; when two capybara games need the same fix, the shared parts move into one package |
| D2 | Renderer | three.js `WebGLRenderer` (WebGL 2), pinned at r186 | Custom GLSL for the stage lighting and hair flutter |
| D3 | Language and build | TypeScript (strict), Vite, plain DOM for UI | As the rest of the line |
| D4 | Loop | Fixed 60 Hz simulation with interpolation, plus collision substeps above 10 m/s | Skating needs tighter timing than the 30 Hz that Tuxedo Cafe and Capy Casino use |
| D5 | Physics | A custom kinematic arcade controller over three-mesh-bvh collision; no rigid-body engine | The genre's feel comes from authored rules (vert lock, rail snap, landing tolerance), and BVH raycasts are fast |
| D6 | Rails and gaps | Authored in Blender as curves and trigger volumes, exported in glTF, validated by `levels:check` | Designers control the lines; snapping never depends on mesh accidents |
| D7 | Tricks | A data-driven trick table and the Smart Trick resolver, with the Classic layout as an option | One button for newcomers, four for veterans |
| D8 | Spike's stances | One rig for both stances; a blend tree on speed and state | Four legs slow, two legs rolling, four after a bail |
| D9 | Hair and chain | Verlet spring chains on the CPU plus a vertex-shader flutter; no cloth engine | Cheap, stable and easy to art-direct |
| D10 | Stage look | Photographic textures on modest geometry, baked lightmaps and fog; characters flat-shaded and low-poly | The early-2000s skate-game look at modern resolution |
| D11 | References | A reference dossier for every named place, built from Wikipedia, Commons and public Google Maps, Earth and Street View views, which are looked at, never copied | Real places, recognizable and legal |
| D12 | Music | Twelve owner MP3s streamed through `HTMLAudioElement` into WebAudio buses, never decoded whole | Memory |
| D13 | Assets | glTF (`.glb`) with KTX2 textures and meshopt compression | Small downloads, GPU-native textures |
| D14 | Saves | IndexedDB `skatercapys-<channel>` with a localStorage fallback | As the rest of the line |
| D15 | Hosting | GitHub Pages at `/skatercapys/` on the line's pipeline; snapshots only at phase gates, the last two live; one content-hashed asset pool shared by every build | A full build is roughly 400 MB, and Pages caps a site at 1 GB |
| D16 | Input | Keyboard (Smart layout by default), the Gamepad API's standard mapping, full rebinding and a landscape touch pad | Smart actions shared across devices |
| D17 | Planning | Phases by feature and one-week sprints, each reviewed on the live build | The owner plans by feature, not by token budget |

## Architecture

```mermaid
flowchart LR
  IN["Input<br/>keyboard, gamepad"] --> RES["Trick resolver<br/>input buffer, Smart and Classic"]
  RES --> SIM["Simulation, fixed 60 Hz<br/>skate physics, scoring, goals, gaps, gags, saves"]
  SIM --> AN["Animation<br/>stance blend tree, trick clips, hair and chain springs"]
  AN --> RD["Renderer<br/>photo-textured stages, lightmaps, flat-shaded capybaras"]
  SIM -->|"events"| UI["DOM UI<br/>HUD, menus, now playing"]
  SIM -->|"events"| AU["Audio<br/>music stream, effects, ambience"]
  DATA[("Data and assets<br/>JSON, glb, KTX2, MP3")] --> SIM
  DATA --> RD
  DATA --> AU
```

- The level loader builds the collision BVH, rail splines, gap volumes, letters and spawns from each stage's glTF extras.
- The trick resolver and scoring are pure TypeScript with no three.js, tested by scripted input sequences.
- The DOM UI and audio never touch the 3D scene; they react to events (`trick:landed`, `combo:banked`, `combo:lost`, `gap:hit`, `letter:collected`, `goal:complete`, `music:track`).

## Repository layout

```text
skatercapys/
├── README.md               # this spec
├── AGENTS.md               # agent roles and rules (loaded by Codex every run; keep it small)
├── CREDITS.md              # credits for any CC BY material
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── docs/
│   ├── reference/
│   │   ├── pitch/          # the owner's pitch: controls, stage list, character rig
│   │   └── thps3/          # genre reference diagrams: flow, pause, combo system, HUD
│   ├── references/         # one dossier per named stage, plus _template.md
│   ├── sprints/            # one plan and review per sprint, written by the Master
│   ├── decisions/          # ADRs
│   └── tasks/              # task files
├── src/
│   ├── core/               # loop, event bus, seeded RNG, tiers, asset pool URLs
│   ├── input/              # keyboard, gamepad, rebinding, input buffer
│   ├── physics/            # kinematic controller, BVH queries, rails, balance, bails
│   ├── tricks/             # trick table, Smart resolver, combos, specials, gaps
│   ├── skater/             # Spike: stances, hair and chain springs, stats
│   ├── camera/             # chase, vert, grind and bail cameras
│   ├── stages/             # level loader, goals, letters, gags, NPCs
│   ├── modes/              # Career, Single Session, Free Skate, competitions
│   ├── render/             # stage materials, lightmaps, characters, post
│   ├── anim/               # blend trees, clips, IK
│   ├── audio/              # music streaming, effects, ambience, mixer
│   ├── ui/                 # HUD, menus, now playing
│   └── save/
├── data/                   # skater, physics, tricks, stages, strings, flags (Master)
├── art/
│   ├── concepts/           # spike-concept.jpg
│   ├── characters/         # Spike, the board, NPCs, clips (Character Artist)
│   ├── stages/             # one folder per stage: .blend, textures, bakes (Environment Artist)
│   └── ui/
├── audio/
│   ├── music/              # 01.mp3 to 12.mp3 and tracks.json (owner)
│   ├── sfx/                # effects (Sound Designer)
│   └── ambience/
├── public/assets/          # built output of the pipelines (Git LFS)
├── tools/                  # Vite plugins, levels:check, music import, audio checks, provenance
├── tests/                  # unit/, physics/, tricks/, e2e/
└── .github/                # workflows, site assembly, templates
```

## Getting started

These commands exist from Sprint 0. Install Git LFS first and fetch only the paths you work on, as in the rest of the line.

```bash
GIT_LFS_SKIP_SMUDGE=1 git clone https://github.com/creditunionfruitfly/skatercapys.git && cd skatercapys
git config lfs.fetchinclude "public/assets/**"   # artists add the art/ paths they edit
git lfs pull
npm ci
npm run dev           # Vite dev server at http://localhost:5173/skatercapys/
npm run build         # production bundle
npm run preview       # serve the build at http://localhost:4173/skatercapys/, as Pages does
npm run check         # typecheck, lint, unit, physics and trick tests, data and provenance checks
npm run levels:check  # stage exports: budgets, rails, gaps, letters, licenses, dossiers
npm run audio:check   # effects, tracks.json against the twelve MP3s, loudness
npm run assets        # art/ and audio/ into public/assets/
npm run test:e2e      # Playwright smoke test with screenshots
npm run test:live     # the same smoke test against the live Pages build
```

## Release packages

[Build and review 0.4.0](docs/decisions/0003-packaging.md) with Node 24. The same game runs on the web and in the native shell. F11 toggles desktop fullscreen. Losing focus pauses active play. Each browser site and installation keeps its own progress. Options shows the product version and channel. The build manifest identifies the exact Git commit.

## Playtest builds and CI/CD

The pipeline is the capybara line's, renamed: `ci.yml` checks every pull request under a decoy base (`/skatercapys/base-check/`), `pages.yml` deploys every merge to <https://creditunionfruitfly.github.io/skatercapys/> and smoke-tests the live site, and `release.yml` freezes a phase gate when the Master tags `v0.<n>.0`. Rollbacks, flags, query-parameter state, channel storage (`skatercapys-<channel>`), `version.json`, the feedback form, Git LFS rules and the software-WebGL smoke test all work exactly as in Tuxedo Cafe and Capy Casino.

| Path | Serves | Updated by |
| --- | --- | --- |
| `/skatercapys/` | The latest `main` | Every merge |
| `/skatercapys/m<n>/` | Phase gate *n*, frozen | Its newest `v0.<n>.x` tag |
| `/skatercapys/builds.json` | Every live build | Every deploy |

To publish another revision of the same playtest, append a positive revision number to the tag, for example `v0.3.9+rev.1`. The workflow keeps the original release and serves the highest patch, then the highest revision, on the same milestone channel. A revision keeps the existing saves.

**Two changes for a heavier game.** A full build is roughly 300 MB of stages, 60 MB of music and 30 MB of everything else, and Pages caps a site at 1 GB.

1. **Snapshots only at phase gates,** with the last two live. Older gates stay downloadable as `site-m<n>.zip` on their GitHub Releases.
2. **One shared asset pool.** Builds write assets to `pool/<sha256>.<ext>` with a manifest that maps logical paths to pool files, and `assemble-site.mjs` merges the pools of `main` and the live snapshots. A song or texture that didn't change is stored once. This replaces the line's `?v=<hash>` scheme in this repository only, and ADR 0002 records it.

**The smoke test** boots the test park, pushes Spike forward, ollies, checks for console errors and saves screenshots.

**Owner setup (once):** create `creditunionfruitfly/skatercapys` (public, empty); Settings → Pages → Source: GitHub Actions; limit the `github-pages` environment to `main`; give Codex access; and, after CI's first run, require the `ci` check on `main`. Add the twelve MP3s and `tracks.json` whenever they're ready: until then the game plays silence where music goes.

## Phases and sprints

Work is planned by feature, in phases, and scheduled in one-week sprints that overlap across roles. Every sprint ends with a review on the live build against its playtest checklist. Phase gates freeze a snapshot.

| Phase | Feature | Sprints | Roles | Done when |
| --- | --- | --- | --- | --- |
| [P0.5 Public title](docs/sprints/P05.md) | After S00-1, before the rest of Foundation | Within S0 | Master, Engine, Character, Sound | Live title streams Track 01, and the unlisted park opens directly. No gate tag. |
| P0 Foundation | Repository, pipeline, asset pool, test park, input, 60 Hz loop | S0 | Master, Engine | The site is live, the test park runs at 60 fps, keyboard and gamepad read, `/m0/` is frozen |
| P1 Skate physics | Pushing, carving, ollies, vert, reverts, rails, balance, lips, manuals, wallrides, bails | S1–S3 | Engine | The physics tests pass and the test park skates in lines |
| P2 Spike | Model, rig, both stances, the hair swoop, the wallet chain | S1–S4 | Character Artist, Engine | Push on all fours, pop up, ride, bail, shake off and remount, with live hair and chain |
| P3 Tricks and animation | The trick system, combos, specials, gaps; about 103 Spike clips and 40 board clips | S3–S7 | Engine, Character Artist | All 45 tricks perform, score and animate. Ship the [test park intro](docs/tasks/P3-film.md) after the animation review. |
| P4 Sound | The effects inventory, the soundtrack, sound options, then one ambience per stage | S2–S6, then per stage | Sound Designer, Engine | All twelve songs stream with "Now playing", and every inventory effect is hooked up |
| P5 Stage pipeline and Stage 1 | Export conventions, `levels:check`, dossiers, the photo-texture workflow, the Pantanal Halfpipe | S4–S6 | Environment Artist, Master | Complete Free Skate and the [Pantanal intro](docs/tasks/P5-film.md) after stage review |
| [P5.5 Landscape touch](docs/sprints/P55.md) | Portrait guard, radial joystick and WASD pad | After P5 | Engine, Master | Enter, skate, pause, adjust music and quit by touch |
| **Prototype gate** | | End of S6 | All | `v0.1.0` freezes `/m1/`: Pantanal supports unlimited Free Skate, score-only Single Session and a one-stage Career preview with letters and all seven goals. All modes share physics, tricks, combos, specials, music and effects. |
| P6 Career and modes | Career goals and unlocks, menus, saves, results, competitions, Skate School, Portuguese | S7–S9 | Engine, Master | Career plays through Stage 3 with saves |
| P7 Stages 2–12 | One stage per sprint | S7–S17 | Environment Artist leads; Character Artist (NPCs), Sound Designer (ambience), Master (goals and gaps) | Tier 1 gate at the end of S11 (`v0.2.0`); all stages at the end of S17 (`v0.3.0`) |
| First playable | [Integration checks and intensive playtest](docs/sprints/Integration-039.md) | After S17 | All | `v0.3.9` on the m3 channel |
| P8 Polish and release candidate | Performance tiers, accessibility, tuning, device testing, legal and sensitivity review | S18–S20 | All | `v0.4.0`, the release candidate |

The [title sprint](docs/sprints/P05.md) splits S0 after its first task. Resume S00-2 through S00-8 after public verification. Retain the numbered sprints and overlapping assignments below. P4 and P5 ship together after the film review. The prototype gate includes score-only Single Session and all seven Stage 1 goals in a one-stage Career preview.

**Sprint calendar**

| Sprint | Systems (Engine) | Spike and animation (Character Artist) | Stages (Environment Artist) | Sound (Sound Designer) | Playtest focus |
| --- | --- | --- | --- | --- | --- |
| S0 | Seed the repo, asset pool, input, 60 Hz loop, debug HUD | Spike proportions sheet | Test park grey box | `tracks.json` template | The site loads; inputs show on the debug HUD |
| S1 | Pushing, carving, slopes, ollie, landing, chase camera | Blockout mesh, skeleton | Test park metric kit | Music streaming stub | Roll, carve and ollie |
| S2 | Transitions, vert air, reverts, acid drops, spine transfers, bails | Model v1, rig, quadruped push | | Rolling, push, pop and landing effects | Airs and revert lines |
| S3 | Rails, ledges, Smart grind, balance, lips, manuals, wallrides | Pop-up, biped stance, hair and chain springs | | Soundtrack, "Now playing", sound options | Grind lines with manuals between |
| S4 | Trick table, Smart resolver, Classic layout, combos, special meter | Bail, shake-off, remount, head flick | Export conventions, `levels:check`, dossier template | Grind, lip and manual effects | A ten-trick combo |
| S5 | Gaps, letters, goals runtime | Flips, grabs, grinds, lips, manuals, landings | Pantanal blockout and dossier | Bail effects, Spike's voice | Pantanal lines in grey box |
| S6 | Single Session, results | Specials, reverts, wallrides, bail variants | Pantanal art pass, lightmaps, caiman gag | UI effects, Pantanal ambience | **Prototype gate** |
| S7 | Career goals, unlocks, saves, menus | Toucan, lunch lady | São Paulo High School | School ambience | Career through Stage 2 |
| S8 | Free Skate, Skate School, Portuguese strings | Busker | Copacabana Boardwalk | Beach ambience, bossa loop | Copacabana lines |
| S9 | Competitions: heats, judges, medals | Soaking capybaras | Telhados do Morro | Hillside ambience | A full competition on the test park |
| S10 | Tier 1 tuning | Meditating capybaras, fish | Itaipu Spillway | Dam ambience | Speed runs |
| S11 | Competition polish | Crowd | Capivarão Bowl | Stadium ambience | **Tier 1 gate** |
| S12 | | Customs capybaras | Rio International Airport | Airport ambience | Airport lines |
| S13 | | Pit boss crossover | Capy Neon Lounge | Casino ambience | Lounge lines |
| S14 | | Gondolas | Sugarloaf Summit | Summit ambience | Cable grinds |
| S15 | | Piranhas, the amber cousin | Amazon Canopy Labs | Rainforest ambience | Canopy lines |
| S16 | | Clerk | Brasília Concrete Utopia | Plaza ambience | Technical street lines |
| S17 | Credits | Stone sages, Peak Chill | The Golden Yuzu Onsen | Onsen ambience | **All-stages gate** |
| S18 | Performance tiers, budgets, gamepad polish | Animation polish | Stage polish | Mix pass | Every stage at its frame target |
| S19 | Touch tuning | | Gap and goal tuning | Final mix | Phones in landscape |
| S20 | Bug bash, release candidate | | Sensitivity and legal fixes | | **Release candidate** |

**Sprint rituals.** On day one the Master writes `docs/sprints/S<nn>.md`: each role's goals and tasks and the playtest checklist. Work merges daily behind flags, so the live build always shows the sprint in progress. On the last day the Master runs the checklist on the live build, records the review and a short retro in the same file, and turns `playtest` issues into the next sprint's tasks.

## Working with agents

[AGENTS.md](AGENTS.md) defines five roles (**Master**, **Engine Engineer**, **Character Artist**, **Environment Artist** and **Sound Designer**), the sprint flow and the Sprint 0 bootstrap. There is no token budget: sprints and phases set the scope.

## References

- Concept and pitch: `art/concepts/spike-concept.jpg`; `docs/reference/pitch/` (controls, stage list, character rig) and `docs/reference/thps3/` (flow, pause, combo and HUD diagrams)
- The genre: [*Tony Hawk's Pro Skater 3* (Wikipedia)](https://en.wikipedia.org/wiki/Tony_Hawk%27s_Pro_Skater_3); GameSpot's [review](https://www.gamespot.com/reviews/tony-hawks-pro-skater-3-review/1900-2853588/) and [preview](https://www.gamespot.com/articles/tony-hawks-pro-skater-3-preview/1100-2852812/)
- Places: [Pantanal](https://en.wikipedia.org/wiki/Pantanal); Copacabana's promenade ([NEH](https://www.neh.gov/article/making-promenade-modern-0), [MAM Rio](https://mam.rio/?p=30717)); [Itaipu Dam](https://en.wikipedia.org/wiki/Itaipu_Dam), [Itaipu tourism](https://turismoitaipu.com.br/en/the-itaipu-plant/) and [Iguazu Falls](https://en.wikipedia.org/wiki/Iguazu_Falls); [Piracema](https://en.wikipedia.org/wiki/Piracema); [Maracanã](https://en.wikipedia.org/wiki/Maracan%C3%A3_Stadium) and [Brazil v Germany (2014)](https://en.wikipedia.org/wiki/Brazil_v_Germany_(2014_FIFA_World_Cup)); [Sugarloaf Cable Car](https://en.wikipedia.org/wiki/Sugarloaf_Cable_Car) and [Bondinho](https://www.bondinho.com.br/institucional); [National Congress](https://www2.camara.leg.br/english/visiting-the-chamber); [Josephoartigasia](https://en.wikipedia.org/wiki/Josephoartigasia), [IFLScience on its size](https://www.iflscience.com/the-biggest-rodent-ever-may-have-weighed-nearly-500-kilograms-and-had-an-impressively-powerful-bite-83176) and [Neochoerus pinckneyi](https://en.wikipedia.org/wiki/Neochoerus_pinckneyi)
- Rights and references: [Christ the Redeemer licensing](https://en.santuariocristoredentor.com.br/produtos-licenciados) and [the *2012* dispute](https://archive.findlaw.com/?p=36186); [Google's geo guidelines](https://about.google/brand-resource-center/products-and-services/geo-guidelines/) and [Google Earth terms](https://www.google.com/help/terms_maps-earth/); [Wikimedia Commons reuse](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia); [Poly Haven license](https://polyhaven.com/license) and [FAQ](https://polyhaven.com/faq); [ambientCG](https://www.patreon.com/ambientcg)
- Tech and ratings: [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh); [ESRB ratings guide](https://www.esrb.org/ratings-guide/); [Xbox's list of ESRB descriptors](https://xbox.com/games/gameratings)
- The capybara line: Tuxedo Cafe and Capy Casino READMEs for the pipeline, the shared capybara voice set and the Capy Neon Lounge crossover

## Legal

**Homage, not affiliation.** Sk8r Capys is inspired by *Tony Hawk's Pro Skater 3* but isn't affiliated with or endorsed by Activision, Neversoft or Tony Hawk, and it uses none of their names, logos, levels, characters, art, music or code. The franchise is active (a remake of *Pro Skater 3* shipped in 2025), so the game, its store pages and its marketing never use "Tony Hawk", "Pro Skater" or "THPS". Genre conventions such as letter collection, gaps and a special meter are shared across the genre; the game's letters spell C-A-P-Y.

**Real places.** Stages are stylized parodies built from public references. Landmark, stadium and attraction names can be trademarks, and some monuments carry image rights, so the game uses fictional names where the plan says so, keeps Christ the Redeemer out of view, and gives no operator, airline or club its branding. Check the final stage names with counsel before a commercial release. This README is not legal advice.

**References and textures.** Google Maps, Earth and Street View are for looking only. Shipped textures may be CC0, CC BY with credit, owner-made or original `image_gen` surfaces inspired by local references. Each has a `.prov.yaml` sidecar.

**Music.** The owner supplies the twelve songs and warrants the right to stream them publicly; each ships with a sidecar under `owner-licensed`.

**Ratings.** Bails are slapstick, with no blood, and the piranha is a cartoon. Aim for ESRB E10+ (likely *Comic Mischief* and perhaps *Mild Cartoon Violence*); lyrics in the soundtrack can add *Lyrics* or *Mild Lyrics*.

**Respect.** Brazil is the setting, not the punchline: no ethnic or regional stereotypes, no crime tropes, no jokes at religious figures, and Portuguese reviewed by native speakers.

Licenses: code TBD, assets TBD.
