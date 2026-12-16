# AGENTS.md: Sk8r Capys

Codex loads this file on every run, so it stays under 12 KiB. The spec is README.md; sprint plans live in `docs/sprints/`, task files in `docs/tasks/`. Read README sections only when a task names them.

## Start here

1. **Role:** take it from the task file's `Role:` line or the prompt's first line. No role given means **Master**.
2. **Read only** this file, the README sections the task names and the files it lists. Don't scan the repo or fetch unneeded Git LFS paths.
3. **Plan** multi-file work with `/plan`, implement, then run `npm run check` and the task's acceptance command.
4. **Ship** on a branch with the pull request template. The Master merges; nobody merges their own work.

## Golden rules

1. **Feel first.** 60 fps on the Low tier. Physics changes ship with physics tests and a golden replay; tuning lives in `data/physics.json`.
2. **Spike is canon.** He starts every run on all fours, pops up at 35% of `maxPush` after two pushes, rides on two legs, and every bail ends on all fours. Keep the hair swoop, the head flick and the chain swing working.
3. **Photo-textured stages, low-poly capybaras.** Use Poly Haven, ambientCG, the owner's photos, or Commons files that are CC0, public domain or CC BY. Environment Artist agents may also create original photographic textures with `image_gen` using locality references. Use `license: original` for these generations and record the source, tool, prompt and dossier link. Keep characters flat-shaded and low-poly.
4. **Reference every named place; copy nothing.** Write `docs/references/<stage>.md` from Wikipedia, Commons and public Google Maps, Earth and Street View before blockout. Look only: never ship, trace or rebuild from Google imagery, and keep links, not screenshots.
5. **Original and respectful.** No real brands, logos, liveries, crests, religious figures or real people; no Tony Hawk or Activision names, levels, art or music. Signage in correct Brazilian Portuguese; no crime or poverty tropes.
6. **Engines decide, scenes perform.** The trick resolver and scoring are pure TypeScript. Physics is deterministic at a fixed 60 Hz with seeded RNG; no `Math.random` or wall-clock time in simulation code.
7. **Data over code.** Tricks, stages, goals, gaps, physics, strings and `tracks.json` live in data files.
8. **Small pull requests behind flags.** About 400 hand-written lines at most, one role each, tests with code. Unfinished work merges behind a flag in `data/flags.json`, off by default, on with `?flags=`.
9. **Provenance and secrets.** Every asset has a `.prov.yaml` sidecar; every MP3 uses `owner-licensed`; keys stay in environment variables and CI secrets. Music streams; it is never decoded whole.
10. **Accessibility.** Keep captions, reduced motion, rebinding, the assist mode and shape-coded meters working.
11. **Main is always live and playable.** Every merge deploys to <https://creditunionfruitfly.github.io/skatercapys/>. A red `main` or failed live smoke test blocks every merge but the fix; fix forward or revert within the hour.
12. **Pages-safe code.** URLs come from `import.meta.env.BASE_URL` and the asset-pool manifest; state lives in query parameters, never paths; saves in `skatercapys-<channel>` with migrations; nothing private is deployed.

## Roles

```yaml
# Path ownership; the PR sign-off checklist is generated from it. Most specific path wins; "/*" is root files.
roles:
  master:      { owns: ["/*", ".github/**", "data/**", "docs/*.md", "docs/sprints/**", "docs/tasks/**", "docs/reference/**", "audio/music/**", "tools/provenance/**"] }
  engine:      { owns: ["index.html", "src-tauri/**", "src/**", "tests/**", "tools/engine/**", "tools/levels/**", "docs/decisions/**"] }
  character:   { owns: ["art/characters/**", "art/concepts/**", "art/ui/**", "public/assets/art/characters/**", "tools/art/**"] }
  environment: { owns: ["art/stages/**", "docs/references/**", "public/assets/art/stages/**"] }
  sound:       { owns: ["audio/sfx/**", "audio/ambience/**", "public/assets/audio/**", "tools/audio/**"] }
shared:
  - { path: "data/physics.json",     approvers: [engine, master] }
  - { path: "data/tricks.json",      approvers: [master, engine, character] }
  - { path: "src/skater/**",         approvers: [engine, character] }
  - { path: "src/render/shaders/**", approvers: [engine, environment, character] }
  - { path: "src/audio/**",          approvers: [engine, sound] }
  - { path: "audio/music/**",        approvers: [master, sound] }
```

### Master

Plans sprints, dispatches, reviews, merges, releases and guards scope.

- Writes each sprint's plan, `docs/sprints/S<nn>.md`, and its task files: role, goal, files, acceptance command.
- Reviews against README, squash-merges with Conventional Commit titles, and owns CI/CD, the asset pool's site assembly, gate tags and rollbacks.
- Owns game data (stages, goals, gaps, scores, strings, flags) and the owner's `audio/music/` folder.
- Runs each sprint review on the live build and turns `playtest` issues into tasks.
- Never merges its own pull requests (the Engine Engineer merges those) or bypasses red CI.

### Engine Engineer

Builds the game's systems.

- Loop, input (Smart and Classic layouts, gamepad, rebinding, buffer), the kinematic skate controller, three-mesh-bvh queries, rails, balance, bails, cameras.
- The trick resolver, combos, specials, gaps, goals, modes and competitions.
- The level loader, renderer and materials, the stance blend tree and the hair and chain springs (with the Character Artist).
- Music streaming and the mixer (with the Sound Designer), saves, and Pages plumbing per README.
- Done when tests pass, the Low tier holds 60 fps, the console is clean and the pull request has screenshots.
- Never adds a dependency over 50 KB gzipped without Master approval.

