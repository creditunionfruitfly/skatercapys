<!-- Generated from AGENTS.md by .github/scripts/gen-pr-template.mjs. Edit AGENTS.md, then rerun the script. -->

## Role

<!-- Choose one of master, engine, character, environment, sound -->

## Task

<!-- docs/tasks/S<nn>-<k>.md -->

## What changed

## Frame and download impact

<!-- Report Low tier frame time (ms), fps and download change (MB), or "none" for no runtime change. -->

## Flags

<!-- Flags added to or removed from data/flags.json, or "none". -->

## Evidence

<!-- Screenshots and test output. CI keeps the smoke-test screenshots as a run artifact. -->

## Sign-off

The role that owns each touched path ticks its box. Agents share one GitHub account, so GitHub reviews can't do this.

- [ ] **master** — `/*`, `.github/**`, `data/**`, `docs/*.md`, `docs/sprints/**`, `docs/tasks/**`, `docs/reference/**`, `audio/music/**`, `tools/provenance/**`
- [ ] **engine** — `index.html`, `src-tauri/**`, `src/**`, `tests/**`, `tools/engine/**`, `tools/levels/**`, `docs/decisions/**`
- [ ] **character** — `art/characters/**`, `art/concepts/**`, `art/ui/**`, `public/assets/art/characters/**`, `tools/art/**`
- [ ] **environment** — `art/stages/**`, `docs/references/**`, `public/assets/art/stages/**`
- [ ] **sound** — `audio/sfx/**`, `audio/ambience/**`, `public/assets/audio/**`, `tools/audio/**`
- [ ] **engine + master** (shared) — `data/physics.json`
- [ ] **master + engine + character** (shared) — `data/tricks.json`
- [ ] **engine + character** (shared) — `src/skater/**`
- [ ] **engine + environment + character** (shared) — `src/render/shaders/**`
- [ ] **engine + sound** (shared) — `src/audio/**`
- [ ] **master + sound** (shared) — `audio/music/**`

## Definition of done

- [ ] The acceptance command passes and CI is green
- [ ] Owners of every touched path signed off
- [ ] The Low tier holds 60 fps, with numbers in the pull request
- [ ] Physics or trick changes update their tests and golden replays
- [ ] Works under `/skatercapys/` in `npm run preview`; unfinished work is flagged
- [ ] Stage work passes `levels:check` and updates its reference dossier
- [ ] New assets have provenance; no Google imagery, real brands or borrowed IP
