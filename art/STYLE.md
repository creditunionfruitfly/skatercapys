# Spike style guide · v0

Use [the owner's concept](concepts/spike-concept.jpg) for silhouette and [the rig contract](characters/rig/skeleton.json) for scale. Work in meters. Local +X points toward the nose, +Y up and +Z right. Root sits on the ground under the deck center. The board follows Root independently of Hips. Keep this hierarchy across poses and LODs. Changing a bone name requires an ADR.

## Proportions and contact sheet

![Push and ride placeholders on a ten-centimeter grid](characters/capsule.png)

| Measurement | Push | Ride |
| --- | --- | --- |
| Collision radius | 0.30 | 0.30 |
| Center segment | X from −0.26 to 0.26 at Y 0.36 | Y from 0.30 to 0.80 |
| Collision span | 1.12 long, top at 0.66 | 0.60 wide, top at 1.10 |
| Front paws | Near nose bolts at X 0.27, Z ±0.07 | Arms open for balance |
| Shoes | Left on deck at X −0.19, right pushing on ground clear of deck | Straddle center at X ±0.19 |

The 0.88 × 0.25 deck has its grip surface at Y 0.105. Ground probes are below the wheels at X ±0.27 and Z ±0.106. The stage loader keeps `Board` visible and toggles `Quadruped` and `Biped`. These three rigid test meshes show pose, facing and contacts. Use the segment data for collision. Rebuild from the project root with `python art/characters/capsule.py` in a Python environment with bpy 5.3.1. The board costs 192 triangles and each proxy costs 396.

Keep the barrel torso and blunt muzzle readable in profile. Set the elbows wide on all fours. After two pushes past 35% of maxPush, blend up over 12 frames at 30 fps. Bend knees, plant soles and turn the head toward the nose. Pop immediately on an early ollie. A bail ends on all fours. Preserve four front digits and three hind toes inside each shoe.

## Facets and palette

Build broad flat planes along the cheeks, haunches and shoulders. Break the silhouette with small round ears, a heavy diagonal fringe over one eye, hoodie collar, cargo pockets and broad soles. Keep hard face normals and group value shifts by plane. The dark hoodie opens over striped fabric. Preserve the tee below the removable hoodie. Target 2,500 body triangles, 1,000 clothes and shoes, 400 hair and 600 board. Target 2,000 triangles for the second LOD.

| Material | sRGB swatches |
| --- | --- |
| Fur in light, midtone and shadow | #C99A6A · #966747 · #6C4E3C |
| Muzzle | #4F3D35 |
| Hair and highlight | #2B211D · #52433D |
| Hoodie and tee stripes | #4D463F · #705745 · #2C211A |
| Cargo shorts and grip | #2F2E2B |
| Chain | #ABA8A5 |
| Shoes | #2D2723 · #E7D8C0 |
| Wheels and maple deck | #BE564C · #B48F6B |

Skin `Hair_EmoSwoop_SM` to three four-joint chains under Head. Keep the eyes readable through head flicks. Pin the ten links of `Chain_Sim` between BeltPin and PocketPin on the right hip.

Use the exact 45 pairs in `data/tricks.json`. Each `spike.<group>.<name>` and `board.<group>.<name>` shares duration and contacts at 30 fps. Engine and Character agreed to include triple heelflip plus double and triple varial kickflip, impossible and pop shove-it alongside the eight core flips. Author locomotion in place with `extras.authoredSpeed`.
