# S07 · Coverage and intro

Role: Engine Engineer

Sprint: [S07](../sprints/S07.md)

## Goal

Verify the complete animation inventory and the 45 trick replays, then capture and ship the test park cut per [P3-film](P3-film.md).

## Files and verification

Use src/, data/, tests/, tools/engine/ and the README sections covering Spike, controls, skate physics, scoring, animation inventory and budgets. Attach Low timing and relevant replay or paired look-dev evidence. Preserve provenance and test the normal and decoy bases.

```sh
npm run check && npm run audio:check && npm run levels:check && npm run build && npm run test:e2e
```
