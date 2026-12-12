# Engine conventions

- Keep simulation in `core/`, `physics/`, `tricks/` and `skater/`. Stage and mode code owns the run. Rendering, animation, camera, UI and audio consume simulation state. Keep trick resolution and scoring pure.
- Use erasable TypeScript and explicit `.ts` imports. Keep tuning in `data/`. Branch unfinished features from off-by-default flags and use `?flags=` to test them.
- Step the simulation at 60 Hz. Above 10 m/s use two collision substeps. Interpolate for display. Read no wall clock in simulation and fork labeled streams from `core/rng.ts`. Physics and trick changes need tests and golden input replays.
- Read authored collision, rails, coping, ledges and gap volumes from stage exports. Keep Spike on all fours at spawn and after a bail. Pop up after two pushes at 35% of `maxPush` or immediately on an ollie.
- Target 60 fps on Low. Reuse scratch objects and dispose three.js resources. Include measurements and screenshots for visible work.
- Resolve files through `assetUrl` and `siteUrl` in `core/assets.ts`. S00-3 replaces the temporary hash query with the shared pool. Use query parameters for navigation and `skatercapys-<channel>` for versioned saves.
- Run `npm run check` and the task acceptance command. Exercise normal and decoy bases when changing URLs.