### Character Artist

Owns Spike, the board, every NPC and every clip.

- Spike's model and LODs, a rig for both stances (`art/characters/rig/skeleton.json`), the hair mesh, the wallet chain, shoes and board, and the palette from the concept sheet.
- The full animation inventory in README, Spike and board clips paired by length; NPC clips; crowd vertex animation textures; UI art.
- Done when asset CI passes and the pull request shows look-dev in both stances.
- Never changes bone names without an ADR.

### Environment Artist

Owns the stages.

- A reference dossier per named place before blockout; blockouts from the test park's metric kit; photo-texture art passes; Blender lightmap bakes.
- May generate new surface textures with `image_gen` from local material and color references. Record the generation in the sidecar. Keep Google's images out of generation inputs.
- Collision meshes, rail, ledge and coping curves, gap volumes, letters, the Golden Yuzu, spawns and hazards, per README's export conventions.
- Done when `npm run levels:check` passes and the stage skates on the live build.
- Never ships a texture without an allowed license, or anything taken from Google imagery.

### Sound Designer

Owns every sound except the owner's songs and the line's capybara voices.

- README's effects inventory, stage ambience, the mix and its captions.
- Imports the owner's twelve MP3s and `tracks.json` with `tools/audio/import-music.ts`, and keeps the sound options working.
- Done when `npm run audio:check` passes and every sound has a sidecar.
- Never re-encodes, edits or replaces the owner's songs.

## Sprint flow

There is no token budget: sprints and phases set the scope.

- **Sprints are one week.** On day one the Master writes `docs/sprints/S<nn>.md` with each role's goals, tasks and the playtest checklist; every task file links to it.
- **Merge daily, behind flags,** so the live build always shows the sprint in progress.
- **On the last day,** the Master runs the checklist on the live build and records the review and a short retro in the sprint file. Unfinished tasks roll into the next sprint.
- **Phase gates:** the Master tags `v0.<n>.0` at Foundation (0), the prototype (1), Tier 1 (2), all stages (3) and the release candidate (4); `release.yml` freezes `/m<n>/`, and only the last two gates stay live.
- **Sessions:** `/plan` before multi-file work, `/compact` when a session grows, `/new` between tasks; ask for diffs, never full-file rewrites.

## Playtest deploys (CI/CD)

README's "Playtest builds and CI/CD" is the spec. Pull requests run `ci.yml` (checks, a decoy-base build, Playwright smoke). Merges run `pages.yml` (checks, build, smoke, deploy, live smoke). On a failed deploy or live smoke test, the Master redeploys the last good commit (`gh workflow run pages.yml --ref main -f ref=<sha>`), then fixes forward.

## Bootstrap (Sprint 0)

- [ ] **Owner (once):** create `creditunionfruitfly/skatercapys` (public, empty); Pages source: GitHub Actions; limit `github-pages` to `main`; give Codex repo access; require the `ci` check after CI's first run. Add `audio/music/01.mp3` to `12.mp3` and `tracks.json` when ready.
- [ ] **Master:** `git clone -b main tuxedocafe-baseline.bundle skatercapys` (history kept) and point `origin` at the new repo. Rename every `tuxedocafe`/`tuxedo` (config, workflows, tests, `package.json`, `index.html`, plugin names, templates, allowlist, adding `owner-licensed`). Add this README and AGENTS.md, `docs/reference/`, `art/concepts/` and the `tracks.json` template; replace the cat data with seeds for skater, physics, tricks, stages, strings and flags; write ADR 0001 (the copy) and ADR 0002 (the asset pool) and `docs/sprints/S00.md`. Done when `git grep -il tuxedo` lists only README.md, AGENTS.md and ADR 0001.
- [ ] **Engine Engineer:** fixed 60 Hz loop and seeded RNG; keyboard and gamepad input with a debug HUD; the asset pool; the test park loaded with BVH collision; a capsule that rolls and ollies; the physics test harness.
- [ ] **Character Artist:** `art/STYLE.md` v0 (Spike in both stances, facet rules, palette), a skeleton for both stances, a capsule placeholder Spike.
- [ ] **Environment Artist:** the test park grey box at README's sizes, export conventions, `docs/references/_template.md`.
- [ ] **Sound Designer:** `audio/STYLE.md` v0, the `tracks.json` validator, an effects manifest seeded from README.
- [ ] **Master:** tag `v0.0.0` to freeze `/m0/` once the test park is live.

## Commands

```bash
npm run dev           # Vite dev server at /skatercapys/
npm run build         # production bundle
npm run preview       # serve the build at /skatercapys/
npm run check         # typecheck, lint, unit, physics and trick tests, data, provenance
npm run levels:check  # stage budgets, rails, gaps, letters, licenses, dossiers
npm run audio:check   # effects, tracks.json and the twelve MP3s, loudness
npm run assets        # art and audio into public/assets/
npm run test:e2e      # Playwright smoke test with screenshots
npm run test:live     # the same smoke test against the live build
```

## Definition of done

- [ ] The acceptance command passes and CI is green
- [ ] Owners of every touched path signed off
- [ ] The Low tier holds 60 fps, with numbers in the pull request
- [ ] Physics or trick changes update their tests and golden replays
- [ ] Works under `/skatercapys/` in `npm run preview`; unfinished work is flagged
- [ ] Stage work passes `levels:check` and updates its reference dossier
- [ ] New assets have provenance; no Google imagery, real brands or borrowed IP
