# P5.5 · Landscape touch

Role: Engine Engineer

Sprint: [P5.5](../sprints/P55.md)

## Goal

Make Pantanal Free Skate playable entirely with two thumbs. Adapt the Capy Casino radial stick to Spike's eight directions. Add a four-button Smart pad and a themed rotation guard. Keep the keyboard, gamepad, overlays and music working.

## Files

README.md, data/flags.json, data/strings/, src/main.ts, src/input/, src/ui/, tests/unit/, tests/e2e/mobile.spec.ts

## Acceptance

```sh
npm run check && npm run build && npm run test:e2e
```

Check the guard before loading, while loading and during play. Turn the device back, resume, then quit and launch again. Verify steering and trick input together, releases on cancellation, both languages, a 568 × 320 viewport, enlarged text, and a desktop without touch.
