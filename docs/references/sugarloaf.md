# Stage 9 — Sugarloaf Summit

Environment Artist, 2026-12-12. Pre-blockout brief for Pão de Açúcar Rio de Janeiro. References stay linked only.

## Sources to study

- [Wikipedia](https://en.wikipedia.org/wiki/Sugarloaf_Mountain) for context and the site’s broad profile.
- [Wikimedia Commons](https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=P%C3%A3o%20de%20A%C3%A7%C3%BAcar%20Rio%20de%20Janeiro) for material and color studies. No Commons photographs shipped.
- [Maps](https://www.google.com/maps/search/?api=1&query=P%C3%A3o%20de%20A%C3%A7%C3%BAcar%20Rio%20de%20Janeiro), [Earth](https://earth.google.com/web/search/P%C3%A3o%20de%20A%C3%A7%C3%BAcar%20Rio%20de%20Janeiro) and [street-level study](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.949,-43.156) are viewing links for scale and approach only. Interactive views were unavailable in the build environment. No tracing, reconstruction or generator inputs.

## Keep

Granite dome profiles rise above the bay with a few sharp silhouettes of observation platforms and cable masts.

## Change for skating

Compress the journey into a cliff kicker across a break in the deck. Alternate routes follow a cable and a glass railing. Binoculars point to a distant construction site. The Gondola Roof Transfer approach faces down the start lane. Follow the CAPYBARA route between the central approach, the technical return and the perimeter.

## Leave out

Leave the Corcovado skyline in cloud. No religious icon, operator logo or copied gondola. Keep real people, brands and logos out of the course.

## Textures

| Surface | Source | License | Sidecar under art/stages |
| --- | --- | --- | --- |
| Main deck | Poly Haven | CC0-1.0 | pantanal/textures/deck.ktx2.prov.yaml |
| Transitions | Poly Haven | CC0-1.0 | pantanal/textures/ply.ktx2.prov.yaml |
| Baked light | Blender Cycles | original | sugarloaf/textures/sun.webp.prov.yaml |

## Signage and checks

Pictograms and numbers only. Portuguese gap labels await Brazilian playtester review. Check skating, sensitivity and geometry against the release checklist.

## P8 course pass · 2026-12-15

Elevated cable crossing, peak ramps and moving gondola roof above the lower causeway. The new line uses the existing material set. Geometry, landing marks and rail profiles are original. See the [ride guide](../review/p8/heights.md) for the tested connections.

## S25 local design input

The owner's 09–10 route concepts RTF is an original unmeasured draft. Connect the basin loop, station hub, corkscrew and forgiving switchback to a summit ring and scenic shoulder. Give a rail transfer visible run-out, with separate broad station and bowl descents. Test uncommitted basin and timed gondola approaches independently. One public straight-line bail establishes no general defect.

The owner reports entering the large rock. Reproduce separately from any camera obstruction. The S21b practice report used about 1.8 seconds of push and 1.3 seconds of brake, then a coast toward the mountain. Test the same input against scenery and Spike's body, and from all three views before and after the S25 route changes. An independent mistimed cabin approach ended at a landing ring. Verify the cabin, skywalk and missed-transfer recovery from reproducible starts without inferring a cabin fault.

## S25 · Gondola Braid

The [ride guide](../review/s25/summit.md) follows the owner's original route brief. A terrace at the moving cabin leads to a second cable station under a curved teal roof. The long ascent, a climb through the corkscrew and an inlet shortcut meet an upper circuit around solid granite. Two wide returns lead to the old basin and the middle station. A rider can also take the causeway underneath the cabin challenge.

The harbor, rising skyline, grove of palms, guardian capys at the kiosks, ticket windows, twin cable lines and panels with two overlapping circles are original scenery. The suspended decorative cars are distinct from the single timed crossing. The summit tower sits on the solid granite boss. The background peaks remain at least six metres outside the expanded deck. No photograph, globe view, logo, adapted real cabin or religious sculpture entered the scene. The existing deck and plywood plates remain the only external material inputs.

[Course source](../../art/stages/sugarloaf/course.py) contains the lower lookout and moving cabin. [Peak source](../../art/stages/sugarloaf/peaks.py) contains the station bank, bridges, optional inversion placements, summit granite and rail transfer. [Cableworks](../../art/stages/sugarloaf/cableworks.py) supplies the signs, roof, steelwork, kiosks and skyline. [Shared loop generation](../../art/stages/sao-paulo/loop_ribbon.py) uses the same contact shape as the opt-in rider. Portuguese labels, playability and local sensitivity still need owner or community review.
