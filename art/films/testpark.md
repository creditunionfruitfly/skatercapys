# Test park cut

The [input and camera timeline](testpark.json) contains 19 takes at a fixed 60 Hz. Render the 1,487 exposures in order for 49.567 seconds at 30 fps, 1920 × 1080. Switch cameras at take boundaries, with no dissolves or fabricated poses.

## Replay

Load the same park, skater and board as the game. Build a collision world from the park GLB. Disable HUD, meters, debug panels and input polling. At each cut call `replayShot(world, shot)` from [the replay driver](../../tools/engine/film-replay.ts). Start a fresh animation rig and accessory simulation. Feed the returned `tick()` input, current ride state and active trick to the normal rig each tick, including the warmup. Each take resets the simulation stream to the film seed.

- The spawn is the deck contact in meters. Y is up, yaw is in radians from +X toward +Z and speed is in m/s. Meter seeds the special charge.
- Each input row holds an action mask for a count of 60 Hz ticks. Bits 1, 2, 4, 8, 16 and 32 represent push, brake, left, right, ollie and smart trick. The driver derives every press and release, so the recorded takes use normal input buffering, balance, collision and score logic.
- Run the first `pre` ticks without exposing a frame. Advance two ticks for each exposure, or one when `slow` is true. Both cadences still step the simulation and motion mixer at 1/60 s. The final landing warms up through the same 65 input ticks as the preceding Yuzu 900 take.
- For exposure index i, interpolate `from` to `to` by i / (frames − 1). Add that world-space offset to the skater position for the camera eye. Look at the position plus `focus`. Use a 16:9 perspective projection with vertical `fov` in degrees.
- Encode a silent, fast-start H.264 MP4. Play the catalog's Track 01 separately from time zero. Preserve original audio bytes.

Run `npm run check` to verify exact repeats, the 1,487 camera rays, all featured moves, camera-cut continuity into the final bank, the landing score and the head-flick trigger.
