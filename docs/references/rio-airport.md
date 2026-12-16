# Stage 7 — Rio International Airport

Environment Artist, 2026-12-12. Pre-blockout brief for Galeão Airport. References stay linked only.

## Sources to study

- [Wikipedia](https://en.wikipedia.org/wiki/Rio_de_Janeiro/Galeão_International_Airport) for context and the site’s broad profile.
- [Wikimedia Commons](https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=Gale%C3%A3o%20Airport) for material and color studies. No Commons photographs shipped.
- [Maps](https://www.google.com/maps/search/?api=1&query=Gale%C3%A3o%20Airport), [Earth](https://earth.google.com/web/search/Gale%C3%A3o%20Airport) and [street-level study](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-22.814,-43.248) are viewing links for scale and approach only. Interactive views were unavailable in the build environment. No tracing, reconstruction or generator inputs.

## Keep

Wide concrete aprons separate boarding decks and taxiways. Keep long bands of cool glazing, covered concourses and low-slung equipment.

## Change for skating

Move the baggage loop into the open terminal. Pair a straight X-ray conveyor with a wing approach and a short escalator shortcut. The Customs Check approach faces down the start lane. Follow the CAPYBARA route between the central approach, the technical return and the perimeter.

### P8 revision, 2026-12-15

The scanner straddles a rollable conveyor rim with an open approach on both sides. The 3.32 m boarding route crosses the service aisle above the floor and meets the escalator at the jet wing. The marked outer strip launches the skater over the wing. An adjacent strip lets players roll down to the apron. Final Call now measures the flight from the launch strip to the downslope. See the [route walkthroughs and replay inputs](../review/p8/city.md).

## Leave out

Original liveries. No operator names, real aircraft registrations or national agency insignia. Keep real people, brands and logos out of the course.

## Textures

| Surface | Source | License | Sidecar under art/stages |
| --- | --- | --- | --- |
| Main deck | Poly Haven | CC0-1.0 | sao-paulo/textures/concrete.ktx2.prov.yaml |
| Transitions | Poly Haven | CC0-1.0 | pantanal/textures/ply.ktx2.prov.yaml |
| Metal | Poly Haven | CC0-1.0 | pantanal/textures/hull.ktx2.prov.yaml |
| Baked light | Blender Cycles | original | rio-airport/textures/sun.webp.prov.yaml |

## Signage and checks

Original letterforms, pictograms and numerals mark Bagagem, Embarque, Portão 07 and the shopfronts. Portuguese labels await Brazilian playtester review. Check skating, sensitivity and geometry against the release checklist.

## S24 pre-design study · passenger routes

The [airport's Terminal 2 location listing](https://www.riogaleao.com/es/pasajeros/explore-riogaleao/alimentacion/deltaexpresso/) identifies public arrivals on floor 0 and both domestic and international departures on floor 2. Use the [official store directory](https://www.riogaleao.com/passageiros/explore-riogaleao/lojas/) as a guide to the variety of retail zones. In the game, contrast the open baggage hall downstairs with two diverging departure galleries upstairs, with different fictional storefronts and sign shapes at each turn. Read the public listing for functions only.

[Melhores Destinos, 19 May 2016](https://www.melhoresdestinos.com.br/novo-terminal-aeroporto-rio-galeao.html) describes an integrated pier serving the two types of flights, with restaurants, shops, moving walks, elevators and escalators. This historical account informs a long central spine and stacked loops. It does not establish the present layout. Plan a quick walkway route, a winding storefront line, a pair of two-way escalators, a lift landmark, a carousel grind and a runway transfer with a safe roll-down. Preserve the baggage and boarding functions while inventing dimensions, junctions, signs, colors and all art. Keep names of businesses, maps, photos, geometry and logos out of the floorplan and the build. Produce and inspect editable art before implementation.

### S24 floorplan · 15 December 2026

The owner's **Sk8r Capys - 07 Airport route concept v2.kra** supersedes the draft. Its blue terminal lap, two grindable carousels and paired escalators anchor the [editable design and route guide](../review/s24/airport.md). Both orange shortcuts survive as independent layers. One crosses a bank between baggage belts. The other takes the concourse rail from the upper landing to the return. Both originals remain untouched.

The game compresses arrivals and departures to L0 and L1. These are game elevations. The pier splits into a high return to E2 and a wing descent to a separate ground-level service aisle. The store weave, moving walk, cabin props, illustrated ticket, jet and signage are original. The owner supplied connectivity only. No source pixels, map contours, signage, operator branding, typeface files or real aircraft markings are embedded. The [vector source](../review/s24/airport.mjs) regenerates a separate local design file. The owner reviewed the schematic and both measured sections as a starting point for blockout.

### S24 local terminal

The [measured landing section](../review/s24/airport.md#section-a--revised-after-the-owners-schematic-review) sets the two-way profiles. The new service lane runs beside E2. A separate glass crossing runs north of E1, with the rideable opening between two filled banks. The baggage bank and concourse bar remain independent. The raised pier branches into the high return and a split wing. The [local ride guide](../review/s24/terminal.md) covers the routes, measured checks and remaining reviews. The new art uses the existing CC0 plates and a fresh bake. The terminal mesh, split-flap alphabet, capy passengers and fictional aircraft were authored locally in the project geometry kit.
