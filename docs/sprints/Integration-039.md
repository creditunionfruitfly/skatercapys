# v0.3.9 · First playable

[Play the frozen build](https://creditunionfruitfly.github.io/skatercapys/m3/) · [Latest main](https://creditunionfruitfly.github.io/skatercapys/) · [Report a finding](https://github.com/creditunionfruitfly/skatercapys/issues/new?template=playtest.yml)

The tour is ready for intensive playtesting once the v0.3.9 stamp appears in Options. Use a single browser on a single channel for a complete Career. The frozen build has its own saves. The feedback link in Options fills in the build, channel and quality setting. It opens a draft for the tester to review.

## Milestones

| Version | What to check |
| --- | --- |
| [v0.1.0](SS-S06.md) | Skate Pantanal in three modes and persist all seven Career goals |
| [v0.2.0](P7-S11.md) | Complete Skate School, clear the five ordinary stages and earn a medal at Capivarão |
| [v0.3.0](P7-S17.md) | Finish the twelve-stage Career, including the hidden Onsen, and see the credits |
| v0.3.9 | Verify saved gap marks, the feedback link and the complete tour before the release candidate sprint |

## Local checks

- `npm run check` passed 485 tests and checked provenance for 352 assets. `npm run levels:check` passed all twelve venues and the test park. `npm run audio:check` and `npm run build` passed.
- `npm run test:e2e -- --workers=1` passed 43 cases in 2m24s. Five project exclusions cover two phone-only tests, the desktop-only controls check and two site checks run once on desktop. The phone project emulates Chromium in landscape.
- `node tools/engine/tour-check.mjs /tmp/skater-tour` samples Low at 1366 × 768 and 844 × 390. On Apple M5 Metal, the twelve-stage pass averaged about 60 fps per course with p95 frame times of 16.7–16.8 ms and at most 39 draw calls. The first playable content measured 16.98 MB for the title, Pantanal and School, skipping the intro and excluding streamed music. The largest observed Chromium renderer resident set was 595 MB while entering the eleven open courses in sequence. This figure excludes separate GPU-process allocations.
- [Campaign replay](../../tests/physics/campaign.test.ts) crosses all twelve venues with a fresh profile and a save round trip between stages. [Gold replays](../../tests/physics/gold.test.ts) earned 92.00 in both competitions on both keyboard layouts. [Tier 2 replays](../../tests/physics/tier-two.test.ts) confirm a 1,148,640-point Peak Chill landing. The browser replay exposed credits covering Spike on a phone. The adjusted camera keeps him visible next to the credits.

## Intensive playtest

1. Start fresh in English and Brazilian Portuguese. Play and skip the intro, change tracks, and test pause, background, rotate and resume. Check text at 150%, audio captions and reduced motion.
2. Play the seven lessons on Smart, Classic, a standard gamepad and real landscape phones. Include a small-screen iPhone and an Android device. Check Tab and double-tap camera changes, steering while holding tricks, manual versus grind intent and landings at ramp edges.
3. Race the two-minute clock in Single Session. Bank or bail after the horn. Verify the personal best on reload, including a separate assisted run. Check that this leaves Career goals untouched.
4. Skate every venue from the normal start. Find all letters in one run, the Golden Yuzu, signature and task. Check goal and gap persistence, decks and the speed bonus. Record any geometry trap with the approach and camera view.
5. Enter each competition on arrival. Compare an early exit with three finished heats. Judge how attainable bronze, silver and gold feel. Finish the Onsen, trigger Peak Chill separately and verify the ending with both motion settings.
6. Review local language, signage and the depiction of Telhados do Morro with Brazilian players. Record performance, licensing and cultural review findings for P8.

Keep v0.4.0 on hold through the intensive playtest, device review and fixes.
