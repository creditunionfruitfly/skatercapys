# S02 · Transitions and rigging

Role: Engine Engineer

Sprint: [S02](../sprints/S02.md)

## Goal

Model 70° vert departure and return, reverts, spine transfers, acid drops, collision bails, shake-off and nearest-safe respawn. Test 3 m vert at 10 m/s.

## Files and verification

Use src/, data/, tests/, tools/engine/ and the README sections covering Spike, controls, skate physics, scoring, animation inventory and budgets. Attach Low timing and relevant replay or paired look-dev evidence. Preserve provenance and test the normal and decoy bases.

```sh
npm run check && npm run audio:check && npm run levels:check && npm run build && npm run test:e2e
```
