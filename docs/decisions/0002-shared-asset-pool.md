# ADR 0002 · Share assets across live builds

**Accepted** on 2026-12-12 for [decision D15](../../README.md#technical-decisions). Implementation belongs to [S00-3](../tasks/S00-3.md).

## Context

A full build is about 390 MB, including 300 MB of stages and 60 MB of music. Three independent copies would exceed the 1 GB Pages allowance. The current `?v=<hash>` URLs refresh caches but still require a separate copy per build.

## Decision

Freeze snapshots only at phase gates. A `v0.<n>.0` tag opens gate `n`. Keep the newest patch of each of the two most recent gates live at `/skatercapys/m<n>/` alongside `main`. Older snapshots remain downloadable as `site-m<n>.zip` on GitHub Releases.

Each build writes a manifest from logical paths to `pool/<sha256>.<ext>` using the full digest of the file bytes. Each release archive includes its own pool so it remains usable on its own. During deployment, `.github/scripts/assemble-site.mjs` combines the pools from `main` and the selected snapshots at the site root, keeping one copy of identical content. Each build retains its own manifest and `version.json`. List only live builds in `builds.json`.

## Consequences

A changed texture gets a new URL while a frozen gate keeps its old bytes. Resolve the pool relative to the site across main, snapshot and decoy bases. Rebuild from the selected inputs on each deploy to drop unreferenced files. A missing selected snapshot or asset must fail assembly. Verify the assembled size and URLs before deployment. The Master signs off on workflow and assembly changes.
