# Tour production kit

The Environment Artist authored the campus geometry in `course.py`. Stops after São Paulo use the same exporter. Each has a separate course, lights and [reference brief](../../../docs/references/) with level-specific silhouettes and routes.

## Build from the repository root

Use the two environments described in the [Pantanal rebuild](../pantanal/README.md). Install Blender's Python module 5.3.1 with NumPy in one environment and Pillow 13 in another. Put Basis Universal 1.16.3 on PATH for the two plate authoring steps. Replace the interpreter names below with local paths. Use a different cache for each concurrent Blender process.

```sh
cache=$(mktemp -d)
python-pillow -B art/stages/pantanal/plates.py "$cache"
python-pillow -B art/stages/sao-paulo/plates.py "$cache"
python-bpy -B art/stages/sao-paulo/build.py 2 "$cache" python-pillow
npm run levels:check
```

Substitute the stage number for 2. Use `--blockout` after the last argument to export geometry alone, then rebuild normally before shipping. The cache holds the WebP variants of the CC0 diffuse textures. The stage sources include their mipmapped KTX2 masters and provenance. Copacabana’s original wave pattern uses the concrete diffuse variation beneath a mathematically curved tessellation.

The exporter stores stage-specific lighting in a single 1024² linear RGB WebP. Deck UVs occupy the upper 690 pixels before vertical image inversion. Separate strips below them unwrap the curved transitions. The remaining white texel supplies uncharted faces. Animation pivots stay out of the bake. Mesh names, collider material tags and trigger extras feed the normal loader directly.

## Routes

Each stop opens facing +X, with its own signature line ahead. The `spawn_*` markers identify related practice routes and alternate entries. The numbered entries in each course's `gap` calls correspond to the bilingual list in `data/stages.json`, starting at zero. Read each course's `pickups` list in letter order. Its second argument positions the golden yuzu.

| Stop | Opening line | Technical loop | Perimeter return |
| --- | --- | --- | --- |
| 2 | Gym roofs | Courtyard patrol and granite tables | Two school wings and canteen hatch |
| 3 | Unlock the tower by sweeping the umbrellas | Mosaic ledges, bowl and busker | Promenade outside the kiosks |
| 4 | Two roofs across a brick alley | Low wires under moving kites | Tank drop and washing lines |
| 5 | Headwater descent and mist jump | Linked catwalks | Return beneath the turbine pipes |
| 6 | Hold the goal crossbar | Trophy halfpipe and replay spine | Bleachers and control box |
| 7 | X-ray scanner | Baggage carousel and walkway | Escalator and apron |
| 8 | Jackpot rim | Velvet rope link | Extended felt pad |
| 9 | Moving cabin roof | Cable across the peaks | Glass observation terrace |
| 10 | Piranha river | Three spring leaves | Log and treehouse |
| 11 | Dome drop | Manual into marble | Four reflecting pool rails |
| 12 | Cloud launch | Hot-spring geysers | Twin lava walls |
