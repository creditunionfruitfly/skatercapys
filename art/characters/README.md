# Spike production

Use Python 3.13 with Blender’s `bpy==5.3.1` and the repository’s pinned npm packages. Run from the repository root with hydrated runtime LFS files. The authoritative mesh and action sources are the Python builders. The owner’s concept and [style guide](../STYLE.md) set the visual targets.

```sh
python -B art/characters/rig.py
python -B art/characters/motion.py
node tools/art/check-spike.mjs
node tools/art/review-spike.mjs
```

`spike.py` builds the facets, colors and named skin weights in millimeters. `stance.py` defines the bind pose and four-legged contact targets. `rig.py` checks the [40-joint hierarchy](rig/skeleton.json), normalizes coordinates to meters and writes two meshopt GLBs. The first has 4,068 triangles including the board. The second has 2,000. Each has four skinned meshes. The game adds ten instanced chain links and deforms the three swoop clusters at runtime.

`motion.py` and `trick_motion.py` build 30 fps Blender actions in place. Both LODs share `motion.glb`. The 111 Spike actions include all 68 deck pairs and 43 independent actions. The deck follows physics on a bail. A trick's base id is the single shot or hold. Append `-enter` and `-exit` for the five-frame transitions and `-right` for the mirrored wall line. Spin and lean, ear flicks and both hair gestures contain rotation overlays.

## S07 pose review

Compare the [LOD0 contact sheet](review/s07-lod0.png) and [LOD1 contact sheet](review/s07-lod1.png). The review script writes both to `test-results/` at 34% of each move's duration. The camera fits the skinned silhouette. These previews isolate the paired actions before procedural effects, velocity and stage placement. Compare [four-legged pushing](review/s02-push.png), [riding](review/s03-ride.png), [pop-up](review/s03-pop.png) and [slide](review/s04-slide.png) on the fixed grid for scale.

Inspection led to stronger knee cuff weights, a counterlean on both steep stalls and more deck clearance on the three impossible variants. The checker samples each held grab, grind, lip and manual at 60 Hz. Maximum ankle drift in board space was 0.134 mm across the 19 holds. It also tests the clip pairs, rotation totals, contact timing, joint names, board isolation during recovery and both triangle budgets.
