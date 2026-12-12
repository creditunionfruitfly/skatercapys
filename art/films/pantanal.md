# Pantanal Halfpipe intro

[The timeline](pantanal.json) records 24 takes, 1,581 exposures and 52.7 seconds. The camera travels from a jabiru in the channel to the boatyard, follows Spike into the bamboo warehouse and halfpipe, then cuts between the crate stacks, retired airboats, Marshmallow Hop and caiman ferry. Spike closes the run with a nose manual, a Yuzu 900 over the reeds, a 10,053-point landing and a head flick.

## Render

Use the checkout containing this edit with LFS runtime assets, the lockfile, Playwright Chromium and FFmpeg with libx264. The original park export has SHA-256 `4d369e6ab6c935babea972860c6d3c4d7caa3c4438dfa72ec31ef8f1910b823d`. The production render used Metal, Apple M5 and FFmpeg 9.0. Use new destinations for each encode.

```sh
npm ci
npx playwright install chromium
npm run levels:check
npm run check
node tools/engine/capture.mjs /tmp/pantanal-proof --proof
FFMPEG=ffmpeg node tools/engine/capture.mjs /tmp/pantanal.mp4
ffmpeg -n -i /tmp/pantanal.mp4 -map 0:v:0 -an -vf scale=1280:720:flags=lanczos -c:v libx264 -preset slow -crf 23 -maxrate 1050k -bufsize 1200k -g 30 -pix_fmt yuv420p -movflags +faststart /tmp/pantanal-720p.mp4
ffmpeg -v error -i /tmp/pantanal.mp4 -f null -
ffmpeg -v error -i /tmp/pantanal-720p.mp4 -f null -
```

Proof mode exposes the first, middle and last frames of every take at 640 × 360. The full render runs a local Vite server on port 4782, draws at 1920 × 1080 and streams JPEG exposures to FFmpeg. The camera follows the animated actor so the ferry's descent into the water stays in frame. The sunrise gradient appears in the opening take. A shadow receiver uses the stage collision surfaces. The original title wordmark appears over gameplay in the last take. All other overlays, HUD and debugging are absent.

## Simulation and continuity

Each take runs the same 60 Hz physics, trick resolution, gap scoring, animation, spring and wildlife code as Free Skate, with the seed in the JSON. The starting deck contact is in meters with +Y up. Yaw is measured from +X toward +Z in radians. Speed is in m/s. The two specials start with a full meter. Each row of `frames` holds an action mask for the given tick count. Bits 1, 2, 4, 8, 16, 32 and 4096 mean push, brake, left, right, ollie, Smart Trick and Classic grab. Playback derives each press and release.

Advance the first `pre` ticks before exposing a frame. Then advance two ticks per frame at 30 fps, or one tick for a slow shot. The camera interpolates world-space eye offsets from `from` to `to` and looks at the skater plus `focus`, with vertical FOV in degrees. The tests replay every shot twice, check collision rays, verify scores and compare exact cut positions through the warehouse, halfpipe, crates, airboat and landing sequences.

Review the entire edit before replacing both files under `public/assets/art/films/`. Update their provenance, run the checks again and exercise both playback paths. Both MP4s contain only AVC video. Track 01 streams independently as the clock for both renditions. The [test park timeline](testpark.json) and its replay test remain available. Use that earlier revision for its original capture tools.
