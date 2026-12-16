# Stage 6 — Capivarão Bowl

Environment Artist, 2026-12-12. Pre-blockout brief for Maracanã Stadium. References stay linked only.

## Sources to study

- [Wikipedia](https://en.wikipedia.org/wiki/Maracanã_Stadium) for context and the site’s broad profile.
- [Wikimedia Commons](https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Maracan%C3%A3%20Stadium) for material and color studies. No Commons photographs shipped.
- [Maps](https://www.google.com/maps/search/?api=1&query=Maracan%C3%A3%20Stadium), [Earth](https://earth.google.com/web/search/Maracan%C3%A3%20Stadium) and [street-level study](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.912,-43.230) are viewing links for scale and approach only. Interactive views were unavailable in the build environment. No tracing, reconstruction or generator inputs.

## Keep

The ring of raked seats and thin canopy frame a broad open pitch. Bowl bands should read from the opposing goal.

## Change for skating

Turn the pitch into a contest park. Place an accessible goal lip on the run-in, gold vert walls beside the bleachers and a spine in front of a replay screen. The Goalie Lip-Stall approach faces down the start lane. Follow the CAPY route between the central approach, the technical return and the perimeter.

### P8 revision, 2026-12-15

Paired banks and steps enter the stands at 2.8 m. They climb again behind the spine to a 4.25 m concourse facing the trophy. Across the pitch, two podiums and a second stair rail reach the 3.55 m halfpipe decks. The marked grass strips beside the goal and trophy lead back to the pitch. See the [route walkthroughs and replay inputs](../review/p8/city.md).

## Leave out

No match scores, crests, real stadium identity or sponsors. Keep real people, brands and logos out of the course.

## Textures

| Surface | Source | License | Sidecar under art/stages |
| --- | --- | --- | --- |
| Main deck | Poly Haven | CC0-1.0 | sao-paulo/textures/concrete.ktx2.prov.yaml |
| Transitions | Poly Haven | CC0-1.0 | pantanal/textures/ply.ktx2.prov.yaml |
| Metal | Poly Haven | CC0-1.0 | pantanal/textures/hull.ktx2.prov.yaml |
| Baked light | Blender Cycles | original | capivarao/textures/sun.webp.prov.yaml |

## Signage and checks

Pictograms and numbers only. Portuguese gap labels await Brazilian playtester review. Check skating, sensitivity and geometry against the release checklist.

## S23 baseline from the owner

On public 0.3.9 revision 1 the Free Skate entry ran straight across the open green field toward the trophy quarterpipe, with no observed bail before pausing. Preserve the clear stadium, stands, side ramps and trophy silhouettes. Give the open center interesting optional lines without closing the readable approach. Check that the new low-poly fans read as capybaras from the field as well as near the stands. This was one visual and travel sample on the public version.

## S23 · Volta olímpica

Keep the existing centre lane to the striped goal clear. Two short banks frame the centre circle. On the south touchline, beyond Kick Off, the stands open into a second concourse. The new wings climb behind the trophy and meet split bridges under a giant floating football. Give riders a high medal rail, a lower roll-through and an exit back to the pitch. Keep the original three circuits, replay board, roof, gap volumes and gold approach intact. Mark the new turn-ins with chevrons and repeated sun emblems. Lower routes should pass beneath the bridges without crossing solid supports.

Replace painted seat blocks with original low-poly capy supporters facing the court, layered in front and back rows. Vary poses, coats, scarves and pennants. Keep the waving silhouettes outside the riding envelope. Bake a small vertex animation texture at load for gentle idle motion, jumping cheers and crouched reactions. Freeze cheering and idle motion together when reduced motion is selected. Check the foreground and background against the skyline from both halves of the pitch.

The stands and roofs follow the viewing-only references above. The airborne football, floating medals, painted ribbons and cheering supporters are new fictional artwork. Retain the existing licensed concrete, hull and timber plates. No real match, club colors arranged as a crest, advertisements or spectator images.

### S23 route notes

- **Normal entry.** Keep pushing straight toward the gold cup for the original goal quarterpipe. The short side banks and their rails flank this line. The original scoreboard concourse, bench, trophy bowl and sideline routes remain open.
- **Victory lap** (`victory`). Push up the gold wing until the first green arrows, about 4.7 seconds from rest. Turn left onto the high gold span or continue to the second set of arrows for the mint dip. Cross under the suspended football, then take the far left down to the field. Both spans can be ridden in reverse from the opposite wing. The crown reaches 7.65 m. The mint route runs from 6.55 m down to 5.30 m and back up.
- **Medal rail** (`medal`). Hold push for about 3.1–3.4 seconds, hold Ollie for about 0.13 seconds, release and press Grind. Use left and right to balance across the crest. The red rail finishes on the descending bank, leaving space to land before the turn. Default desktop controls use Up to push, S to ollie and W to grind. Classic uses Up, Space and L.
- **Parade stairs** (`parade`). Follow the 1 in 5 ramp next to the long staircase. Turn right at the top to join either bridge. The steps share their grade with the bank. Their red handrail is a separate grind.
- **Drum line** (`drums`). Roll straight across all three pads, then turn left before the gold wing to return to the field. The low rail beneath the crown links the open ends. A 2 m slot between the bridges drops into this area. Use the outer passages to come back out.
- The three smaller kickers at the front of the stairs run parallel to the touchline. The white rail beside them marks the approach from the pitch.

### Local verification

The S23 export contains 3,052 collision triangles, 33 authored grind lines, six gap pairs, one 1024² lightmap and 539 capy supporters. Four close variants and four upper-tier variants use eight instanced draws. Counting every seat gives 109,591 triangles for the complete stadium. The isolated Chromium overview measured 110,815 triangles and 26 draws with the sky and signs. Switching on reduced motion held the same bench image across 41 ticks. The close-ups showed raised paws, flags, a visor, a scarf and headbands. The view from the normal start kept the floating ball aligned over the cup with the sign to its right.

`tests/physics/capivarao.test.ts` drives both layouts through the two spans both ways, the stairs approach, low return, forecourt, clean and missed drops and the medal grind. It also checks the real crowd count, triangle budget, animation uniforms, reduced motion, retry and texture disposal. The wider regression suite covers the three heats, signatures, letters and the scoreboard replay. These automated routes and isolated renders still need hands-on review, including the two turns on touch controls, Portuguese labels and Low performance on actual devices.

### S23b · Outside rail follow-up

The S23 review snapshot used separate scoring lines for the two teal slopes and the white rail at the back of the mint bridge. A rider could still roll along the visible tube after the first join but lost the grind. In the follow-up, all three painted sections share one 55 m horizontal scoring line. This leaves 31 distinct lines in the park. The physical rails, painted supports, bridge geometry, lightmap, six gaps, career objectives and original loops stay in place.

From `dip`, push up the mint approach and steer slightly toward the far stands. Straighten up as the level wooden landing begins. Pop onto the teal rail before it turns white. Stay balanced through the dip and the second color change to ride back onto the gold apron. The regression replay catches the rail about 12 m left of centre and holds a continuous grind for just over 40 m in Smart and Classic. The original S23 review snapshot is unchanged.
