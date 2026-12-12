# Sk8r Capys game data

The Master maintains these versioned JSON seeds. Get the shared approvals in [AGENTS.md](../AGENTS.md) for changes to physics and tricks. When a field changes meaning, bump its version and migrate affected saves.

| File | Contract |
| --- | --- |
| `skater.json` | Spike's ten stats range from 1 to 10 and start at 5. `voicePitch` is a playback ratio. Hair and wallet chain values are initial Verlet settings at 60 Hz. |
| `physics.json` | [Tuning seeds](../README.md#skate-physics-spec) in meters, seconds and degrees. Speeds use m/s, gravity uses m/s² and rotation rates use °/s. Bonuses, drift growth and the pop-up fraction use decimal fractions. |
| `tricks.json` | One entry per move and flip multiplicity. Inputs describe keyboard gestures in each layout. Specials require a full meter. `basePoints` excludes hold time, spin, repetition and combo effects. The clip ids pair Spike with his board. |
| `stages.json` | `testpark` is a permanent lab with number and tier 0. Career numbers 1–12 set progression. Use the stage id for art folders and dossier filenames. Read `letters` in order, including repeated letters. `signatureGap.id` identifies the start and end volumes. Gags are separate from career tasks and medals. |
| `strings/*.json` | The two locales share menu keys. Have a native speaker review `pt-BR` before clearing `needsNativeReview`. |
| `flags.json` | Each unfinished feature and career stage has an id, a description and `enabled: false`. The engine will read opt-ins from `?flags=`. The version stamp lists known ids, regardless of state. |

## Provisional choices

The README gives ranges for several tricks. Individual scores within those ranges, diagonal grind choices, unspecified Classic bindings and clip ids need playtesting or animation review. All five flips have doubles and triples per the trick table. The animation inventory lists fewer variants.

The neutral voice pitch and spring constants need review with the rig. All score and medal thresholds and gap points are placeholders. The gaps for Stages 2–4 and the tasks outside Stage 3 are proposals based on each park's features. Morro is a working title. Confirm these choices when each stage is blocked out.

Run `npm run check` for the data tests. Check stage art with `npm run levels:check` and the separate music catalog in `audio/music/tracks.json` with `npm run audio:check`.
