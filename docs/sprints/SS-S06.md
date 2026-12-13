# SS-S06 · Pantanal prototype

[Assignments](../tasks/SS-S06.md) · [Game specification](../../README.md)

Ship Free Skate, Single Session and Career together on Pantanal. In Single Session the only prize is a record. In Career, bank 10,000, 30,000 and 60,000 points, pick up C-A-P-Y and a Golden Yuzu, land The Marshmallow Hop and grind three different yuzu stacks. Four goals open the second stage when it becomes available on that channel.

## Live checklist

- Start each mode from the title with a keyboard, controller and landscape touch. Replay the intro. Check the music survives the menu, pause, stage and results screens.
- Pause with the clock at 0:10. Rotate a phone or background the tab. Resume, bank a combo after time expires, repeat with a bail and verify a single result.
- Collect every pickup. Confirm that repeated grinds on one stack count once. Retry and check the fresh counters, the saved goals and the complete absence of objectives in Single Session.
- Check normal, assisted and previously saved settings. Verify a reload and unavailable browser storage. Confirm separate channel saves.
- Verify the collision and camera replays on both original parks. Check the production and decoy bases, Low frame time and first playable transfer. Freeze v0.1.0 after review.

## Local acceptance

The Pantanal replay from the normal start banks 87,844 points and a best combo of 35,250 in 7,200 simulation steps, completing all seven goals without assist. The isolated prototype passed 345 tests, both stage checks and the audio inventory. The desktop and landscape browser runs passed 33 existing and four new cases with five platform-specific skips. Low measured 60.00 fps across 600 frames at 1366 × 768 on Apple M5 Metal. Frame times were 16.7 ms at p95 and 16.8 ms at p99.

The one-stage preview saves eligibility for São Paulo. Snapshot saves remain local to their channel, so continued progress between releases works on main.
