# Free Skate collision follow-up

Role: Engine Engineer

Sprint: [P5.5 playtest fixes](../sprints/P55-playtest.md)

## Goal

Keep Spike on the exposed side of the collision mesh in Test Park and Pantanal. A player who misses a spin on vert should slide down the curve, remount on the flat and ride away. A second push into a cramped space must leave a route out.

## Acceptance

- Play both ordinary spawn traces in `tests/physics/escape-replay.json`. Both must remount without a reset. Check glancing impacts, a slow rollback at each ramp toe and recovery from under the deck.
- Check the warehouse pocket, the narrow gap between quarter-pipes and the tall rails after a fall. After two seconds of sustained pushing without progress, turn back if there is room to ride out. Use the nearest spawn if wedged. Leave idle, braking and lip holds alone.
- Run `npm run check`, `npm run levels:check`, `npm run audio:check`, `npm run build` and `npm run test:e2e`. Repeat the two missed-spin routes on the published build.
