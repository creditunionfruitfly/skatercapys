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

## Capture

These commands describe the historical test park revision. See [Pantanal Halfpipe](pantanal.md) for the current capture tools and release files.

Use a clean checkout of this cut with Git LFS runtime files present, the lockfile dependencies installed, Playwright Chromium and FFmpeg with libx264. Use a new destination for each encode. The server listens on local port 4782 and stops when capture ends.

```sh
npm ci
git lfs pull --include 'public/assets/**'
npx playwright install chromium
npm run check
node tools/engine/capture.mjs /tmp/skater-proofs --proof
FFMPEG=ffmpeg node tools/engine/capture.mjs /tmp/skater-intro.mp4
ffmpeg -hide_banner -i /tmp/skater-intro.mp4 -f null -
```

Proof mode saves the first, middle and last frame of each take at 640 × 360. The full run renders at 1920 × 1080 with shadows and streams frames to the encoder. Review the entire edit, including the wheel and shoe close-ups, both specials and the final head flick. Rendering on different GPUs can change pixels while preserving the inputs and camera positions.

Publish the reviewed MP4 as `public/assets/art/films/intro.mp4` with its provenance sidecar. The build writes a new content hash to the shared manifest. Never mux the song into this file. Verify Skip before playback, music continuity and the separate park route on both base paths before release. Follow [the replacement brief](../../docs/tasks/P5-film.md) for Stage 1.

## Slow connections

Keep the 1080p master. Generate a second silent rendition from that exact file for data saver, connections below 4 Mbps and repeated buffering. The playback position carries across the switch. Both renditions follow the uninterrupted Track 01 stream. Release both together whenever the edit changes, including the P5 replacement.

```sh
ffmpeg -n -i public/assets/art/films/intro.mp4 -map 0:v:0 -an -vf scale=1280:720:flags=lanczos -c:v libx264 -preset slow -crf 23 -maxrate 1050k -bufsize 1200k -g 30 -pix_fmt yuv420p -movflags +faststart public/assets/art/films/intro-720p.mp4
```

Run `npm run check` to compare the sample counts and durations with the original timeline. Update both provenance sidecars.
