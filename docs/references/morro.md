# Stage 4 — Telhados do Morro

Environment Artist, 2026-12-15. Santa Teresa, Rio de Janeiro. References stay linked only. The supplied Stage 04 Krita drawing informed route connections and relative heights.

## Sources to study

- [Wikipedia](https://en.wikipedia.org/wiki/Santa_Teresa,_Rio_de_Janeiro) for context and the site’s broad profile.
- [Wikimedia Commons](https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Santa%20Teresa%20Rio%20de%20Janeiro) for material and color studies. No Commons photographs shipped.
- [Maps](https://www.google.com/maps/search/?api=1&query=Santa%20Teresa%20Rio%20de%20Janeiro), [Earth](https://earth.google.com/web/search/Santa%20Teresa%20Rio%20de%20Janeiro) and [street-level study](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.922,-43.186) are viewing links for scale and approach only. Interactive views were unavailable in the build environment. No tracing, reconstruction or generator inputs.

## Keep

Use a high viewpoint over occupied roof decks. Mix brick, painted plaster, ribbed metal, neighborhood laundry and blue water tanks. Kites add movement overhead.

## Change for skating

The 3 m bank and stair terrace feed a 5.4 m hub. A footbridge leads west to a descending alley. Across the hub a ramp climbs to the 8.5 m laundry roof, then a high bridge reaches the 11.5 m tank roof. Three varais drop to the west deck, hub and court. Each has a tiled approach, striped gateway, hanging shirts and a level runout. The long descent clears the transverse bridge. The court's flared banks receive transfers from the halfpipe.

Brick Alley Transfer retains its central takeoff and landing. A lower bank catches short approaches. The two low wires and moving kites carry Kite Run and the linked-wire goal. Follow CAPY through the entry slope, the landing and the low lane to the pool terrace.

## Leave out

No poverty or crime caricature, policing or real addresses. Neighborhood and Portuguese review remain with Brazilian playtesters. Keep real people, brands and logos out of the course.

## Textures

| Surface | Source | License | Sidecar under art/stages |
| --- | --- | --- | --- |
| Main deck | Poly Haven | CC0-1.0 | sao-paulo/textures/concrete.ktx2.prov.yaml |
| Transitions | Poly Haven | CC0-1.0 | pantanal/textures/ply.ktx2.prov.yaml |
| Metal | Poly Haven | CC0-1.0 | pantanal/textures/roof.ktx2.prov.yaml |
| Baked light | Blender Cycles | original | morro/textures/sun.webp.prov.yaml |

## Signage and checks

Hand-painted Portuguese signs mark the roof, ascent, lookout, alley and court. Neighborhood and language review with Brazilian players remains open. [P8 route notes](../review/p8/roofs.md) cover the six gaps, loop tests and recovery banks.

### S21 practice entries

The hand-authored west alley and court-to-tank starts sit on the existing level surfaces 40 cm before each incline. The two new spawn nodes match course.py. Only the glTF metadata changed. The mesh, materials, artwork, lighting and collision payload are unchanged. The approved concept and prior references continue to apply.

### S21b Laundry Day sightline

The north pair of flowerpots on the water tank plinth moves 3 m east to clear the camera behind Spike. The painted pots, flowers and leaves retain their original colors. Both garden clusters now sit on the east side. The launch marker, cable, collision, materials and baked light remain unchanged. The [sightline test](../../tests/physics/morro-sightlines.test.ts) checks the visible geometry in all three chase views from rest through the first two pushes.
