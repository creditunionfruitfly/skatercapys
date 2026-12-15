# Controls, stance and sound

## Controller

Click the right stick (R3) to cycle Default → Medium → Close-up. Holding the button advances once. The camera stays put in Pause, in Free Camera, and whenever R3 has an explicit binding. Rebinding R3 to Ollie in the Portuguese Classic layout sent Spike airborne while preserving Close-up.

The input replay uses a standard-layout pad with the left stick forward. At Pantanal's halfpipe marker, hold A for ticks 124–147 and release on 148. The Smart and Classic runs both reached 10.125 m and landed on tick 293. The uncharged passes reached 7.000 m and landed on tick 273. Classic also exercised LT to switch to nollie. See [the matched launch measurements](air.md).

## Stance and animation

Both exported Spike meshes ran the standing-start push, 24-tick pop-up, crouched recovery, loose board and remount checks. The head rises from below 0.6 m to above 0.8 m. The chain stays finite, the remounted board returns to its 0.098 m rest height, and restart recovers the initial pose. A sustained lateral carve banks the deck toward the chosen side by up to 9° at the apex. Both rigs maintained that lean through 0°, 180°, 360° and 900° of spin. The return levels the board before rolling down the wall.

## Mix and captions

A buffered halfpipe ollie formerly fell silent because the button release occurred while grounded. The sound now fires at the actual takeoff. The charged passes produced exactly one board or nose pop at tick 178 and a single heavy landing at 293. The uncharged passes produced only the landing cue. English and Brazilian Portuguese captions for these three cues work without an audio context.

| Local check | Observed result |
| --- | --- |
| Original music and gains | 12 byte-identical masters. Per-track gains bring all 12 to −16 LUFS, with normalized peaks from −5.3 to −2.4 dBTP before the music slider. |
| Effects and voices | 102 inventory files, 33 loops, 19 voice and wildlife cues, 29 licensed layers. Maximum momentary −20.79 LUFS and maximum true peak −2.0 dBTP across individual files. |
| Contact and takeoff | Wood roll and chain each peak at −23.5 LUFS momentary. Board pop, nose pop and hard landing reach −21.2 LUFS momentary. |
| Routing | Five independent volume controls. Effects and voices use HRTF on fine pointers and equal-power panning on coarse pointers. Muting, paired captions, expiration, pause clearing and switching a loop during decode passed. |

The file readings come from the checked audio analyses and `npm run audio:check`. They describe individual sources. Device output volume and simultaneous speaker peaks were outside this measurement.

## Local verification

- 131 checks passed across the 14 focused Vitest files. TypeScript and targeted ESLint passed. Reproduce with `npx vitest run tests/physics/{halfpipe,air-camera,escape,rail-assist,landing,pantanal}.test.ts tests/unit/{chase,input,player,springs,audio,effects,foley,music}.test.ts`.
- Chromium ran the camera and trick specs on desktop and emulated Pixel 7 landscape against a local production build. All six cases passed. A follow-up build passed four focused cases covering the extended R3 remap test and Pantanal's sound options, captions, restart and return to the menu. Use `npm run test:e2e -- tests/e2e/camera.spec.ts tests/e2e/tricks.spec.ts tests/e2e/pantanal.spec.ts --workers=1` after building.
- The pad input was generated through the standard browser Gamepad interface. Physical-controller feel, physical phone latency and loudspeaker listening still warrant hands-on testing.
