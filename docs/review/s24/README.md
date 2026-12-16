# S24c · From Rio to the Lounge

Use the [guide and 30 starts](http://127.0.0.1:4805/Review/), [screens, fixes and evidence](http://127.0.0.1:4805/Review/results.html), [gates](http://127.0.0.1:4805/Review/gates.html) and [motion comparison](http://127.0.0.1:4805/Review/lounge-compact.mp4). The local package is next to this checkout in Sk8r Capys S24c Review. If needed, run its Serve.mjs with Node. Keep port 4805 distinct from 4801 (eaeb3c0, original) and 4803 (95c3c66, gate repair). The game is frozen at 338c594. Static evidence lives in the package's Review folder. Never publish the review packages.

The reviewer flagged shimmer on the escalator posts and later on the Lounge walls. We reconstructed both from coincident geometry, checked new depth separation with rays and captured matched camera runs. Fine trim still shows ordinary pixel aliasing in the distance. The owner directed us to close the two designs after the repairs. This records completion of the design pass and local regression work. Device, language, rights and release reviews remain separate.

Rebuild the game at 338c594 in a separate checkout with the project toolchain. Use an unused test port, keeping the original games intact. The three packaged checks below assume the local snapshot is running. See [the lounge](lounge.md) and [results](results.html) for exact coverage.

```sh
npm run check
npm run levels:check
npm run audio:check
VITE_CHANNEL=rc-review npm run build
PREVIEW_PORT=4806 VITE_CHANNEL=rc-review npm run test:e2e -- --workers=1
node tools/engine/venue-access.mjs 4805
node tools/engine/terminal-touch.mjs test-results/terminal --walls
node tools/engine/s21b-low.mjs --walls
```

For motion proof use this directory's tooling at the current revision with the two fixed packages running. Chromium renders at 1280 × 720 with identical input and camera timing at High. Each half shows the top 346 rows of the same frame, in order at 30 fps. Two passes of 72 frames each cover the upper promenade and rooftop spa. No microphone, game sound, desktop footage, interframe smoothing or AI imagery. The comparison script uses an existing FFmpeg with drawtext, libx264 and the system Arial Bold font on macOS.

```sh
node tools/engine/lounge-motion.mjs 4803 /tmp/skater-s24/motion high
node tools/engine/lounge-motion.mjs 4805 /tmp/skater-s24/motion high
sh tools/engine/lounge-compare.sh /tmp/skater-s24/motion /tmp/lounge-compact.mp4
```
