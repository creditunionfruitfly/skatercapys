import { expect, test } from '@playwright/test';

// Use the runner's AVC-capable Chrome for the real MP4 checks on Linux.
if (process.env.GITHUB_ACTIONS && process.platform === 'linux') test.use({ channel: 'chrome' });

test('offers Skip before the first video byte and removes the decoder', async ({ page, isMobile }) => {
  if (!isMobile) await page.addInitScript(() => {
    Object.defineProperty(navigator, 'getGamepads', { value: () => [{
      mapping: 'standard', axes: [0, 0], buttons: [{ pressed: false }, { pressed: !!document.body?.dataset.back }],
    }] });
  });
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route(/\.mp4(\?|$)/, async route => { await held; await route.abort(); });
  await page.goto('./', { waitUntil: 'domcontentloaded' });
  const skip = page.getByRole('button', { name: 'Skip' });
  await expect(skip).toBeFocused();
  await expect(page.locator('#title')).toBeHidden();
  try {
    if (isMobile) await skip.tap();
    else await page.evaluate(() => { document.body.dataset.back = '1'; });
    await expect(skip).toHaveCount(0);
  } finally { release(); }
  await expect(page.locator('video')).toHaveCount(0);
  await expect(page.locator('#controls')).toBeVisible();
});

test('returns to the menu when the movie fails and allows replay', async ({ page }) => {
  let count = 0;
  await page.route(/\.mp4(\?|$)/, route => { ++count; return route.abort(); });
  await page.goto('./');
  const replay = page.locator('#replay');
  await expect(replay).toBeVisible();
  expect(count).toBeGreaterThan(0);
  const previous = count;
  await replay.click();
  await expect(replay).toBeVisible();
  await expect.poll(() => count).toBeGreaterThan(previous);
  await expect(page.locator('video')).toHaveCount(0);
});

test('keeps music continuous through slow video, Skip and replay', async ({ page, isMobile }, info) => {
  await page.addInitScript(downlink => {
    Object.defineProperty(navigator, 'connection', { value: { downlink } });
  }, isMobile ? 2.5 : 10);
  const errors: string[] = [];
  page.on('pageerror', err => errors.push(err.message));
  const sound: string[] = [];
  page.on('request', req => { if (/\.mp3(\?|$)/.test(req.url())) sound.push(req.url()); });
  await page.goto('./');
  const video = page.locator('video');
  const audio = page.locator('audio');
  const time = () => video.evaluate((el: HTMLVideoElement) => el.currentTime);
  const music = () => audio.evaluate((el: HTMLAudioElement) => el.currentTime);
  await expect(video).toHaveJSProperty('muted', true);
  await expect.poll(time, { timeout: 15_000 }).toBeGreaterThan(1);
  await expect(video).toHaveJSProperty('videoWidth', isMobile ? 1280 : 1920);
  expect(sound).toEqual([]);
  await page.screenshot({ path: info.outputPath('intro.png') });
  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => Math.abs(await time() - await music()), { timeout: 15_000 }).toBeLessThan(0.25);
  await audio.evaluate((el: HTMLAudioElement) => {
    el.addEventListener('seeking', () => { el.dataset.repositioned = 'true'; });
  });
  // A small decoder offset should converge to within two frames without moving the music.
  await video.evaluate((el: HTMLVideoElement) => {
    el.currentTime = document.querySelector('audio')!.currentTime + .15;
  });
  await expect.poll(() => video.evaluate((el: HTMLVideoElement) =>
    Math.abs(el.currentTime - document.querySelector('audio')!.currentTime)), { timeout: 15_000 }).toBeLessThan(2/30);
  await expect(audio).toHaveJSProperty('playbackRate',1);
  await expect(video).toHaveJSProperty('playbackRate',1);
  // Simulate a stuck picture while audio is fully buffered. Only the picture may seek on recovery.
  await video.evaluate((el: HTMLVideoElement) => el.pause());
  const stalled = await music();
  await expect.poll(music).toBeGreaterThan(stalled + 0.8);
  await video.evaluate((el: HTMLVideoElement) => el.play());
  await expect.poll(async () => Math.abs(await time() - await music()), { timeout: 15_000 }).toBeLessThan(0.25);
  if (!isMobile) {
    await video.evaluate((el: HTMLVideoElement) => {
      el.dispatchEvent(new Event('waiting'));
      el.dispatchEvent(new Event('waiting'));
    });
    await expect(video).toHaveJSProperty('videoWidth', 1280, { timeout: 15_000 });
    await expect.poll(async () => Math.abs(await time() - await music()), { timeout: 15_000 }).toBeLessThan(0.25);
  }
  const before = await music();
  expect(before).toBeGreaterThan(stalled + 0.8);
  await expect(audio).not.toHaveAttribute('data-repositioned', 'true');
  await page.keyboard.press('Escape');
  await expect(video).toHaveCount(0);
  await expect.poll(music).toBeGreaterThan(before);
  await page.locator('#replay').click();
  await expect.poll(time, { timeout: 15_000 }).toBeGreaterThan(0.1);
  await expect.poll(async () => Math.abs(await time() - await music())).toBeLessThan(0.25);
  // Advance both clocks to exercise the natural end without waiting for the entire cut.
  await video.evaluate((el: HTMLVideoElement) => {
    document.querySelector('audio')!.currentTime = el.currentTime = el.duration - 0.8;
  });
  await expect(page.locator('#replay')).toBeFocused({ timeout: 15_000 });
  await expect(audio).toHaveJSProperty('paused', false);
  expect(errors).toEqual([]);
});
