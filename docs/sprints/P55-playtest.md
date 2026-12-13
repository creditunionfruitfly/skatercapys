# P5.5 playtest fixes

This sprint follows [landscape touch](P55.md) and precedes Single Session. Keep Free Skate and the opening films available. [Task and verification](../tasks/P55-playtest.md)

| Owner | Change | Acceptance |
| --- | --- | --- |
| Engine | Three chase views | Cycle Default, Medium and Close-up with Tab or a one-finger double tap on the playfield. Verify a lower close view, wall clearance, pause focus and mobile gestures. |
| Engine and Master | Halfpipe | Reach vert at ordinary push speed on either wall. A well-timed ollie gives more air. Check the return, slow approaches and repeat passes. |
| Engine and Master | Rail and coping input | W or a new airborne Up press can catch a line. Keep pushes, manual chords, lip plants, wallrides and trick scoring intact. |
| Environment and Master | Texture guidance | Document original image_gen surfaces based on local references with provenance. Keep existing credits. |
| Master | Release | Integrate reviewed changes and verify the production build. Hold Single Session, P6 and P7 for the next sprint. |

## Playtest

Use a keyboard first, then landscape touch. Check camera changes while rolling, jumping and grinding, and try a pinch, steering plus Ollie, and pause navigation. Run the same line along the Pantanal halfpipe without and with an ollie. Approach a rail slightly early with W, repeat with Up in the air, then ride past without tapping. Test both manuals on landing, a head-on coping plant and a parallel grind. Confirm that intro playback and the caiman ferry still work.

## Review

The camera cycled in both parks on desktop and in iPhone landscape emulation. Low ran at 60 fps with a 16.8 ms p99 on Apple Metal. A physical handset remains a useful playtest. The default view stays at 4 m behind Spike and Close-up moves to 1.85 m behind him.

The Pantanal halfpipe spawn reached 4.00 m with a normal approach and 5.34 m with a charged ollie. The coping is 3 m high. A continuous push test returned safely 280 times. Both intro takes keep their recorded movement.

The ledge replay confirms that a tap nearly 0.3 s before contact catches the line. W scores a 50-50 and a fresh Up scores a nosegrind. Existing ground controls and the caiman still use their original input window. The reference guide now covers original generated surfaces. No stage textures changed.

## Retro

Approach timing mattered as much as reach. Test the edges of each input window, including slightly staggered key combinations, and compare the score as well as the board position. Keep the real stage routes alongside the isolated physics tests.
