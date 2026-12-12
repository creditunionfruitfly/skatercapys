# P5-film · Pantanal replacement

Role: Engine Engineer

Sprint: [Pantanal Halfpipe](../sprints/P5.md) · [Filming sequence](../sprints/P05.md)

Depends on: P3-film and approved Pantanal Halfpipe art and gameplay in P5

## Goal

Repeat the P3 capture and delivery checks. Start in the wetlands and boatyard, enter the bamboo warehouse and wooden halfpipe, then cross the airboat ramps, crate lines and caiman gap. Land a signature Pantanal combo and special over the water before the title reveal. Replace the active film through the manifest. Preserve the test park cut in Git history. Review the new intro, Stage 1 Play entry and both routes live before closing P5.

## Files

tools/engine/, art/films/, public/assets/, src/ui/, data/flags.json and tests/e2e/

## Acceptance

```sh
npm run levels:check && npm run check && npm run build && npm run test:e2e && npm run test:live
```
