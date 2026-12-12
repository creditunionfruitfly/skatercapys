# Test Park · Stage 0

This is an original, dimensioned lab for comparing skate physics. It has no real-world namesake, borrowed imagery, letters, Golden Yuzu or hazards. Industrial silhouettes, scoring marks and paint bands establish scale. The grey box uses flat color throughout. No signs or textures are present. The dossier template still applies to each named place.

## Layout

Meters, Y up, X forward, Z right. Center is (0, 0, 0). Spawn at (−22, 0, 0) looking down the long +X line. The concrete slab spans X ±32 and Z ±24. Use the yellow center marks to check distances. White transverse bars indicate gap pairs.

| Feature | X | Z | Height |
| --- | --- | --- | --- |
| Quarter pipes q1 to q4 | Feet at 28, 27, 26 and 25. Coping at 29 | Centers −18, −9, 0 and 10, each 8 wide | 1, 2, 3 and 4 |
| Halfpipe | Feet at −20 and −7. Coping at −23 and −4 | −22 to −12 | 3 |
| Spine | Feet at 6 and 11. Coping at 8 and 9 | 8 to 16 | 2 |
| Steel rails 1–5 | −12 to −4 | 5, 9, 13, 17 and 21 | 0.30 to 0.90 in 0.15 steps |
| Wall | −14 to 4 | −7 to −7.4 | 3 |
| Ledge | 7 to 16 | −6 to −5 | 0.6 |
| Stripe gap | 1 to 4 | −2 to 2 | Ground |
| Rail gap | −13 to −3 | 4 to 6 | Rail 1 |

Each transition is a circular quadrant with radius equal to height, tessellated into 32 segments. The spine pairs opposite lips 1 m apart. Rail 1 is the 5 cm diameter tunneling fixture. Sweep perpendicular to its center at X −8, Y 0.3.

## Export

Run `python art/stages/testpark/build.py` with Blender's `bpy==5.3.1` from the repository root. The script builds meshes and authors the two-point poly splines in Blender, exporting their control points in glTF extras. It writes `public/assets/art/stages/testpark/park.glb`. Resolve the logical asset `art/stages/testpark/park.glb` through the manifest. Run `npm run levels:check && npm run check`.

- Only `surface_*` meshes render. Each carries a rolling material and vertex colors. Hide and index the `col_*` meshes as collision. A ramp's extras include its foot X, center Z, width, height and signed X direction of ascent.
- Grindable `rail_*`, `ledge_*` and `coping_*` markers carry `material` and a flat `points` array of XYZ world coordinates. Coping adds the signed ascent direction.
- `spawn_*` positions mark board contact with yaw in radians. Paired `gap_<id>_start` and `gap_<id>_end` markers use center coordinates and full XYZ extents in `size`.
- Future exports reserve `letter_<letter>_<n>` starting at 1, `yuzu_golden`, and `hazard_water` with a volume size.
