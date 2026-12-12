# S01 · Flat ground and silhouette

Role: Engine Engineer

Sprint: [S01](../sprints/S01.md)

## Goal

Hold push, brake and carve on metric slopes. Charge the ollie. Test both landing limits, fakie and deterministic replays. Add a damped 75° chase camera with wall checks.

## Files and verification

Use src/, data/, tests/, tools/engine/ and the README sections covering Spike, controls, skate physics, scoring, animation inventory and budgets. Attach Low timing and relevant replay or paired look-dev evidence. Preserve provenance and test the normal and decoy bases.

```sh
npm run check && npm run audio:check && npm run levels:check && npm run build && npm run test:e2e
```
