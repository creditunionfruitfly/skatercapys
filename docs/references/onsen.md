# Stage 12 — The Golden Yuzu Onsen

Environment Artist, 2026-12-12. Pre-blockout brief for Caldas Novas. References stay linked only.

## Sources to study

- [Wikipedia](https://en.wikipedia.org/wiki/Onsen) for context and the site’s broad profile.
- [Wikimedia Commons](https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Caldas%20Novas) for material and color studies. No Commons photographs shipped.
- [Maps](https://www.google.com/maps/search/?api=1&query=Caldas%20Novas), [Earth](https://earth.google.com/web/search/Caldas%20Novas) and [street-level study](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-17.744,-48.627) are viewing links for scale and approach only. Interactive views were unavailable in the build environment. No tracing, reconstruction or generator inputs.

## Keep

Fictional floating finale with a thermal spa palette. Use mineral water edged by black stone, warm timber, round citrus and dense rising steam.

## Change for skating

Carve out three geyser launches and a large tub with a dedicated boost over the capybara sage. Keep a broad clear landing beyond the statue. The Cloud 900 approach faces down the start lane. Follow the CAPYBARA route between the central approach, the technical return and the perimeter.

## Leave out

No religious figures or parody. The guardians are original stone rodents. Keep real people, brands and logos out of the course.

## Textures

| Surface | Source | License | Sidecar under art/stages |
| --- | --- | --- | --- |
| Main deck | Poly Haven | CC0-1.0 | pantanal/textures/deck.ktx2.prov.yaml |
| Transitions | Poly Haven | CC0-1.0 | pantanal/textures/ply.ktx2.prov.yaml |
| Baked light | Blender Cycles | original | onsen/textures/sun.webp.prov.yaml |

## Signage and checks

The original pictograms now sit beside short Portuguese destination signs. Signs and gap labels await Brazilian playtester review. Check skating, sensitivity and geometry against the release checklist.

## P8 course pass · 2026-12-15

Two open citrus bowl lips, elevated cedar horseshoe and a pair of high steam rails. The new line uses the existing material set. Geometry, landing marks and rail profiles are original. See the [ride guide](../review/p8/heights.md) for the tested connections.

## S26 layout study before blockout

Preserve the [measured P8 competition lines and gated access](../review/s26/baseline.md). Treat the hot spring as a fictional destination above a dark mountain valley. Draw original timber inns, warm paper lanterns, wet dark stone courses and occupied mineral pools. Leave sky and water between the buildings. Use shell, leaf and citrus motifs on painted route markers. Use Portuguese signs together with silhouettes and contrasting edges.

| Area | Reserved plan in metres | Riding elevation |
| --- | --- | --- |
| Original spring | X ±42, Z −30 to 30. Keep the launch at X −8.14, Z 0 and vents at X −19, −1, 17 along Z 12. | 0 with a flush pool. Allow open air over both halfpipes. |
| Lantern corners | X ±38 with turns to X ±29 at Z 25. Open the outer rail at both branches. | 0 to 7.4, across at 9 |
| Uphill and switchback | Climb along X ±24 to Z 62 and turn back at X ±10 for the second ascent. Keep a separate lower bathing terrace and forgiving transfer below. | 7.4 to 14.3 to 26 |
| Crown | Cut the corners of a 48 m citrus wheel centred over the first pool. Leave a central opening for the giant fruit and a clear path around it. | 26 |
| Return | Descend the other side along X ±10. A left or right bank at Z −64 rejoins the approach. A cross lane at Z −39 links the two descents. | 26 to 13.5 to 6.75 to 0 |

Keep the sage head and fruit below the Cloud 900 arc, the sightline to the vent landings open and the lit paths clear at every existing spawn. Check the hot spring letters, reverse steam exits, physical shoulders, high vert and chase eyes once the surfaces are in place. All additional geometry and painted details use original shapes and the two previously cleared timber plates.

## S26 built route and rights

The [new ride guide and automated checks](../review/s26/onsen.md) cover the five elevations, two return routes, both steam shortcuts and the original competition spring. Follow COROA up from the lanterns, FONTE down from the fruit, CEDRO through the covered return, PONTE across the transfer and POMAR toward the lower pools. The open terrace remains a dry option beside each of the two paired jumps.

The [course source](../../art/stages/onsen/course.py) assembles the spring and shortcuts. [Crown](../../art/stages/onsen/crown.py) constructs the wedges and connected banks. [Citrus](../../art/stages/onsen/citrus.py) supplies the paper fruit, leaves and pool markings. [Valley](../../art/stages/onsen/valley.py) builds the dusk skyline, timber windows and dark volcanic columns. [Gallery](../../art/stages/onsen/gallery.py) adds the bathing guests, shelter, bridge frames and signage. All shapes and lettering are original project work. Reused helpers and the two CC0 sources are identified in the [export record](../../public/assets/art/stages/onsen/park.glb.prov.yaml). The geography and bathhouse are fictional. No source photo, map tile or third-party building model is embedded.
