# S06 · Specials

Role: Engine Engineer

Sprint: [S06](../sprints/S06.md)

## Goal

Validate every seeded input and animation selection, including sustained states, wallrides and transition exits. Keep the prototype gate closed until the complete Stage 1 checks pass.

## Files and verification

Use src/, data/, tests/, tools/engine/ and the README sections covering Spike, controls, skate physics, scoring, animation inventory and budgets. Attach Low timing and relevant replay or paired look-dev evidence. Preserve provenance and test the normal and decoy bases.

```sh
npm run check && npm run audio:check && npm run levels:check && npm run build && npm run test:e2e
```
