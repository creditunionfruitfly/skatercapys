# S21 · Local playtest

[Guide and screenshots](http://127.0.0.1:4771/Review/) · [Game](http://127.0.0.1:4771/skatercapys/) · [Practice save](http://127.0.0.1:4773/Review/quick.html)

The playable snapshot is 436e2bcee7dc4b088097bb2c793842a7ed9717d8, based on reviewed ec16f48. The version stamp is v0.3.9+rev.1-10-g436e2bc in the rc-review channel. Further documentation and capture scripts do not affect the package. This is the first local checkpoint toward 0.4.0RC. Public 0.3.9 revision 1 stays unchanged.

## Ride findings

The owner reached the red span after about three seconds on the public build. The separate problem was a slow push on the steep bank to the tank roof. In paired 60 Hz trials on the same terrain, limited to an upward push, the unassisted controller lost height at a seam. The new Morro climb applies extra drive only while pushing uphill, fading at cruising speed, with continuous contact across upward seams. It preserves gravity, push limits, flat riding, braking, coasting and downhill behavior. There is no new general speed bonus.

| Start from rest | Climb changes off | Climb changes on |
| --- | --- | --- |
| Main street to red span | 183 ticks | 180 ticks, 7.37 m/s |
| Centered west toe | 286 ticks, 1.75 m/s | 151 ticks, 7.34 m/s |
| Centered tank toe | Rolled back after 7.61 m elevation | 193 ticks, 7.90 m/s at 11.5 m |
| West alley practice entry | 273 ticks | 156 ticks, 7.14 m/s |
| Court practice entry | Rolled back near crest | 198 ticks, 7.77 m/s |

Toe measurements are 1 cm before the start of each slope. Practice entries are 40 cm before the slope. Times from the new entry links differ from the toe trials. The 840 approach combinations cover seven hills, five offsets, three angles and eight speeds. See tests/physics/morro-climb.test.ts and morro-climb.json for crest and transfer tests. This sampling does not prove every possible angle or hand-steered path.

On Clothesline the owner observed a flip and a possible stop near the post. A replay reproduced the speed loss against the post before the ollie. A narrowly aligned grind at a marked launch now recovers even at low speed. The reported timing catches a 50-50 on tick 133 and lands on tick 299. The alternative one-second hold route catches a nosegrind. Gentle braking near the ends leaves 4.8–4.94 m/s in the three forward landing tests. Review the feel of that slowdown. The return tests used steering corrections and both keyboard layouts. The court line is a route, with no additional named gap. All six named Morro gaps remain.

Sunbird and Moon River are original procedural deck designs. Their four Pantanal and twelve tour goal thresholds and Firefly Jam's one Pantanal goal are design choices for hands-on review. The Jam replay banks clean airs at approximately 4.00, 6.21 and 6.18 m and ends at tick 795. The separate browser practice run with slightly longer key presses ended at tick 797. The sample save starts one Career goal short of both decks. It is written on explicit practice launch only on port 4773 when the backup slot is empty. A fresh Chromium context completed the hop, equipped Moon River and saved a Jam best there. No regular profile was written on port 4771.

## Local evidence

- Production build passed. Vite warned about the Three.js chunk at 700.76 kB minified, 176.85 kB gzipped.
- TypeScript, lint, 648 tests across 52 files, two Spike rigs, 352 asset provenance checks and template validation passed.
- Level checks passed for 13 stage dossiers including the test park. Audio validation passed for 12 tracks and 102 inventory files.
- The single-worker browser run finished in 7 minutes. All 55 applicable tests passed. Seven skips cover cases run only on their matching viewport. Coverage includes landscape touch, large type, Portuguese, reduced motion, remapping, gamepad simulation, migration, fallback storage, mode separation, retry, unlocks, deck selection and reload. The sample legacy progress used to reach the two rewards is synthetic. The unlock run itself used game controls.
- Local captures used Low and Chromium with Metal. Browser emulation is distinct from a physical phone. Low 60 fps profiling, device and controller review, owner feedback, community, cultural and rights sign-off remain outstanding. Keep the milestone open until findings have been addressed and retested. No RC, public distribution or deployment.

## Repeat locally

For this package double-click Open Game.command in the parent review folder, or run node Serve.mjs there. It serves the included static game on loopback. Keep the process running. No game downloads or external service are required.

For a source rebuild, use a separate clean checkout of 436e2bc with this project's existing dependencies and LFS objects. Run the following from that checkout.

```sh
npm run check
npm run levels:check
npm run audio:check
VITE_CHANNEL=rc-review npm run build
PREVIEW_PORT=4772 VITE_CHANNEL=rc-review npm run test:e2e -- --workers=1
```

For a new review folder, copy dist as skatercapys, the later tools/engine/s21-serve.mjs as Serve.mjs and docs/review/s21 as Review. Stop the old server before starting another on the same ports. The later tools/engine/s21-review.mjs accepts the Review directory as its first argument. Run it with Node while serving to reproduce the gameplay screenshots. For landscape.png and pt-reward.png use the phone-landscape outputs fireflies.png and earned.png from the full browser run. The two optional art sheets gallery.png and stances.png are supplied with this package. The game needs none of the guide files. Keep practice and live saves on separate origins.
