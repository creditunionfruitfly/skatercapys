# P3-film · Test park intro

Role: Engine Engineer

Sprint: [P0.5 and filming sequence](../sprints/P05.md)

Depends on: Reviewed P1 through P3 including both LODs, animation inventory and all 45 trick replays

## Goal

Capture 45–60 seconds of real test park gameplay. Open on wheels, shoes and pushing, then show the pop-up, carve and kickflip. Cut through grinds, manuals, grabs and vert transfers to Swoop Flip and Yuzu 900. End on a clean landing and head flick. Store seeded 60 Hz inputs, camera timeline, render instructions and provenance. Render offline at 1920×1080, 30 fps with overlays off. Encode a silent fast-start MP4 and synchronize Track 01 separately. Enable the intro and Replay Intro together. Test immediate Skip, muted autoplay, first interaction, music continuity, reduced motion, media errors and direct park entry without movie requests.

## Files

tools/engine/, art/films/, public/assets/, src/ui/, src/audio/, data/flags.json and tests/e2e/

## Acceptance

```sh
npm run check && npm run build && npm run test:e2e && npm run test:live
```
