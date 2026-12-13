# P5.5 playtest · Camera, vert, rails and stage textures

Role: Master

Sprint: [P5.5 playtest](../sprints/P55-playtest.md)

## Tasks

- Engine Engineer, camera. Extend [S01](S01-engine.md) with preset framing and active-play input. Cover desktop, touch, dialog focus, free camera, restart and disposal.
- Engine Engineer, physics. Extend [S02](S02-engine.md) with halfpipe launch and return tuning and [S03](S03-engine.md) with directional rail assistance. Preserve golden replays for unaffected lines. Check heights, scores and modes on the real stage.
- Environment Artist. Update the environment brief and dossier template to document image_gen originals.
- Master. Integrate the inputs and tuning, review physics and camera, revise level design, provenance and controls documentation, then verify both bases and public Pages.

## Files

AGENTS.md, README.md, art/AGENTS.md, docs/references/_template.md, docs/sprints/, docs/tasks/, tools/provenance/, tools/levels/, tools/engine/, data/, src/, tests/. Use the README sections covering controls, physics, tricks, art, provenance, budget and releases.

## Acceptance

```sh
npm run check && npm run levels:check && npm run audio:check && npm run build && npm run test:e2e
npm run test:live
```
