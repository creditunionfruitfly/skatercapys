# Pantanal Halfpipe

The yard is an original 84 × 64 m timber pier in southern Brazil. See the [reference dossier](../../../docs/references/pantanal.md) for the visual brief and texture sources.

## Rebuild

Run from the project root. The Blender steps use Python with `bpy==5.3.1` and NumPy. The two image steps use a separate Python environment with Pillow 13 and `basisu` 1.16.3 on PATH. These are authoring tools only. Use a new temporary cache directory or reuse a directory containing the seven source images as `<asset-id>.jpg`.

```sh
stage=art/stages/pantanal
cache=$(mktemp -d)
python-pillow "$stage/plates.py" "$cache"
python-bpy -B "$stage/build.py" "$cache" --bake
python-pillow "$stage/irradiance.py" "$cache"
python-bpy -B "$stage/build.py" "$cache"
npm run levels:check
npm run check
```

Substitute the local Python interpreters for `python-bpy` and `python-pillow`. The first step fetches any absent diffuse images from Poly Haven. The last Blender invocation replaces the shipping GLB atomically. Add `--proof` to write `yard.glb` inside the cache instead. For geometry work only, `python-bpy -B art/stages/pantanal/build.py --blockout` replaces the runtime GLB with the untextured kit. Run the final three production passes before shipping.

## Art passes

- `yard.py` lays out the dock cuts, transitions, practice banks, lines, gap pairs and goal anchors. One metre is one game unit. X follows the roll-in, Y points up and Z points right. The water plane is 55 cm below the deck.
- `details.py` dresses the ramps and covered transfer lane. The hand-built sign, yuzu labels and deck markings use original geometry. `marsh.py` places foliage, islands, skiffs and houses with a local seeded generator. `fauna.py` builds the separate animal pivots and pickup models.
- `plates.py` removes low-frequency lighting variation with a periodically padded filter and matches the diffuse scans to the warm deck palette. It produces mipmapped 1024² UASTC KTX2 masters in `textures/` plus WebP siblings in the cache. The GLB embeds the WebP variants to work with the standard Three.js loader and avoid a transcoder download.
- `bake.py` bakes diffuse irradiance from the sun and sky in Cycles at 12 samples, two bounces and 24 texels/m. The deck and six curved surfaces have dedicated charts on a single 2048² second UV set. The unused corner supplies white to uncharted faces. `irradiance.py` filters the result with a small ambient lift and writes linear RGB without an sRGB transfer.
- `delivery.py` embeds each plate once. The glTF occlusion slot carries the linear `TEXCOORD_1` atlas. [wildlife.ts](../../../src/stages/wildlife.ts) uses the full RGB texture as a Three.js light map. The module also drives the sky, water, airboat fans, skiffs, birds, caiman and pickup motion from the fixed simulation tick.

## Routes

| Spawn | Line | Gap |
| --- | --- | --- |
| start | Ollie over the resting jacaré, or grind it to ride to the opposite pier | The Marshmallow Hop |
| warehouse | Transfer across the paired metre-high quarters | Warehouse Transfer |
| rails | Grind the three front rims of the yuzu crates | Yuzu Express |
| airboat | Hold the red rail towards the rusted hull | Airboat Alley |
| dock | Jump the narrow crossing facing +Z | Dock Skip |
| wetland | Jump the cut through the outer wharf | Over the Reeds |
| halfpipe | A three-metre transition at either end of the main wooden bowl | Practice |

The two 55 cm tables on the west loop provide a low-speed alternative. Free Skate hides the letter and golden fruit roots. See [the replay tests](../../../tests/physics/pantanal.test.ts) for deterministic routes over the exported geometry.

## Production checks

The final stage GLB is 10,353,984 bytes. Its 99,204 visible triangles, 2,412 collision triangles and single 2048² lightmap fit the stage limits. The collision kit includes a 3 m halfpipe, two 2 m metal quarters, a paired 1 m spine and the 55 cm practice banks. The cut at the dock is 3 m across. The gap through the reeds is 2.5 m across. The caiman carries the rider at 8 m/s, dipping to the water visually while the simulation remains on its authored line.

[Full circuit tests](../../../tests/physics/circuits.test.ts) drive keyboard input from the default four-legged start using both Smart and Classic. Each lap finishes rolling upright in the original direction within 12 cm of the roll-in. No test teleports, assigns speed or skips a turn.

| Lap | Ticks at 60 Hz | Required course features |
| --- | ---: | --- |
| Beginner | 392 | Ride onto the north practice table, roll off and round the packing area |
| Technical | 1,200 | Complete Warehouse Transfer and grind the shed rail |
| Wetlands | 1,729 | Clear The Marshmallow Hop, Dock Skip and Over the Reeds and return by the west bridge |

The Engine production preview measured 300 animation-frame intervals across push, pop-up, taxi and landing on Apple M5 Metal. Low rendered a 1366 × 768 view at 1161 × 652 internally. The sample averaged 60.00 fps, with 16.7 ms p95 and 16.8 ms p99. The representative frame used 35 draw calls and 103,024 triangles including Spike and postprocessing. First play transferred 15,855,836 bytes excluding music. This measurement covers the tested device and route.
