# ADR 0001 · Start from the Tuxedo Cafe baseline

**Accepted** on 2026-12-12 for [decision D1](../../README.md#technical-decisions). Implemented in [S00-1](../tasks/S00-1.md).

## Context

The games share a browser toolchain and a public playtest pipeline. Reusing the tested Pages paths, WebGL smoke tests, Git LFS rules and asset checks gets a working build online during Foundation.

## Decision

Clone the Tuxedo Cafe M0 bundle at `bf99bd68c0299357ca4111de4c7fe119d941835f` (`bf99bd6`) and retain its history. Point `origin` at `creditunionfruitfly/skatercapys`. A common ancestor makes it easier to review and cherry-pick fixes across the games. When two games need the same fix, move their shared code into one package.

## Consequences

Keep the pinned packages and actions. Change project identity, deployment paths and the role registry. Replace the café scene, cat data, chores and economy simulation with the test park preview, skating data, art and audio conventions, owner assets and sprint records. The engine will run at 60 Hz. [ADR 0002](0002-shared-asset-pool.md) records the hosting changes required by larger stages and music.
