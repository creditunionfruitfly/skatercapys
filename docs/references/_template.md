# Stage N: Stage name — reference dossier

Written by the Environment Artist before blockout (AGENTS.md golden rule 4). Keep study references as links only. Leave screenshots and downloaded reference images out of the repository.

- **Stage:** N. Stage name
- **Real place or places:**
- **Written by and date:**

## Sources to study

| Source | Link | What to take from it |
| --- | --- | --- |
| Wikipedia | | History, dimensions, materials |
| Wikimedia Commons | | Photos to study; note each file's license if it might ship |
| Google Maps, Earth or Street View | | Study layout, scale and sightlines by eye only. Never trace, copy or supply this imagery to a generator. |
| Owner photos | | Surfaces that may ship as textures (`original`) |

## Keep

Silhouette, materials, colors and the scale cues that make the place recognizable.

## Change for skating

Layout changes, invented lines, where the signature gap and the letters go.

## Leave out

Brands, logos, liveries, crests, religious figures, real people, anything that would read as a crime or poverty trope.

## Textures

| Surface | Source | License key | Sidecar |
| --- | --- | --- | --- |
| | Poly Haven, ambientCG, owner photo or Commons file | `CC0-1.0`, `original` or `CC-BY-4.0` | |
| | Original `image_gen` texture and the locality references that informed it | `original` | |

Environment Artist agents may generate original photographic textures with `image_gen`. Link the relevant locality sources above and describe the surface details you used. Preserve any third-party license obligations and credit CC BY work in `CREDITS.md`.

Example `planks.png.prov.yaml` for a generated texture. Substitute the actual source, date and prompt for each run.

```yaml
source: Original pier planks based on the owner photo linked under Sources to study
tool: image_gen
date: 2026-12-12
license: original
author_role: environment
prompt: Seamless overhead photograph of sun-bleached timber planks, gray grain, rust stains around nail holes, even diffuse light.
```

## Signage

Every sign's text, in Brazilian Portuguese, and who reviewed it.

## Checks

- [ ] Sensitivity review by:
- [ ] `npm run levels:check` passes
