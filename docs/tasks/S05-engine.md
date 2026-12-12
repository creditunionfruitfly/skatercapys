# S05 · Gap lines

Role: Engine Engineer

Sprint: [S05](../sprints/S05.md)

## Goal

Read ordered gap volumes, award named gaps once per crossing and update the combo and HUD. Verify reversals, repeated crossings and cancellation on bail.

## Files and verification

Use src/, data/, tests/, tools/engine/ and the README sections covering Spike, controls, skate physics, scoring, animation inventory and budgets. Attach Low timing and relevant replay or paired look-dev evidence. Preserve provenance and test the normal and decoy bases.

```sh
npm run check && npm run audio:check && npm run levels:check && npm run build && npm run test:e2e
```
