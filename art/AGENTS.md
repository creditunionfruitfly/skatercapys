# Character and environment art

- Character owns `characters/`, `concepts/` and `ui/`. Environment owns `stages/<stage-id>/` and `docs/references/<stage-id>.md`. Use stage ids from `data/stages.json`. Keep source and runtime binaries in Git LFS. Add `<file>.prov.yaml` to every asset, including exports in `public/assets/art/`.
- Use `concepts/spike-concept.jpg` and the README palette. Keep characters low-poly and flat-shaded. Show Spike pushing on four legs and riding on two. Preserve the hair swoop, head flick and swinging wallet chain.
- Use one skeleton in `characters/rig/skeleton.json` for both stances. Bone changes need an ADR. Pair `spike.<group>.<name>` and `board.<group>.<name>` clips by length at 30 fps.
- Before blocking out a named place, write its dossier using `docs/references/_template.md`. Keep links only. Never ship, trace or reconstruct from Google imagery. Use licensed photos, credit CC BY work in `CREDITS.md` and have Brazilian Portuguese signage reviewed. Follow the originality and sensitivity rules in the root guide.
- Work in meters. Export the README collision, grind curves, gap pairs, collectibles, spawns, hazards and surface tags. Keep each stage within 30k collision triangles, 120k visible, 250k total, four 2048² lightmaps and 25 MB.
- Run `npm run check` and `npm run levels:check` for stages. Include both stance views for character work and a live skate check for stage work.
