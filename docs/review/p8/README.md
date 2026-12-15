# P8 · 0.3.9 playtest revision

**Spike clears the Pantanal lip by 4.00 m on an ordinary push and 7.13 m with a charged ollie.** The matching v0.3.9 runs cleared 1.00 m and 2.34 m. Hold ↑, charge S on the approach and release as the board reaches the curve. Use ← or → to choose where to come down along the coping. A and D spin independently.

[Play on main](https://creditunionfruitfly.github.io/skatercapys/) · [Try the halfpipe](https://creditunionfruitfly.github.io/skatercapys/?stage=pantanal&spawn=halfpipe) · [Jump straight to Clothesline](https://creditunionfruitfly.github.io/skatercapys/?stage=morro&spawn=clothesline) · [M3 snapshot](https://creditunionfruitfly.github.io/skatercapys/m3/)

P8 stays on the 0.3.9 playtest line. The local comparison used the `p8` channel, with independent saves. Main and M3 each keep their existing channel. The prior `v0.3.9` tag remains at `f7ff037`.

![Spike grinding the high clothesline above the lower rooftops](morro-clothesline-grind.jpg)

![Charged ollie over the Pantanal halfpipe](pantanal-halfpipe-ollie.jpg)

## First ride

1. Open **Free Skate → Telhados do Morro**. Follow the bank beside the stairs. At the first flat cut left toward the hub, climb to the laundry roof, then watch for blue-green lines across the skyline.
2. To practise, open **Pause → Try a line → Clothesline**. Push at the striped gateway and tap W near the ring. Make small corrections as the needle moves. From the landing take the footbridge back to the hub. Try the route past the upper water tanks without grinding.
3. Choose **Halfpipe** from that same menu. Compare a push with an ollie, then repeat on the spillway. Tab, an unbound R3 or a one-finger double-tap off the touch controls changes the chase distance.
4. **Route guide** gives a tip in timed modes. They always start at the main entrance. Four Brasília goals open the Onsen. Choose Competition from its Career card.

| Review | What to test |
| --- | --- |
| [Air and camera](air.md) | Matched 60 Hz replays, edge steering, rollouts and coping visibility |
| [Morro and Itaipu](roofs.md) | Terrace maze, all three clotheslines, unassisted returns, all twelve named gaps and basin exits |
| [Five city parks](city.md) | Gym catch, promenade canopy, stadium, airport wing and lounge roof |
| [Stages 09–12](heights.md) | Gondola roof, canopy spiral, saucers, steam rails and Onsen progression |
| [Stance, audio and pad](controls.md) | Carving, two rig levels, gamepad rebinding, launch pop and captions |
| [Landscape accessibility](touch.md) | Large text, score, clock, balance meter, captions and portrait interruption |

## Verification

- `npm run check` passed TypeScript, lint, 613 tests in 47 files, 179 actions on both Spike meshes, 352 asset records and the pull request template check. The golden tests replay the same input stream at a fixed 60 Hz.
- `npm run levels:check` passed all 13 parks. Among the eleven redesigned stages Morro has the most visible triangles at 64,606. Onsen has the most collision triangles at 5,282. The limits are 120,000 and 30,000. Every updated GLB is under 6 MB.
- `npm run audio:check` checked all twelve soundtrack files and 102 inventory files. The largest measured true peak among individual effects was −2.0 dBTP.
- `VITE_CHANNEL=p8 npm run build` succeeded. Vite flagged the Three.js chunk at 700.43 kB uncompressed, just over its generic 700 kB warning. First playable content including the menu, Pantanal, Spike and Skate School measured 17.63 MB, excluding MP3 and MP4 streams, below 30 MB. Peak sampled Chromium renderer resident memory was 494 MB during the title, school and unlocked Free Skate venue tour through Brasília. This sample excludes total GPU memory.
- `PREVIEW_PORT=4685 npm run test:e2e -- --workers=1` ran desktop and emulated landscape Chromium using software WebGL. All 49 applicable tests passed. Seven skips cover touch-only, desktop-only or duplicate site-file checks. The same suite passed again on the packaged game using Metal with the build commit verified. The local server returned HTTP 206 with the requested bytes for both MP3 and MP4.
- `node tools/engine/p8-playtest.mjs` confirmed the fourth Brasília goal, the unlocked secret competition after reload, three scores of 92.00, first-medal credits, persisted Gold and the elevated practice start on both viewports. The scripted browser uses keyboard cues and a controlled display clock. A separate deterministic test progresses from a blank save through every stage and all six judged heats.
- `node tools/engine/tour-check.mjs` ran 180 live frames per venue per viewport on an Apple M5 with Chromium and Metal at 1366 × 768 and emulated 844 × 390. All 24 Low samples averaged 60 fps. The 95th percentile frame interval was 16.7–16.8 ms. At most 39 draw calls were observed against 150 allowed on Low. The title's two-second benchmark selected High on this Mac. Manual Low, High and Auto switched in play. These samples cover the opening run of each stage.
- Two Node timing runs each measured 10,800 session steps per numbered course after 1,200 warm-up steps. The highest per-stage 99th percentile was under 0.087 ms, below the 1 ms target. Isolated measured wall times reached 11.12 ms. These measurements include runtime and scheduling pauses. A strict worst-case bound of 1 ms was not established.

## Scope and follow-up

The course pass used both supplied drawings for connections and relative height. It keeps original models, prior documented texture sources and fictional signage. The rooftop details focus on terraces, gardens, clothes, courts and community spaces. Signage includes “Viva a laje”, “Café”, “Mirante” and “Quadra”. The airport uses original aircraft markings. The lounge contains decorative props and no bets, stakes or payouts. No new external textures, music or logos were imported.

This is a source, art and licensing-record review. Community review of the Portuguese and depictions, formal commercial name clearance, physical phone and controller feel, speaker playback and long-session performance remain for hands-on review. Automated play covers all signatures, every Morro and Itaipu gap and selected secondary lines elsewhere. It does not establish every possible approach to every secondary gap.
