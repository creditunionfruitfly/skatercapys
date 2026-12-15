# P8 landscape and accessibility review

Local Chromium phone emulation, Low quality, reduced motion, sound muted, captions enabled. The English and Brazilian Portuguese runs use separate local saves with Rio airport available so all eight collectible letters fit on screen. Neither run changes a player’s real save.

## What changed

At 150% in Portuguese on a 568 × 320 viewport the initial airport captions hid the clock. The first track card overlapped the score and special meter. The letter tiles extended into both overlays. The same overlaps occurred at 667 × 375. On the shortest phone several title actions were under 32 CSS pixels tall.

- The score, letters and track card now stack on the left. The clock stays centred. Caption text scales from 12 to 18 CSS pixels and sits below Pause on the right. The combo uses the space between the actual touch targets.
- The balance gauge has inward triangles at both danger thresholds and a moving diamond against the centre mark. A full special meter gains a rounded outline. Collected letters gain an underline.
- On short phones the title actions occupy five rows. The navigation, soundtrack, pause and trick controls have at least 44 CSS pixels of target height. The pause panel scrolls vertically when enlarged text needs more room.

## How to check

With the local build ready, run `npm run test:e2e -- tests/e2e/p8-access.spec.ts tests/e2e/mobile.spec.ts tests/e2e/camera.spec.ts --project=phone-landscape --workers=1`.

1. Start in portrait and check the translated landscape prompt. Rotate, select Career and enter Rio International Airport.
2. Push until the first C is collected. Read the clock and captions while checking that the letter row, score and stick stay clear. Tap ↑ then ↓ on successive frames to enter a manual and check the vertical gauge beside Spike.
3. Rotate into portrait again. Return to landscape, open Route guide from Pause, return to Accessibility and confirm captions and 150%. Resume and check that the joystick returns.

The phone run passed five applicable scenarios. The desktop-only assertion skips on this project. The new tests exercise English at 844 × 390 and Brazilian Portuguese at 568 × 320. Each saves `captions.png`, `balance.png` and `paused.png` under its Playwright output directory. The existing mobile cases cover held multi-touch, rotation during loading and the double-tap camera gesture. This review used emulation and does not establish physical-device frame rates or notch coverage.
