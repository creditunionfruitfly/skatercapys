# S04 · Scoring and recovery

Role: Engine Engineer

Sprint: [S04](../sprints/S04.md)

## Goal

Resolve both layouts from buffered input. Implement combos, repetition, spin, bank and bail, special meter and HUD. Keep the engines pure and feed them recorded frames.

## Files and verification

Use src/, data/, tests/, tools/engine/ and the README sections covering Spike, controls, skate physics, scoring, animation inventory and budgets. Attach Low timing and relevant replay or paired look-dev evidence. Preserve provenance and test the normal and decoy bases.

```sh
npm run check && npm run audio:check && npm run levels:check && npm run build && npm run test:e2e
```
