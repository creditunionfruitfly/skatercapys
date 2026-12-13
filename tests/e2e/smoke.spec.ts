import { expect, test } from '@playwright/test';

const expectCommit = process.env.EXPECT_COMMIT;

// Live runs wait until the CDN serves the deployed commit, for up to 5 minutes.
test.beforeAll(async ({ request, baseURL }) => {
  if (!expectCommit) return;
  test.setTimeout(6 * 60_000);
  const deadline = Date.now() + 5 * 60_000;
  let seen = 'nothing yet';
  while (Date.now() < deadline) {
    const response = await request.get(new URL(`version.json?t=${Date.now()}`, baseURL).href);
    if (response.ok()) {
      const info = (await response.json()) as { commit?: string };
      if (info.commit === expectCommit) return;
      seen = info.commit ?? 'no commit field';
    }
    await new Promise((resolve) => setTimeout(resolve, 15_000));
  }
  throw new Error(`The live site still serves ${seen}, not ${expectCommit}, after 5 minutes.`);
});

test('boots the test park with no console errors', async ({ page }, testInfo) => {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(String(error)));

  const media: string[] = [];
  page.on('request', request => { if (/\.(mp3|mp4|svg)(\?|$)/.test(request.url())) media.push(request.url()); });
  const suffix = testInfo.project.name === 'desktop' ? '&flags=debug-hud' : '&lod=1';
  await page.goto('./?stage=testpark' + suffix);
  await expect(page).toHaveTitle('Sk8r Capys');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
  await expect(page.locator('body')).toHaveAttribute('data-live-version', /^(ok|newer)$/);
  await expect(page.locator('#build-stamp')).toHaveText(/\S+ · \S+/);

  await page.screenshot({ path: testInfo.outputPath('testpark.png') });
  const view = page.locator('#view');
  await expect(view).toHaveAttribute('data-clip', 'spike.quadruped.idle');
  await page.keyboard.down('ArrowUp');
  await expect(view).toHaveAttribute('data-motion', 'rolling');
  await page.keyboard.down('s');
  await page.keyboard.up('s');
  await expect(view).toHaveAttribute('data-motion', 'air');
  await page.screenshot({ path: testInfo.outputPath('ollie.png') });
  await expect(view).toHaveAttribute('data-motion', 'rolling');
  await page.keyboard.up('ArrowUp');
  expect(problems).toEqual([]);
  expect(media).toEqual([]);
  await expect(page.locator('#title')).toHaveCount(0);
  expect(page.url()).toContain('?stage=testpark' + suffix);
});

test.describe('site files', () => {
  test.skip(({ isMobile }) => isMobile, 'These checks need no browser emulation.');

  test('serves version.json under the base path', async ({ request, baseURL }) => {
    const response = await request.get(new URL('version.json', baseURL).href);
    expect(response.ok()).toBe(true);
    const info = (await response.json()) as Record<string, unknown>;
    expect(info).toMatchObject({ version: expect.any(String), commit: expect.any(String), channel: expect.any(String) });
    if (expectCommit) expect(info.commit).toBe(expectCommit);
  });

  test('unknown paths are 404s, as on Pages', async ({ request, baseURL }) => {
    const response = await request.get(new URL('no-such-stage/', baseURL).href);
    expect(response.status()).toBe(404);
  });
});

test('opens a silent title, then streams Track 01 and remembers manual pause', async ({ page }, info) => {
  const issues: string[] = [];
  page.on('pageerror', error => issues.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') issues.push(msg.text()); });
  const media: string[] = [];
  page.on('request', req => { if (/\.(mp3|mp4)(\?|$)/.test(req.url())) media.push(req.url()); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Sk8r Capys' })).toBeVisible();
  await expect(page.locator('#park, video, [href*="testpark"]')).toHaveCount(0);
  await expect(page.locator('nav button')).toHaveText(['Career', 'Single Session', 'Free Skate', 'Skate School', 'Controls', 'Options', 'Extras', 'Replay intro']);
  await expect(page.locator('#player')).toContainText('Capy Levine');
  await page.screenshot({ path: info.outputPath('title.png'), animations: 'disabled' });
  expect(media).toEqual([]);
  await page.getByRole('button', { name: 'Controls' }).click();
  await expect(page.getByRole('dialog')).toContainText('Ollie');
  await expect.poll(() => page.locator('audio').evaluate((audio: HTMLAudioElement) => audio.currentTime)).toBeGreaterThan(0);
  expect(media[0]).toMatch(/\.mp3/);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Pause music' }).click();
  await page.getByRole('button', { name: 'Mute' }).click();
  await page.getByRole('button', { name: 'Unmute' }).click();
  await page.getByRole('slider').press('ArrowLeft');
  await expect(page.getByRole('slider')).toHaveValue('60');
  for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowDown');
  await expect(page.locator('#extras')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toContainText('Music by');
  await page.getByRole('button', { name: 'Close' }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('audio')).toHaveJSProperty('paused', true);
  await page.getByRole('button', { name: 'Play music' }).click();
  await expect(page.locator('audio')).toHaveJSProperty('paused', false);
  expect(issues).toEqual([]);
});

test('allows retry after a failed music request', async ({ page }) => {
  await page.route(/\.mp3(\?|$)/, route => route.abort(), { times: 1 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  await page.getByRole('button', { name: 'Play music' }).click();
  await expect(page.getByRole('status')).toContainText('Track unavailable');
  await page.getByRole('button', { name: 'Play music' }).click();
  await expect.poll(() => page.locator('audio').evaluate((audio: HTMLAudioElement) => audio.currentTime)).toBeGreaterThan(0);
  await expect(page.getByRole('status')).toBeEmpty();
});

test('navigates in Portuguese by gamepad with motion reduced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'getGamepads', { value: () => [{
      mapping: 'standard', axes: [0, 0],
      buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: document.body?.dataset.key === String(i) })),
    }] });
  });
  await page.goto('./?lang=pt-BR');
  await expect(page.locator('#controls')).toHaveText('Controles');
  const key = (index: number) => page.evaluate(i => { document.body.dataset.key = String(i); }, index);
  for (const target of ['single','play','school','controls']) {
    await key(13);
    await expect(page.locator('#'+target)).toBeFocused();
    await key(-1);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  }
  await key(0);
  await expect(page.getByRole('dialog')).toContainText('Remar');
  await key(1);
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('shows keyboard and standard pad on the opt-in input HUD', async ({ page }, info) => {
  await page.goto('./?stage=testpark&flags=input,debug-hud&seed=review');
  const hud = page.locator('#debug');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
  // The first FPS sample needs half a second of rendered frames after GL initialization.
  const display = expect.configure({ timeout: 15_000 });
  await display(hud).toContainText(/\d+\.\d fps · \d+\.\d+ ms/);
  await page.keyboard.down('ArrowUp');
  await page.keyboard.down('s');
  await display(hud).toContainText('Held: push ollie');
  await page.screenshot({ path: info.outputPath('keyboard.png') });
  await page.keyboard.up('ArrowUp');
  await page.keyboard.up('s');
  await display(hud).toContainText('Held: –');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [{
      mapping: 'standard', axes: [1, 0], buttons: [{ pressed: true }],
    }] });
  });
  await display(hud).toContainText('gamepad');
  await display(hud).toContainText('Held: right ollie');
  await page.screenshot({ path: info.outputPath('gamepad.png') });
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'getGamepads', { value: () => [] });
    window.dispatchEvent(new Event('gamepaddisconnected'));
  });
  await display(hud).toContainText('Held: –');
});
