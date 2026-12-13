import { expect, test } from '@playwright/test';

test('cycles chase distance only during active play', async ({page,isMobile},info) => {
  const errors: string[] = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('./?stage=pantanal');
  const view = page.locator('#view');
  const camera = (name:string) => expect(view).toHaveAttribute('data-camera',name);
  await expect(view).toHaveAttribute('data-motion','idle',{timeout:30_000});
  await camera('default');
  const {width,height} = page.viewportSize()!;
  const x = width / 2, y = height / 3;
  const cdp = isMobile ? await page.context().newCDPSession(page) : undefined;
  const finger = {x,y,id:1};
  const tap = () => page.touchscreen.tap(x,y);
  const cycle = async () => {
    if (!cdp) return page.keyboard.press('Tab');
    // Timestamp actual touches so software rendering between protocol calls
    // cannot stretch the gesture past the game's 350 ms double-tap window.
    const now = Date.now()/1000;
    for (const start of [now - .20, now - .05]) {
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger],timestamp:start});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[],timestamp:start + .05});
    }
  };
  if (cdp) {
    await tap();
    await camera('default');
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...finger,x:x+60}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await tap();
    await camera('default');
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger,{...finger,x:x+60,id:2}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await tap();
    await camera('default');
    await page.tap('#trick-pad [data-touch=w]');
    await page.tap('#trick-pad [data-touch=w]');
    await camera('default');
    await cycle();
  } else {
    await page.keyboard.down('Tab');
    await page.keyboard.down('Tab');
    await page.keyboard.up('Tab');
    await expect(page.locator('.break')).not.toBeFocused();
  }
  await camera('medium');
  await page.screenshot({path:info.outputPath('medium.png')});
  await cycle();
  await camera('close-up');
  await page.screenshot({path:info.outputPath('close-up.png')});
  await page.click('.break');
  const panel = page.locator('#panel');
  await expect(panel).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(panel.getByText('Restart Free Skate')).toBeFocused();
  await camera('close-up');
  await panel.getByText('Restart Free Skate').click();
  await camera('close-up');
  await page.click('.break');
  await panel.getByText('Free camera').click();
  await cycle();
  await camera('close-up');
  await page.click('.break');
  await panel.getByText('Free camera').click();
  await cycle();
  await camera('default');
  await page.click('.break');
  await panel.getByText('Quit to main menu').click();
  await page.keyboard.press('Tab');
  await expect(page.locator('#controls')).toBeFocused();
  expect(errors).toEqual([]);
});
